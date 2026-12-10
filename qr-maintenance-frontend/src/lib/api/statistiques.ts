import type { Statistiques } from "../types";
import { get } from "./client";
import { endpoints } from "./config";
import { withFallback } from "./request";
import { buildStatistiques } from "../mock/statistiques";
import { statistiquesFromBackend } from "./mappers";

/** Métriques agrégées du tableau de bord et de la page statistiques. */
export async function getStatistiques(): Promise<Statistiques> {
  return withFallback(
    buildStatistiques,
    async () => statistiquesFromBackend(await get<unknown>(endpoints.statistiques)),
    "getStatistiques",
  );
}
