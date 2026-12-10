from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

User = get_user_model()


class Command(BaseCommand):
    help = "Crée ou répare le compte administrateur initial (Strick)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--username",
            default=settings.BOOTSTRAP_ADMIN_USERNAME if hasattr(settings, "BOOTSTRAP_ADMIN_USERNAME") else "Strick",
            help="Nom d'utilisateur de l'admin",
        )
        parser.add_argument(
            "--first-name",
            default=settings.BOOTSTRAP_ADMIN_FIRST_NAME if hasattr(settings, "BOOTSTRAP_ADMIN_FIRST_NAME") else "Strick",
            help="Prénom de l'admin",
        )
        parser.add_argument(
            "--email",
            default=settings.BOOTSTRAP_ADMIN_EMAIL if hasattr(settings, "BOOTSTRAP_ADMIN_EMAIL") else "aymartont2026@gmail.com",
            help="Email de l'admin",
        )
        parser.add_argument(
            "--password",
            default=settings.BOOTSTRAP_ADMIN_PASSWORD if hasattr(settings, "BOOTSTRAP_ADMIN_PASSWORD") else "admin123",
            help="Mot de passe de l'admin",
        )
        parser.add_argument(
            "--reset-password",
            action="store_true",
            help="Réinitialise le mot de passe d'un compte admin existant",
        )

    def handle(self, *args, **options):
        username = options["username"]
        first_name = options["first_name"]
        email = options["email"]
        password = options["password"]
        allow_demo_password = getattr(settings, "ALLOW_DEMO_ADMIN_PASSWORD", False)

        if password == "admin123" and not allow_demo_password:
            self.stdout.write(
                self.style.ERROR(
                    "Le mot de passe de démonstration 'admin123' n'est pas autorisé "
                    "en dehors de l'environnement development. "
                    "Définir ALLOW_DEMO_ADMIN_PASSWORD=True dans les settings de développement."
                )
            )
            return

        user = User.objects.filter(email=email).first() or User.objects.filter(username=username).first()

        if user is None:
            User.objects.create_superuser(
                username=username,
                email=email,
                password=password,
                first_name=first_name,
                last_name="",
                role=User.ROLE_ADMIN,
                is_active=True,
                is_staff=True,
                is_superuser=True,
                must_change_password=True,
            )
            self.stdout.write(
                self.style.SUCCESS(
                    f"Compte administrateur '{username}' créé avec succès."
                )
            )
            return

        changed = []
        if not user.is_active:
            user.is_active = True
            changed.append("is_active")
        if user.role != User.ROLE_ADMIN:
            user.role = User.ROLE_ADMIN
            changed.append("role")
        if not user.is_staff:
            user.is_staff = True
            changed.append("is_staff")
        if not user.is_superuser:
            user.is_superuser = True
            changed.append("is_superuser")
        if not user.check_password(password):
            if not (allow_demo_password or options["reset_password"]):
                self.stdout.write(
                    self.style.ERROR(
                        f"Le compte '{user.username}' existe mais son mot de passe diffère de celui configuré. "
                        "Relancez avec --reset-password pour l'aligner."
                    )
                )
                return
            user.set_password(password)
            user.must_change_password = True
            changed.extend(["password", "must_change_password"])

        if changed:
            changed.append("updated_at")
            user.save(update_fields=changed)
            self.stdout.write(
                self.style.SUCCESS(
                    f"Compte administrateur '{user.username}' réparé ({', '.join(changed[:-1])})."
                )
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(f"Le compte '{user.username}' est déjà conforme.")
            )
