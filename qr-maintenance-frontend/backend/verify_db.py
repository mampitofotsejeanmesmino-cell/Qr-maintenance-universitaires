import os

import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")
django.setup()

from django.contrib.auth import get_user_model
from apps.inventory.models import Equipement, Salle, Categorie
from apps.maintenance.models import Panne, Intervention

User = get_user_model()

print("=" * 60)
print("VERIFICATION BACKEND + POSTGRESQL 16")
print("=" * 60)

print("\n1. UTILISATEURS")
users = User.objects.all()
print(f"   Total: {users.count()}")
for u in users:
    print(f"   - {u.email} | {u.role} | actif={u.is_active}")

strick = User.objects.filter(username='Strick').first()
if strick:
    print(f"\n2. COMPTE STRICK: TROUVE")
    print(f"   Email: {strick.email}")
    print(f"   Mot de passe 'admin123' valide: {strick.check_password('admin123')}")
else:
    print("\n2. COMPTE STRICK: NON TROUVE")

print(f"\n3. SALLES: {Salle.objects.count()}")
print(f"4. CATEGORIES: {Categorie.objects.count()}")
print(f"5. EQUIPEMENTS: {Equipement.objects.count()}")
print(f"6. PANNES: {Panne.objects.count()}")
print(f"7. INTERVENTIONS: {Intervention.objects.count()}")

print("\n" + "=" * 60)
print("BACKEND CONNECTE A POSTGRESQL 16 : OK")
print("=" * 60)