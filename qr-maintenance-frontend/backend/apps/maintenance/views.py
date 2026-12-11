from rest_framework import viewsets, status, permissions
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny
from django.db import transaction
from django.db.models import Sum, Count, Q
from django.utils import timezone
from django.conf import settings

from .models import Panne, Intervention, Historique
from apps.inventory.models import Equipement
from .serializers import (
    PanneListSerializer,
    PanneDetailSerializer,
    PanneCreateSerializer,
    PanneUpdateSerializer,
    InterventionListSerializer,
    InterventionDetailSerializer,
    HistoriqueSerializer,
)
from apps.accounts.permissions import IsAdmin, IsTechnicien, IsUtilisateur, IsResponsableSalle
from apps.accounts.models import User
from apps.notifications.models import Notification


class PanneViewSet(viewsets.ModelViewSet):
    queryset = Panne.objects.select_related('equipement', 'equipement__salle').order_by('-date_declaration')
    filterset_fields = ['statut', 'priorite', 'technicien', 'equipement', 'declarant']
    search_fields = ['reference', 'titre', 'description', 'equipement__nom', 'equipement__code_inventaire']
    ordering_fields = ['date_declaration', 'statut', 'priorite']

    def get_serializer_class(self):
        if self.action == 'create':
            return PanneCreateSerializer
        if self.action in ['update', 'partial_update']:
            return PanneUpdateSerializer
        return PanneListSerializer

    def get_permissions(self):
        if self.action == 'affecter':
            return [(IsAdmin | IsResponsableSalle)()]
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            if self.action == 'create':
                return [(IsAdmin | IsUtilisateur | IsResponsableSalle)()]
            return [IsAdmin()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        if not user or not user.is_authenticated:
            return queryset
        if user.is_utilisateur():
            queryset = queryset.filter(declarant=user)
        elif user.is_technicien():
            queryset = queryset.filter(technicien=user)
        return queryset

    def perform_create(self, serializer):
        """La demande est reçue par les administrateurs et tous les responsables de salle."""
        panne = serializer.save(declarant=self.request.user)
        destinataires = User.objects.filter(
            role__in=['admin', 'responsable_salle'], is_active=True
        )
        for destinataire in destinataires.exclude(pk=self.request.user.pk).distinct():
            Notification.objects.create(
                destinataire=destinataire, type='nouvelle_panne',
                titre='Nouvelle demande de panne à affecter',
                message=f'Une panne a ete signalee sur {panne.equipement.nom} ({panne.reference}).',
                panne=panne,
            )

    @action(detail=True, methods=['post'])
    def affecter(self, request, pk=None):
        user = request.user
        if not (user.is_admin() or user.is_responsable_salle()):
            return Response({'error': 'Admin ou responsable de salle seulement.'}, status=status.HTTP_403_FORBIDDEN)
        try:
            panne = Panne.objects.get(pk=pk)
            technicien_id = request.data.get('technicien')
            if not technicien_id:
                return Response({'error': 'Technicien requis.'}, status=status.HTTP_400_BAD_REQUEST)
            try:
                technicien = User.objects.get(pk=technicien_id, role='technicien', is_active=True)
            except User.DoesNotExist:
                return Response({'error': 'Technicien introuvable ou inactif.'}, status=status.HTTP_400_BAD_REQUEST)
            if Intervention.objects.filter(technicien=technicien, statut='en_cours').exists():
                return Response({'error': 'Ce technicien est deja en intervention.'}, status=status.HTTP_400_BAD_REQUEST)
            if panne.technicien_id or panne.intervention_principale_id:
                return Response({'error': 'Cette demande a deja ete affectee.'}, status=status.HTTP_400_BAD_REQUEST)
            intervention = Intervention.objects.filter(panne=panne).first()
            ancien_statut = panne.statut
            with transaction.atomic():
                if intervention is None:
                    dernier_id = Intervention.objects.order_by('-id').values_list('id', flat=True).first() or 0
                    intervention = Intervention.objects.create(
                        panne=panne, technicien=technicien, assigned_by=user, statut='affectee',
                        reference=f"INT-{timezone.now().year}-{dernier_id + 1:04d}",
                    )
                else:
                    intervention.technicien = technicien
                    intervention.assigned_by = user
                    intervention.statut = 'affectee'
                    intervention.save(update_fields=['technicien', 'assigned_by', 'statut', 'updated_at'])
                panne.intervention_principale = intervention
                panne.technicien = technicien
                panne.statut = 'affectee'
                panne.save()
                Historique.objects.create(
                    equipement=panne.equipement, panne=panne, action='affectation',
                    acteur=user, ancien_statut=ancien_statut, nouveau_statut='affectee',
                    commentaire=f'Panne {panne.reference} affectee a {technicien.get_full_name()}.'
                )
                Notification.objects.create(
                    destinataire=technicien, type='affectation',
                    titre='Nouvelle panne affectee',
                    message=f'Vous avez ete affecte a la panne {panne.reference}.',
                    panne=panne, intervention=intervention
                )
            return Response(PanneListSerializer(panne).data, status=status.HTTP_200_OK)
        except Panne.DoesNotExist:
            return Response({'error': 'Panne introuvable.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'])
    def cloturer(self, request, pk=None):
        user = request.user
        if not user.is_admin():
            return Response({'error': 'Admin seulement.'}, status=status.HTTP_403_FORBIDDEN)
        try:
            panne = Panne.objects.get(pk=pk)
            if panne.statut != 'resolue':
                return Response({'error': 'La panne doit etre resolue pour etre cloturee.'}, status=status.HTTP_400_BAD_REQUEST)
            with transaction.atomic():
                ancien_statut = panne.statut
                panne.statut = 'cloturee'
                panne.closed_at = timezone.now()
                panne.save()
                Historique.objects.create(
                    equipement=panne.equipement, panne=panne, action='cloture',
                    acteur=user, ancien_statut=ancien_statut, nouveau_statut='cloturee',
                    commentaire=f'Panne {panne.reference} cloturee par {user.get_full_name()}.'
                )
            return Response({'message': 'Panne cloturee avec succes.'}, status=status.HTTP_200_OK)
        except Panne.DoesNotExist:
            return Response({'error': 'Panne introuvable.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['get'])
    def historique(self, request, pk=None):
        try:
            panne = self.get_object()
            historique = panne.historique.all().order_by('-date_action')
            serializer = HistoriqueSerializer(historique, many=True)
            return Response(serializer.data)
        except Panne.DoesNotExist:
            return Response({'error': 'Panne introuvable.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def signaler(self, request):
        """Signaler une panne publiquement (visiteur sans compte)."""
        equipement_id = request.data.get('equipement_id')
        if not equipement_id:
            return Response({'error': 'equipement_id requis.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            equipement = Equipement.objects.get(id=equipement_id, is_archived=False)
        except Equipement.DoesNotExist:
            return Response({'error': 'Equipement introuvable.'}, status=status.HTTP_404_NOT_FOUND)

        if not getattr(settings, 'ALLOW_PUBLIC_REPORTS', True) and not getattr(settings, 'ENABLE_ANONYMOUS_REPORTS', True):
            return Response({'error': 'Les signalements publics sont desactives.'}, status=status.HTTP_403_FORBIDDEN)

        if equipement.is_archived:
            return Response({'error': 'Equipement archive, aucun signalement autorise.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = PanneCreateSerializer(data={
            'equipement': equipement_id,
            'titre': request.data.get('titre', ''),
            'description': request.data.get('description', ''),
            'priorite': request.data.get('gravite', 'moyenne'),
        })
        if serializer.is_valid():
            email_visiteur = (request.data.get('email') or '').strip()
            declarant = request.user if (request.user and request.user.is_authenticated) else None
            if declarant is None and email_visiteur:
                declarant = (
                    User.objects.filter(email__iexact=email_visiteur, is_active=True)
                    .order_by('id')
                    .first()
                )
            panne = serializer.save(
                equipement=equipement,
                declarant=declarant,
                nom_declarant_visiteur=request.data.get('nom', ''),
                email_declarant_visiteur=email_visiteur,
            )
            if equipement.statut == 'en_service':
                equipement.statut = 'en_panne'
                equipement.save()
            from apps.notifications.models import Notification
            destinataires = User.objects.filter(
                role__in=['admin', 'responsable_salle'], is_active=True
            )
            for destinataire in destinataires:
                Notification.objects.create(
                    destinataire=destinataire,
                    type='nouvelle_panne',
                    titre='Nouvelle panne signalee (visiteur)',
                    message=f'Une panne a ete signalee sur {equipement.nom} ({equipement.code_inventaire}).',
                    panne=panne,
                )
            return Response({
                'reference': panne.reference,
                'message': 'Votre signalement a ete enregistre. Un technicien va prendre contact avec vous.',
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class InterventionViewSet(viewsets.ModelViewSet):
    queryset = Intervention.objects.select_related('panne', 'panne__equipement', 'technicien').order_by('-date_affectation')
    filterset_fields = ['statut', 'technicien', 'panne__equipement', 'panne__priorite']
    search_fields = ['reference', 'panne__reference', 'panne__titre', 'technicien__first_name', 'technicien__last_name']
    ordering_fields = ['date_affectation', 'date_resolution', 'statut']

    def get_serializer_class(self):
        if self.action in ['update', 'partial_update']:
            return InterventionDetailSerializer
        return InterventionListSerializer

    def get_permissions(self):
        # L'administrateur affecte la panne ; seul le technicien mène l'intervention.
        if self.action in ['update', 'partial_update']:
            return [IsTechnicien()]
        if self.action in ['create', 'destroy']:
            return [IsAdmin()]
        return [permissions.AllowAny()]

    def perform_update(self, serializer):
        intervention = serializer.instance
        if intervention.technicien_id != self.request.user.id:
            raise PermissionDenied("Vous ne pouvez modifier que vos propres interventions.")
        ancien_statut = intervention.statut
        with transaction.atomic():
            intervention = serializer.save()
            nouveau_statut = intervention.statut
            if nouveau_statut != ancien_statut:
                self._synchroniser_changement_statut(
                    intervention, ancien_statut, nouveau_statut, self.request.user
                )

    def _synchroniser_changement_statut(self, intervention, ancien_statut, nouveau_statut, acteur):
        """Propage un changement de statut de l'intervention vers la panne et l'equipement."""
        panne = intervention.panne
        equipement = panne.equipement if panne else None
        maintenant = timezone.now()

        if nouveau_statut == 'en_cours':
            if not intervention.date_debut:
                intervention.date_debut = maintenant
                intervention.save(update_fields=['date_debut', 'updated_at'])
            if panne:
                panne.statut = 'en_cours'
                panne.save(update_fields=['statut', 'updated_at'])
            if equipement and equipement.statut != 'hors_service':
                equipement.statut = 'en_maintenance'
                equipement.save(update_fields=['statut', 'updated_at'])
            Historique.objects.create(
                equipement=equipement, panne=panne, intervention=intervention,
                acteur=acteur, action='demarrage',
                ancien_statut=ancien_statut, nouveau_statut='en_cours',
                commentaire=f'Intervention {intervention.reference} demarree par {acteur.get_full_name()}.'
            )
        elif nouveau_statut == 'terminee':
            if not intervention.date_resolution:
                intervention.date_resolution = maintenant
                intervention.save(update_fields=['date_resolution', 'updated_at'])
            if panne:
                panne.statut = 'resolue'
                panne.resolved_at = maintenant
                panne.save(update_fields=['statut', 'resolved_at', 'updated_at'])
                if equipement:
                    pannes_ouvertes = Panne.objects.filter(
                        equipement=equipement,
                        statut__in=['declaree', 'affectee', 'en_cours']
                    ).exclude(id=panne.id).exists()
                    if not pannes_ouvertes and equipement.statut != 'hors_service':
                        equipement.statut = 'en_service'
                        equipement.save(update_fields=['statut', 'updated_at'])
            Historique.objects.create(
                equipement=equipement, panne=panne, intervention=intervention,
                acteur=acteur, action='resolution',
                ancien_statut=ancien_statut, nouveau_statut='terminee',
                commentaire=f'Intervention {intervention.reference} terminee par {acteur.get_full_name()}.'
            )
            destinataires = set(
                User.objects.filter(
                    role__in=['admin', 'responsable_salle'], is_active=True
                )
            )
            if panne and panne.declarant_id:
                destinataires.add(panne.declarant)
            for destinataire in destinataires:
                Notification.objects.create(
                    destinataire=destinataire, type='resolution',
                    titre='Intervention terminee - rapport disponible',
                    message=(
                        f"L'intervention {intervention.reference} sur {equipement.nom if equipement else 'un equipement'}"
                        f" est terminee. Rapport: {(intervention.compte_rendu or 'non renseigne')[:200]}"
                    ),
                    panne=panne, intervention=intervention
                )
        elif nouveau_statut == 'annulee':
            if panne:
                panne.statut = 'declaree'
                panne.save(update_fields=['statut', 'updated_at'])
                if equipement:
                    pannes_ouvertes = Panne.objects.filter(
                        equipement=equipement,
                        statut__in=['declaree', 'affectee', 'en_cours']
                    ).exclude(id=panne.id).exists()
                    if not pannes_ouvertes and equipement.statut == 'en_maintenance':
                        equipement.statut = 'en_service'
                        equipement.save(update_fields=['statut', 'updated_at'])
            Historique.objects.create(
                equipement=equipement, panne=panne, intervention=intervention,
                acteur=acteur, action='annulation',
                ancien_statut=ancien_statut, nouveau_statut='annulee',
                commentaire=f'Intervention {intervention.reference} annulee par {acteur.get_full_name()}.'
            )

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        if not user or not user.is_authenticated:
            return queryset
        if user.is_technicien():
            queryset = queryset.filter(technicien=user)
        elif user.is_utilisateur():
            queryset = queryset.filter(panne__declarant=user)
        return queryset

    @action(detail=True, methods=['post'])
    def demarrer(self, request, pk=None):
        if not request.user.is_technicien():
            return Response({'error': 'Technicien uniquement.'}, status=status.HTTP_403_FORBIDDEN)
        try:
            intervention = self.get_object()
            if intervention.technicien_id != request.user.id:
                return Response({'error': 'Vous ne pouvez pas demarrer cette intervention.'}, status=status.HTTP_403_FORBIDDEN)
            if intervention.statut != 'affectee':
                return Response({'error': 'L intervention doit etre en statut affectee pour demarrer.'}, status=status.HTTP_400_BAD_REQUEST)
            ancien_statut = intervention.statut
            with transaction.atomic():
                intervention.statut = 'en_cours'
                intervention.date_debut = timezone.now()
                intervention.save()
                panne = intervention.panne
                panne.statut = 'en_cours'
                panne.save()
                equipement = panne.equipement
                equipement.statut = 'en_maintenance'
                equipement.save()
                Historique.objects.create(
                    equipement=equipement, panne=panne, intervention=intervention,
                    acteur=request.user, action='demarrage',
                    ancien_statut=ancien_statut, nouveau_statut='en_cours',
                    commentaire=f'Intervention {intervention.reference} demarree par {request.user.get_full_name()}.'
                )
            return Response({'message': 'Intervention demarree.'}, status=status.HTTP_200_OK)
        except Intervention.DoesNotExist:
            return Response({'error': 'Intervention introuvable.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'])
    def mettre_en_attente(self, request, pk=None):
        if not request.user.is_technicien():
            return Response({'error': 'Technicien uniquement.'}, status=status.HTTP_403_FORBIDDEN)
        try:
            intervention = self.get_object()
            if intervention.technicien_id != request.user.id:
                return Response({'error': 'Vous ne pouvez pas mettre cette intervention en attente.'}, status=status.HTTP_403_FORBIDDEN)
            if intervention.statut != 'en_cours':
                return Response({'error': 'L intervention doit etre en cours pour etre mise en attente.'}, status=status.HTTP_400_BAD_REQUEST)
            ancien_statut = intervention.statut
            with transaction.atomic():
                intervention.statut = 'en_attente_piece'
                intervention.save()
                panne = intervention.panne
                Historique.objects.create(
                    equipement=panne.equipement, panne=panne, intervention=intervention,
                    acteur=request.user, action='attente_piece',
                    ancien_statut=ancien_statut, nouveau_statut='en_attente_piece',
                    commentaire=f'Intervention {intervention.reference} en attente de piece.'
                )
            return Response({'message': 'Intervention mise en attente.'}, status=status.HTTP_200_OK)
        except Intervention.DoesNotExist:
            return Response({'error': 'Intervention introuvable.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'])
    def reprendre(self, request, pk=None):
        if not request.user.is_technicien():
            return Response({'error': 'Technicien uniquement.'}, status=status.HTTP_403_FORBIDDEN)
        try:
            intervention = self.get_object()
            if intervention.technicien_id != request.user.id:
                return Response({'error': 'Vous ne pouvez pas reprendre cette intervention.'}, status=status.HTTP_403_FORBIDDEN)
            if intervention.statut != 'en_attente_piece':
                return Response({'error': 'L intervention doit etre en attente de piece pour etre reprise.'}, status=status.HTTP_400_BAD_REQUEST)
            ancien_statut = intervention.statut
            with transaction.atomic():
                intervention.statut = 'en_cours'
                intervention.save()
                panne = intervention.panne
                panne.statut = 'en_cours'
                panne.save()
                Historique.objects.create(
                    equipement=panne.equipement, panne=panne, intervention=intervention,
                    acteur=request.user, action='reprise',
                    ancien_statut=ancien_statut, nouveau_statut='en_cours',
                    commentaire=f'Intervention {intervention.reference} reprise par {request.user.get_full_name()}.'
                )
            return Response({'message': 'Intervention reprise.'}, status=status.HTTP_200_OK)
        except Intervention.DoesNotExist:
            return Response({'error': 'Intervention introuvable.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'])
    def terminer(self, request, pk=None):
        if not request.user.is_technicien():
            return Response({'error': 'Technicien uniquement.'}, status=status.HTTP_403_FORBIDDEN)
        try:
            intervention = self.get_object()
            if intervention.technicien_id != request.user.id:
                return Response({'error': 'Vous ne pouvez pas terminer cette intervention.'}, status=status.HTTP_403_FORBIDDEN)
            if intervention.statut not in ['en_cours', 'en_attente_piece']:
                return Response({'error': 'Peut terminer seulement en cours ou en attente.'}, status=status.HTTP_400_BAD_REQUEST)
            ancien_statut_intervention = intervention.statut
            with transaction.atomic():
                intervention.date_resolution = timezone.now()
                intervention.statut = 'terminee'
                intervention.save()
                panne = intervention.panne
                if panne:
                    panne.statut = 'resolue'
                    panne.resolved_at = timezone.now()
                    panne.save()
                    equipement = panne.equipement
                    pannes_ouvertes = Panne.objects.filter(
                        equipement=equipement,
                        statut__in=['declaree', 'affectee', 'en_cours']
                    ).exclude(id=panne.id).exists()
                    if not pannes_ouvertes and equipement.statut != 'hors_service':
                        equipement.statut = 'en_service'
                        equipement.save()
                Historique.objects.create(
                    equipement=intervention.panne.equipement, panne=intervention.panne,
                    intervention=intervention, action='resolution', acteur=request.user,
                    ancien_statut=ancien_statut_intervention, nouveau_statut='terminee',
                    commentaire=f'Intervention {intervention.reference} terminee par {request.user.get_full_name()}.'
                )
                destinataires = set(
                    User.objects.filter(
                        role__in=['admin', 'responsable_salle'], is_active=True
                    )
                )
                if panne and panne.declarant_id:
                    destinataires.add(panne.declarant)
                for destinataire in destinataires:
                    Notification.objects.create(
                        destinataire=destinataire, type='resolution',
                        titre='Intervention terminee - rapport disponible',
                        message=(
                            f"L'intervention {intervention.reference} est terminee. "
                            f"Rapport: {(intervention.compte_rendu or 'non renseigne')[:200]}"
                        ),
                        panne=panne, intervention=intervention
                    )
            return Response({'message': 'Intervention terminee.'}, status=status.HTTP_200_OK)
        except Intervention.DoesNotExist:
            return Response({'error': 'Intervention introuvable.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'])
    def annuler(self, request, pk=None):
        user = request.user
        if not user.is_admin():
            return Response({'error': 'Admin uniquement.'}, status=status.HTTP_403_FORBIDDEN)
        try:
            intervention = self.get_object()
            if intervention.statut == 'annulee':
                return Response({'error': 'Intervention deja annulee.'}, status=status.HTTP_400_BAD_REQUEST)
            ancien_statut = intervention.statut
            with transaction.atomic():
                intervention.statut = 'annulee'
                intervention.save()
                if intervention.panne:
                    panne = intervention.panne
                    panne.statut = 'declaree'
                    panne.save()
                    equipement = panne.equipement
                    pannes_ouvertes = Panne.objects.filter(
                        equipement=equipement,
                        statut__in=['declaree', 'affectee', 'en_cours']
                    ).exclude(id=panne.id).exists()
                    if not pannes_ouvertes and equipement.statut == 'en_maintenance':
                        equipement.statut = 'en_service'
                        equipement.save()
                Historique.objects.create(
                    equipement=intervention.panne.equipement, panne=intervention.panne,
                    intervention=intervention, action='annulation', acteur=user,
                    ancien_statut=ancien_statut, nouveau_statut='annulee',
                    commentaire=f'Intervention {intervention.reference} annulee par {user.get_full_name()}.'
                )
            return Response({'message': 'Intervention annulee.'}, status=status.HTTP_200_OK)
        except Intervention.DoesNotExist:
            return Response({'error': 'Intervention introuvable.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['get'])
    def historique(self, request, pk=None):
        try:
            intervention = self.get_object()
            historique = intervention.historique.all().order_by('-date_action')
            serializer = HistoriqueSerializer(historique, many=True)
            return Response(serializer.data)
        except Intervention.DoesNotExist:
            return Response({'error': 'Intervention introuvable.'}, status=status.HTTP_404_NOT_FOUND)


class HistoriqueViewSet(viewsets.ReadOnlyModelViewSet):
    """Historique des evenements (lecture seule). Accessible uniquement aux utilisateurs authentifies."""

    serializer_class = HistoriqueSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Historique.objects.select_related('acteur', 'equipement').order_by('-date_action')
        equipement_id = self.request.query_params.get('equipement')
        panne_id = self.request.query_params.get('panne')
        intervention_id = self.request.query_params.get('intervention')
        user = self.request.user

        # Filtrage par perimetre selon le role
        if user.is_utilisateur():
            queryset = queryset.filter(panne__declarant=user)
        elif user.is_technicien():
            queryset = queryset.filter(intervention__technicien=user)

        if equipement_id:
            queryset = queryset.filter(equipement_id=equipement_id)
        if panne_id:
            queryset = queryset.filter(panne_id=panne_id)
        if intervention_id:
            queryset = queryset.filter(intervention_id=intervention_id)
        return queryset