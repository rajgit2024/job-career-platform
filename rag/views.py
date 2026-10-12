import logging

from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from ai.services import AIServiceError
from ai.utils import extract_text_from_pdf
from jobs.models import Job
from resumes.models import Resume
from .models import DocumentChunk, KnowledgeDocument
from .services import index_document, search_chunks

logger = logging.getLogger(__name__)

MIN_RESUME_TEXT = 100
MIN_JD_TEXT = 50


def _stats(user):
    return {
        "documents": KnowledgeDocument.objects.filter(user=user).count(),
        "chunks": DocumentChunk.objects.filter(user=user).count(),
    }


class IndexView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(_stats(request.user))

    def post(self, request):
        user = request.user
        counts = {"indexed": 0, "unchanged": 0, "skipped_no_text": 0}

        try:
            for resume in Resume.objects.filter(user=user):
                try:
                    text = extract_text_from_pdf(resume.file.path)
                except Exception:
                    logger.warning("Could not read resume %s", resume.id, exc_info=True)
                    counts["skipped_no_text"] += 1
                    continue
                if len(text) < MIN_RESUME_TEXT:
                    counts["skipped_no_text"] += 1
                    continue
                result = index_document(
                    user, "resume", resume.original_filename, text, resume=resume
                )
                counts[result] += 1

            for job in Job.objects.filter(user=user):
                description = job.description.strip()
                if len(description) < MIN_JD_TEXT:
                    counts["skipped_no_text"] += 1
                    continue
                content = f"{job.position} at {job.company}\n{job.location}\n{description}"
                result = index_document(
                    user, "job", f"{job.position} @ {job.company}", content, job=job
                )
                counts[result] += 1
        except AIServiceError as exc:
            return Response(
                {"detail": f"{exc} Indexing stopped early. Run it again to continue.", **counts},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response({**counts, **_stats(user)})


class SearchView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        if len(query) < 3 or len(query) > 500:
            return Response(
                {"detail": "Enter a search between 3 and 500 characters."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            limit = min(max(int(request.query_params.get("limit", 5)), 1), 10)
        except ValueError:
            limit = 5

        try:
            chunks = search_chunks(request.user, query, limit)
        except AIServiceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        results = [
            {
                "chunk_id": c.id,
                "title": c.document.title,
                "source_type": c.document.source_type,
                "resume_id": c.document.resume_id,
                "job_id": c.document.job_id,
                "chunk_index": c.chunk_index,
                "text": c.text,
                "similarity": round(1 - c.distance, 3),
            }
            for c in chunks
        ]
        return Response({"query": query, "results": results})