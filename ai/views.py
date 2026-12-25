import logging

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.db import connection
from google import genai
from google.genai import types
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from jobs.models import Job
from resumes.models import Resume

from .models import JobAnalysis, JobMatch, ResumeAnalysis
from .serializers import JobAnalysisSerializer, JobMatchSerializer, ResumeAnalysisSerializer
from .services import (
    AIServiceError,
    MODEL_NAME,
    analyze_job_description,
    analyze_resume_text,
    generate_content_resilient,
    match_skills,
)
from .utils import compute_score, extract_text_from_resume, reconcile_matches

logger = logging.getLogger(__name__)

MIN_TEXT_LENGTH = 100
MIN_JD_LENGTH = 50


class ResumeAnalysisView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, resume_id):
        try:
            resume = Resume.objects.get(id=resume_id, user=request.user)
        except Resume.DoesNotExist:
            return Response({"detail": "Resume not found."}, status=status.HTTP_404_NOT_FOUND)

        try:
            text = extract_text_from_resume(resume)
        except Exception:
            logger.exception("Could not read resume %s from storage", resume.id)
            return Response(
                {"detail": "Could not read this resume file from storage."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(text or "") < MIN_TEXT_LENGTH:
            return Response(
                {"detail": "Could not read enough text from this PDF. It may be a scanned image."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            result = analyze_resume_text(text)
        except AIServiceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        analysis, _ = ResumeAnalysis.objects.update_or_create(
            resume=resume,
            defaults={"result": result},
        )
        return Response(ResumeAnalysisSerializer(analysis).data, status=status.HTTP_200_OK)

    def get(self, request, resume_id):
        try:
            analysis = ResumeAnalysis.objects.get(resume__id=resume_id, resume__user=request.user)
        except ResumeAnalysis.DoesNotExist:
            return Response({"detail": "No analysis yet."}, status=status.HTTP_404_NOT_FOUND)
        return Response(ResumeAnalysisSerializer(analysis).data)


class JobAnalysisView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, job_id):
        try:
            job = Job.objects.get(id=job_id, user=request.user)
        except Job.DoesNotExist:
            return Response({"detail": "Job not found."}, status=status.HTTP_404_NOT_FOUND)

        description = (job.description or "").strip()
        if len(description) < MIN_JD_LENGTH:
            return Response(
                {"detail": "Add a fuller job description before analyzing."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            result = analyze_job_description(description)
        except AIServiceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        analysis, _ = JobAnalysis.objects.update_or_create(job=job, defaults={"result": result})
        return Response(JobAnalysisSerializer(analysis).data, status=status.HTTP_200_OK)

    def get(self, request, job_id):
        try:
            analysis = JobAnalysis.objects.get(job__id=job_id, job__user=request.user)
        except JobAnalysis.DoesNotExist:
            return Response({"detail": "No analysis yet."}, status=status.HTTP_404_NOT_FOUND)
        return Response(JobAnalysisSerializer(analysis).data)


class JobMatchView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        resume_id = request.data.get("resume_id")
        job_id = request.data.get("job_id")
        if not resume_id or not job_id:
            return Response(
                {"detail": "resume_id and job_id are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            resume = Resume.objects.get(id=resume_id, user=request.user)
            job = Job.objects.get(id=job_id, user=request.user)
        except (Resume.DoesNotExist, Job.DoesNotExist, ValueError, TypeError):
            return Response({"detail": "Resume or job not found."}, status=status.HTTP_404_NOT_FOUND)

        try:
            resume_analysis = resume.analysis
        except ResumeAnalysis.DoesNotExist:
            return Response(
                {"detail": "Analyze this resume first (Resumes page)."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            job_analysis = job.analysis
        except JobAnalysis.DoesNotExist:
            return Response(
                {"detail": "Analyze this job description first (Jobs page)."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        resume_skills = resume_analysis.result.get("skills", [])
        required = job_analysis.result.get("required_skills", [])
        preferred = job_analysis.result.get("preferred_skills", [])

        if not resume_skills:
            return Response(
                {"detail": "No skills were found in this resume's analysis."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not required and not preferred:
            return Response(
                {
                    "detail": "The job analysis found no skills to compare. Add more detail to the description and re-analyze."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            llm = match_skills(resume_skills, required, preferred)
        except AIServiceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        matched_req, missing_req = reconcile_matches(required, llm.get("matched_required", []))
        matched_pref, missing_pref = reconcile_matches(preferred, llm.get("matched_preferred", []))
        score = compute_score(len(matched_req), len(required), len(matched_pref), len(preferred))

        result = {
            "matched_required": matched_req,
            "missing_required": missing_req,
            "matched_preferred": matched_pref,
            "missing_preferred": missing_pref,
            "recommendation": str(llm.get("recommendation", ""))[:1000],
        }
        match, _ = JobMatch.objects.update_or_create(
            resume=resume, job=job, defaults={"score": score, "result": result}
        )
        return Response(JobMatchSerializer(match).data, status=status.HTTP_200_OK)

    def get(self, request):
        matches = JobMatch.objects.filter(
            job__user=request.user, resume__user=request.user
        ).select_related("resume")
        job_id = request.query_params.get("job")
        if job_id and job_id.isdigit():
            matches = matches.filter(job_id=job_id)
        return Response(JobMatchSerializer(matches, many=True).data)


def _probe(fn):
    """Run one check; return 'ok' or the real error type plus a short message."""
    try:
        fn()
        return "ok"
    except Exception as exc:
        return f"FAILED: {type(exc).__name__}: {str(exc)[:200]}"


class AiHealthView(APIView):
    """TEMPORARY diagnostic: shows which part of the AI setup is broken in production."""

    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "ai"

    def get(self, request):
        def gemini_text():
            client = genai.Client(api_key=settings.GEMINI_API_KEY)
            generate_content_resilient(client, "Reply with the single word: ok")

        def gemini_embedding():
            client = genai.Client(api_key=settings.GEMINI_API_KEY)
            client.models.embed_content(
                model="gemini-embedding-001",
                contents="hello",
                config=types.EmbedContentConfig(
                    task_type="RETRIEVAL_QUERY", output_dimensionality=768
                ),
            )

        def storage():
            name = default_storage.save("healthcheck/ping.txt", ContentFile(b"ok"))
            try:
                if not default_storage.exists(name):
                    raise RuntimeError("file was saved but cannot be found")
            finally:
                default_storage.delete(name)

        def pgvector():
            with connection.cursor() as cursor:
                cursor.execute("SELECT extversion FROM pg_extension WHERE extname = 'vector'")
                if cursor.fetchone() is None:
                    raise RuntimeError("vector extension is not installed in this database")

        return Response(
            {
                "gemini_key_set": bool(settings.GEMINI_API_KEY),
                "model": MODEL_NAME,
                "storage_backend": type(default_storage).__name__,
                "gemini_text": _probe(gemini_text),
                "gemini_embedding": _probe(gemini_embedding),
                "storage_write": _probe(storage),
                "pgvector": _probe(pgvector),
            }
        )
