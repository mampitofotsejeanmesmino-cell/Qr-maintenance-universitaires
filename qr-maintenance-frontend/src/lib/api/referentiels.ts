/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Categorie, Salle } from "../types";
import { del, get, patch, post } from "./client";
import { endpoints } from "./config";
import { queryString, withFallback } from "./request";
import { equipements } from "../mock/equipements";
import { categories as mockCategories, salles as mockSalles } from "../mock/referentiels";
import { matchesSearch, nextId } from "../mock/query";
import { categorieFromBackend, salleFromBackend } from "./mappers";

export interface SalleInput {
  nom: string;
  batiment: string;
  etage: string;
}

export interface CategorieInput {
  nom: string;
  description: string;
  delaiInterventionHeures: number;
  icone: string;
}

function withCount<T extends { id: number }>(
  items: T[],
  champ: "categorieId" | "salleId",
): (T & { equipementsCount: number })[] {
  return items.map((item) => ({
    ...item,
    equipementsCount: equipements.filter((e) => e[champ] === item.id).length,
  }));
}

// ---------------------------------------------------------------------------
// Salles
// ---------------------------------------------------------------------------
export async function listSalles(search?: string): Promise<(Salle & { equipementsCount: number })[]> {
  return withFallback(
    () =>
      withCount(
        mockSalles.filter((s) => matchesSearch(s, search, ["code", "nom", "batiment"])),
        "salleId",
      ),
    async () => {
      const data = await get<any>(endpoints.salles + queryString({ search }));
      const items = (Array.isArray(data) ? data : data.results ?? []).map(salleFromBackend);
      return withCount(items, "salleId");
    },
    "listSalles",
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
      mockSalles.push(created);
      return created;
    },
    async () => salleFromBackend(await post<any>(endpoints.salles, input)),
    "createSalle",
  );
}

export async function updateSalle(id: number, input: SalleInput): Promise<Salle> {
  return withFallback(
    () => {
      const index = mockSalles.findIndex((s) => s.id === id);
      if (index === -1) throw new Error("Salle introuvable.");
      mockSalles[index] = { ...mockSalles[index], ...input };
      return mockSalles[index];
    },
    async () => salleFromBackend(await patch<any>(`${endpoints.salles}${id}/`, input)),
    "updateSalle",
  );
}

export async function deleteSalle(id: number): Promise<void> {
  return withFallback(
    () => {
      if (equipements.some((e) => e.salleId === id)) {
        throw new Error("Impossible de supprimer : des équipements sont encore affectés à cette salle.");
      }
      const index = mockSalles.findIndex((s) => s.id === id);
      if (index === -1) throw new Error("Salle introuvable.");
      mockSalles.splice(index, 1);
    },
    () => del<void>(`${endpoints.salles}${id}/`),
    "deleteSalle",
  );
}

// ---------------------------------------------------------------------------
// Catégories
// ---------------------------------------------------------------------------
export async function listCategories(
  search?: string,
): Promise<(Categorie & { equipementsCount: number })[]> {
  return withFallback(
    () =>
      withCount(
        mockCategories.filter((c) => matchesSearch(c, search, ["nom", "description"])),
        "categorieId",
      ),
    async () => {
      const data = await get<any>(endpoints.categories + queryString({ search }));
      const items = (Array.isArray(data) ? data : data.results ?? []).map(categorieFromBackend);
      return withCount(items, "categorieId");
    },
    "listCategories",
  );
}

export async function createCategorie(input: CategorieInput): Promise<Categorie> {
  return withFallback(
    () => {
      const created: Categorie = { id: nextId(mockCategories), ...input };
      mockCategories.push(created);
      return created;
    },
    async () => categorieFromBackend(await post<any>(endpoints.categories, input)),
    "createCategorie",
  );
}

export async function updateCategorie(id: number, input: CategorieInput): Promise<Categorie> {
  return withFallback(
    () => {
      const index = mockCategories.findIndex((c) => c.id === id);
      if (index === -1) throw new Error("Catégorie introuvable.");
      mockCategories[index] = { ...mockCategories[index], ...input };
      return mockCategories[index];
    },
    async () => categorieFromBackend(await patch<any>(`${endpoints.categories}${id}/`, input)),
    "updateCategorie",
  );
}

export async function deleteCategorie(id: number): Promise<void> {
  return withFallback(
    () => {
      if (equipements.some((e) => e.categorieId === id)) {
        throw new Error("Impossible de supprimer : des équipements appartiennent à cette catégorie.");
      }
      const index = mockCategories.findIndex((c) => c.id === id);
      if (index === -1) throw new Error("Catégorie introuvable.");
      mockCategories.splice(index, 1);
    },
    () => del<void>(`${endpoints.categories}${id}/`),
    "deleteCategorie",
  );
}
