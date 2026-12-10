from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """
    Serializer complet pour le profil utilisateur.
    Masque les champs sensibles (mot de passe, tokens).
    """

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "telephone",
            "role",
            "is_active",
            "is_staff",
            "is_superuser",
            "must_change_password",
            "date_joined",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "is_staff",
            "is_superuser",
            "must_change_password",
            "date_joined",
            "updated_at",
        ]

    def validate_role(self, value):
        """
        Empêche l'élévation de privilèges via le frontend.
        """
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            if not request.user.is_staff:
                if "role" in getattr(self, "initial_data", {}):
                    raise serializers.ValidationError(
                        "Vous ne pouvez pas modifier le rôle de l'utilisateur."
                    )
        return value

    def validate(self, attrs):
        """
        Validation globale du serializer.
        """
        request = self.context.get("request")

        if request and not request.user.is_staff:
            if "role" in attrs:
                raise serializers.ValidationError(
                    "Vous ne pouvez pas modifier le rôle d'un utilisateur."
                )

        return super().validate(attrs)


class UserCreateSerializer(serializers.ModelSerializer):
    """
    Serializer pour la création de nouveaux utilisateurs (admin uniquement).
    """

    password = serializers.CharField(write_only=True, required=False)
    password_confirmation = serializers.CharField(
        write_only=True, required=False, style={"input_type": "password"}
    )
    envoyer_invitation = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "telephone",
            "role",
            "password",
            "password_confirmation",
            "envoyer_invitation",
        ]
        read_only_fields = ["id"]

    def validate(self, attrs):
        password = attrs.get("password")
        confirmation = attrs.get("password_confirmation")
        if password and confirmation and password != confirmation:
            raise serializers.ValidationError(
                {"password_confirmation": "Les mots de passe ne correspondent pas."}
            )
        return attrs

    def create(self, validated_data):
        envoyer_invitation = validated_data.pop("envoyer_invitation", False)
        password = validated_data.pop("password", None)
        validated_data.pop("password_confirmation", None)
        user = User.objects.create_user(**validated_data)
        if envoyer_invitation:
            # Le mot de passe sera choisi par l'invité via le lien reçu par e-mail.
            user.set_unusable_password()
        else:
            user.set_password(password or "Demo1234!")
        user.must_change_password = not envoyer_invitation
        user.save()
        return user


class TechnicienSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "first_name", "last_name", "telephone", "role"]


class UserUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer pour la mise à jour du profil (utilisateur authentifié).
    """

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "telephone",
        ]
        read_only_fields = ["id", "email"]


class UserPasswordChangeSerializer(serializers.Serializer):
    """
    Serializer pour le changement de mot de passe.
    """

    old_password = serializers.CharField(write_only=True, required=True)
    new_password = serializers.CharField(write_only=True, required=True)
    confirm_password = serializers.CharField(write_only=True, required=True)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError(
                {"confirm_password": "Les nouveaux mots de passe ne correspondent pas."}
            )
        if len(attrs["new_password"]) < 8:
            raise serializers.ValidationError(
                {"new_password": "Le mot de passe doit contenir au moins 8 caractères."}
            )
        return attrs


class AcceptInvitationSerializer(serializers.Serializer):
    """Finalisation d'une inscription à partir d'un lien d'invitation."""

    token = serializers.CharField(required=True)
    password = serializers.CharField(write_only=True, required=True)
    password_confirmation = serializers.CharField(write_only=True, required=True)

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirmation"]:
            raise serializers.ValidationError(
                {"password_confirmation": "Les mots de passe ne correspondent pas."}
            )
        if len(attrs["password"]) < 8:
            raise serializers.ValidationError(
                {"password": "Le mot de passe doit contenir au moins 8 caractères."}
            )
        return attrs
