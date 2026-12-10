import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")
django.setup()

print("Django loaded OK")
from django.core.management import call_command
call_command("showmigrations")
print("=== Check complete ===")
