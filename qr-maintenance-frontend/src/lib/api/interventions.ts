/* eslint-disable @typescript-eslint/no-explicit-any */
import type {
  Intervention,
  ListParams,
  Paginated,
  PrioriteIntervention,
  StatutIntervention,
} from "../types";
import { get, patch, post } from "./client";
import { endpoints } from "./config";
import { queryString, withFallback } from "./request";
import { equipements as mockEquipements } from "../mock/equipements";
import { interventions as mockInterventions } from "../mock/interventions";
import { pannes as mockPannes } from "../mock/pannes";
import { utilisateurs } from "../mock/utilisateurs";
import { matchesSearch, nextId, paginate } from "../mock/query";
import { interventionFromBackend, interventionToBackend } from "./mappers";

export interface InterventionListParams extends ListParams {
  statut?: StatutIntervention;
  priorite?: PrioriteIntervention;
  technicienId?: number;
}

export interface InterventionInput {
  equipementId: number;
  panneId: number | null;
  technicienId: number;
  datePlanifiee: string;
  priorite: PrioriteIntervention;
  rapport: string;
}

export async function listInterventions(
  params?: InterventionListParams,
): Promise<Paginated<Intervention>> {
  return withFallback(
    () => {
      const filtered = mockInterventions.filter(
        (i) =>
          matchesSearch(i, params?.search, ["reference", "equipementNom", "equipementCode", "technicienNom"]) &&
          (!params?.statut || i.statut === params.statut) &&
          (!params?.priorite || i.priorite === params.priorite) &&
          (!params?.technicienId || i.technicienId === params.technicienId),
      );
      return paginate(filtered, params);
    },
    async () => {
      const response = await get<Paginated<any>>(
        endpoints.interventions +
          queryString({
            search: params?.search,
            page: params?.page,
            page_size: params?.pageSize,
            statut: params?.statut === "planifiee" ? "affectee" : params?.statut,
            panne__priorite: params?.priorite
              ? { basse: "faible", normale: "moyenne", haute: "urgente", urgente: "critique" }[params.priorite]
              : undefined,
            technicien: params?.technicienId,
          }),
      );
      return {
        count: response.count,
        next: response.next,
        previous: response.previous,
        results: (response.results ?? []).map(interventionFromBackend),
      };
    },
    "listInterventions",
  );
}

export async function getIntervention(id: number): Promise<Intervention> {
  return withFallback(
    () => {
      const found = mockInterventions.find((i) => i.id === id);
      if (!found) throw new Error("Intervention introuvable.");
      return found;
    },
    async () => interventionFromBackend(await get<any>(`${endpoints.interventions}${id}/`)),
    "getIntervention",
  );
}

export async function createIntervention(input: InterventionInput): Promise<Intervention> {
  return withFallback(
    () => {
      const equipement = mockEquipements.find((e) => e.id === input.equipementId);
      const technicien = utilisateurs.find((u) => u.id === input.technicienId);
      if (!equipement) throw new Error("Équipement introuvable.");
      if (!technicien) throw new Error("Technicien introuvable.");
      const id = nextId(mockInterventions);
      const panne = input.panneId ? mockPannes.find((p) => p.id === input.panneId) : null;
      const created: Intervention = {
        id,
        reference: `INT-2026-${String(id).padStart(3, "0")}`,
        panneId: panne?.id ?? null,
        panneReference: panne?.reference ?? null,
        equipementId: equipement.id,
        equipementNom: equipement.nom,
        equipementCode: equipement.code,
        technicienId: technicien.id,
        technicienNom: `${technicien.prenom} ${technicien.nom}`,
        statut: "planifiee",
        priorite: input.priorite,
        datePlanifiee: input.datePlanifiee,
        dateDebut: null,
        dateFin: null,
        dureeMinutes: null,
        cout: null,
        rapport: input.rapport,
        piecesChangees: [],
      };
      mockInterventions.unshift(created);
      if (panne) {
        panne.interventionId = id;
        panne.technicienId = technicien.id;
        panne.technicienNom = created.technicienNom;
        panne.statut = "affectee";
      }
      return created;
    },
    async () => {
      if (!input.panneId) {
        throw new Error("Une panne doit être sélectionnée pour créer une intervention.");
      }
      return interventionFromBackend(
        await post<any>(
          endpoints.interventions,
          interventionToBackend({
            panneId: input.panneId,
            technicienId: input.technicienId,
            rapport: input.rapport,
          }),
        ),
      );
    },
    "createIntervention",
  );
}

/** Met à jour une intervention ; la clôture synchronise panne et équipement. */
export async function updateIntervention(
  id: number,
  input: Partial<Intervention> & { statut?: StatutIntervention },
): Promise<Intervention> {
  return withFallback(
    () => {
      const index = mockInterventions.findIndex((i) => i.id === id);
      if (index === -1) throw new Error("Intervention introuvable.");
      const intervention = mockInterventions[index];
      const previousStatut = intervention.statut;
      const now = new Date().toISOString();

      if (input.statut === "en_cours" && !intervention.dateDebut) input.dateDebut = now;
      if (input.statut === "terminee" && previousStatut !== "terminee") {
        input.dateFin = now;
        const debut = intervention.dateDebut ? new Date(intervention.dateDebut) : new Date(intervention.datePlanifiee);
        input.dureeMinutes = Math.max(5, Math.round((Date.now() - debut.getTime()) / 60_000));
      }

      const updated: Intervention = { ...intervention, ...input };
      mockInterventions[index] = updated;

      if (input.statut === "terminee" && previousStatut !== "terminee") {
        const equipement = mockEquipements.find((e) => e.id === updated.equipementId);
        if (equipement && ["en_panne", "en_reparation"].includes(equipement.etat)) {
          equipement.etat = "fonctionnel";
          equipement.derniereIntervention = now;
        }
        if (updated.panneId) {
          const panne = mockPannes.find((p) => p.id === updated.panneId);
          if (panne && !["resolue", "cloturee"].includes(panne.statut)) {
            panne.statut = "resolue";
            if (equipement) equipement.pannesOuvertes = Math.max(0, equipement.pannesOuvertes - 1);
          }
        }
      }
      return updated;
    },
    async () =>
      interventionFromBackend(
        await patch<any>(`${endpoints.interventions}${id}/`, interventionToBackend(input)),
      ),
    "updateIntervention",
  );
}
