import psycopg

conn = psycopg.connect(
    dbname='qr_maintenance',
    user='qr_maintenance_user',
    password='123',
    host='127.0.0.1',
    port='5432'
)
cur = conn.cursor()
cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name;")
tables = cur.fetchall()
print('=== Tables dans PostgreSQL qr_maintenance ===')
if tables:
    for t in tables:
        print('  -', t[0])
else:
    print('  (aucune table - base vide)')
cur.execute("SELECT sequence_name FROM information_schema.sequences WHERE sequence_schema='public' ORDER BY sequence_name;")
seqs = cur.fetchall()
print()
print('=== Sequences ===')
if seqs:
    for s in seqs:
        print('  -', s[0])
else:
    print('  (aucune)')
cur.close()
conn.close()
print()
print('=== CONNEXION POSTGRESQL 16 FONCTIONNELLE ===')