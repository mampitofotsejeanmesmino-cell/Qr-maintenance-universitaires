"""
URL configuration for QR-Maintenance Universitaire backend.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)


urlpatterns = [
    # Admin Django
    path("admin/", admin.site.urls),

    # API schema OpenAPI
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="docs",
    ),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),

    # API REST - Authentification
    path("api/auth/", include("apps.accounts.urls.auth_urls")),

    # API REST - Inventaire (chemins canoniques attendus par le frontend)
    path("api/", include("apps.inventory.urls.salle_urls")),
    path("api/", include("apps.inventory.urls.categorie_urls")),
    path("api/", include("apps.inventory.urls.equipement_urls")),
    path("api/", include("apps.reporting.urls.parametre_urls")),

    # API REST - Maintenance
    path("api/", include("apps.maintenance.urls.panne_urls")),
    path("api/", include("apps.maintenance.urls.intervention_urls")),

    # API REST - Utilisateurs
    path("api/", include("apps.accounts.urls.utilisateur_urls")),

    # API REST - Notifications
    path("api/", include("apps.notifications.urls.notif_urls")),

    # API REST - Reporting
    path("api/dashboard/", include("apps.reporting.urls.dashboard_urls")),
    path("api/statistiques/", include("apps.reporting.urls.statistique_urls")),
    path("api/rapports/", include("apps.reporting.urls.rapport_urls")),

    # Health check
    path("api/health/", include("apps.common.urls.health_urls")),
    # Endpoints publics
    path("api/public/", include("apps.common.urls.public_urls")),

    # Media files (development)
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)