/* eslint-disable @typescript-eslint/no-explicit-any */
import type { GravitePanne, ListParams, Paginated, Panne, StatutPanne } from "../types";
import { get, patch, post } from "./client";
import { endpoints } from "./config";
import { queryString, withFallback } from "./request";
import { equipements as mockEquipements } from "../mock/equipements";
import { interventions as mockInterventions } from "../mock/interventions";
import { pannes as mockPannes } from "../mock/pannes";
import { utilisateurs } from "../mock/utilisateurs";
import { matchesSearch, nextId, paginate } from "../mock/query";
import {
  panneFromBackend,
  panneInputToBackend,
  panneStatutToBackend,
} from "./mappers";

const STATUTS_CLOTURES: StatutPanne[] = ["resolue", "cloturee"];

export interface PanneListParams extends ListParams {
  statut?: StatutPanne;
  gravite?: GravitePanne;
  technicienId?: number;
  equipementId?: number;
  /** Filtre « mes déclarations » : pannes déposées par l'utilisateur connecté. */
  declarantId?: number;
}

export interface PanneInput {
  equipementId: number;
  titre: string;
  description: string;
  gravite: GravitePanne;
  declarantId: number;
}

export async function listPannes(params?: PanneListParams): Promise<Paginated<Panne>> {
  return withFallback(
    () => {
      const filtered = mockPannes.filter(
        (p) =>
          matchesSearch(p, params?.search, ["reference", "titre", "equipementNom", "equipementCode", "salleNom"]) &&
          (!params?.statut || p.statut === params.statut) &&
          (!params?.gravite || p.gravite === params.gravite) &&
          (!params?.technicienId || p.technicienId === params.technicienId) &&
          (!params?.equipementId || p.equipementId === params.equipementId) &&
          (!params?.declarantId || p.declarantId === params.declarantId),
      );
      return paginate(filtered, params);
    },
    async () => {
      const response = await get<Paginated<any>>(
        endpoints.pannes +
          queryString({
            search: params?.search,
            page: params?.page,
            page_size: params?.pageSize,
            statut: params?.statut ? panneStatutToBackend(params.statut) : undefined,
            priorite: params?.gravite,
            technicien: params?.technicienId,
            equipement: params?.equipementId,
            declarant: params?.declarantId,
          }),
      );
      return {
        count: response.count,
        next: response.next,
        previous: response.previous,
        results: (response.results ?? []).map((r: any) => panneFromBackend(r)),
      };
    },
    "listPannes",
  );
}

export async function getPanne(id: number): Promise<Panne> {
  return withFallback(
    () => {
      const found = mockPannes.find((p) => p.id === id);
      if (!found) throw new Error("Panne introuvable.");
      return found;
    },
    async () => {
      const raw = await get<any>(`${endpoints.pannes}${id}/`);
      return panneFromBackend(raw);
    },
    "getPanne",
  );
}

/** Déclare une nouvelle panne et met à jour l'état de l'équipement. */
export async function createPanne(input: PanneInput): Promise<Panne> {
  return withFallback(
    () => {
      const equipement = mockEquipements.find((e) => e.id === input.equipementId);
      if (!equipement) throw new Error("Équipement introuvable.");
      const declarant = utilisateurs.find((u) => u.id === input.declarantId);
      const id = mockPannes.reduce((max, p) => Math.max(max, p.id), 0) + 1;
      const created: Panne = {
        id,
        reference: `PAN-2026-${String(id).padStart(3, "0")}`,
        equipementId: equipement.id,
        equipementNom: equipement.nom,
        equipementCode: equipement.code,
        salleNom: equipement.salleNom,
        titre: input.titre,
        description: input.description,
        gravite: input.gravite,
        statut: "ouverte",
        declarantId: input.declarantId,
        declarantNom: declarant ? `${declarant.prenom} ${declarant.nom}` : "Utilisateur",
        dateDeclaration: new Date().toISOString(),
        technicienId: null,
        technicienNom: null,
        interventionId: null,
      };
      mockPannes.unshift(created);
      equipement.pannesOuvertes += 1;
      if (equipement.etat === "fonctionnel") equipement.etat = "en_panne";
      return created;
    },
    async () => panneFromBackend(await post<any>(endpoints.pannes, panneInputToBackend(input))),
    "createPanne",
  );
}

/** Signalement déposé par un visiteur (sans compte) — nom et e-mail obligatoires. */
export interface SignalementVisiteurInput {
  equipementId: number;
  nom: string;
  email: string;
  titre: string;
  description: string;
  gravite: GravitePanne;
}

