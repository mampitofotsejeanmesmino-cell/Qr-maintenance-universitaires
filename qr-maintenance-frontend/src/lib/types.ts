// Types métier de l'application « QR-Maintenance Universitaire ».
// Ces modèles correspondent au futur schéma Django REST Framework.

// Les rôles sont alignés sur le cahier des charges :
// admin, responsable_salle, technicien, utilisateur (connectés)
// + visiteur (parcours public sans compte : scan et déclaration de panne).
export type Role = "admin" | "responsable_salle" | "technicien" | "utilisateur";

export type EtatEquipement =
  | "fonctionnel"
  | "en_panne"
  | "en_reparation"
  | "hors_service"
  | "reforme";

export type GravitePanne = "faible" | "moyenne" | "critique";

export type StatutPanne =
  | "ouverte"
  | "en_analyse"
  | "affectee"
  | "en_cours"
  | "resolue"
  | "cloturee";

export type StatutIntervention =
  | "planifiee"
  | "en_cours"
  | "en_pause"
  | "terminee"
  | "annulee";

export type PrioriteIntervention = "basse" | "normale" | "haute" | "urgente";

export interface Utilisateur {
  id: number;
  email: string;
  prenom: string;
  nom: string;
  telephone: string;
  role: Role;
  service: string;
  actif: boolean;
  dateCreation: string;
  /** Salle gérée (responsable_salle uniquement). */
  salleId?: number | null;
  /** Nombre d'interventions réalisées (techniciens uniquement). */
  interventionsRealisees?: number;
}

/** Informations renvoyées par le backend pour un lien d'invitation valide. */
export interface InvitationInfo {
  token: string;
  email: string;
  prenom: string;
  nom: string;
  role: Role;
  role_label: string;
  expires_at: string;
  invited_by: string | null;
}

export interface Salle {
  id: number;
  code: string;
  nom: string;
  batiment: string;
  etage: string;
  equipementsCount?: number;
}

export interface Categorie {
  id: number;
  nom: string;
  description: string;
  /** Délai maximal d'intervention exprimé en heures (engagement de service). */
  delaiInterventionHeures: number;
  equipementsCount?: number;
  icone: string;
}

export interface Equipement {
  id: number;
  code: string;
  nom: string;
  description: string;
  categorieId: number;
  categorieNom: string;
  salleId: number;
  salleNom: string;
  marque: string;
  modele: string;
  numeroSerie: string;
  etat: EtatEquipement;
  dateAcquisition: string;
  dateGarantie: string | null;
  valeurAchat: number | null;
  referenceQr: string;
  urlQr: string | null;
  derniereIntervention: string | null;
  pannesOuvertes: number;
  historique?: EvenementEquipement[];
}

export interface EvenementEquipement {
  id: number;
  date: string;
  type: "acquisition" | "panne" | "intervention" | "changement_etat" | "qr_gener";
  libelle: string;
  auteur: string;
}

export interface Panne {
  id: number;
  reference: string;
  equipementId: number;
  equipementNom: string;
  equipementCode: string;
  salleNom: string;
  titre: string;
  description: string;
  gravite: GravitePanne;
  statut: StatutPanne;
  declarantId: number;
  declarantNom: string;
  dateDeclaration: string;
  technicienId: number | null;
  technicienNom: string | null;
  interventionId: number | null;
}

export interface Intervention {
  id: number;
  reference: string;
  panneId: number | null;
  panneReference: string | null;
  equipementId: number;
  equipementNom: string;
  equipementCode: string;
  technicienId: number;
  technicienNom: string;
  statut: StatutIntervention;
  priorite: PrioriteIntervention;
  datePlanifiee: string;
  dateDebut: string | null;
  dateFin: string | null;
  dureeMinutes: number | null;
  cout: number | null;
  rapport: string;
  piecesChangees: string[];
}

/** Type de notification interne renvoyée par le backend. */
export type TypeNotification =
  | "nouvelle_panne"
  | "affectation"
  | "resolution"
  | "evenement_salle";

/**
 * Notification destinée à l'utilisateur connecté.
 * Nommée `NotificationApp` pour ne pas entrer en conflit avec l'API DOM `Notification`.
 */
export interface NotificationApp {
  id: number;
  type: TypeNotification;
  titre: string;
  message: string;
  panneId: number | null;
  interventionId: number | null;
  lue: boolean;
  dateCreation: string;
}

/** Données agrégées du tableau de bord et de la page statistiques. */
export interface Statistiques {
  equipementsTotaux: number;
  equipementsFonctionnels: number;
  equipementsEnPanne: number;
  pannesOuvertes: number;
  interventionsEnCours: number;
  interventionsTerminees: number;
  tauxResolution: number;
  delaiMoyenHeures: number;
  pannesParMois: { mois: string; pannes: number; interventions: number }[];
  pannesParCategorie: { nom: string; valeur: number }[];
  pannesParGravite: { nom: string; valeur: number }[];
  equipementsParEtat: { nom: string; valeur: number }[];
  topTechniciens: { nom: string; interventions: number; tauxReussite: number }[];
  pannesParSalle: { nom: string; valeur: number }[];
}

/** Charge paginée renvoyée par l'API Django (format DRF). */
export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

/** Paramètres communs de filtrage des listes. */
export interface ListParams {
  search?: string;
  page?: number;
  pageSize?: number;
  ordering?: string;
}
