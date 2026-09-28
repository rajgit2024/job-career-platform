from django.urls import path
from .views import ResumeAnalysisView, JobAnalysisView

urlpatterns = [
    path('resumes/<int:resume_id>/analysis/', ResumeAnalysisView.as_view(), name='resume-analysis'),
    path('jobs/<int:job_id>/analysis/', JobAnalysisView.as_view(), name='job-analysis'),
]