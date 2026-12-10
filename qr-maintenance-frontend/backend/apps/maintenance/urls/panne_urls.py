from django.urls import path, include
from rest_framework.routers import DefaultRouter
from ..views import PanneViewSet, InterventionViewSet

app_name = "maintenance"

router = DefaultRouter()
router.register(r"pannes", PanneViewSet, basename="panne")

urlpatterns = [
    path("", include(router.urls)),
]
