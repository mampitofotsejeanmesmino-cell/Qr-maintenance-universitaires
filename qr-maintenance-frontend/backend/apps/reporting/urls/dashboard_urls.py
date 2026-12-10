
from django.urls import path
from rest_framework.views import APIView
from rest_framework.response import Response


from ..views import DashboardView


urlpatterns = [
    path('', DashboardView.as_view(), name='dashboard'),
]