export async function createSignalementVisiteur(
  input: SignalementVisiteurInput,
): Promise<Panne> {
  return withFallback(
    () => {
      const equipement = mockEquipements.find((e) => e.id === input.equipementId);
      if (!equipement) throw new Error("Équipement introuvable.");
      const id = mockPannes.reduce((max, p) => Math.max(max, p.id), 0) + 1;
      const created: Panne = {
        id,
        reference: `PAN-2026-${String(id).padStart(3, "0")}`,
        equipementId: equipement.id,
        equipementNom: equipement.nom,
        equipementCode: equipement.code,
        salleNom: equipement.salleNom,
        titre: input.titre,
        description: `${input.description}\n\nSignalement de ${input.nom} (${input.email}).`,
        gravite: input.gravite,
        statut: "ouverte",
        declarantId: -1,
        declarantNom: `${input.nom} (visiteur)`,
        dateDeclaration: new Date().toISOString(),
        technicienId: null,
        technicienNom: null,
        interventionId: null,
      };
      mockPannes.unshift(created);
      equipement.pannesOuvertes += 1;
      if (equipement.etat === "fonctionnel") equipement.etat = "en_panne";
      return created;
    },
    async () => {
      const data = await post<{ reference: string; message: string }>(
        `${endpoints.pannes}signaler/`,
        {
          equipement_id: input.equipementId,
          titre: input.titre,
          description: input.description,
          gravite: input.gravite,
          nom: input.nom,
          email: input.email,
        },
      );
      return {
        id: 0,
        reference: data.reference,
        equipementId: input.equipementId,
        equipementNom: "",
        equipementCode: "",
        salleNom: "",
        titre: input.titre,
        description: input.description,
        gravite: input.gravite,
        statut: "ouverte",
        declarantId: -1,
        declarantNom: input.nom,
        dateDeclaration: new Date().toISOString(),
        technicienId: null,
        technicienNom: null,
        interventionId: null,
      } satisfies Panne;
    },
    "createSignalementVisiteur",
  );
}

/** Change le statut d'une panne en cohérence avec l'équipement concerné. */
export async function updateStatutPanne(id: number, statut: StatutPanne): Promise<Panne> {
  return withFallback(
    () => {
      const panne = mockPannes.find((p) => p.id === id);
      if (!panne) throw new Error("Panne introuvable.");
      const wasClosed = STATUTS_CLOTURES.includes(panne.statut);
      const willClose = STATUTS_CLOTURES.includes(statut);
      panne.statut = statut;
      const equipement = mockEquipements.find((e) => e.id === panne.equipementId);
      if (equipement && wasClosed !== willClose) {
        equipement.pannesOuvertes = Math.max(
          0,
          equipement.pannesOuvertes + (willClose ? -1 : 1),
        );
        if (willClose && equipement.etat === "en_panne") equipement.etat = "fonctionnel";
        if (!willClose && equipement.etat === "fonctionnel") equipement.etat = "en_panne";
      }
      return panne;
    },
    async () =>
      panneFromBackend(
        await patch<any>(`${endpoints.pannes}${id}/`, {
          statut: panneStatutToBackend(statut),
        }),
      ),
    "updateStatutPanne",
  );
}

/** Affecte la panne à un technicien et crée automatiquement l'intervention. */
export async function affecterPanne(id: number, technicienId: number): Promise<Panne> {
  return withFallback(
    () => {
      const panne = mockPannes.find((p) => p.id === id);
      const technicien = utilisateurs.find((u) => u.id === technicienId && u.role === "technicien");
      if (!panne) throw new Error("Panne introuvable.");
      if (!technicien) throw new Error("Technicien introuvable.");
      panne.technicienId = technicien.id;
      panne.technicienNom = `${technicien.prenom} ${technicien.nom}`;
      panne.statut = "affectee";
      if (panne.interventionId == null) {
        const intId = nextId(mockInterventions);
        const planifiee = new Date();
        planifiee.setDate(planifiee.getDate() + 1);
        planifiee.setHours(9, 0, 0, 0);
        mockInterventions.unshift({
          id: intId,
          reference: `INT-2026-${String(intId).padStart(3, "0")}`,
          panneId: panne.id,
          panneReference: panne.reference,
          equipementId: panne.equipementId,
          equipementNom: panne.equipementNom,
          equipementCode: panne.equipementCode,
          technicienId: technicien.id,
          technicienNom: panne.technicienNom,
          statut: "planifiee",
          priorite: panne.gravite === "critique" ? "urgente" : "normale",
          datePlanifiee: planifiee.toISOString(),
          dateDebut: null,
          dateFin: null,
          dureeMinutes: null,
          cout: null,
          rapport: "",
          piecesChangees: [],
        });
        panne.interventionId = intId;
      }
      return panne;
    },
    async () =>
      panneFromBackend(
        await post<any>(`${endpoints.pannes}${id}/affecter/`, { technicien: technicienId }),
      ),
    "affecterPanne",
  );
}

