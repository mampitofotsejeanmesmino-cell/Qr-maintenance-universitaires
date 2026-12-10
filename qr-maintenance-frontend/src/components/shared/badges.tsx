import {
  AlertTriangle,
  CheckCircle2,
  CircleSlash,
  Clock,
  FlaskConical,
  Flag,
  Hammer,
  Loader2,
  PauseCircle,
  Power,
  Printer,
  Projector,
  RotateCcw,
  Router,
  Server,
  ShieldAlert,
  Trash2,
  UserCog,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import {
  ETAT_LABELS,
  GRAVITE_LABELS,
  PRIORITE_LABELS,
  ROLE_LABELS,
  STATUT_INTERVENTION_LABELS,
  STATUT_PANNE_LABELS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import type {
  EtatEquipement,
  GravitePanne,
  PrioriteIntervention,
  Role,
  StatutIntervention,
  StatutPanne,
} from "@/lib/types";

/** Badge générique : couleur + icône + texte (jamais la couleur seule). */
export function StatusBadge({
  label,
  variant = "secondary",
  icon: Icon,
  className,
}: {
  label: string;
  variant?: BadgeProps["variant"];
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <Badge variant={variant} className={cn("gap-1 whitespace-nowrap", className)}>
      {Icon ? <Icon className="size-3" aria-hidden="true" /> : null}
      {label}
    </Badge>
  );
}

const ETAT_ICONS: Record<EtatEquipement, LucideIcon> = {
  fonctionnel: CheckCircle2,
  en_panne: AlertTriangle,
  en_reparation: Loader2,
  hors_service: CircleSlash,
  reforme: Trash2,
};

export function EtatBadge({ etat }: { etat: EtatEquipement }) {
  const variants: Record<EtatEquipement, BadgeProps["variant"]> = {
    fonctionnel: "secondary",
    en_panne: "destructive",
    en_reparation: "default",
    hors_service: "destructive",
    reforme: "outline",
  };
  return <StatusBadge label={ETAT_LABELS[etat]} variant={variants[etat]} icon={ETAT_ICONS[etat]} />;
}

const PANNE_ICONS: Record<StatutPanne, LucideIcon> = {
  ouverte: ShieldAlert,
  en_analyse: Clock,
  affectee: UserCog,
  en_cours: Loader2,
  resolue: CheckCircle2,
  cloturee: CheckCircle2,
};

export function StatutPanneBadge({ statut }: { statut: StatutPanne }) {
  const variants: Record<StatutPanne, BadgeProps["variant"]> = {
    ouverte: "destructive",
    en_analyse: "default",
    affectee: "default",
    en_cours: "default",
    resolue: "secondary",
    cloturee: "outline",
  };
  return (
    <StatusBadge label={STATUT_PANNE_LABELS[statut]} variant={variants[statut]} icon={PANNE_ICONS[statut]} />
  );
}

export function GraviteBadge({ gravite }: { gravite: GravitePanne }) {
  const variants: Record<GravitePanne, BadgeProps["variant"]> = {
    faible: "outline",
    moyenne: "default",
    critique: "destructive",
  };
  const icons: Record<GravitePanne, LucideIcon> = {
    faible: Flag,
    moyenne: AlertTriangle,
    critique: ShieldAlert,
  };
  return (
    <StatusBadge label={GRAVITE_LABELS[gravite]} variant={variants[gravite]} icon={icons[gravite]} />
  );
}

const INTERVENTION_ICONS: Record<StatutIntervention, LucideIcon> = {
  planifiee: Clock,
  en_cours: Loader2,
  en_pause: PauseCircle,
  terminee: CheckCircle2,
  annulee: XCircle,
};

export function StatutInterventionBadge({ statut }: { statut: StatutIntervention }) {
  const variants: Record<StatutIntervention, BadgeProps["variant"]> = {
    planifiee: "outline",
    en_cours: "default",
    en_pause: "secondary",
    terminee: "secondary",
    annulee: "destructive",
  };
  return (
    <StatusBadge
      label={STATUT_INTERVENTION_LABELS[statut]}
      variant={variants[statut]}
      icon={INTERVENTION_ICONS[statut]}
    />
  );
}

export function PrioriteBadge({ priorite }: { priorite: PrioriteIntervention }) {
  const variants: Record<PrioriteIntervention, BadgeProps["variant"]> = {
    basse: "outline",
    normale: "secondary",
    haute: "default",
    urgente: "destructive",
  };
  return (
    <StatusBadge label={PRIORITE_LABELS[priorite]} variant={variants[priorite]} icon={Flag} />
  );
}

export function RoleBadge({ role }: { role: Role }) {
  const icons: Record<Role, LucideIcon> = {
    admin: ShieldAlert,
    responsable_salle: UserCog,
    technicien: Hammer,
    utilisateur: FlaskConical,
  };
  return (
    <StatusBadge
      label={ROLE_LABELS[role]}
      variant={role === "admin" ? "default" : "secondary"}
      icon={icons[role]}
    />
  );
}

/** Icône associée au domaine d'un équipement (représentation visuelle du QR). */
export const CATEGORIE_ICONS: Record<string, LucideIcon> = {
  computer: Server,
  projector: Projector,
  printer: Printer,
  flask: FlaskConical,
  battery: Power,
  network: Router,
  refresh: RotateCcw,
  hammer: Hammer,
};
