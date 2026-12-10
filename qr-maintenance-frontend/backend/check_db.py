import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')

django.setup()

from django.db import connection

cursor = connection.cursor()
cursor.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name;")
tables = cursor.fetchall()
print('=== Tables dans la base PostgreSQL ===')
for t in tables:
    print('  -', t[0])
cursor.close()

# Test de lecture des donnees sur chaque table Django
from apps.inventory.models import Equipement, Salle, Categorie
from apps.maintenance.models import Panne, Intervention
from apps.accounts.models import User
from apps.notifications.models import Notification

print('\n=== Comptes ===')
print('  Utilisateurs:', User.objects.count())
for u in User.objects.all()[:5]:
    print('   -', u.email, '(', u.role, ')')

print('\n=== Salles ===')
print('  Salles:', Salle.objects.count())
for s in Salle.objects.all():
    print('   -', s.nom, '(', s.batiment, ')')

print('\n=== Categories ===')
print('  Categories:', Categorie.objects.count())
for c in Categorie.objects.all():
    print('   -', c.nom)

print('\n=== Equipements ===')
print('  Equipements:', Equipement.objects.count())
for e in Equipement.objects.all()[:5]:
    print('   -', e.code_inventaire, '-', e.nom, '(', e.statut, ')')

print('\n=== Pannes ===')
print('  Pannes:', Panne.objects.count())
for p in Panne.objects.all()[:5]:
    print('   -', p.reference, '-', p.titre, '(', p.statut, ')')

print('\n=== Interventions ===')
print('  Interventions:', Intervention.objects.count())
for i in Intervention.objects.all()[:5]:
    print('   -', i.reference, '-', i.statut)

print('\n=== Notifications ===')
print('  Notifications:', Notification.objects.count())

print('\n=== CONNEXION POSTGRESQL 16 VALIDEE ===')