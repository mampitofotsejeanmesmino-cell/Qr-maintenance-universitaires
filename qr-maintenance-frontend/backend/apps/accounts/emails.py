import logging

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.mail import EmailMultiAlternatives
from django.utils.html import escape

logger = logging.getLogger(__name__)

User = get_user_model()


def send_invitation_email(user, token, invited_by=None):
    """Envoie le lien d'inscription à l'utilisateur invité.

    Renvoie ``True`` si le message a été transmis au backend de messagerie.
    Une panne SMTP ne doit jamais bloquer la création du compte : l'administrateur
    pourra renvoyer l'invitation depuis la liste des utilisateurs.
    """
    link = f"{settings.FRONTEND_URL.rstrip('/')}/inscription?token={token}"
    role_label = dict(User.ROLES_CHOICES).get(user.role, user.role)
    expire_days = getattr(settings, 'INVITATION_EXPIRY_DAYS', 7)
    sender = (
        f"{invited_by.full_name} ({invited_by.email})"
        if invited_by is not None
        else "l'administrateur"
    )

    text_body = (
        f"Bonjour {user.full_name},\n\n"
        f"{sender} vous invite à rejoindre la plateforme "
        f"« {settings.APP_NAME} » avec le rôle « {role_label} ».\n\n"
        "Cliquez sur le lien ci-dessous pour définir votre mot de passe :\n"
        f"{link}\n\n"
        f"Ce lien expire dans {expire_days} jours et ne peut être utilisé qu'une seule fois.\n"
        "Si vous n'attendiez pas cette invitation, vous pouvez ignorer cet e-mail.\n\n"
        "Cordialement,\n"
        f"L'équipe {settings.APP_NAME}"
    )

    html_body = f"""
    <div style="font-family:Arial,sans-serif;color:#1f2937;line-height:1.6">
      <h2>Bienvenue sur {escape(settings.APP_NAME)}</h2>
      <p>Bonjour {escape(user.full_name)},</p>
      <p>{escape(sender)} vous invite à rejoindre la plateforme avec le rôle
         <strong>{escape(role_label)}</strong>.</p>
      <p>
        <a href="{escape(link)}"
           style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:8px;
                  text-decoration:none;display:inline-block">
          Définir mon mot de passe
        </a>
      </p>
      <p style="font-size:12px;color:#6b7280">
        Ce lien expire dans {expire_days} jours et ne peut être utilisé qu'une seule fois.
        Si vous n'attendiez pas cette invitation, ignorez cet e-mail.
      </p>
    </div>
    """

    subject = f"Invitation à rejoindre {settings.APP_NAME}"
    message = EmailMultiAlternatives(
        subject=subject,
        body=text_body,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[user.email],
    )
    message.attach_alternative(html_body, "text/html")

    try:
        message.send(fail_silently=False)
        return True
    except Exception:
        logger.exception("Impossible d'envoyer l'invitation à %s", user.email)
        return False
