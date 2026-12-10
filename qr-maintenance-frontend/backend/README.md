# ============================================================
# QR-Maintenance Universitaire - Backend Django
# ============================================================
#
# Prérequis :
#   - Python 3.12 ou supérieur
#   - PostgreSQL 14 ou supérieur
#
# Installation :
#
#   1. Créer et activer un environnement virtuel :
#      Windows:
#         python -m venv .venv
#         .venv\Scripts\activate
#      Linux/macOS:
#         python3 -m venv .venv
#         source .venv/bin/activate
#
#   2. Installer les dépendances :
#      pip install --upgrade pip
#      pip install -r requirements.txt
#
#   3. Créer la base de données PostgreSQL (si elle n'existe pas) :
#      createdb qr_maintenance
#
#   4. Copier .env.example en .env et configurer les variables :
#      cp .env.example .env
#      # Éditer .env avec votre configuration
#
#   5. Appliquer les migrations :
#      python manage.py migrate
#
#   6. Créer le compte administrateur initial (Strick) :
#      python manage.py bootstrap_admin
#
#   7. (Facultatif) Remplir des données de démonstration :
#      python manage.py seed_demo
#
#   8. Lancer le serveur de développement :
#      python manage.py runserver
#
#   9. Lancer les tests :
#      pytest
#
#   10. Accéder à la documentation Swagger :
#       http://localhost:8000/api/docs/
#
# Parcours de démo complet :
#   1. Rendez-vous sur http://localhost:3000 (frontend)
#   2. Connexion : strick@universite.local / admin123
#   3. Accédez au tableau de bord et explorez les fonctionnalités
#
# Variables d'environnement principales :
#   - DJANGO_ENV : development | production
#   - DEBUG : True/False (False en production)
#   - SECRET_KEY : Clé secrète Django (unique pour chaque environnement)
#   - DB_* : Configuration PostgreSQL
#   - FRONTEND_URL : URL du frontend Next.js
#   - ALLOW_PUBLIC_REPORTS : True/False
#   - BOOTSTRAP_ADMIN_* : Données du compte initial
#   - EMAIL_* : Configuration du courrier (SMTP en production)
#
# Checklist de mise en production :
#   - DEBUG=False
#   - ALLOWED_HOSTS listé explicitement
#   - SECRET_KEY généré aléatoirement
#   - ALLOW_DEMO_ADMIN_PASSWORD=False
#   - HTTPS forcé (HTTPS redirection + Secure cookies)
#   - CORS_ALLOWED_ORIGINS limité à l'origin frontend
#   - CSRF_TRUSTED_ORIGINS configuré
#   - EMAIL_BACKEND configuré pour un service SMTP
#   - Surveiller les logs d'erreurs
#   - Sauvegardes PostgreSQL régulières
#
# Utilitaires de sauvegarde/restauration :
#   pg_dump -U qr_maintenance_user qr_maintenance > backup.sql
#   psql -U qr_maintenance_user qr_maintenance < backup.sql
#
# Architecture :
#   backend/
#   ├── config/          # Configuration du projet
#   ├── apps/            # Applications métier
#   │   ├── accounts/    # Comptes et authentification
#   │   ├── inventory/   # Équipements, salles, catégories
#   │   ├── maintenance/ # Pannes et interventions
#   │   ├── notifications/# Notifications
#   │   ├── reporting/   # Statistiques et exports
#   │   └── common/      # Fonctions utilitaires
#   └── tests/           # Tests automatisés
# ============================================================
