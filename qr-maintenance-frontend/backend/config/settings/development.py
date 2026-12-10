"""
Development settings for QR-Maintenance Universitaire backend.

Différentes configurations pour le mode développement :
- DEBUG = True
- Middleware d'erreur détaillée
- Moteur de fichiers de médias local
"""
from .base import *  # noqa
from django.contrib.auth.hashers import PBKDF2PasswordHasher


class DevelopmentPBKDF2PasswordHasher(PBKDF2PasswordHasher):
    iterations = 100_000


PASSWORD_HASHERS = [
    "config.settings.development.DevelopmentPBKDF2PasswordHasher",
    "django.contrib.auth.hashers.PBKDF2PasswordHasher",
]

# Debug
DEBUG = True

# Media files
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

# CORS
CORS_ALLOW_ALL_ORIGINS = env.bool("CORS_ALLOW_ALL_ORIGINS", default=False)
CORS_ALLOWED_ORIGINS = env.list(
    "CORS_ALLOWED_ORIGINS", default=["http://localhost:3000", "http://127.0.0.1:3000"]
)

# CSRF
CSRF_TRUSTED_ORIGINS = env.list(
    "CSRF_TRUSTED_ORIGINS", default=["http://localhost:3000"]
)

# Additional development middleware
MIDDLEWARE += [
    # "debug_toolbar.middleware.DebugToolbarMiddleware",  # Décommenter si utilisant django-debug-toolbar
]

# Database
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": env("DB_NAME", default="qr_maintenance"),
        "USER": env("DB_USER", default="qr_maintenance_user"),
        "PASSWORD": env("DB_PASSWORD", default=""),
        "HOST": env("DB_HOST", default="127.0.0.1"),
        "PORT": env.int("DB_PORT", default=5432),
    }
}

# Django Debug Toolbar (optionnel)
# INSTALLED_APPS += ["debug_toolbar"]
# INTERNAL_IPS = [
#     "127.0.0.1",
# ]

# Logging (développement)
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "verbose": {
            "format": "{levelname} {asctime} {module} {process:d} {thread:d} {message}",
            "style": "{",
        },
        "simple": {
            "format": "{levelname} {message}",
            "style": "{",
        },
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "simple",
        },
    },
    "root": {
        "handlers": ["console"],
        "level": "INFO",
    },
    "loggers": {
        "django": {
            "handlers": ["console"],
            "level": "INFO",
            "propagate": False,
        },
        "apps": {
            "handlers": ["console"],
            "level": "DEBUG",
            "propagate": False,
        },
    },
}

# Throttling (développement)
THROTTLE_LOGIN_RATE = 5
THROTTLE_LOGIN_WINDOW = 60
