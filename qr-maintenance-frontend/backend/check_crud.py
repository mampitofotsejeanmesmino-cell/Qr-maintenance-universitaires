import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')
django.setup()

from django.contrib.auth import get_user_model
from apps.inventory.models import Equipement, Salle, Categorie
from apps.maintenance.models import Panne, Intervention
from django.utils import timezone

User = get_user_model()

print("=" * 60)
print("TEST CRUD SUR POSTGRESQL 16")
print("=" * 60)

# 1. Creer une salle
print("\n1. CREATION SALLE")
salle, created = Salle.objects.get_or_create(
    nom='Salle Informatique 01',
    defaults={'batiment': 'Bâtiment A', 'etage': 'Rez-de-chaussée', 'type_salle': 'informatique'}
)
print(f"   Salle: {salle.nom} (id={salle.id}, cree={created})")

# 2. Creer une categorie
print("\n2. CREATION CATEGORIE")
categorie, created = Categorie.objects.get_or_create(
    nom='Ordinateur',
    defaults={'description': 'Postes fixes et portables'}
)
print(f"   Categorie: {categorie.nom} (id={categorie.id}, cree={created})")

# 3. Recuperer Strick comme createur
strick = User.objects.get(username='Strick')

# 4. Creer un equipement
print("\n3. CREATION EQUIPEMENT")
equipement, created = Equipement.objects.get_or_create(
    code_inventaire='PC-INFO-001',
    defaults={
        'nom': 'HP ProDesk 400',
        'categorie': categorie,
        'salle': salle,
        'marque': 'HP',
        'modele': 'ProDesk 400',
        'numero_serie': 'HP400-001',
        'statut': 'en_service',
        'created_by': strick,
    }
)
print(f"   Equipement: {equipement.code_inventaire} - {equipement.nom}")
print(f"   Statut: {equipement.statut}")
print(f"   public_id (QR): {equipement.public_id}")
print(f"   URL QR: {equipement.qr_url}")

# 5. Creer une panne
print("\n4. CREATION PANNE")
utilisateur = User.objects.create_user(
    email='test@univ.fr',
    username='test',
    password='demo1234',
    first_name='Test',
    last_name='User',
    role='utilisateur',
    is_active=True,
)

panne, created = Panne.objects.get_or_create(
    reference='PAN-TEST-001',
    defaults={
        'equipement': equipement,
        'declarant': utilisateur,
        'titre': 'Ecran noir au demarrage',
        'description': 'Le poste ne demarre plus.',
        'priorite': 'critique',
        'statut': 'declaree',
    }
)
print(f"   Panne: {panne.reference} - {panne.titre}")
print(f"   Statut: {panne.statut}")
print(f"   Equipement: {panne.equipement.nom}")

# 6. Creer une intervention
print("\n5. CREATION INTERVENTION")
technicien = User.objects.create_user(
    email='tech@univ.fr',
    username='tech',
    password='demo1234',
    first_name='Tech',
    last_name='User',
    role='technicien',
    is_active=True,
)

intervention, created = Intervention.objects.get_or_create(
    panne=panne,
    defaults={
        'reference': 'INT-TEST-001',
        'technicien': technicien,
        'assigned_by': strick,
        'statut': 'affectee',
    }
)
print(f"   Intervention: {intervention.reference}")
print(f"   Statut: {intervention.statut}")
print(f"   Technicien: {intervention.technicien.email}")

# 7. Verification lecture
print("\n6. VERIFICATION LECTURE DEPUIS POSTGRESQL")
print(f"   Salles: {Salle.objects.count()}")
print(f"   Categories: {Categorie.objects.count()}")
print(f"   Equipements: {Equipement.objects.count()}")
print(f"   Pannes: {Panne.objects.count()}")
print(f"   Interventions: {Intervention.objects.count()}")
print(f"   Utilisateurs: {User.objects.count()}")

# 8. Test filtres par role
print("\n7. TEST FILTRES PAR ROLE")
pannes_tech = Panne.objects.filter(technicien=technicien)
print(f"   Pannes du technicien {technicien.email}: {pannes_tech.count()}")
pannes_user = Panne.objects.filter(declarant=utilisateur)
print(f"   Pannes de {utilisateur.email}: {pannes_user.count()}")

print("\n" + "=" * 60)
print("CRUD POSTGRESQL 16 : FONCTIONNEL")
print("=" * 60)