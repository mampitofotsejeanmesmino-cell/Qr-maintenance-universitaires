from django.contrib.auth import get_user_model
from apps.inventory.models import Equipement, Salle, Categorie
from apps.maintenance.models import Panne, Intervention

User = get_user_model()

print("=" * 60)
print("VERIFICATION DONNEES DEMONSTRATION - POSTGRESQL 16")
print("=" * 60)

print(f"\n1. UTILISATEURS: {User.objects.count()}")
for u in User.objects.all().order_by('role', 'email'):
    print(f"   - {u.email} | {u.role} | actif={u.is_active}")

print(f"\n2. SALLES: {Salle.objects.count()}")
for s in Salle.objects.all():
    print(f"   - {s.nom} | {s.batiment} | {s.etage}")

print(f"\n3. CATEGORIES: {Categorie.objects.count()}")
for c in Categorie.objects.all():
    print(f"   - {c.nom}")

print(f"\n4. EQUIPEMENTS: {Equipement.objects.count()}")
for e in Equipement.objects.all():
    print(f"   - {e.code_inventaire} | {e.nom} | {e.statut} | salle={e.salle.nom}")

print(f"\n5. PANNES: {Panne.objects.count()}")
for p in Panne.objects.all():
    print(f"   - {p.reference} | {p.titre} | {p.statut} | priorite={p.priorite} | equipement={p.equipement.code_inventaire}")

print(f"\n6. INTERVENTIONS: {Intervention.objects.count()}")
for i in Intervention.objects.all():
    print(f"   - {i.reference} | {i.statut} | technicien={i.technicien.email if i.technicien else 'N/A'}")

print("\n" + "=" * 60)
print("SEED DEMO TERMINE - POSTGRESQL 16 PEUPLE")
print("=" * 60)