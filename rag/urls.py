from django.urls import path
from .views import IndexView, SearchView
from .views import IndexView, SearchView, AskView

urlpatterns = [
    path('index/', IndexView.as_view(), name='rag-index'),
    path('search/', SearchView.as_view(), name='rag-search'),
    path('ask/', AskView.as_view(), name='rag-ask'),
]