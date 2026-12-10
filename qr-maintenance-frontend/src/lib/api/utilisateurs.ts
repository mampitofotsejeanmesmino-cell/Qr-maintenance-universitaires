/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Role, Utilisateur } from "../types";
import { get, patch, post } from "./client";
import { endpoints } from "./config";
import { queryString, withFallback } from "./request";
import { matchesSearch, nextId, paginate } from "../mock/query";
import { utilisateurs as mockUtilisateurs } from "../mock/utilisateurs";
import type { Paginated } from "../types";
import { utilisateurFromBackend, utilisateurToBackend } from "./mappers";
import { creerInvitationDemo } from "./invitations";

export interface UtilisateurListParams {
  search?: string;
  role?: Role;
  actif?: boolean;
  page?: number;
  pageSize?: number;
}

export interface UtilisateurInput {
  email: string;
  prenom: string;
  nom: string;
  telephone: string;
  role: Role;
  service: string;
  actif: boolean;
  /** Salle gérée (facultatif, responsable_salle uniquement). */
  salleId?: number | null;
  /** Envoie un lien d'invitation : l'utilisateur choisit son mot de passe. */
  envoyerInvitation?: boolean;
}

export async function listUtilisateurs(
  params?: UtilisateurListParams,
): Promise<Paginated<Utilisateur>> {
  return withFallback(
    () => {
      const filtered = mockUtilisateurs.filter(
        (u) =>
          matchesSearch(u, params?.search, ["prenom", "nom", "email", "service"]) &&
          (!params?.role || u.role === params.role) &&
          (params?.actif === undefined || u.actif === params.actif),
      );
      return paginate(filtered, params);
    },
    async () => {
      const data = await get<any>(
        endpoints.utilisateurs +
          queryString({
            search: params?.search,
            role: params?.role,
            is_active: params?.actif,
            page: params?.page,
            page_size: params?.pageSize,
          }),
      );
      if (Array.isArray(data)) {
        const users = data.map(utilisateurFromBackend);
        return { count: users.length, next: null, previous: null, results: users } as Paginated<Utilisateur>;
      }
      return {
        count: data.count,
        next: data.next,
        previous: data.previous,
        results: (data.results ?? []).map(utilisateurFromBackend),
      };
    },
    "listUtilisateurs",
  );
}

/** Liste simple (sélecteurs de technicien, affectations…). */
export async function listTechniciens(): Promise<Utilisateur[]> {
  return withFallback(
    () => mockUtilisateurs.filter((u) => u.role === "technicien" && u.actif),
    async () =>
      (await get<any[]>(endpoints.techniciens)).map(utilisateurFromBackend),
    "listTechniciens",
  );
}

export async function createUtilisateur(input: UtilisateurInput): Promise<Utilisateur> {
  return withFallback(
    () => {
      if (mockUtilisateurs.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
        throw new Error("Un compte existe déjà avec cette adresse e-mail.");
      }
      const created: Utilisateur = {
        id: nextId(mockUtilisateurs),
        dateCreation: new Date().toISOString(),
        interventionsRealisees: input.role === "technicien" ? 0 : undefined,
        ...input,
      };
      mockUtilisateurs.push(created);
      if (input.envoyerInvitation) {
        const token = creerInvitationDemo(input);
        console.info(
          `[DEMO] Lien d'invitation : /inscription?token=${token} (aucun e-mail envoyé en mode démo).`,
        );
      }
      return created;
    },
    async () => utilisateurFromBackend(await post<any>(endpoints.utilisateurs, utilisateurToBackend(input))),
    "createUtilisateur",
  );
}

export async function updateUtilisateur(
  id: number,
  input: Partial<UtilisateurInput>,
): Promise<Utilisateur> {
  return withFallback(
    () => {
      const index = mockUtilisateurs.findIndex((u) => u.id === id);
      if (index === -1) throw new Error("Utilisateur introuvable.");
      mockUtilisateurs[index] = { ...mockUtilisateurs[index], ...input };
      return mockUtilisateurs[index];
    },
    async () =>
      utilisateurFromBackend(await patch<any>(`${endpoints.utilisateurs}${id}/`, input)),
    "updateUtilisateur",
  );
}

/** Active ou désactive un compte utilisateur. */
export async function toggleUtilisateur(id: number): Promise<Utilisateur> {
  return withFallback(
    () => {
      const user = mockUtilisateurs.find((u) => u.id === id);
      if (!user) throw new Error("Utilisateur introuvable.");
      user.actif = !user.actif;
      return { ...user };
    },
    async () =>
      utilisateurFromBackend(
        await post<any>(`${endpoints.utilisateurs}${id}/`, { action: "toggle" }),
      ),
    "toggleUtilisateur",
  );
}

/** Renvoye le lien d'invitation à un compte déjà créé (action admin). */
export async function renvoyerInvitation(
  id: number,
): Promise<{ message: string; email: string }> {
  return withFallback(
    () => {
      const user = mockUtilisateurs.find((u) => u.id === id);
      if (!user) throw new Error("Utilisateur introuvable.");
      const token = creerInvitationDemo(user);
      console.info(`[DEMO] Lien d'invitation : /inscription?token=${token}`);
      return { message: `Invitation envoyée à ${user.email}.`, email: user.email };
    },
    async () =>
      post<{ message: string; email: string }>(`${endpoints.utilisateurs}${id}/`, {
        action: "inviter",
      }),
    "renvoyerInvitation",
  );
}
