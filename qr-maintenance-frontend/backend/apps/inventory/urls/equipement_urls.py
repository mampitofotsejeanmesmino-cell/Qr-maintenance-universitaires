from django.urls import path, include
from rest_framework.routers import DefaultRouter
from ..views import EquipementViewSet

app_name = "equipements"

router = DefaultRouter()
router.register(r"equipements", EquipementViewSet, basename="equipement")

urlpatterns = [
    path("", include(router.urls)),
]
