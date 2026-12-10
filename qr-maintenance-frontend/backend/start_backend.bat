@echo off
set DB_NAME=qr_maintenance
set DB_USER=qr_maintenance_user
set DB_PASSWORD=123
set DB_HOST=127.0.0.1
set DB_PORT=5432
set DJANGO_ENV=development
set DEBUG=True
python manage.py runserver 0.0.0.0:8000