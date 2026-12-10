import type { Categorie } from "../types";
import { get, patch, post, del } from "./client";
import { endpoints } from "./config";
import { queryString, withFallback } from "./request";
import { matchesSearch, nextId, paginate } from "../mock/query";
import { categories as mockCategories } from "../mock/referentiels";
import type { Paginated } from "../types";

export interface CategorieListParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface CategorieInput {
  nom: string;
  description: string;
  delaiInterventionHeures: number;
  icone: string;
}

export async function listCategories(
  params?: CategorieListParams,
): Promise<Paginated<Categorie>> {
  return withFallback(
    () => {
      const filtered = mockCategories.filter(
        (c) =>
          matchesSearch(c, params?.search, ["nom", "description", "icone"]),
      );
      return paginate(filtered, params);
    },
    () =>
      get<Paginated<Categorie>>(
        endpoints.categories +
          queryString({
            search: params?.search,
            page: params?.page,
            page_size: params?.pageSize,
          }),
      ),
    "listCategories",
  );
}

export async function getCategorie(id: number): Promise<Categorie> {
  return withFallback(
    () => {
      const found = mockCategories.find((c) => c.id === id);
      if (!found) throw new Error("Catégorie introuvable.");
      return found;
    },
    () => get<Categorie>(`${endpoints.categories}${id}/`),
    "getCategorie",
  );
}

export async function createCategorie(
  input: CategorieInput,
): Promise<Categorie> {
  return withFallback(
    () => {
      const id = nextId(mockCategories);
      const created: Categorie = {
        id,
        ...input,
      };
      mockCategories.unshift(created);
      return created;
    },
    () => post<Categorie>(endpoints.categories, input),
    "createCategorie",
  );
}

export async function updateCategorie(
  id: number,
  input: Partial<CategorieInput>,
): Promise<Categorie> {
  return withFallback(
    () => {
      const index = mockCategories.findIndex((c) => c.id === id);
      if (index === -1) throw new Error("Catégorie introuvable.");
      mockCategories[index] = { ...mockCategories[index], ...input };
      return mockCategories[index];
    },
    () => patch<Categorie>(`${endpoints.categories}${id}/`, input),
    "updateCategorie",
  );
}

export async function deleteCategorie(id: number): Promise<void> {
  return withFallback(
    () => {
      const index = mockCategories.findIndex((c) => c.id === id);
      if (index === -1) throw new Error("Catégorie introuvable.");
      mockCategories.splice(index, 1);
    },
    () => del<void>(`${endpoints.categories}${id}/`),
    "deleteCategorie",
  );
}