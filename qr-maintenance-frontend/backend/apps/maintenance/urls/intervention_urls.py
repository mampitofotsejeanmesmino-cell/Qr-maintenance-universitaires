from django.urls import path, include
from rest_framework.routers import DefaultRouter
from ..views import InterventionViewSet

app_name = "interventions"

router = DefaultRouter()
router.register(r"interventions", InterventionViewSet, basename="intervention")

urlpatterns = [
    path("", include(router.urls)),
]
