import uuid

from django.contrib.auth.models import User
from django.db import models


def resume_upload_path(instance, filename):
    return f'resumes/user_{instance.user.id}/{uuid.uuid4().hex}.pdf'


class Resume(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='resumes')
    file = models.FileField(upload_to=resume_upload_path)
    original_filename = models.CharField(max_length=255)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.original_filename} ({self.user.username})"