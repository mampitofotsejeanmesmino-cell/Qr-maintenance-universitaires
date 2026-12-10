from django.db import models


class ParametresAplicatifs(models.Model):
    """
    Configuration administrable minimale de l'application.
    """

    autoriser_declarations_publiques = models.BooleanField(
        default=True,
        help_text="Autoriser les déclarations de pannes sans compte",
    )
    nom_etablissement = models.CharField(
        max_length=200,
        help_text="Nom de l'établissement",
    )

    class Meta:
        verbose_name = "paramètre d'application"
        verbose_name_plural = "paramètres d'application"
        db_table = "common_parametres"

    def __str__(self):
        return f"{self.nom_etablissement}"

