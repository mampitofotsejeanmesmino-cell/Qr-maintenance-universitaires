from django.urls import path
from rest_framework.routers import DefaultRouter

from ..views import (
    LoginView,
    RefreshView,
    LogoutView,
    MeView,
    ChangePasswordView,
    UserListView,
    UserDetailView,
    ResetPasswordView,
    ResetPasswordConfirmView,
    VerifyInvitationView,
    AcceptInvitationView,
)

app_name = "accounts"

urlpatterns = [
    # Authentification
    path("login/", LoginView.as_view(), name="login"),
    path("refresh/", RefreshView.as_view(), name="token_refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    
    # Profil
    path("me/", MeView.as_view(), name="me"),
    path("me/change-password/", ChangePasswordView.as_view(), name="change_password"),
    
    # Gestion des comptes (admin uniquement)
    path("utilisateurs/", UserListView.as_view(), name="user-list"),
    path("utilisateurs/<int:pk>/", UserDetailView.as_view(), name="user-detail"),
    
    # Reset mot de passe
    path("mot-de-passe-oublie/", ResetPasswordView.as_view(), name="reset_password"),
    path("mot-de-passe-oublie/confirm/", ResetPasswordConfirmView.as_view(), name="reset_password_confirm"),

    # Invitations (inscription sur lien envoyé par l'administrateur)
    path("invitations/verifier/", VerifyInvitationView.as_view(), name="invitation-verify"),
    path("invitations/accepter/", AcceptInvitationView.as_view(), name="invitation-accept"),
]
