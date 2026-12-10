import axios from "axios";
import { API_URL, USE_MOCK } from "./config";

const MOCK_DELAY_MS = 60;

/** Latence simulée pour reproduire le comportement d'une API réseau. */
export function delay(ms: number = MOCK_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toApiError(error: unknown, label: string): Error {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401 && label === "login") {
      return new Error("Adresse e-mail ou mot de passe incorrect.");
    }
    const data = error.response?.data as
      | { detail?: string; error?: string; message?: string }
      | undefined;
    const detail = data?.detail ?? data?.error ?? data?.message;
    if (detail) return new Error(detail);
    if (error.response) {
      return new Error(`Erreur ${error.response.status} lors de « ${label} ».`);
    }
  }
  return error instanceof Error ? error : new Error(`Impossible de joindre l'API (${label}).`);
}

/**
 * Exécute l'appel API réel, ou les données fictives lorsque le mode démo est
 * actif (`NEXT_PUBLIC_USE_MOCK=true`) ou que l'API Django est injoignable.
 *
 * @param mock  fournisseur des données fictives
 * @param api   appel HTTP réel vers Django REST Framework
 * @param label libellé utilisé dans la console pour diagnostiquer l'échec
 */
export async function withFallback<T>(
  mock: () => T | Promise<T>,
  api: () => Promise<T>,
  label: string,
): Promise<T> {
  if (USE_MOCK) {
    await delay();
    return mock();
  }
  try {
    return await api();
  } catch (error) {
    console.error(`[API] Échec de « ${label} » (${API_URL}).`, error);
    throw toApiError(error, label);
  }
}

/** Génère une chaîne de requête à partir d'objets de paramètres. */
export function queryString(params: Record<string, string | number | boolean | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }
  const str = search.toString();
  return str ? `?${str}` : "";
}
