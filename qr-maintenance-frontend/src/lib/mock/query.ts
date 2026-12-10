import type { ListParams, Paginated } from "../types";

/** Normalise une chaîne pour une recherche insensible aux accents et à la casse. */
export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Vrai si au moins un champ de l'élément contient le terme recherché. */
export function matchesSearch<T extends object>(
  item: T,
  term: string | undefined,
  fields: readonly (keyof T)[],
): boolean {
  if (!term) return true;
  const needle = normalize(term);
  return fields.some((field) => {
    const value = item[field];
    return typeof value === "string" && normalize(value).includes(needle);
  });
}

/** Applique tri et pagination sur une collection (équivalent mock de DRF). */
export function paginate<T>(items: T[], params?: ListParams): Paginated<T> {
  const page = Math.max(1, params?.page ?? 1);
  const pageSize = Math.max(1, params?.pageSize ?? 10);
  const start = (page - 1) * pageSize;
  const results = items.slice(start, start + pageSize);
  const count = items.length;
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  return {
    count,
    next: page < totalPages ? String(page + 1) : null,
    previous: page > 1 ? String(page - 1) : null,
    results,
  };
}

/** Identifiant entier suivant (créations en mode démo). */
export function nextId(items: { id: number }[]): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}
