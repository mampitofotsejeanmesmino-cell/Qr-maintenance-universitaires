from django.urls import path
from rest_framework.routers import DefaultRouter

from ..views import (
    TechnicienListView,
    UserListView,
    UserDetailView,
    ResetPasswordView,
    ResetPasswordConfirmView,
)

app_name = "utilisateurs"

urlpatterns = [
    path("utilisateurs/techniciens/", TechnicienListView.as_view(), name="technicien-list"),

    # Gestion des comptes (admin uniquement)
    path("utilisateurs/", UserListView.as_view(), name="user-list"),
    path("utilisateurs/<int:pk>/", UserDetailView.as_view(), name="user-detail"),
    
    # Reset mot de passe
    path("mot-de-passe-oublie/", ResetPasswordView.as_view(), name="reset_password"),
    path("mot-de-passe-oublie/confirm/", ResetPasswordConfirmView.as_view(), name="reset_password_confirm"),
]
