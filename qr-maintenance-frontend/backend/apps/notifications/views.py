from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from django.utils import timezone

from .models import Notification
from .serializers import NotificationSerializer


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet pour la gestion des notifications.
    Chaque utilisateur authentifie accede uniquement a ses propres notifications.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = NotificationSerializer

    def get_queryset(self):
        user = self.request.user
        return Notification.objects.filter(destinataire=user).order_by('-created_at')

    @action(detail=True, methods=['post'])
    def lire(self, request, pk=None):
        """Marquer une notification comme lue."""
        try:
            notification = self.get_object()
            notification.read_at = timezone.now()
            notification.save()
            return Response({'message': 'Notification lue.'}, status=status.HTTP_200_OK)
        except Notification.DoesNotExist:
            return Response({'error': 'Notification introuvable.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['post'])
    def tout_lire(self, request):
        """Marquer toutes les notifications de l'utilisateur comme lues."""
        Notification.objects.filter(destinataire=request.user).update(read_at=timezone.now())
        return Response({'message': 'Toutes les notifications lues.'}, status=status.HTTP_200_OK)
