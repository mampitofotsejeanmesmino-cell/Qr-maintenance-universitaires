"""
Script de generation des fichiers du backend Django.
Exécuter avec : python generate_backend_files.py
"""

import os


BASE_DIR = r"e:\stage soutenance\qr-maintenance-frontend\backend"
ACCOUNTS_DIR = os.path.join(BASE_DIR, "apps", "accounts")


def create_file(rel_path, content):
    full_path = os.path.join(BASE_DIR, rel_path)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"Cree: {rel_path}")


# ================================================================
# accounts/views.py
# ================================================================
views_content = """\
\"\"\"
Django apps - accounts - views
Vue d'ensemble de l'authentification et des utilisateurs.
\"\"\"
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    UserSerializer,
    UserCreateSerializer,
    UserUpdateSerializer,
    UserPasswordChangeSerializer,
)
from .permissions import IsAdmin

User = get_user_model()


class LoginView(TokenObainPairView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        if user.must_change_password:
            return Response({
                'access': serializer.validated_data['access_token'],
                'refresh': serializer.validated_data['refresh_token'],
                'must_change_password': True,
                'user': UserSerializer(user).data
            }, status=status.HTTP_200_OK)
        return Response({
            'access': serializer.validated_data['access_token'],
            'refresh': serializer.validated_data['refresh_token'],
            'must_change_password': False,
            'user': UserSerializer(user).data
        }, status=status.HTTP_200_OK)
"""


# Créer le fichier views.py partiel
create_file("apps/accounts/views.py", views_content)

print("Fichiers comptes partiels créés")
