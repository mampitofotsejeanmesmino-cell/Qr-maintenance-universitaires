#!/usr/bin/env python
"""Script de verification Django."""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')
django.setup()

from django.apps import apps
print('Django charge avec succès')
print(f'{len(list(apps.get_app_configs()))} applications installees:')
for app in sorted(apps.get_app_configs(), key=lambda a: a.label):
    print(f'  - {app.label}')

# Verifier les models de maintenance
from apps.maintenance.models import Panne, Intervention, Historique
print(f'\nModeles maintenance:')
print(f'  - Panne: {Panne.objects.count()} enregistrements')
print(f'  - Intervention: {Intervention.objects.count()} enregistrements')
print(f'  - Historique: {Historique.objects.count()} enregistrements')

print('\nVerification terminee avec succès.')