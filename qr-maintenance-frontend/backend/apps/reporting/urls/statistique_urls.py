
from django.urls import path
from rest_framework.views import APIView
from rest_framework.response import Response


from ..views import StatistiqueView


urlpatterns = [
    path('', StatistiqueView.as_view(), name='statistiques'),
]
