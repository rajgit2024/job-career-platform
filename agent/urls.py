from django.urls import path
from .views import AgentView

urlpatterns = [
    path('ask/', AgentView.as_view(), name='agent-ask'),
]