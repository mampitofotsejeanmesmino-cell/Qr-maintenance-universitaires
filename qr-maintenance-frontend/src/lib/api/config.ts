/**
 * Point d'entrée unique des appels REST.
 * Les chemins sont ceux attendus côté Django REST Framework.
 */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "QR-Maintenance Universitaire";

/** false -> l'application consomme directement l'API Django. */
export const USE_MOCK = (process.env.NEXT_PUBLIC_USE_MOCK ?? "true") !== "false";

export const endpoints = {
  auth: {
    login: "/auth/login/",
    logout: "/auth/logout/",
    me: "/auth/me/",
    refresh: "/auth/refresh/",
    invitations: {
      verifier: "/auth/invitations/verifier/",
      accepter: "/auth/invitations/accepter/",
    },
  },
  equipements: "/equipements/",
  pannes: "/pannes/",
  interventions: "/interventions/",
  notifications: "/notifications/",
  salles: "/salles/",
  categories: "/categories/",
  utilisateurs: "/utilisateurs/",
  techniciens: "/utilisateurs/techniciens/",
  statistiques: "/statistiques/",
  rapports: {
    pdf: "/api/rapports/pdf",
    excel: "/api/rapports/excel",
  },
  scanner: "/scanner/",
} as const;

/** Clés de stockage local utilisées par l'authentification simulée. */
export const STORAGE_KEYS = {
  token: "qrmt_token",
  refreshToken: "qrmt_refresh",
  user: "qrmt_user",
} as const;
