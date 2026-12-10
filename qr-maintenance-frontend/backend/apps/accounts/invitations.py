import secrets
from datetime import timedelta

from django.conf import settings
from django.utils import timezone

from .emails import send_invitation_email
from .models import InvitationToken


def create_invitation(user, invited_by=None):
    """Crée un nouveau jeton ; les liens déjà envoyés restent valides jusqu'à utilisation."""
    return InvitationToken.objects.create(
        user=user,
        invited_by=invited_by,
        token=secrets.token_urlsafe(32),
        expires_at=timezone.now()
        + timedelta(days=getattr(settings, 'INVITATION_EXPIRY_DAYS', 7)),
    )


def send_invitation(user, invited_by=None):
    """Crée un jeton d'invitation puis tente d'envoyer l'e-mail correspondant."""
    invitation = create_invitation(user, invited_by)
    email_sent = send_invitation_email(user, invitation.token, invited_by)
    return invitation, email_sent


def get_invitation(token):
    """Renvoie ``(invitation, erreur)`` avec un message précis en cas de problème."""
    token = (token or '').strip()
    if not token:
        return None, "Ce lien d'invitation est incomplet."
    try:
        invitation = InvitationToken.objects.select_related('user').get(token=token)
    except InvitationToken.DoesNotExist:
        return None, (
            "Lien introuvable : il a peut-être été remplacé par une invitation plus récente. "
            "Ouvrez le dernier e-mail reçu."
        )
    if invitation.used_at is not None:
        return None, "Ce lien a déjà été utilisé. Connectez-vous avec votre mot de passe."
    if invitation.expires_at <= timezone.now():
        return None, "Ce lien a expiré. Demandez une nouvelle invitation à l'administrateur."
    return invitation, None
