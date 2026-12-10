import os
import sys

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")
import django
django.setup()

print("=" * 50)
print("CHECKING DATABASE CONNECTION")
print("=" * 50)

from django.db import connection

try:
    with connection.cursor() as cursor:
        cursor.execute("SELECT current_database(), current_user, version()")
        row = cursor.fetchone()
        print(f"Database: {row[0]}")
        print(f"User: {row[1]}")
        print(f"PostgreSQL Version: {row[2]}")
        print()
        print("Connection to PostgreSQL 16 successful!")
except Exception as e:
    print(f"ERROR: {e}")
    sys.exit(1)
