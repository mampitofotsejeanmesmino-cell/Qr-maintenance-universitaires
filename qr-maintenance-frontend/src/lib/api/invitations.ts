import { ROLE_LABELS } from "../constants";
import type { InvitationInfo, Role } from "../types";
import { get, post } from "./client";
import { endpoints } from "./config";
import { withFallback } from "./request";

/** Jetons simulés en mode démonstration (aucun e-mail n'est réellement envoyé). */
const invitationsDemo = new Map<string, InvitationInfo>();

export function creerInvitationDemo(
  utilisateur: { email: string; prenom: string; nom: string; role: Role },
  invitedBy?: string,
): string {
  const token = `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  invitationsDemo.set(token, {
    token,
    email: utilisateur.email,
    prenom: utilisateur.prenom,
    nom: utilisateur.nom,
    role: utilisateur.role,
    role_label: ROLE_LABELS[utilisateur.role],
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    invited_by: invitedBy ?? null,
  });
  return token;
}

export async function verifierInvitation(token: string): Promise<InvitationInfo> {
  return withFallback(
    () => {
      const info = invitationsDemo.get(token);
      if (!info) throw new Error("Ce lien d'invitation est invalide, expiré ou déjà utilisé.");
      return info;
    },
    async () =>
      get<InvitationInfo>(
        `${endpoints.auth.invitations.verifier}?token=${encodeURIComponent(token)}`,
      ),
    "verifierInvitation",
  );
}

export async function accepterInvitation(
  token: string,
  password: string,
): Promise<{ message: string; email: string }> {
  return withFallback(
    () => {
      const info = invitationsDemo.get(token);
      if (!info) throw new Error("Ce lien d'invitation est invalide, expiré ou déjà utilisé.");
      invitationsDemo.delete(token);
      return { message: "Votre mot de passe est enregistré.", email: info.email };
    },
    async () =>
      post<{ message: string; email: string }>(endpoints.auth.invitations.accepter, {
        token,
        password,
        password_confirmation: password,
      }),
    "accepterInvitation",
  );
}
