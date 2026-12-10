import type { Role } from "./types";

/** Actions nommées contrôlées par le rôle de l'utilisateur connecté. */
export type Permission =
  | "dashboard.view"
  | "equipements.view"
  | "equipements.create"
  | "equipements.edit"
  | "equipements.delete"
  | "equipements.qr"
  | "salles.view"
  | "salles.manage"
  | "categories.manage"
  | "pannes.view_all"
  | "pannes.declare"
  | "pannes.affecter"
  | "pannes.change_statut"
  | "interventions.view_all"
  | "interventions.create"
  | "interventions.update"
  | "mes_pannes.view"
  | "mes_interventions.view"
  | "statistiques.view"
  | "utilisateurs.manage"
  | "parametres.view"
  | "profil.view"
  | "scan.use";

const ALL: Permission[] = [
  "dashboard.view",
  "equipements.view",
  "equipements.create",
  "equipements.edit",
  "equipements.delete",
  "equipements.qr",
  "salles.view",
  "salles.manage",
  "categories.manage",
  "pannes.view_all",
  "pannes.declare",
  "pannes.affecter",
  "pannes.change_statut",
  "interventions.view_all",
  "interventions.create",
  "interventions.update",
  "mes_pannes.view",
  "mes_interventions.view",
  "statistiques.view",
  "utilisateurs.manage",
  "parametres.view",
  "profil.view",
  "scan.use",
];

/** L'administrateur affecte les pannes mais ne réalise ni ne modifie d'intervention. */
const ADMIN: Permission[] = ALL.filter(
  (permission) =>
    permission !== "interventions.create" && permission !== "interventions.update",
);

/**
 * Matrice rôle → permissions (conforme au cahier des charges §3 et §9).
 * Un rôle sans permission ne voit aucun menu : c'est le cas du visiteur,
 * qui reste sur les pages publiques (/scan, fiche équipement, déclaration).
 */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: ADMIN,
  responsable_salle: [
    "dashboard.view",
    "equipements.view",
    "equipements.create",
    "equipements.edit",
    "equipements.qr",
    "salles.view",
    "pannes.view_all",
    "pannes.declare",
    "pannes.affecter",
    "profil.view",
    "parametres.view",
    "scan.use",
  ],
  technicien: [
    "dashboard.view",
    "mes_interventions.view",
    "interventions.update",
    "pannes.declare",
    "profil.view",
    "parametres.view",
    "scan.use",
  ],
  utilisateur: [
    "dashboard.view",
    "mes_pannes.view",
    "pannes.declare",
    "profil.view",
    "parametres.view",
    "scan.use",
  ],
};

/**
 * Préfixes de pages accessibles en plus des menus (pages de détail).
 * Ex. : le technicien n'a pas le menu « Pannes » mais peut ouvrir la fiche
 * d'une panne liée à l'une de ses interventions (/pannes/123).
 * La liste elle-même (/pannes) reste inaccessible car elle ne porte pas le « / ».
 */
export const EXTRA_ACCESS: Record<Role, string[]> = {
  admin: [],
  responsable_salle: ["/interventions/"],
  technicien: ["/equipements/", "/pannes/", "/interventions/"],
  utilisateur: ["/equipements/", "/pannes/"],
};

/** Vrai si le rôle possède la permission demandée. */
export function can(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}
