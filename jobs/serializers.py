from rest_framework import serializers
from .models import Job


class JobSerializer(serializers.ModelSerializer):
    analysis = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            'id', 'company', 'position', 'location', 'job_url',
            'description', 'status', 'applied_date', 'notes',
            'created_at', 'updated_at', 'analysis',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_analysis(self, obj):
        analysis = getattr(obj, 'analysis', None)
        return analysis.result if analysis else None