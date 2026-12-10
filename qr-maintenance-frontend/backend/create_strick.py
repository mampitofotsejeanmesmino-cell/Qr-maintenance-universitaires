import os
import django
import sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')

django.setup()

from django.contrib.auth import get_user_model
from django.conf import settings

User = get_user_model()

username = getattr(settings, 'BOOTSTRAP_ADMIN_USERNAME', 'Strick')
email = getattr(settings, 'BOOTSTRAP_ADMIN_EMAIL', 'strick@universite.local')
password = getattr(settings, 'BOOTSTRAP_ADMIN_PASSWORD', 'admin123')
first_name = getattr(settings, 'BOOTSTRAP_ADMIN_FIRST_NAME', 'Strick')
allow_demo = getattr(settings, 'ALLOW_DEMO_ADMIN_PASSWORD', True)

# Vérifier si existe déjà
existing = User.objects.filter(username=username).first()
if existing:
    if existing.is_active:
        print(f"Compte '{username}' existe déjà et est actif.")
    else:
        print(f"Compte '{username}' existe mais est inactif.")
    sys.exit(0)

existing_email = User.objects.filter(email=email).first()
if existing_email:
    print(f"ERREUR: Un compte avec l'email '{email}' existe déjà (username: {existing_email.username}).")
    sys.exit(1)

if password == 'admin123' and not allow_demo:
    print("ERREUR: Mot de passe démo non autorisé en production.")
    sys.exit(1)

user = User.objects.create_superuser(
    username=username,
    email=email,
    password=password,
    first_name=first_name,
    last_name='',
    role='admin',
    is_active=True,
    is_staff=True,
    is_superuser=True,
    must_change_password=True,
)

print(f"Compte administrateur '{username}' créé avec succès.")
print(f"  Email: {email}")
print(f"  Mot de passe: {password}")
print(f"  Role: admin")
print(f"  must_change_password: True")