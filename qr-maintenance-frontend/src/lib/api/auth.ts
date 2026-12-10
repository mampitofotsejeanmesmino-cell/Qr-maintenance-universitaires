import type { Utilisateur } from "../types";
import { get, post } from "./client";
import { endpoints, STORAGE_KEYS, USE_MOCK } from "./config";
import { withFallback } from "./request";
import { utilisateurFromBackend } from "./mappers";
import { utilisateurs } from "../mock/utilisateurs";

/** Mot de passe unique des comptes de démonstration. */
export const DEMO_PASSWORD = "demo1234";

export interface Session {
  access: string;
  refresh: string;
  user: Utilisateur;
  must_change_password: boolean;
}

/** Ouvre une session (mock local ou endpoint Django `auth/login/`). */
export async function login(email: string, password: string): Promise<Session> {
  return withFallback(
    () => {
      const user = utilisateurs.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!user) throw new Error("Aucun compte ne correspond à cette adresse e-mail.");
      if (password !== DEMO_PASSWORD) throw new Error("Mot de passe incorrect.");
      if (!user.actif) throw new Error("Ce compte est désactivé. Contactez l'administrateur.");
      return { access: `demo-token-${user.id}`, refresh: `demo-refresh-${user.id}`, user, must_change_password: false };
    },
    async () => {
      const data = await post<{
        access: string;
        refresh: string;
        user: Record<string, unknown>;
        must_change_password?: boolean;
      }>(
        endpoints.auth.login,
        { email: email.trim(), password },
      );
      // Mapper la réponse Django vers le format attendu par le frontend
      return {
        access: data.access,
        refresh: data.refresh,
        user: utilisateurFromBackend(data.user),
        must_change_password: data.must_change_password ?? false,
      };
    },
    "login",
  );
}

/** Profil de l'utilisateur connecté (vérifie le jeton conservé en local). */
export async function fetchMe(): Promise<Utilisateur | null> {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(STORAGE_KEYS.user);
  if (!stored) return null;
  const local = JSON.parse(stored) as Utilisateur;
  // En mode démo, le profil local est la source de vérité : aucune latence
  // simulée n'est ajoutée au démarrage de l'application.
  if (USE_MOCK) return local;
  return withFallback(
    () => local,
    async () => utilisateurFromBackend(await get<Record<string, unknown>>(endpoints.auth.me)),
    "fetchMe",
  );
}
