from django.contrib.auth.models import (
    BaseUserManager,
    AbstractBaseUser,
    PermissionsMixin,
)
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, email, username, password=None, **extra_fields):
        if not email:
            raise ValueError("Les comptes doivent avoir une adresse e-mail.")
        if not username:
            raise ValueError("Les comptes doivent avoir un nom d'utilisateur.")

        email = self.normalize_email(email)
        user = self.model(
            email=email,
            username=username,
            **extra_fields,
        )
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, username, password=None, **extra_fields):
        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("must_change_password", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superutilisateur doit avoir is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superutilisateur doit avoir is_superuser=True.")

        return self.create_user(email, username, password, **extra_fields)

    def create_admin(self, username, email, password, first_name="", last_name="", **extra_fields):
        try:
            existing = self.get(username=username)
            if existing.is_active:
                return existing
        except self.model.DoesNotExist:
            pass

        try:
            existing = self.get(email=email)
            if existing.is_active:
                return existing
        except self.model.DoesNotExist:
            pass

        return self.create_superuser(
            email=email,
            username=username,
            password=password,
            first_name=first_name,
            last_name=last_name,
            **extra_fields,
        )


class User(AbstractBaseUser, PermissionsMixin):
    ROLE_ADMIN = "admin"
    ROLE_RESPONSABLE_SALLE = "responsable_salle"
    ROLE_TECHNICIEN = "technicien"
    ROLE_UTILISATEUR = "utilisateur"

    ROLES_CHOICES = [
        (ROLE_ADMIN, "Administrateur"),
        (ROLE_RESPONSABLE_SALLE, "Responsable de salle"),
        (ROLE_TECHNICIEN, "Technicien"),
        (ROLE_UTILISATEUR, "Utilisateur"),
    ]

    id = models.BigAutoField(primary_key=True)
    username = models.CharField(max_length=150, unique=True, db_index=True)
    email = models.EmailField(unique=True, db_index=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    telephone = models.CharField(max_length=20, blank=True, null=True)
    role = models.CharField(max_length=30, choices=ROLES_CHOICES, default=ROLE_UTILISATEUR)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)
    must_change_password = models.BooleanField(default=True, db_index=True)
    date_joined = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    salle = models.ForeignKey(
        'inventory.Salle',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='responsables',
        help_text='Salle gére par ce responsable de salle',
        db_constraint=False,
    )

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    class Meta:
        verbose_name = "utilisateur"
        verbose_name_plural = "utilisateurs"
        db_table = "accounts_user"
        ordering = ["-date_joined"]

    def __str__(self):
        name = f"{self.first_name} {self.last_name}".strip()
        return name or self.username

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip() or self.username

    @property
    def initials(self):
        if self.first_name and self.last_name:
            return f"{self.first_name[0]}{self.last_name[0]}".upper()
        return self.username[:2].upper()

    def get_short_name(self):
        return self.first_name or self.username

    def get_full_name(self):
        return self.full_name

    def has_role(self, *roles):
        return self.role in roles

    def is_admin(self):
        return self.role == self.ROLE_ADMIN

    def is_responsable_salle(self):
        return self.role == self.ROLE_RESPONSABLE_SALLE

    def is_technicien(self):
        return self.role == self.ROLE_TECHNICIEN

    def is_utilisateur(self):
        return self.role == self.ROLE_UTILISATEUR

    def is_visitor(self):
        return False


class InvitationToken(models.Model):
    """Jeton à usage unique permettant à un invité de choisir son mot de passe."""

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='invitations',
    )
    token = models.CharField(max_length=64, unique=True, db_index=True)
    invited_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='invitations_envoyees',
    )
    created_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'accounts_invitation_token'
        ordering = ['-created_at']
        verbose_name = 'invitation'
        verbose_name_plural = 'invitations'

    def __str__(self):
        return f"Invitation pour {self.user.email}"

    @property
    def is_valid(self):
        return self.used_at is None and self.expires_at > timezone.now()

    def mark_used(self):
        self.used_at = timezone.now()
        self.save(update_fields=['used_at'])
