from django.db import models
from resumes.models import Resume
from jobs.models import Job


class ResumeAnalysis(models.Model):
    resume = models.OneToOneField(
        Resume,
        on_delete=models.CASCADE,
        related_name='analysis'
    )
    result = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Analysis of {self.resume.original_filename}"


class JobAnalysis(models.Model):
    job = models.OneToOneField(
        Job,
        on_delete=models.CASCADE,
        related_name='analysis'
    )
    result = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Analysis of {self.job.position} @ {self.job.company}"

class JobMatch(models.Model):
    resume = models.ForeignKey(Resume, on_delete=models.CASCADE, related_name='matches')
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name='matches')
    score = models.PositiveSmallIntegerField()
    result = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['resume', 'job'], name='unique_resume_job_match'),
        ]

    def __str__(self):
        return f"{self.resume.original_filename} vs {self.job.position} ({self.score}%)"