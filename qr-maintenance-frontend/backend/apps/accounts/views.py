from django.contrib.auth import get_user_model
from django.db import models
from django.utils import timezone
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    UserSerializer,
    TechnicienSerializer,
    UserCreateSerializer,
    UserUpdateSerializer,
    UserPasswordChangeSerializer,
    AcceptInvitationSerializer,
)
from .invitations import get_invitation, send_invitation


from .permissions import IsAdmin, IsResponsableSalle

User = get_user_model()


class LoginView(TokenObtainPairView):
    permission_classes = [AllowAny]
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.user
        if user.must_change_password:
            return Response({'access': serializer.validated_data['access'],
                'refresh': serializer.validated_data['refresh'],
                'must_change_password': True,
                'user': UserSerializer(user).data}, status=status.HTTP_200_OK)
        return Response({'access': serializer.validated_data['access'],
            'refresh': serializer.validated_data['refresh'],
            'must_change_password': False,
            'user': UserSerializer(user).data}, status=status.HTTP_200_OK)


class RefreshView(TokenRefreshView):
    permission_classes = [AllowAny]


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        try:
            refresh_token = request.COOKIES.get('refresh_token')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            response = Response({'message': 'Deconnexion reussie.'}, status=status.HTTP_200_OK)
            response.delete_cookie('refresh_token')
            response.delete_cookie('csrftoken')
            return response
        except Exception as e:
            return Response({'error': 'Erreur lors de la deconnexion.'}, status=status.HTTP_400_BAD_REQUEST)


