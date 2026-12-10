/* eslint-disable @typescript-eslint/no-explicit-any */
import type {
  Equipement,
  EtatEquipement,
  ListParams,
  Paginated,
} from "../types";
import { del, get, patch, post } from "./client";
import { endpoints } from "./config";
import { queryString, withFallback } from "./request";
import { equipements as mockEquipements } from "../mock/equipements";
import { interventions as mockInterventions } from "../mock/interventions";
import { pannes as mockPannes } from "../mock/pannes";
import { categories, salles } from "../mock/referentiels";
import { matchesSearch, nextId, paginate } from "../mock/query";
import { daysAgo } from "../mock/dates";
import type { EvenementEquipement } from "../types";
import {
  equipementEtatToBackend,
  equipementFromBackend,
  equipementInputToBackend,
  historiqueFromBackend,
} from "./mappers";

export interface EquipementListParams extends ListParams {
  categorieId?: number;
  salleId?: number;
  etat?: EtatEquipement;
}

export interface EquipementInput {
  nom: string;
  description: string;
  categorieId: number;
  salleId: number;
  marque: string;
  modele: string;
  numeroSerie: string;
  etat: EtatEquipement;
  dateAcquisition: string;
  dateGarantie: string | null;
  valeurAchat: number | null;
}

export async function listEquipements(
  params?: EquipementListParams,
): Promise<Paginated<Equipement>> {
  return withFallback(
    async () => {
      const filtered = mockEquipements.filter(
        (e) =>
          matchesSearch(e, params?.search, ["code", "nom", "marque", "modele", "salleNom", "numeroSerie"]) &&
          (!params?.categorieId || e.categorieId === params.categorieId) &&
          (!params?.salleId || e.salleId === params.salleId) &&
          (!params?.etat || e.etat === params.etat),
      );
      return paginate(filtered, params);
    },
    async () => {
      const response = await get<Paginated<any>>(
        endpoints.equipements +
          queryString({
            search: params?.search,
            page: params?.page,
            page_size: params?.pageSize,
            categorie: params?.categorieId,
            salle: params?.salleId,
            statut: params?.etat ? equipementEtatToBackend(params.etat) : undefined,
            ordering: params?.ordering,
          }),
      );
      return {
        count: response.count,
        next: response.next,
        previous: response.previous,
        results: response.results.map((r: any) => equipementFromBackend(r)),
      };
    },
    "listEquipements",
  );
}

export async function getEquipement(id: number): Promise<Equipement> {
  return withFallback(
    () => {
      const found = mockEquipements.find((e) => e.id === id);
      if (!found) throw new Error("Équipement introuvable.");
      return found;
    },
    async () => {
      const raw = await get<any>(`${endpoints.equipements}${id}/`);
      return equipementFromBackend(raw);
    },
    "getEquipement",
  );
}

/** Recherche par code (utilisée après un scan de QR code). */
export async function getEquipementByCode(code: string): Promise<Equipement | null> {
  return withFallback(
    () => mockEquipements.find((e) => e.code === code || e.referenceQr === code) ?? null,
    async () => {
      try {
        const page = await get<Paginated<any>>(
          `${endpoints.equipements}?search=${encodeURIComponent(code)}`,
        );
        const found = page.results?.find((r) => r.code_inventaire === code || r.nom === code);
        return found ? equipementFromBackend(found) : null;
      } catch {
        return null;
      }
    },
    "getEquipementByCode",
  );
}

/** Historique chronologique (acquisition, pannes, interventions). */
export async function getHistorique(id: number): Promise<EvenementEquipement[]> {
  return withFallback(
    () => {
      const equipement = mockEquipements.find((e) => e.id === id);
      if (!equipement) return [];
      const events: EvenementEquipement[] = [
        {
          id: 1,
          date: equipement.dateAcquisition,
          type: "acquisition",
          libelle: `Achat de l'équipement (${equipement.marque} ${equipement.modele})`,
          auteur: "Service des achats",
        },
      ];
      let seq = 2;
      mockPannes
        .filter((p) => p.equipementId === id)
        .forEach((p) => {
          events.push({
            id: seq++,
            date: p.dateDeclaration,
            type: "panne",
            libelle: `Panne déclarée : ${p.titre} (${p.reference})`,
            auteur: p.declarantNom,
          });
        });
      mockInterventions
        .filter((i) => i.equipementId === id)
        .forEach((i) => {
          events.push({
            id: seq++,
            date: i.dateFin ?? i.dateDebut ?? i.datePlanifiee,
            type: "intervention",
            libelle: `Intervention ${i.statut === "terminee" ? "terminée" : "planifiée"} : ${i.reference}`,
            auteur: i.technicienNom,
          });
        });
      if (equipement.derniereIntervention) {
        events.push({
          id: seq++,
          date: daysAgo(1),
          type: "qr_gener",
          libelle: "QR code régénéré et réimprimé",
          auteur: "Administration",
        });
      }
      return events.sort((a, b) => +new Date(b.date) - +new Date(a.date));
    },
    async () =>
      (await get<any[]>(`${endpoints.equipements}${id}/historique/`)).map(historiqueFromBackend),
    "getHistorique",
  );
}

export async function createEquipement(input: EquipementInput): Promise<Equipement> {
  return withFallback(
    () => {
      const id = nextId(mockEquipements);
      const categorie = categories.find((c) => c.id === input.categorieId);
      const salle = salles.find((s) => s.id === input.salleId);
      const created: Equipement = {
        id,
        code: `EQP-${new Date().getFullYear()}-${String(id).padStart(3, "0")}`,
        categorieNom: categorie?.nom ?? "Non classé",
        salleNom: salle ? `${salle.nom} (${salle.code})` : "Non affectée",
        referenceQr: `QR-EQP-${String(id).padStart(3, "0")}`,
        urlQr: null,
        derniereIntervention: null,
        pannesOuvertes: 0,
        ...input,
      };
      mockEquipements.unshift(created);
      return created;
    },
    async () => {
      const payload = equipementInputToBackend(input);
      return equipementFromBackend(await post<any>(endpoints.equipements, payload));
    },
    "createEquipement",
  );
}

export async function updateEquipement(id: number, input: EquipementInput): Promise<Equipement> {
  return withFallback(
    () => {
      const index = mockEquipements.findIndex((e) => e.id === id);
      if (index === -1) throw new Error("Équipement introuvable.");
      const categorie = categories.find((c) => c.id === input.categorieId);
      const salle = salles.find((s) => s.id === input.salleId);
      const updated: Equipement = {
        ...mockEquipements[index],
        ...input,
        categorieNom: categorie?.nom ?? mockEquipements[index].categorieNom,
        salleNom: salle ? `${salle.nom} (${salle.code})` : mockEquipements[index].salleNom,
      };
      mockEquipements[index] = updated;
      return updated;
    },
    async () => {
      const payload = equipementInputToBackend(input);
      return equipementFromBackend(await patch<any>(`${endpoints.equipements}${id}/`, payload));
    },
    "updateEquipement",
  );
}

export async function deleteEquipement(id: number): Promise<void> {
  return withFallback(
    () => {
      const index = mockEquipements.findIndex((e) => e.id === id);
      if (index === -1) throw new Error("Équipement introuvable.");
      mockEquipements.splice(index, 1);
    },
    () => del<void>(`${endpoints.equipements}${id}/`),
    "deleteEquipement",
  );
}

