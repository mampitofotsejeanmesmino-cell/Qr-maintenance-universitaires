import type { EquipementListParams } from "./api/equipements";
import type { InterventionListParams } from "./api/interventions";
import type { PanneListParams } from "./api/pannes";
import type { UtilisateurListParams } from "./api/utilisateurs";

/** Clés de cache centralisées de React Query. */
export const queryKeys = {
  equipements: (params?: EquipementListParams) => ["equipements", params ?? {}] as const,
  equipement: (id: number) => ["equipement", id] as const,
  historique: (id: number) => ["historique", id] as const,
  pannes: (params?: PanneListParams) => ["pannes", params ?? {}] as const,
  panne: (id: number) => ["panne", id] as const,
  interventions: (params?: InterventionListParams) => ["interventions", params ?? {}] as const,
  intervention: (id: number) => ["intervention", id] as const,
  notifications: ["notifications"] as const,
  salles: (search?: string) => ["salles", search ?? ""] as const,
  categories: (search?: string) => ["categories", search ?? ""] as const,
  utilisateurs: (params?: UtilisateurListParams) => ["utilisateurs", params ?? {}] as const,
  techniciens: ["techniciens"] as const,
  statistiques: ["statistiques"] as const,
} as const;
