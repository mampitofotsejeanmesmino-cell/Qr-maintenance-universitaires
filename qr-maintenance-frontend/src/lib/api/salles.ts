import type { Salle } from "../types";
import { get, patch, post, del } from "./client";
import { endpoints } from "./config";
import { queryString, withFallback } from "./request";
import { matchesSearch, nextId, paginate } from "../mock/query";
import { salles as mockSalles } from "../mock/referentiels";
import type { Paginated } from "../types";

export interface SalleListParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface SalleInput {
  nom: string;
  batiment: string;
  etage: string;
}

export async function listSalles(
  params?: SalleListParams,
): Promise<Paginated<Salle>> {
  return withFallback(
    () => {
      const filtered = mockSalles.filter(
        (s) =>
          matchesSearch(s, params?.search, ["nom", "batiment", "etage", "code"]),
      );
      return paginate(filtered, params);
    },
    () =>
      get<Paginated<Salle>>(
        endpoints.salles +
          queryString({
            search: params?.search,
            page: params?.page,
            page_size: params?.pageSize,
          }),
      ),
    "listSalles",
  );
}

export async function getSalle(id: number): Promise<Salle> {
  return withFallback(
    () => {
      const found = mockSalles.find((s) => s.id === id);
      if (!found) throw new Error("Salle introuvable.");
      return found;
    },
    () => get<Salle>(`${endpoints.salles}${id}/`),
    "getSalle",
  );
}

export async function createSalle(input: SalleInput): Promise<Salle> {
  return withFallback(
    () => {
      const id = nextId(mockSalles);
      const created: Salle = {
        id,
        code: `SAL-${String(id).padStart(3, "0")}`,
        ...input,
      };
      mockSalles.unshift(created);
      return created;
    },
    () => post<Salle>(endpoints.salles, input),
    "createSalle",
  );
}

export async function updateSalle(
  id: number,
  input: Partial<SalleInput>,
): Promise<Salle> {
  return withFallback(
    () => {
      const index = mockSalles.findIndex((s) => s.id === id);
      if (index === -1) throw new Error("Salle introuvable.");
      mockSalles[index] = { ...mockSalles[index], ...input };
      return mockSalles[index];
    },
    () => patch<Salle>(`${endpoints.salles}${id}/`, input),
    "updateSalle",
  );
}

export async function deleteSalle(id: number): Promise<void> {
  return withFallback(
    () => {
      const index = mockSalles.findIndex((s) => s.id === id);
      if (index === -1) throw new Error("Salle introuvable.");
      mockSalles.splice(index, 1);
    },
    () => del<void>(`${endpoints.salles}${id}/`),
    "deleteSalle",
  );
}