from rest_framework import serializers
from .models import ResumeAnalysis, JobAnalysis, JobMatch


class ResumeAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResumeAnalysis
        fields = ['id', 'resume', 'result', 'created_at']
        read_only_fields = fields

class JobAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobAnalysis
        fields = ['id', 'job', 'result', 'created_at']
        read_only_fields = fields

class JobMatchSerializer(serializers.ModelSerializer):
    resume_name = serializers.CharField(source='resume.original_filename', read_only=True)

    class Meta:
        model = JobMatch
        fields = ['id', 'resume', 'resume_name', 'job', 'score', 'result', 'updated_at']
        read_only_fields = fields

