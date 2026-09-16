from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions

from resumes.models import Resume
from .models import ResumeAnalysis
from .serializers import ResumeAnalysisSerializer
from .services import analyze_resume_text, AIServiceError
from .utils import extract_text_from_pdf

MIN_TEXT_LENGTH = 100


class ResumeAnalysisView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, resume_id):
        try:
            resume = Resume.objects.get(id=resume_id, user=request.user)
        except Resume.DoesNotExist:
            return Response({"detail": "Resume not found."}, status=status.HTTP_404_NOT_FOUND)

        text = extract_text_from_pdf(resume.file.path)

        if len(text) < MIN_TEXT_LENGTH:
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