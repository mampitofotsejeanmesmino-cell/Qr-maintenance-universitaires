from rest_framework import viewsets, status, permissions
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Count

from .models import Salle, Categorie, Equipement
from .serializers import (
    SalleSerializer,
    CategorieSerializer,
    EquipementListSerializer,
    EquipementDetailSerializer,
    EquipementCreateSerializer,
    EquipementUpdateSerializer,
)
from apps.accounts.permissions import IsAdmin, IsResponsableSalle
from apps.maintenance.models import Panne, Intervention, Historique
from apps.maintenance.serializers import PanneListSerializer, InterventionListSerializer, HistoriqueSerializer


class SalleViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour la gestion des salles.
    Admin uniquement.
    """
    queryset = Salle.objects.filter(is_archived=False)
    serializer_class = SalleSerializer
    search_fields = ['nom', 'batiment', 'type_salle']

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdmin()]
        return [permissions.AllowAny()]


class CategorieViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour la gestion des catégories.
    Admin uniquement.
    """
    queryset = Categorie.objects.filter(is_archived=False)
    serializer_class = CategorieSerializer
    search_fields = ['nom', 'description']

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdmin()]
        return [permissions.AllowAny()]


class EquipementViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour la gestion des équipements.
    Admin et responsable de salle.
    """
    queryset = Equipement.objects.filter(is_archived=False)
    filterset_fields = ['categorie', 'salle', 'statut']
    search_fields = ['code_inventaire', 'nom', 'marque', 'modele', 'numero_serie']
    ordering_fields = ['code_inventaire', 'nom', 'created_at']

    def get_serializer_class(self):
        if self.action == 'create':
            return EquipementCreateSerializer
        if self.action in ['update', 'partial_update']:
            return EquipementUpdateSerializer
        if self.action == 'retrieve':
            return EquipementDetailSerializer
        return EquipementListSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdmin()]
        return [permissions.AllowAny()]

    @action(detail=True, methods=['get'])
    def qr_code(self, request, pk=None):
        equipement = self.get_object()
        return Response({
            'qr_url': equipement.qr_url
        })

    @action(detail=True, methods=['get'])
    def etiquette(self, request, pk=None):
        equipement = self.get_object()
        return Response({
            'qr_url': equipement.qr_url,
            'code_inventaire': equipement.code_inventaire,
            'nom': equipement.nom
        })

    @action(detail=True, methods=['get'])
    def panes(self, request, pk=None):
        equipement = self.get_object()
        from apps.maintenance.models import Panne
        panes = Panne.objects.filter(equipement=equipement, statut__in=['declaree', 'affectee', 'en_cours'])
        serializer = PanneListSerializer(panes, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def interventions(self, request, pk=None):
        equipement = self.get_object()
        interventions = Intervention.objects.filter(panne__equipement=equipement)
        serializer = InterventionListSerializer(interventions, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def historique(self, request, pk=None):
        equipement = self.get_object()
        historique = equipement.historique.all()
        serializer = HistoriqueSerializer(historique, many=True)
        return Response(serializer.data)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
