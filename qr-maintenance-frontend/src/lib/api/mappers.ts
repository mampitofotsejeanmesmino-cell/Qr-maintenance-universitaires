/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Adaptateurs de conversion entre les formats Frontend (TypeScript)
 * et Backend (Django REST Framework).
 * Ces adaptateurs évitent de modifier tous les composants UI :
 * on convertit les données à la frontière API uniquement.
 */

import type { EtatEquipement } from "../types";
import type { GravitePanne, Role, StatutPanne } from "../types";
import type { StatutIntervention } from "../types";
import type { NotificationApp } from "../types";

/* ========================================================================
   1. ÉQUIPEMENTS — mapping des statuts et noms de champs
   ======================================================================== */

/** Frontend → Backend : état de l'équipement */
export function equipementEtatToBackend(etat: EtatEquipement): string {
  const mapping: Record<EtatEquipement, string> = {
    fonctionnel: "en_service",
    en_panne: "en_panne",
    en_reparation: "en_maintenance",
    hors_service: "hors_service",
    reforme: "hors_service",
  };
  return mapping[etat];
}

/** Backend → Frontend : état de l'équipement */
export function equipementEtatFromBackend(statut: string): EtatEquipement {
  const mapping: Record<string, EtatEquipement> = {
    en_service: "fonctionnel",
    en_panne: "en_panne",
    en_maintenance: "en_reparation",
    hors_service: "hors_service",
  };
  return mapping[statut] ?? "fonctionnel";
}

/** Frontend → Backend : nom des champs pour la création/mise à jour d'équipement */
export function equipementInputToBackend(input: {
  nom: string;
  description: string;
  categorieId: number;
  salleId: number;
  marque: string;
  modele: string;
  numeroSerie: string;
  etat: EtatEquipement;
  dateAcquisition: string;
  dateGarantie?: string | null;
  valeurAchat?: number | null;
}): Record<string, unknown> {
  return {
    nom: input.nom,
    description: input.description,
    categorie: input.categorieId,
    salle: input.salleId,
    marque: input.marque,
    modele: input.modele,
    numero_serie: input.numeroSerie,
    statut: equipementEtatToBackend(input.etat),
    date_mise_en_service: input.dateAcquisition || null,
  };
}

/** Backend → Frontend : nom des champs de réponse équipement */
export function equipementFromBackend(raw: any): any {
  if (!raw) return raw;
  return {
    id: raw.id,
    code: raw.code_inventaire ?? raw.code,
    nom: raw.nom,
    description: raw.description ?? "",
    categorieId: raw.categorie ?? raw.categorie_id,
    categorieNom: raw.categorie_nom ?? "",
    salleId: raw.salle ?? raw.salle_id,
    salleNom: raw.salle_nom ?? "",
    marque: raw.marque ?? "",
    modele: raw.modele ?? "",
    numeroSerie: raw.numero_serie ?? "",
    etat: equipementEtatFromBackend(raw.statut ?? raw.etat ?? "en_service"),
    dateAcquisition: raw.date_mise_en_service ?? raw.dateAcquisition ?? "",
    dateGarantie: raw.date_garantie ?? raw.dateGarantie ?? null,
    valeurAchat: raw.valeur_achat ?? raw.valeurAchat ?? null,
    referenceQr: raw.reference_qr ?? raw.referenceQr ?? "",
    urlQr: raw.url_qr ?? raw.urlQr ?? null,
    derniereIntervention: raw.derniere_intervention ?? raw.derniereIntervention ?? null,
    pannesOuvertes: raw.pannes_ouvertes ?? raw.pannesOuvertes ?? 0,
  };
}

/* ========================================================================
   2. PANNES — mapping des statuts et priorités
   ======================================================================== */

/** Frontend → Backend : statut de la panne */
export function panneStatutToBackend(statut: StatutPanne): string {
  const mapping: Record<StatutPanne, string> = {
    ouverte: "declaree",
    en_analyse: "declaree",
    affectee: "affectee",
    en_cours: "en_cours",
    resolue: "resolue",
    cloturee: "cloturee",
  };
  return mapping[statut];
}

/** Backend → Frontend : statut de la panne */
export function panneStatutFromBackend(statut: string): StatutPanne {
  const mapping: Record<string, StatutPanne> = {
    declaree: "ouverte",
    affectee: "affectee",
    en_cours: "en_cours",
    resolue: "resolue",
    cloturee: "cloturee",
  };
  return mapping[statut] ?? "ouverte";
}

/** Frontend → Backend : priorité de la panne */
export function panneGraviteToBackend(gravite: GravitePanne): string {
  return gravite;
}

/** Backend → Frontend : priorité de la panne */
export function panneGraviteFromBackend(priorite: string): GravitePanne {
  return priorite as GravitePanne;
}

/** Frontend → Backend : nom des champs pour la création de panne */
export function panneInputToBackend(input: {
  equipementId: number;
  titre: string;
  description: string;
  gravite: GravitePanne;
  declarantId: number;
}): Record<string, unknown> {
  return {
    equipement: input.equipementId,
    titre: input.titre,
    description: input.description,
    priorite: panneGraviteToBackend(input.gravite),
    declarant: input.declarantId,
  };
}

