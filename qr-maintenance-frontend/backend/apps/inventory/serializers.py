from django.utils import timezone
from rest_framework import serializers
from .models import Salle, Categorie, Equipement


class SalleSerializer(serializers.ModelSerializer):
    """Serializer pour la gestion des salles."""

    code = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Salle
        fields = [
            "id", "nom", "batiment", "etage", "type_salle",
            "description", "is_archived", "code", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "code", "created_at", "updated_at"]

    def get_code(self, obj):
        return f"{obj.batiment[:1].upper()}-{obj.type_salle[:1].upper()}-{obj.id:03d}"


class CategorieSerializer(serializers.ModelSerializer):
    """Serializer pour la gestion des catégories."""

    equipements_count = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Categorie
        fields = [
            "id", "nom", "description", "is_archived",
            "equipements_count", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "equipements_count", "created_at", "updated_at"]

    def get_equipements_count(self, obj):
        return obj.equipements.filter(is_archived=False).count()


class EquipementListSerializer(serializers.ModelSerializer):
    """Serializer pour la liste d'équipements."""

    categorie_nom = serializers.CharField(source="categorie.nom", read_only=True)
    salle_nom = serializers.CharField(source="salle.nom", read_only=True)
    qr_url = serializers.URLField(read_only=True)
    photo_url = serializers.SerializerMethodField(read_only=True)
    etat_label = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Equipement
        fields = [
            "id", "public_id", "code_inventaire", "nom",
            "categorie_nom", "salle_nom", "marque", "modele",
            "statut", "is_archived", "qr_url", "photo_url",
            "etat_label", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "public_id", "code_inventaire", "created_at", "updated_at"]

    def get_photo_url(self, obj):
        if obj.photo and hasattr(obj.photo, "url"):
            return obj.photo.url
        return None

    def get_etat_label(self, obj):
        return dict(Equipement.StatutEquipement.choices).get(obj.statut, obj.statut)


class EquipementDetailSerializer(serializers.ModelSerializer):
    """Serializer pour le détail d'un équipement."""

    categorie_nom = serializers.CharField(source="categorie.nom", read_only=True)
    salle_nom = serializers.CharField(source="salle.nom", read_only=True)
    qr_url = serializers.URLField(read_only=True)
    photo_url = serializers.SerializerMethodField(read_only=True)
    etat_label = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Equipement
        fields = [
            "id", "public_id", "code_inventaire", "nom",
            "categorie_nom", "salle_nom", "marque", "modele",
            "numero_serie", "date_mise_en_service", "description",
            "statut", "is_archived", "photo", "photo_url",
            "qr_url", "etat_label", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "public_id", "code_inventaire", "created_at", "updated_at"]

    def get_photo_url(self, obj):
        if obj.photo and hasattr(obj.photo, "url"):
            return obj.photo.url
        return None

    def get_etat_label(self, obj):
        return dict(Equipement.StatutEquipement.choices).get(obj.statut, obj.statut)


class EquipementCreateSerializer(serializers.ModelSerializer):
    """Serializer pour la création d'équipement."""

    code_inventaire = serializers.CharField(
        required=False, allow_blank=True, max_length=50
    )

    class Meta:
        model = Equipement
        fields = [
            "id", "code_inventaire", "nom", "categorie",
            "salle", "marque", "modele", "numero_serie",
            "date_mise_en_service", "description", "photo", "statut",
        ]
        read_only_fields = ["id", "public_id"]

    def generer_code_inventaire(self):
        annee = timezone.now().year
        prefix = f"EQP-{annee}-"
        codes = Equipement.objects.filter(
            code_inventaire__startswith=prefix
        ).values_list("code_inventaire", flat=True)
        prochain = 1
        for code in codes:
            suffix = code[len(prefix):]
            if suffix.isdigit():
                prochain = max(prochain, int(suffix) + 1)
        while Equipement.objects.filter(
            code_inventaire=f"{prefix}{prochain:03d}"
        ).exists():
            prochain += 1
        return f"{prefix}{prochain:03d}"

    def create(self, validated_data):
        if not validated_data.get("code_inventaire"):
            validated_data["code_inventaire"] = self.generer_code_inventaire()
        return super().create(validated_data)

    def validate_statut(self, value):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            if not request.user.is_staff and value == "hors_service":
                raise serializers.ValidationError(
                    "Vous ne pouvez pas définir hors_service."
                )
        return value


class EquipementUpdateSerializer(serializers.ModelSerializer):
    """Serializer pour la mise à jour d'équipement."""

    class Meta:
        model = Equipement
        fields = [
            "id", "nom", "categorie", "salle", "marque",
            "modele", "numero_serie", "date_mise_en_service",
            "description", "photo", "statut",
        ]
        read_only_fields = ["id", "public_id", "code_inventaire"]


class EquipementQRCodeSerializer(serializers.Serializer):
    """Serializer pour l'URL du QR code."""

    qr_url = serializers.SerializerMethodField()

    def get_qr_url(self, obj):
        return obj.qr_url
