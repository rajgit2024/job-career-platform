from django.urls import path
from .views import ResumeAnalysisView

urlpatterns = [
    path('resumes/<int:resume_id>/analysis/', ResumeAnalysisView.as_view(), name='resume-analysis'),
]