/** Backend → Frontend : nom des champs de réponse panne */
export function panneFromBackend(raw: any): any {
  if (!raw) return raw;
  return {
    id: raw.id,
    reference: raw.reference,
    equipementId: raw.equipement ?? raw.equipement_id,
    equipementNom: raw.equipement_nom ?? "",
    equipementCode: raw.equipement_code ?? "",
    salleNom: raw.salle_nom ?? "",
    titre: raw.titre,
    description: raw.description,
    gravite: panneGraviteFromBackend(raw.priorite ?? raw.gravite ?? "moyenne"),
    statut: panneStatutFromBackend(raw.statut ?? "declaree"),
    declarantId: raw.declarant ?? raw.declarant_id,
    declarantNom: raw.declarant_nom ?? "",
    dateDeclaration: raw.date_declaration ?? raw.dateDeclaration,
    technicienId: raw.technicien ?? raw.technicien_id ?? null,
    technicienNom: raw.technicien_nom ?? null,
    interventionId: raw.intervention_id ?? raw.interventionId ?? null,
  };
}

/* ========================================================================
   3. INTERVENTIONS — mapping des statuts
   ======================================================================== */

/** Frontend → Backend : statut de l'intervention */
export function interventionStatutToBackend(statut: StatutIntervention): string {
  const mapping: Record<StatutIntervention, string> = {
    planifiee: "planifiee",
    en_cours: "en_cours",
    en_pause: "en_pause",
    terminee: "terminee",
    annulee: "annulee",
  };
  return mapping[statut];
}

/** Backend → Frontend : statut de l'intervention */
export function interventionStatutFromBackend(statut: string): StatutIntervention {
  const mapping: Record<string, StatutIntervention> = {
    affectee: "planifiee",
    en_cours: "en_cours",
    en_attente_piece: "en_pause",
    terminee: "terminee",
    annulee: "annulee",
    planifiee: "planifiee",
    en_pause: "en_pause",
  };
  return mapping[statut] ?? "planifiee";
}

/* ========================================================================
   4. RÔLES
   ======================================================================== */

/** Frontend → Backend : rôle utilisateur (identique) */
export function roleToBackend(role: Role): string {
  return role;
}

/** Backend → Frontend : rôle utilisateur (identique) */
export function roleFromBackend(role: string): Role {
  return role as Role;
}

/* ========================================================================
    5. UTILISATEURS, RÉFÉRENTIELS, INTERVENTIONS ET STATISTIQUES
    ======================================================================== */

export function utilisateurFromBackend(raw: any): any {
  if (!raw) return raw;
  return {
    id: raw.id,
    email: raw.email ?? "",
    prenom: raw.first_name ?? raw.prenom ?? "",
    nom: raw.last_name ?? raw.nom ?? "",
    telephone: raw.telephone ?? "",
    role: roleFromBackend(raw.role ?? "utilisateur"),
    service: raw.service ?? "",
    actif: raw.is_active ?? raw.actif ?? true,
    dateCreation: raw.date_joined ?? raw.dateCreation ?? "",
    salleId: raw.salle ?? raw.salleId ?? null,
    interventionsRealisees: raw.interventions_realisees ?? 0,
  };
}

export function utilisateurToBackend(input: {
  email: string;
  prenom: string;
  nom: string;
  telephone: string;
  role: Role;
  actif?: boolean;
  salleId?: number | null;
  password?: string;
  envoyerInvitation?: boolean;
}): Record<string, unknown> {
  const envoyerInvitation = input.envoyerInvitation === true;
  const password = input.password ?? "Demo1234!";
  return {
    email: input.email,
    username: input.email.split("@")[0] || `${input.prenom}.${input.nom}`.toLowerCase(),
    first_name: input.prenom,
    last_name: input.nom,
    telephone: input.telephone,
    role: roleToBackend(input.role),
    salle: input.salleId ?? null,
    password: envoyerInvitation ? undefined : password,
    password_confirmation: envoyerInvitation ? undefined : password,
    envoyer_invitation: envoyerInvitation,
  };
}

export function salleFromBackend(raw: any): any {
  if (!raw) return raw;
  return {
    id: raw.id,
    code: raw.code ?? "",
    nom: raw.nom ?? "",
    batiment: raw.batiment ?? "",
    etage: raw.etage ?? "",
    equipementsCount: raw.equipements_count ?? raw.equipementsCount ?? 0,
  };
}

export function categorieFromBackend(raw: any): any {
  if (!raw) return raw;
  return {
    id: raw.id,
    nom: raw.nom ?? "",
    description: raw.description ?? "",
    delaiInterventionHeures: raw.delai_intervention_heures ?? 24,
    icone: raw.icone ?? "Laptop",
    equipementsCount: raw.equipements_count ?? raw.equipementsCount ?? 0,
  };
}

