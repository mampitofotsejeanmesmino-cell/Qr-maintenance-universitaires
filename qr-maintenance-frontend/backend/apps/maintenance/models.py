from django.db import models


class Panne(models.Model):
    class StatutPanne(models.TextChoices):
        DECLAREE = "declaree", "Déclarée"
        AFFECTEE = "affectee", "Affectée"
        EN_COURS = "en_cours", "En cours"
        RESOLUE = "resolue", "Résolue"
        CLOTUREE = "cloturee", "Clôturée"

    class Priorite(models.TextChoices):
        FAIBLE = "faible", "Faible"
        MOYENNE = "moyenne", "Moyenne"
        URGENTE = "urgente", "Urgente"
        CRITIQUE = "critique", "Critique"

    id = models.BigAutoField(primary_key=True)
    reference = models.CharField(
        max_length=20, unique=True, db_index=True,
        help_text="Référence unique de la panne (générée côté serveur)",
    )
    equipement = models.ForeignKey(
        "inventory.Equipement",
        on_delete=models.PROTECT,
        related_name="pannes",
    )
    declarant = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="pannes_declarees",
    )
    nom_declarant_visiteur = models.CharField(
        max_length=100, blank=True, null=True,
    )
    email_declarant_visiteur = models.EmailField(blank=True, null=True)
    titre = models.CharField(max_length=200)
    description = models.TextField()
    priorite = models.CharField(
        max_length=10, choices=Priorite.choices, default=Priorite.MOYENNE,
    )
    statut = models.CharField(
        max_length=20, choices=StatutPanne.choices,
        default=StatutPanne.DECLAREE,
    )
    photo = models.ImageField(
        upload_to="pannes/photos/", blank=True, null=True,
    )
    date_constat = models.DateField(blank=True, null=True)
    date_declaration = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(blank=True, null=True)
    closed_at = models.DateTimeField(blank=True, null=True)
    technicien = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="pannes_affectees",
    )
    intervention_principale = models.OneToOneField(
        "Intervention",
        on_delete=models.SET_NULL, null=True, blank=True,
        related_name="panne_principale",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "panne"
        verbose_name_plural = "pannes"
        db_table = "maintenance_panne"
        ordering = ["-date_declaration"]

    def __str__(self):
        return f"{self.reference} - {self.titre}"


class Intervention(models.Model):
    class StatutIntervention(models.TextChoices):
        AFFECTEE = "affectee", "Affectée"
        EN_COURS = "en_cours", "En cours"
        EN_ATTENTE_PIECE = "en_attente_piece", "En attente de pièce"
        PLANIFIEE = "planifiee", "Planifiée"
        EN_PAUSE = "en_pause", "En pause"
        TERMINEE = "terminee", "Terminée"
        ANNULEE = "annulee", "Annulée"

    id = models.BigAutoField(primary_key=True)
    reference = models.CharField(
        max_length=20, unique=True, db_index=True,
        help_text="Référence unique de l'intervention",
    )
    panne = models.OneToOneField(
        Panne, on_delete=models.PROTECT,
        related_name="intervention_principale_obj",
    )
    technicien = models.ForeignKey(
        "accounts.User", on_delete=models.PROTECT, related_name="interventions",
        limit_choices_to={"role": "technicien", "is_active": True},
    )
    assigned_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="interventions_affectees",
    )
    statut = models.CharField(
        max_length=20, choices=StatutIntervention.choices,
        default=StatutIntervention.AFFECTEE,
    )
    date_affectation = models.DateTimeField(auto_now_add=True)
    date_debut = models.DateTimeField(blank=True, null=True)
    date_resolution = models.DateTimeField(blank=True, null=True)
    diagnostic = models.TextField(blank=True, null=True)
    compte_rendu = models.TextField(blank=True, null=True)
    pieces_remplacees = models.TextField(blank=True, null=True)
    cout = models.DecimalField(
        max_digits=10, decimal_places=2, blank=True, null=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "intervention"
        verbose_name_plural = "interventions"
        db_table = "maintenance_intervention"
        ordering = ["-date_affectation"]

    def __str__(self):
        return f"{self.reference} - {self.panne.reference}"


class Historique(models.Model):
    id = models.BigAutoField(primary_key=True)
    equipement = models.ForeignKey(
        "inventory.Equipement",
        on_delete=models.PROTECT,
        related_name="historique",
    )
    panne = models.ForeignKey(
        Panne, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="historique",
    )
    intervention = models.ForeignKey(
        Intervention, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="historique",
    )
    acteur = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="historique_actions",
    )
    action = models.CharField(max_length=50)
    ancien_statut = models.CharField(max_length=30, blank=True, null=True)
    nouveau_statut = models.CharField(max_length=30, blank=True, null=True)
    commentaire = models.TextField(blank=True, null=True)
    date_action = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "historique"
        verbose_name_plural = "historiques"
        db_table = "maintenance_historique"
        ordering = ["-date_action"]

    def __str__(self):
        return f"{self.action} - {self.date_action}"

    def save(self, *args, **kwargs):
        if self.pk and not self._state.adding:
            raise ValueError("Un historique existant ne peut pas être modifié.")
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValueError("Un historique ne peut pas être supprimé.")