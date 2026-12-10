from django.utils import timezone
from rest_framework import serializers
from .models import Panne, Intervention, Historique


def _reference(prefix, modele):
    dernier = modele.objects.order_by("-id").values_list("id", flat=True).first() or 0
    return f"{prefix}-{timezone.now().year}-{dernier + 1:04d}"


class PanneListSerializer(serializers.ModelSerializer):
    equipement_nom = serializers.CharField(source="equipement.nom", read_only=True)
    equipement_code = serializers.CharField(source="equipement.code_inventaire", read_only=True)
    salle_nom = serializers.CharField(source="equipement.salle.nom", read_only=True)
    declarant_nom = serializers.SerializerMethodField(read_only=True)
    technicien_nom = serializers.SerializerMethodField(read_only=True)
    intervention_id = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Panne
        fields = '__all__'
        extra_kwargs = {"reference": {"required": False, "allow_blank": True}}

    def get_declarant_nom(self, obj):
        if obj.declarant:
            return obj.declarant.get_full_name()
        return obj.nom_declarant_visiteur or "Visiteur"

    def get_technicien_nom(self, obj):
        return obj.technicien.get_full_name() if obj.technicien else None

    def get_intervention_id(self, obj):
        intervention = getattr(obj, "intervention_principale_obj", None)
        return intervention.id if intervention else None

    def create(self, validated_data):
        if not validated_data.get("reference"):
            validated_data["reference"] = _reference("PAN", Panne)
        return super().create(validated_data)


class PanneCreateSerializer(PanneListSerializer):
    pass


class PanneUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Panne
        fields = ['statut', 'resolved_at', 'closed_at']


class PanneDetailSerializer(PanneListSerializer):
    pass


class InterventionListSerializer(serializers.ModelSerializer):
    panne_reference = serializers.CharField(source="panne.reference", read_only=True)
    equipement = serializers.IntegerField(source="panne.equipement_id", read_only=True)
    equipement_nom = serializers.CharField(source="panne.equipement.nom", read_only=True)
    equipement_code = serializers.CharField(source="panne.equipement.code_inventaire", read_only=True)
    priorite = serializers.CharField(source="panne.priorite", read_only=True)
    date_fin = serializers.DateTimeField(source="date_resolution", read_only=True)
    rapport = serializers.CharField(source="compte_rendu", read_only=True)
    pieces_changees = serializers.SerializerMethodField(read_only=True)
    technicien_nom = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Intervention
        fields = '__all__'
        extra_kwargs = {"reference": {"required": False, "allow_blank": True}}

    def get_technicien_nom(self, obj):
        return obj.technicien.get_full_name() if obj.technicien else None

    def get_pieces_changees(self, obj):
        if not obj.pieces_remplacees:
            return []
        return [piece.strip() for piece in obj.pieces_remplacees.split(",") if piece.strip()]

    def create(self, validated_data):
        if not validated_data.get("reference"):
            validated_data["reference"] = _reference("INT", Intervention)
        return super().create(validated_data)


class InterventionDetailSerializer(InterventionListSerializer):
    pass


class HistoriqueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Historique
        fields = '__all__'
