import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')
django.setup()

from django.contrib.auth import get_user_model
from apps.inventory.models import Equipement, Salle, Categorie
from apps.maintenance.models import Panne, Intervention

User = get_user_model()

print("=" * 60)
print("TEST DE CONNEXION POSTGRESQL 16 + DJANGO")
print("=" * 60)

# 1. Utilisateurs
print("\n1. UTILISATEURS")
users = User.objects.all()
print(f"   Total: {users.count()}")
for u in users:
    print(f"   - {u.email} | {u.role} | actif={u.is_active} | staff={u.is_staff}")

# 2. Vérifier Strick
print("\n2. COMPTE STRICK")
try:
    strick = User.objects.get(username='Strick')
    print(f"   Trouve: {strick.email} | role={strick.role} | password_hache={strick.password[:20]}...")
    print(f"   Verification mot de passe 'admin123': {strick.check_password('admin123')}")
except User.DoesNotExist:
    print("   ERREUR: Compte Strick non trouve!")

# 3. Salles
print("\n3. SALLES")
salles = Salle.objects.all()
print(f"   Total: {salles.count()}")
for s in salles:
    print(f"   - {s.nom} ({s.batiment})")

# 4. Categories
print("\n4. CATEGORIES")
cats = Categorie.objects.all()
print(f"   Total: {cats.count()}")
for c in cats:
    print(f"   - {c.nom}")

# 5. Equipements
print("\n5. EQUIPEMENTS")
eqs = Equipement.objects.all()
print(f"   Total: {eqs.count()}")
for e in eqs:
    print(f"   - {e.code_inventaire} | {e.nom} | {e.statut} | QR: {e.public_id}")

# 6. Pannes
print("\n6. PANNES")
pannes = Panne.objects.all()
print(f"   Total: {pannes.count()}")
for p in pannes:
    print(f"   - {p.reference} | {p.titre} | {p.statut} | priorite={p.priorite}")

# 7. Interventions
print("\n7. INTERVENTIONS")
inters = Intervention.objects.all()
print(f"   Total: {inters.count()}")
for i in inters:
    print(f"   - {i.reference} | {i.statut}")

print("\n" + "=" * 60)
print("CONNEXION POSTGRESQL 16 + DJANGO : FONCTIONNELLE")
print("=" * 60)