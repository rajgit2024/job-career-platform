from rest_framework import serializers
from .models import ResumeAnalysis, JobAnalysis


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

