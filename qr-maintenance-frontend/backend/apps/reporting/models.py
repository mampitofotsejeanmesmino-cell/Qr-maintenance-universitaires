from django.db import models


class Statistiques(models.Model):
    """
    Points de controle pour les statistiques (optionnel - sauvegarde des calculs).
    """

    date_calcul = models.DateTimeField(auto_now_add=True)
    key = models.CharField(max_length=100)
    value = models.JSONField()

    class Meta:
        verbose_name = "statistique de depot"
        db_table = "reporting_statistiques"


class ExportHistorique(models.Model):
    """
    Historique des exports PDF/Excel.
    """

    nom_fichier = models.CharField(max_length=255)
    type_export = models.CharField(max_length=20)
    date_export = models.DateTimeField(auto_now_add=True)
    url = models.URLField()

    class Meta:
        verbose_name = "exporte d historique"


class Parametre(models.Model):
    """Paramètres applicatifs administrables (singleton)."""
    cle = models.CharField(max_length=100, unique=True)
    valeur = models.TextField(blank=True, null=True)
    valeur_booleenne = models.BooleanField(null=True, blank=True)
    date_modification = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "parametre"
        verbose_name_plural = "parametres"
        db_table = "reporting_parametre"

    def __str__(self):
        return self.cle

    @classmethod
    def get(cls, cle, default=None):
        try:
            obj = cls.objects.get(cle=cle)
            if obj.valeur_booleenne is not None:
                return obj.valeur_booleenne
            return obj.valeur or default
        except cls.DoesNotExist:
            return default

    @classmethod
    def set(cls, cle, valeur=None, valeur_booleenne=None):
        obj, created = cls.objects.get_or_create(cle=cle)
        if valeur is not None:
            obj.valeur = valeur
        if valeur_booleenne is not None:
            obj.valeur_booleenne = valeur_booleenne
        obj.save()
        return obj
        db_table = "reporting_exporthistorique"

    def __str__(self):
        return f"{self.nom_fichier} - {self.date_export}"
