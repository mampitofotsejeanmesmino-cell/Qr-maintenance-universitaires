import axios, {
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { API_URL, endpoints, STORAGE_KEYS } from "./config";

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

/**
 * Client HTTP unique de l'application.
 * Toutes les communications avec l'API Django passent par cet objet.
 */
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
    // Neutralise la page d'avertissement de ngrok gratuit qui, sinon, renvoie
    // du HTML à la place du JSON pour les appels API.
    "ngrok-skip-browser-warning": "true",
  },
  timeout: 30_000,
});

// Ajoute le jeton d'authentification à chaque requête sortante.
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem(STORAGE_KEYS.token);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Un seul rafraîchissement à la fois, partagé par toutes les requêtes qui
// reçoivent un 401 simultanément.
let refreshPromise: Promise<string> | null = null;
let redirectionEnCours = false;

/** Purge la session locale et renvoie vers l'écran de connexion. */
function deconnecter(): void {
  if (typeof window === "undefined" || redirectionEnCours) return;
  redirectionEnCours = true;
  localStorage.removeItem(STORAGE_KEYS.token);
  localStorage.removeItem(STORAGE_KEYS.refreshToken);
  localStorage.removeItem(STORAGE_KEYS.user);
  // Navigation plein document volontaire : l'intercepteur vit hors du render
  // de React, un rechargement complet garantit la purge de l'état axios.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/login");
}

/** Échange le refresh token contre un nouveau jeton d'accès (rotation incluse). */
async function rafraichirJeton(): Promise<string> {
  const refresh = localStorage.getItem(STORAGE_KEYS.refreshToken);
  if (!refresh) throw new Error("Aucun jeton de rafraîchissement disponible.");
  const { data } = await axios.post<{ access: string; refresh?: string }>(
    `${API_URL.replace(/\/$/, "")}${endpoints.auth.refresh}`,
    { refresh },
    {
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
    },
  );
  localStorage.setItem(STORAGE_KEYS.token, data.access);
  if (data.refresh) localStorage.setItem(STORAGE_KEYS.refreshToken, data.refresh);
  return data.access;
}

// En cas de jeton expiré, on le rafraîchit et on rejoue la requête d'origine.
// Si le rafraîchissement échoue, la session est purgée et on revient au login.
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (typeof window === "undefined" || !axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const status = error.response?.status;
    const config = error.config as RetryableConfig | undefined;
    const url = config?.url ?? "";
    const estRequeteAuth =
      url.includes("/auth/login/") || url.includes("/auth/refresh/");

    if (status === 401 && config && !config._retry && !estRequeteAuth) {
      config._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = rafraichirJeton().finally(() => {
            refreshPromise = null;
          });
        }
        const access = await refreshPromise;
        config.headers.Authorization = `Bearer ${access}`;
        return api(config);
      } catch {
        deconnecter();
        return Promise.reject(error);
      }
    }

    if (status === 401 && !estRequeteAuth) {
      deconnecter();
    }
    return Promise.reject(error);
  },
);

/** Enveloppe paginée standard de Django REST Framework. */
export async function get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const { data } = await api.get<T>(url, config);
  return data;
}

export async function post<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await api.post<T>(url, body);
  return data;
}

export async function put<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await api.put<T>(url, body);
  return data;
}

export async function patch<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await api.patch<T>(url, body);
  return data;
}

export async function del<T>(url: string): Promise<T> {
  const { data } = await api.delete<T>(url);
  return data;
}