class MeView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        return Response(UserSerializer(request.user).data)
    def patch(self, request):
        serializer = UserUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        serializer = UserPasswordChangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data['old_password']):
            return Response({'error': 'Ancien mot de passe incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(serializer.validated_data['new_password'])
        user.must_change_password = False
        user.save()
        return Response({'message': 'Mot de passe change avec succe?s.'}, status=status.HTTP_200_OK)


class TechnicienListView(APIView):
    permission_classes = [IsAdmin | IsResponsableSalle]

    def get(self, request):
        techniciens = User.objects.filter(
            role=User.ROLE_TECHNICIEN,
            is_active=True,
        ).order_by("first_name", "last_name")
        serializer = TechnicienSerializer(techniciens, many=True, context={"request": request})
        return Response(serializer.data)


class UserListView(APIView):
    permission_classes = [IsAdmin]
    def get(self, request):
        users = User.objects.all().order_by('-date_joined')
        recherche = request.query_params.get('search')
        role = request.query_params.get('role')
        actif = request.query_params.get('is_active')
        if recherche:
            users = users.filter(
                models.Q(first_name__icontains=recherche)
                | models.Q(last_name__icontains=recherche)
                | models.Q(email__icontains=recherche)
                | models.Q(username__icontains=recherche)
            )
        if role:
            users = users.filter(role=role)
        if actif is not None:
            users = users.filter(is_active=actif.lower() == 'true')
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)
    def post(self, request):
        serializer = UserCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        envoyer_invitation = serializer.validated_data.get('envoyer_invitation', False)
        user = serializer.save()
        data = UserSerializer(user).data
        data['invitation_envoyee'] = False
        if envoyer_invitation:
            _, email_sent = send_invitation(user, request.user)
            data['invitation_envoyee'] = email_sent
            if not email_sent:
                data['email_error'] = (
                    "Le compte a été créé mais l'e-mail n'a pas pu être envoyé. "
                    "Utilisez « Renvoyer l'invitation » depuis la liste des utilisateurs."
                )
        return Response(data, status=status.HTTP_201_CREATED)


class UserDetailView(APIView):
    permission_classes = [IsAdmin]
    def get(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({'error': 'Utilisateur non trouve.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(UserSerializer(user).data)
    def patch(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({'error': 'Utilisateur non trouve.'}, status=status.HTTP_404_NOT_FOUND)
        if not user.is_active and User.objects.filter(is_active=True, is_staff=True).exists():
            pass
        elif not user.is_active:
            return Response({'error': 'Impossible de desactiver le dernier administrateur.'}, status=status.HTTP_400_BAD_REQUEST)
        serializer = UserUpdateSerializer(user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
    def post(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({'error': 'Utilisateur non trouve.'}, status=status.HTTP_404_NOT_FOUND)
        action = request.data.get('action')
        if action == 'activer':
            user.is_active = True
            user.save()
            return Response(UserSerializer(user).data)
        if action == 'desactiver':
            if user.is_superuser and User.objects.filter(is_active=True, is_staff=True).count() <= 1:
                return Response({'error': 'Impossible de desactiver le dernier administrateur.'}, status=status.HTTP_400_BAD_REQUEST)
            user.is_active = False
            user.save()
            return Response(UserSerializer(user).data)
        if action == 'toggle':
            if user.is_superuser and not user.is_active and User.objects.filter(is_active=True, is_staff=True).count() <= 1:
                return Response({'error': 'Impossible de desactiver le dernier administrateur.'}, status=status.HTTP_400_BAD_REQUEST)
            user.is_active = not user.is_active
            user.save()
            return Response(UserSerializer(user).data)
        if action == 'reset-password':
            user.set_password(request.data.get('new_password', 'ChangeMe123!'))
            user.save()
            return Response({'message': 'Mot de passe reinitialise.'})
        if action == 'inviter':
            if not user.is_active:
                return Response(
                    {'error': 'Réactivez le compte avant d\'envoyer une invitation.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            _, email_sent = send_invitation(user, request.user)
            if not email_sent:
                return Response(
                    {'error': "L'e-mail d'invitation n'a pas pu être envoyé (SMTP)."},
                    status=status.HTTP_502_BAD_GATEWAY,
                )
            return Response({
                'message': f"Invitation envoyée à {user.email}.",
                'email': user.email,
            })
        return Response({'error': 'Action non reconue.'}, status=status.HTTP_400_BAD_REQUEST)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        email = request.data.get('email')
        if not email:
            return Response({'error': 'Email requis.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            user = User.objects.get(email=email)
            if not user.is_active:
                return Response({'message': 'Si ce compte existe, un email de reinitialisation a ete envoye.'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            pass
        return Response({'message': 'Si ce compte existe, un email de reinitialisation a ete envoye.'}, status=status.HTTP_200_OK)

class ResetPasswordConfirmView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        token = request.data.get('token')
        new_password = request.data.get('new_password')
        confirm_password = request.data.get('confirm_password')
        if not token or not new_password:
            return Response({'error': 'Token et nouveau mot de passe requis.'}, status=status.HTTP_400_BAD_REQUEST)
        if new_password != confirm_password:
            return Response({'error': 'Les mots de passe ne correspondent pas.'}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'message': 'Mot de passe reinitialise avec succe?s.'}, status=status.HTTP_200_OK)


class VerifyInvitationView(APIView):
    """Vérifie un lien d'invitation et renvoie l'identité de l'invité."""

    permission_classes = [AllowAny]

    def get(self, request):
        invitation, erreur = get_invitation(request.query_params.get('token'))
        if invitation is None:
            return Response(
                {'error': erreur},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user = invitation.user
        return Response({
            'token': invitation.token,
            'email': user.email,
            'prenom': user.first_name,
            'nom': user.last_name,
            'role': user.role,
            'role_label': dict(User.ROLES_CHOICES).get(user.role, user.role),
            'expires_at': invitation.expires_at.isoformat(),
            'invited_by': invitation.invited_by.full_name if invitation.invited_by else None,
        })


class AcceptInvitationView(APIView):
    """Définit le mot de passe initial et clôt l'invitation."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AcceptInvitationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        invitation, erreur = get_invitation(serializer.validated_data['token'])
        if invitation is None:
            return Response(
                {'error': erreur},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user = invitation.user
        if not user.is_active:
            return Response(
                {'error': 'Ce compte est désactivé. Contactez l\'administrateur.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.set_password(serializer.validated_data['password'])
        user.must_change_password = False
        user.save(update_fields=['password', 'must_change_password'])
        invitation.mark_used()
        invitation.user.invitations.filter(used_at__isnull=True).exclude(
            pk=invitation.pk
        ).update(used_at=timezone.now())
        return Response({
            'message': 'Votre mot de passe est enregistré. Vous pouvez vous connecter.',
            'email': user.email,
        })