export function interventionFromBackend(raw: any): any {
  if (!raw) return raw;
  return {
    id: raw.id,
    reference: raw.reference ?? "",
    panneId: raw.panne ?? raw.panne_id ?? null,
    panneReference: raw.panne_reference ?? null,
    equipementId: raw.equipement ?? null,
    equipementNom: raw.equipement_nom ?? "",
    equipementCode: raw.equipement_code ?? "",
    technicienId: raw.technicien ?? null,
    technicienNom: raw.technicien_nom ?? "",
    statut: interventionStatutFromBackend(raw.statut ?? "affectee"),
    priorite: raw.priorite === "critique" ? "urgente"
      : raw.priorite === "faible" ? "basse"
      : raw.priorite === "moyenne" ? "normale"
      : raw.priorite ?? "normale",
    datePlanifiee: raw.date_affectation ?? raw.datePlanifiee ?? "",
    dateDebut: raw.date_debut ?? raw.dateDebut ?? null,
    dateFin: raw.date_fin ?? raw.date_resolution ?? raw.dateFin ?? null,
    dureeMinutes: raw.duree_minutes ?? null,
    cout: raw.cout ?? null,
    rapport: raw.rapport ?? raw.compte_rendu ?? "",
    piecesChangees: raw.pieces_changees ?? [],
  };
}

export function interventionToBackend(input: {
  panneId?: number | null;
  technicienId?: number;
  statut?: StatutIntervention;
  rapport?: string;
  piecesChangees?: string[];
  cout?: number | null;
  dateDebut?: string | null;
  dateFin?: string | null;
}): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  if (input.panneId !== undefined) payload.panne = input.panneId;
  if (input.technicienId !== undefined) payload.technicien = input.technicienId;
  if (input.statut !== undefined) payload.statut = interventionStatutToBackend(input.statut);
  if (input.rapport !== undefined) payload.compte_rendu = input.rapport;
  if (input.piecesChangees !== undefined) payload.pieces_remplacees = input.piecesChangees.join(", ");
  if (input.cout !== undefined) payload.cout = input.cout;
  if (input.dateDebut !== undefined) payload.date_debut = input.dateDebut;
  if (input.dateFin !== undefined) payload.date_resolution = input.dateFin;
  return payload;
}

export function notificationFromBackend(raw: any): NotificationApp {
  return {
    id: raw.id,
    type: raw.type,
    titre: raw.titre,
    message: raw.message,
    panneId: raw.panne ?? null,
    interventionId: raw.intervention ?? null,
    lue: Boolean(raw.read_at),
    dateCreation: raw.created_at,
  };
}

export function historiqueFromBackend(raw: any): any {
  if (!raw) return raw;
  const type = String(raw.action ?? "changement_etat");
  return {
    id: raw.id,
    date: raw.date_action ?? raw.date ?? "",
    type: type.includes("panne") ? "panne"
      : type.includes("intervention") || type.includes("resolution") ? "intervention"
      : "changement_etat",
    libelle: raw.commentaire || raw.action || "Action enregistrée",
    auteur: raw.acteur_nom ?? "Système",
  };
}

export function statistiquesFromBackend(raw: any): any {
  if (!raw) return raw;
  const parMois = raw.pannes_par_mois ?? raw.periode_data ?? [];
  return {
    equipementsTotaux: raw.total_equipements ?? 0,
    equipementsFonctionnels: raw.equipements?.en_service ?? 0,
    equipementsEnPanne: raw.equipements?.en_panne ?? 0,
    pannesOuvertes: raw.pannes_ouvertes ?? raw.pannes?.ouvertes ?? 0,
    interventionsEnCours: raw.interventions_en_cours ?? raw.interventions?.en_cours ?? 0,
    interventionsTerminees: raw.interventions_terminees ?? raw.interventions?.terminees ?? 0,
    tauxResolution: raw.taux_resolution ?? 0,
    delaiMoyenHeures: raw.mttr_heures ?? 0,
    pannesParMois: Array.isArray(parMois)
      ? parMois.map((m: any) => ({
          mois: m.mois ? String(m.mois).slice(0, 7) : "",
          pannes: m.count ?? m.pannes ?? 0,
          interventions: m.interventions ?? 0,
        }))
      : [],
    pannesParCategorie: raw.pannes_par_categorie ?? [],
    pannesParGravite: (raw.pannes_par_priorite ?? []).map((p: any) => ({
      nom: p.priorite ?? p.nom,
      valeur: p.count ?? p.valeur,
    })),
    equipementsParEtat: [
      { nom: "En service", valeur: raw.equipements?.en_service ?? 0 },
      { nom: "En panne", valeur: raw.equipements?.en_panne ?? 0 },
      { nom: "En maintenance", valeur: raw.equipements?.en_maintenance ?? 0 },
      { nom: "Hors service", valeur: raw.equipements?.hors_service ?? 0 },
    ],
    topTechniciens: (raw.interventions_par_technicien ?? []).map((t: any) => ({
      nom: t.technicien ?? "",
      interventions: t.interventions ?? 0,
      tauxReussite: t.interventions
        ? Math.round(((t.terminees ?? 0) / t.interventions) * 100)
        : 0,
    })),
    pannesParSalle: (raw.pannes_par_salle ?? []).map((s: any) => ({
      nom: s.salle ?? s.nom ?? "",
      valeur: s.count ?? s.valeur ?? 0,
    })),
  };
}