from django.shortcuts import render

# Create your views here.
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from ai.services import AIServiceError
from .services import run_agent


class AgentView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'agent'

    def post(self, request):
        data = request.data if isinstance(request.data, dict) else {}
        question = str(data.get("question", "")).strip()
        if len(question) < 5 or len(question) > 500:
            return Response(
                {"detail": "Ask a question between 5 and 500 characters."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            answer, steps = run_agent(request.user, question)
        except AIServiceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        return Response({"answer": answer, "steps": steps})