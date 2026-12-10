from django.urls import path, include
from rest_framework.routers import DefaultRouter
from ..views import SalleViewSet

app_name = "salles"

router = DefaultRouter()
router.register(r"salles", SalleViewSet, basename="salle")

urlpatterns = [
    path("", include(router.urls)),
]
