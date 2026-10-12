from django.contrib.auth.models import User
from django.db import models
from pgvector.django import VectorField

from jobs.models import Job
from resumes.models import Resume

EMBEDDING_DIMS = 768


class KnowledgeDocument(models.Model):
    SOURCE_CHOICES = [
        ('resume', 'Resume'),
        ('job', 'Job description'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='knowledge_documents')
    source_type = models.CharField(max_length=20, choices=SOURCE_CHOICES)
    title = models.CharField(max_length=300)
    resume = models.OneToOneField(
        Resume, null=True, blank=True, on_delete=models.CASCADE, related_name='knowledge_document'
    )
    job = models.OneToOneField(
        Job, null=True, blank=True, on_delete=models.CASCADE, related_name='knowledge_document'
    )
    content_hash = models.CharField(max_length=64)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} ({self.source_type})"


class DocumentChunk(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='knowledge_chunks')
    document = models.ForeignKey(KnowledgeDocument, on_delete=models.CASCADE, related_name='chunks')
    chunk_index = models.PositiveIntegerField()
    text = models.TextField()
    embedding = VectorField(dimensions=EMBEDDING_DIMS)

    class Meta:
        ordering = ['document_id', 'chunk_index']

    def __str__(self):
        return f"{self.document.title} #{self.chunk_index}"