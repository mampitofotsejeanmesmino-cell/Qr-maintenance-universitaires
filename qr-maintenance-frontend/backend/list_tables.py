import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')

django.setup()

from django.db import connection

cursor = connection.cursor()
cursor.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name;")
tables = cursor.fetchall()
print('=== Tables existantes dans PostgreSQL (base qr_maintenance) ===')
if tables:
    for t in tables:
        print('  -', t[0])
else:
    print('  (aucune table - base vide)')
cursor.close()

# Verifier aussi les sequences
cursor = connection.cursor()
cursor.execute("SELECT sequence_name FROM information_schema.sequences WHERE sequence_schema='public' ORDER BY sequence_name;")
seqs = cursor.fetchall()
print('\n=== Sequences ===')
if seqs:
    for s in seqs:
        print('  -', s[0])
else:
    print('  (aucune)')
cursor.close()