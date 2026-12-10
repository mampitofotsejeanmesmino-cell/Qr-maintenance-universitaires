from django.core.management.base import BaseCommand
from django.db import transaction
from apps.accounts.models import User
from apps.inventory.models import Salle, Categorie, Equipement
from apps.maintenance.models import Panne, Intervention
from django.utils import timezone
from datetime import timedelta


class Command(BaseCommand):
    help = "Crée des données de démonstration idempotentes."

    def handle(self, *args, **options):
        with transaction.atomic():
            salle1, _ = Salle.objects.get_or_create(
                nom='Salle Informatique 01',
                defaults={'batiment': 'Bâtiment A', 'etage': 'Rez-de-chaussée', 'type_salle': 'informatique'}
            )
            salle2, _ = Salle.objects.get_or_create(
                nom='Salle Informatique 02',
                defaults={'batiment': 'Bâtiment A', 'etage': '1er étage', 'type_salle': 'informatique'}
            )
            salle3, _ = Salle.objects.get_or_create(
                nom='Laboratoire Réseaux',
                defaults={'batiment': 'Bâtiment B', 'etage': '2e étage', 'type_salle': 'laboratoire'}
            )
            salle4, _ = Salle.objects.get_or_create(
                nom='Administration',
                defaults={'batiment': 'Bâtiment A', 'etage': 'Rez-de-chaussée', 'type_salle': 'administrative'}
            )

            cat_info, _ = Categorie.objects.get_or_create(
                nom='Ordinateur',
                defaults={'description': 'Postes fixes et portables'}
            )
            cat_video, _ = Categorie.objects.get_or_create(
                nom='Vidéoprojecteur',
                defaults={'description': 'Projecteurs de salle'}
            )
            cat_imprimante, _ = Categorie.objects.get_or_create(
                nom='Imprimante',
                defaults={'description': 'Imprimantes réseau'}
            )
            cat_onduleur, _ = Categorie.objects.get_or_create(
                nom='Onduleur',
                defaults={'description': 'Onduleurs et alimentation'}
            )

            resp_salle1, _ = User.objects.get_or_create(
                email='fatou.bah@univ.fr',
                defaults={
                    'username': 'fatou.bah', 'first_name': 'Fatou', 'last_name': 'Bah',
                    'role': 'responsable_salle', 'salle': salle1,
                    'telephone': '06 51 08 77 12', 'is_active': True,
                }
            )
            technicien1, _ = User.objects.get_or_create(
                email='moussa.traore@univ.fr',
                defaults={
                    'username': 'moussa.traore', 'first_name': 'Moussa', 'last_name': 'Traoré',
                    'role': 'technicien', 'telephone': '06 22 33 44 55', 'is_active': True,
                }
            )
            utilisateur1, _ = User.objects.get_or_create(
                email='ibrahima.keita@univ.fr',
                defaults={
                    'username': 'ibrahima.keita', 'first_name': 'Ibrahima', 'last_name': 'Keita',
                    'role': 'utilisateur', 'telephone': '06 88 12 34 56', 'is_active': True,
                }
            )
            admin, _ = User.objects.get_or_create(
                email='aicha.diallo@univ.fr',
                defaults={
                    'username': 'aicha.diallo', 'first_name': 'Aïcha', 'last_name': 'Diallo',
                    'role': 'admin', 'telephone': '06 12 45 78 90', 'is_active': True,
                    'is_staff': True, 'is_superuser': True,
                }
            )

            for u in [resp_salle1, technicien1, utilisateur1, admin]:
                u.set_password('demo1234')
                u.save()

            eq1, _ = Equipement.objects.get_or_create(
                code_inventaire='PC-INFO-001',
                defaults={'nom': 'HP ProDesk 400', 'categorie': cat_info, 'salle': salle1,
                          'marque': 'HP', 'modele': 'ProDesk 400', 'numero_serie': 'HP400-001',
                          'statut': 'en_service', 'created_by': admin}
            )
            eq2, _ = Equipement.objects.get_or_create(
                code_inventaire='PC-INFO-015',
                defaults={'nom': 'Dell OptiPlex 7090', 'categorie': cat_info, 'salle': salle1,
                          'marque': 'Dell', 'modele': 'OptiPlex 7090', 'numero_serie': 'DELL7090-015',
                          'statut': 'en_panne', 'created_by': admin}
            )

            panne1, created = Panne.objects.get_or_create(
                reference='PAN-DEMO-001',
                defaults={'equipement': eq2, 'declarant': utilisateur1,
                          'titre': 'Démarrage impossible', 'description': 'Le poste ne démarre plus.',
                          'priorite': 'critique', 'statut': 'en_cours', 'technicien': technicien1}
            )
            if created:
                Intervention.objects.get_or_create(
                    panne=panne1,
                    defaults={'reference': 'INT-DEMO-001', 'technicien': technicien1, 'assigned_by': admin,
                              'statut': 'en_cours', 'date_debut': timezone.now() - timedelta(days=1),
                              'diagnostic': 'Alimentation défectueuse.', 'compte_rendu': ''}
                )

            self.stdout.write(self.style.SUCCESS('Données de démonstration créées avec succès.'))