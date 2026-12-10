from django.db.models import Count, Q, Avg, F, ExpressionWrapper, DurationField
from django.db.models.functions import TruncMonth
from django.utils import timezone
from datetime import timedelta
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsAdmin
from apps.accounts.models import User
from apps.inventory.models import Equipement, Salle, Categorie
from apps.maintenance.models import Panne, Intervention


class DashboardView(APIView):
    """Tableau de bord avec données adaptees au role."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        now = timezone.now()
        six_months_ago = now - timedelta(days=180)

        # Base queryset filtre par role
        if user.is_admin():
            equipements = Equipement.objects.filter(is_archived=False)
            pannes = Panne.objects.all()
            interventions = Intervention.objects.all()
            salles = Salle.objects.filter(is_archived=False)
        elif user.is_responsable_salle():
            salle_id = getattr(user, 'salle_id', None)
            if not salle_id:
                return Response({'message': 'Aucune salle assignee.'}, status=200)
            equipements = Equipement.objects.filter(is_archived=False, salle_id=salle_id)
            pannes = Panne.objects.filter(equipement__salle_id=salle_id)
            interventions = Intervention.objects.filter(panne__equipement__salle_id=salle_id)
            salles = Salle.objects.filter(id=salle_id, is_archived=False)
        elif user.is_technicien():
            interventions = Intervention.objects.filter(technicien=user)
            pannes = Panne.objects.filter(technicien=user)
            equipements = Equipement.objects.filter(
                is_archived=False,
                id__in=interventions.values_list('panne__equipement_id', flat=True)
            )
            salles = Salle.objects.filter(is_archived=False).distinct()
        else:  # utilisateur
            pannes = Panne.objects.filter(declarant=user)
            interventions = Intervention.objects.filter(panne__declarant=user)
            equipements = Equipement.objects.filter(
                is_archived=False,
                id__in=pannes.values_list('equipement_id', flat=True)
            )
            salles = Salle.objects.filter(is_archived=False).distinct()

        # Indicateurs de base
        total_equipements = equipements.count()
        equipements_en_panne = equipements.filter(statut='en_panne').count()
        equipements_en_maintenance = equipements.filter(statut='en_maintenance').count()
        equipements_hors_service = equipements.filter(statut='hors_service').count()
        equipements_en_service = equipements.filter(statut='en_service').count()

        pannes_ouvertes = pannes.filter(statut__in=['declaree', 'affectee', 'en_cours']).count()
        pannes_resolues = pannes.filter(statut='resolue').count()
        pannes_cloturees = pannes.filter(statut='cloturee').count()

        interventions_en_cours = interventions.filter(statut__in=['affectee', 'en_cours', 'en_attente_piece']).count()
        interventions_terminees = interventions.filter(statut='terminee').count()

        # Pannes recientes (10 dernieres)
        pannes_recentes = pannes.select_related('equipement', 'technicien').order_by('-date_declaration')[:10]
        pannes_recentes_data = [
            {
                'reference': p.reference,
                'titre': p.titre,
                'equipement': p.equipement.nom,
                'statut': p.statut,
                'date_declaration': p.date_declaration,
            }
            for p in pannes_recentes
        ]

        # Pannes par mois (6 derniers mois)
        pannes_par_mois = (
            pannes.filter(date_declaration__gte=six_months_ago)
            .annotate(mois=TruncMonth('date_declaration'))
            .values('mois')
            .annotate(count=Count('id'))
            .order_by('mois')
        )

        # Pannes par salle
        pannes_par_salle = (
            pannes.values('equipement__salle__nom')
            .annotate(count=Count('id'))
            .order_by('-count')[:6]
        )

        return Response({
            'equipements': {
                'total': total_equipements,
                'en_service': equipements_en_service,
                'en_panne': equipements_en_panne,
                'en_maintenance': equipements_en_maintenance,
                'hors_service': equipements_hors_service,
            },
            'pannes': {
                'total': pannes.count(),
                'ouvertes': pannes_ouvertes,
                'resolues': pannes_resolues,
                'cloturees': pannes_cloturees,
            },
            'interventions': {
                'total': interventions.count(),
                'en_cours': interventions_en_cours,
                'terminees': interventions_terminees,
            },
            'pannes_recentes': pannes_recentes_data,
            'pannes_par_mois': list(pannes_par_mois),
            'pannes_par_salle': [
                {'salle': p['equipement__salle__nom'] or 'Non affectee', 'count': p['count']}
                for p in pannes_par_salle
            ],
        })


class StatistiqueView(APIView):
    """Statistiques globales - Admin uniquement."""
    permission_classes = [IsAdmin]

    def get(self, request):
        date_debut = request.query_params.get('date_debut')
        date_fin = request.query_params.get('date_fin')
        salle_id = request.query_params.get('salle')
        categorie_id = request.query_params.get('categorie')

        now = timezone.now()
        if not date_debut:
            date_debut = (now - timedelta(days=180)).date()
        if not date_fin:
            date_fin = now.date()

        pannes = Panne.objects.all()
        interventions = Intervention.objects.all()
        equipements = Equipement.objects.filter(is_archived=False)

        # Filtres
        if date_debut:
            pannes = pannes.filter(date_declaration__date__gte=date_debut)
            interventions = interventions.filter(date_affectation__date__gte=date_debut)
        if date_fin:
            pannes = pannes.filter(date_declaration__date__lte=date_fin)
            interventions = interventions.filter(date_affectation__date__lte=date_fin)
        if salle_id:
            pannes = pannes.filter(equipement__salle_id=salle_id)
            interventions = interventions.filter(panne__equipement__salle_id=salle_id)
            equipements = equipements.filter(salle_id=salle_id)
        if categorie_id:
            pannes = pannes.filter(equipement__categorie_id=categorie_id)
            interventions = interventions.filter(panne__equipement__categorie_id=categorie_id)
            equipements = equipements.filter(categorie_id=categorie_id)

        pannes_par_mois = list(
            pannes.filter(date_declaration__gte=now - timedelta(days=180))
            .annotate(mois=TruncMonth('date_declaration'))
            .values('mois')
            .annotate(count=Count('id'))
            .order_by('mois')
        )

        total_pannes = pannes.count()
        pannes_resolues_cloturees = pannes.filter(statut__in=['resolue', 'cloturee']).count()

        # MTTR (délai moyen de résolution)
        delais = []
        for p in pannes.filter(statut='resolue', resolved_at__isnull=False):
            delta = (p.resolved_at - p.date_declaration).total_seconds() / 3600
            delais.append(delta)
        mttr = round(sum(delais) / len(delais), 2) if delais else None

        # Taux de résolution
        taux_resolution = round((pannes_resolues_cloturees / total_pannes) * 100, 2) if total_pannes > 0 else None

        # Pannes par priorite
        pannes_par_priorite = list(
            pannes.values('priorite')
            .annotate(count=Count('id'))
            .order_by('-count')
        )

        # Pannes par categorie
        pannes_par_categorie = list(
            pannes.values('equipement__categorie__nom')
            .annotate(count=Count('id'))
            .order_by('-count')
        )

        # Equipements les plus defaillants
        equipements_defaillants = list(
            pannes.values('equipement__nom', 'equipement__code_inventaire')
            .annotate(count=Count('id'))
            .order_by('-count')[:10]
        )

        # Interventions par technicien
        interventions_par_technicien = list(
            interventions.values('technicien__first_name', 'technicien__last_name')
            .annotate(count=Count('id'), terminees=Count('id', filter=Q(statut='terminee')))
            .order_by('-count')
        )

        return Response({
            'periode': {'date_debut': str(date_debut), 'date_fin': str(date_fin)},
            'total_equipements': equipements.count(),
            'total_pannes': total_pannes,
            'pannes_ouvertes': pannes.filter(statut__in=['declaree', 'affectee', 'en_cours']).count(),
            'pannes_resolues': pannes.filter(statut='resolue').count(),
            'pannes_cloturees': pannes.filter(statut='cloturee').count(),
            'taux_resolution': taux_resolution,
            'mttr_heures': mttr,
            'interventions_total': interventions.count(),
            'interventions_en_cours': interventions.filter(statut__in=['affectee', 'en_cours', 'en_attente_piece']).count(),
            'interventions_terminees': interventions.filter(statut='terminee').count(),
            'pannes_par_mois': pannes_par_mois,
            'pannes_par_priorite': pannes_par_priorite,
            'pannes_par_categorie': [
                {'nom': p['equipement__categorie__nom'] or 'Non classe', 'valeur': p['count']}
                for p in pannes_par_categorie
            ],
            'equipements_les_plus_defaillants': equipements_defaillants,
            'interventions_par_technicien': [
                {
                    'technicien': f"{i['technicien__first_name']} {i['technicien__last_name']}".strip(),
                    'interventions': i['count'],
                    'terminees': i['terminees'],
                }
                for i in interventions_par_technicien
            ],
        })

from rest_framework import status
from .models import Parametre
from rest_framework import serializers


class ParametreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Parametre
        fields = ['cle', 'valeur', 'valeur_booleenne']


class ParametreListView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        parametres = Parametre.objects.all()
        serializer = ParametreSerializer(parametres, many=True)
        return Response(serializer.data)

    def patch(self, request):
        for cle, valeur in request.data.items():
            if isinstance(valeur, bool):
                Parametre.set(cle, valeur_booleenne=valeur)
            else:
                Parametre.set(cle, valeur=str(valeur))
        return Response({'message': 'Paramètres mis à jour.'})


class ParametreDetailView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request, cle):
        valeur = Parametre.get(cle)
        return Response({'cle': cle, 'valeur': valeur})

    def patch(self, request, cle):
        valeur = request.data.get('valeur')
        valeur_bool = request.data.get('valeur_booleenne')
        Parametre.set(cle, valeur=valeur, valeur_booleenne=valeur_bool)
        return Response({'message': f'Paramètre {cle} mis à jour.'})
