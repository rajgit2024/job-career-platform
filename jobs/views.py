from django.db.models import Count
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Job
from .serializers import JobSerializer


class JobViewSet(viewsets.ModelViewSet):
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status']
    search_fields = ['company', 'position', 'description']
    ordering_fields = ['applied_date', 'created_at', 'company']
    ordering = ['-created_at']

    def get_queryset(self):
        return Job.objects.filter(user=self.request.user).select_related('analysis')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Exact counts per status for this user, computed in one SQL GROUP BY."""
        rows = Job.objects.filter(user=request.user).values('status').annotate(n=Count('id'))
        counts = {value: 0 for value, _ in Job.STATUS_CHOICES}
        for row in rows:
            counts[row['status']] = row['n']
        return Response({'total': sum(counts.values()), **counts})