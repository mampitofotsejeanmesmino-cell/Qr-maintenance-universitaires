import type {
  EtatEquipement,
  GravitePanne,
  PrioriteIntervention,
  Role,
  StatutIntervention,
  StatutPanne,
  TypeNotification,
} from "./types";

/** Libellés français de toutes les valeurs d'énumération de l'application. */

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrateur",
  responsable_salle: "Responsable de salle",
  technicien: "Technicien",
  utilisateur: "Utilisateur",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  admin: "Accès total : utilisateurs, salles, catégories, équipements, QR, statistiques et exports.",
  responsable_salle:
    "Gère les équipements de ses salles, génère les QR codes et consulte leurs pannes.",
  technicien:
    "Consulte ses interventions affectées, met à jour leur statut et rédige les comptes-rendus.",
  utilisateur: "Scanne les QR codes, consulte les fiches et déclare des pannes.",
};

export const ETAT_LABELS: Record<EtatEquipement, string> = {
  fonctionnel: "Fonctionnel",
  en_panne: "En panne",
  en_reparation: "En réparation",
  hors_service: "Hors service",
  reforme: "Réformé",
};

export const ETAT_DESCRIPTIONS: Record<EtatEquipement, string> = {
  fonctionnel: "L'équipement est utilisable normalement.",
  en_panne: "Une panne est ouverte et non résolue.",
  en_reparation: "Une intervention de maintenance est en cours.",
  hors_service: "L'équipement est temporairement inutilisable.",
  reforme: "L'équipement est retiré du parc et n'est plus réparé.",
};

export const STATUT_PANNE_LABELS: Record<StatutPanne, string> = {
  ouverte: "Ouverte",
  en_analyse: "En analyse",
  affectee: "Affectée",
  en_cours: "En cours",
  resolue: "Résolue",
  cloturee: "Clôturée",
};

export const GRAVITE_LABELS: Record<GravitePanne, string> = {
  faible: "Faible",
  moyenne: "Moyenne",
  critique: "Critique",
};

export const STATUT_INTERVENTION_LABELS: Record<StatutIntervention, string> = {
  planifiee: "Planifiée",
  en_cours: "En cours",
  en_pause: "En pause",
  terminee: "Terminée",
  annulee: "Annulée",
};

export const PRIORITE_LABELS: Record<PrioriteIntervention, string> = {
  basse: "Basse",
  normale: "Normale",
  haute: "Haute",
  urgente: "Urgente",
};

export const NOTIFICATION_TYPE_LABELS: Record<TypeNotification, string> = {
  nouvelle_panne: "Nouvelle panne",
  affectation: "Affectation",
  resolution: "Résolution",
  evenement_salle: "Événement de salle",
};

export const TYPE_EVENEMENT_LABELS: Record<string, string> = {
  acquisition: "Acquisition",
  panne: "Panne",
  intervention: "Intervention",
  changement_etat: "Changement d'état",
  qr_gener: "QR code",
};

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export const ETAT_BADGE: Record<EtatEquipement, BadgeVariant> = {
  fonctionnel: "secondary",
  en_panne: "destructive",
  en_reparation: "default",
  hors_service: "destructive",
  reforme: "outline",
};

export const STATUT_PANNE_BADGE: Record<StatutPanne, BadgeVariant> = {
  ouverte: "destructive",
  en_analyse: "default",
  affectee: "default",
  en_cours: "default",
  resolue: "secondary",
  cloturee: "outline",
};

export const GRAVITE_BADGE: Record<GravitePanne, BadgeVariant> = {
  faible: "outline",
  moyenne: "default",
  critique: "destructive",
};

export const STATUT_INTERVENTION_BADGE: Record<StatutIntervention, BadgeVariant> = {
  planifiee: "outline",
  en_cours: "default",
  en_pause: "secondary",
  terminee: "secondary",
  annulee: "destructive",
};

export const PRIORITE_BADGE: Record<PrioriteIntervention, BadgeVariant> = {
  basse: "outline",
  normale: "secondary",
  haute: "default",
  urgente: "destructive",
};
