from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from django.shortcuts import get_object_or_404
from django.conf import settings
import qrcode
from io import BytesIO

from apps.inventory.models import Equipement
from apps.maintenance.models import Panne
from apps.maintenance.serializers import PanneCreateSerializer
from apps.accounts.models import User


class PublicConfigurationView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            'allow_public_reports': getattr(settings, 'ALLOW_PUBLIC_REPORTS', True),
            'allow_anonymous_reports': getattr(settings, 'ENABLE_ANONYMOUS_REPORTS', True),
            'allow_anonymous_scan': getattr(settings, 'ENABLE_ANONYMOUS_SCAN', True),
            'app_name': 'QR-Maintenance Universitaire',
        })


class PublicEquipementView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, public_id):
        equipement = get_object_or_404(Equipement, public_id=public_id, is_archived=False)
        # Verifier s'il y a une panne ouverte sur cet equipement
        panne_ouverte = Panne.objects.filter(
            equipement=equipement,
            statut__in=['declaree', 'affectee', 'en_cours']
        ).first()

        return Response({
            'public_id': str(equipement.public_id),
            'code_inventaire': equipement.code_inventaire,
            'nom': equipement.nom,
            'salle': f'{equipement.salle.nom} ({equipement.salle.batiment})' if equipement.salle else None,
            'categorie': equipement.categorie.nom if equipement.categorie else None,
            'statut': equipement.statut,
            'statut_label': dict(Equipement.StatutEquipement.choices).get(equipement.statut, equipement.statut),
            'panne_en_cours': panne_ouverte.reference if panne_ouverte else None,
            'peut_signaler': not equipement.is_archived and equipement.statut != 'hors_service',
        })


class PublicSignalerPanneView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, public_id):
        equipement = get_object_or_404(Equipement, public_id=public_id, is_archived=False)

        if not getattr(settings, 'ALLOW_PUBLIC_REPORTS', True) and not getattr(settings, 'ENABLE_ANONYMOUS_REPORTS', True):
            return Response({'error': 'Les signalements publics sont désactivés.'}, status=status.HTTP_403_FORBIDDEN)

        if equipement.is_archived:
            return Response({'error': 'Équipement archivé, aucun signalement autorisé.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = PanneCreateSerializer(data=request.data)
        if serializer.is_valid():
            panne = serializer.save(
                equipement=equipement,
                declarant=None,
                nom_declarant_visiteur=request.data.get('nom_declarant_visiteur', ''),
                email_declarant_visiteur=request.data.get('email_declarant_visiteur', ''),
            )
            # Mettre à jour l'état de l'équipement
            if equipement.statut == 'en_service':
                equipement.statut = 'en_panne'
                equipement.save()

            # Notifier les admins
            from apps.notifications.models import Notification
            admins = User.objects.filter(role='admin', is_active=True)
            for admin in admins:
                Notification.objects.create(
                    destinataire=admin,
                    type='nouvelle_panne',
                    titre='Nouvelle panne signalée (visiteur)',
                    message=f'Une panne a été signalée sur {equipement.nom} ({equipement.code_inventaire}).',
                    panne=panne,
                )

            return Response({
                'reference': panne.reference,
                'message': 'Votre signalement a été enregistré. Un technicien va prendre contact avec vous.',
            }, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PublicResolverCodeView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        code_inventaire = request.data.get('code_inventaire')
        if not code_inventaire:
            return Response({'error': 'Le code_inventaire est requis.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            equipement = Equipement.objects.get(code_inventaire=code_inventaire, is_archived=False)
        except Equipement.DoesNotExist:
            return Response({'error': 'Aucun équipement trouvé avec ce code inventaire.'}, status=status.HTTP_404_NOT_FOUND)

        return Response({
            'public_id': str(equipement.public_id),
            'code_inventaire': equipement.code_inventaire,
            'nom': equipement.nom,
            'statut': equipement.statut,
        })


class EquipementQRCodeView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, public_id):
        equipement = get_object_or_404(Equipement, public_id=public_id, is_archived=False)
        qr_url = equipement.qr_url

        qr = qrcode.QRCode(version=1, box_size=10, border=4)
        qr.add_data(qr_url)
        qr.make(fit=True)
        img = qr.make_image(fill_color='black', back_color='white')

        buffer = BytesIO()
        img.save(buffer, format='PNG')
        buffer.seek(0)

        return HttpResponse(buffer.getvalue(), content_type='image/png')
