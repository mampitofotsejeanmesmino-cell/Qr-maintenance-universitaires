from django.db import models
from urllib.parse import urlencode
import uuid


class Salle(models.Model):
    """Représente une salle (salle informatique, laboratoire, etc.)."""

    nom = models.CharField(max_length=100, help_text="Nom de la salle")
    batiment = models.CharField(max_length=50, help_text="Bâtiment où se trouve la salle")
    etage = models.CharField(
        max_length=20,
        help_text="Étage ou localisateur physique",
        blank=True,
        null=True,
    )
    type_salle = models.CharField(
        max_length=30,
        choices=[
            ("informatique", "Salle informatique"),
            ("laboratoire", "Laboratoire"),
            ("administrative", "Salle administrative"),
            ("salle_de_reunion", "Salle de réunion"),
            ("autre", "Autre"),
        ],
        default="autre",
        help_text="Type de la salle",
    )
    description = models.TextField(blank=True, null=True, help_text="Description de la salle")
    is_archived = models.BooleanField(
        default=False,
        help_text="Indique si la salle est archivée (non supprimée)",
    )
    created_at = models.DateTimeField(auto_now_add=True, help_text="Date de création")
    updated_at = models.DateTimeField(auto_now=True, help_text="Dernière modification")

    class Meta:
        verbose_name = "salle"
        verbose_name_plural = "salles"
        db_table = "inventory_salle"
        ordering = ["nom"]

    def __str__(self):
        return self.nom


class Categorie(models.Model):
    """Représente une catégorie d'équipement."""

    nom = models.CharField(
        max_length=100,
        unique=True,
        help_text="Nom de la catégorie",
    )
    description = models.TextField(
        blank=True,
        null=True,
        help_text="Description de la catégorie",
    )
    is_archived = models.BooleanField(
        default=False,
        help_text="Indique si la catégorie est archivée",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "catégorie"
        verbose_name_plural = "catégories"
        db_table = "inventory_categorie"
        ordering = ["nom"]

    def __str__(self):
        return self.nom


class Equipement(models.Model):
    """Représente un équipement de l'établissement."""

    class StatutEquipement(models.TextChoices):
        EN_SERVICE = "en_service", "En service"
        EN_PANTE = "en_panne", "En panne"
        EN_MAINTENANCE = "en_maintenance", "En maintenance"
        HORS_SERVICE = "hors_service", "Hors service"

    id = models.BigAutoField(primary_key=True)
    public_id = models.UUIDField(
        unique=True,
        default=uuid.uuid4,
        db_index=True,
        help_text="Identifiant public stable pour l'accès par QR code",
    )
    code_inventaire = models.CharField(
        max_length=50,
        unique=True,
        db_index=True,
        help_text="Code d'inventaire unique",
    )
    nom = models.CharField(max_length=200, help_text="Nom de l'équipement")
    categorie = models.ForeignKey(
        Categorie,
        on_delete=models.PROTECT,
        related_name="equipements",
        help_text="Catégorie de l'équipement",
    )
    salle = models.ForeignKey(
        Salle,
        on_delete=models.PROTECT,
        related_name="equipements",
        help_text="Salle de l'équipement",
    )
    marque = models.CharField(max_length=100, help_text="Marque")
    modele = models.CharField(max_length=100, help_text="Modèle")
    numero_serie = models.CharField(
        max_length=100,
        unique=True,
        blank=True,
        null=True,
        help_text="Numéro de série",
    )
    date_mise_en_service = models.DateField(
        blank=True,
        null=True,
        help_text="Date de mise en service",
    )
    description = models.TextField(blank=True, null=True, help_text="Description de l'équipement")
    photo = models.ImageField(
        upload_to="equipements/photos/",
        blank=True,
        null=True,
        help_text="Photo de l'équipement",
    )
    statut = models.CharField(
        max_length=30,
        choices=StatutEquipement.choices,
        default=StatutEquipement.EN_SERVICE,
        help_text="Statut actuel de l'équipement",
    )
    is_archived = models.BooleanField(
        default=False,
        help_text="Indique si l'équipement est archivé",
    )
    created_by = models.ForeignKey(
        'accounts.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="equipements_crees",
        help_text="Créateur de l'enregistrement",
        db_constraint=False,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "équipement"
        verbose_name_plural = "équipements"
        db_table = "inventory_equipement"
        ordering = ["code_inventaire"]

    def __str__(self):
        return f"{self.code_inventaire} - {self.nom}"

    @property
    def qr_url(self):
        """Retourne l'URL encodée dans le QR code de l'équipement."""
        from django.conf import settings
        query = urlencode({'code': self.code_inventaire, 'id': self.id})
        return f"{settings.FRONTEND_URL}/equipements?{query}"
