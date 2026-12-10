from django.db import models


class Notification(models.Model):
    """
    Représente une notification interne pour les utilisateurs.
    """

    class TypeNotification(models.TextChoices):
        NOUVELLE_PANTE = "nouvelle_panne", "Nouvelle panne"
        AFFECTATION = "affectation", "Affectation d'intervention"
        RESOLUTION = "resolution", "Résolution d'intervention"
        EVENEMENT_SALLE = "evenement_salle", "Événement de salle"

    destinataire = models.ForeignKey(
        "accounts.User",
        on_delete=models.PROTECT,
        related_name="notifications",
        help_text="Utilisateur destinataire",
    )
    type = models.CharField(
        max_length=30,
        choices=TypeNotification.choices,
        help_text="Type de notification",
    )
    titre = models.CharField(max_length=200, help_text="Titre de la notification")
    message = models.TextField(help_text="Contenu de la notification")
    panne = models.ForeignKey(
        "maintenance.Panne",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications",
        help_text="Panne associée (optionnelle)",
    )
    intervention = models.ForeignKey(
        "maintenance.Intervention",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications",
        help_text="Intervention associée (optionnelle)",
    )
    read_at = models.DateTimeField(
        blank=True,
        null=True,
        help_text="Date de lecture (null si non lu)",
    )
    created_at = models.DateTimeField(auto_now_add=True, help_text="Date de création")

    class Meta:
        verbose_name = "notification"
        verbose_name_plural = "notifications"
        db_table = "notifications_notification"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["destinataire", "-created_at"]),
            models.Index(fields=["destinataire", "read_at"]),
        ]

    def __str__(self):
        return f"{self.titre} - {self.destinataire.email}"

    @property
    def is_read(self):
        """Vérifie si la notification a été lue."""
        return self.read_at is not None
