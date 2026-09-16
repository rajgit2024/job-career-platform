from rest_framework import viewsets, permissions
from .models import Resume
from .serializers import ResumeSerializer


class ResumeViewSet(viewsets.ModelViewSet):
    serializer_class = ResumeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user).order_by('-uploaded_at')

    def perform_create(self, serializer):
        uploaded_file = self.request.FILES['file']
        serializer.save(user=self.request.user, original_filename=uploaded_file.name)