import {
  AlertTriangle,
  BarChart3,
  ClipboardList,
  DoorOpen,
  FileWarning,
  LayoutDashboard,
  Laptop,
  ScanLine,
  Settings,
  Tags,
  UserRound,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/lib/permissions";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permission: Permission;
}

/**
 * Navigation principale : filtrée selon les permissions du rôle connecté.
 * Ordre conforme au cahier des charges §9 (menu de l'administrateur de référence).
 */
export const NAV_ITEMS: NavItem[] = [
  { label: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard, permission: "dashboard.view" },
  { label: "Équipements", href: "/equipements", icon: Laptop, permission: "equipements.view" },
  { label: "Salles", href: "/salles", icon: DoorOpen, permission: "salles.view" },
  { label: "Catégories", href: "/categories", icon: Tags, permission: "categories.manage" },
  { label: "Scanner un QR", href: "/scan", icon: ScanLine, permission: "scan.use" },
  { label: "Pannes", href: "/pannes", icon: AlertTriangle, permission: "pannes.view_all" },
  { label: "Mes pannes", href: "/mes-pannes", icon: FileWarning, permission: "mes_pannes.view" },
  { label: "Interventions", href: "/interventions", icon: Wrench, permission: "interventions.view_all" },
  {
    label: "Mes interventions",
    href: "/mes-interventions",
    icon: ClipboardList,
    permission: "mes_interventions.view",
  },
  { label: "Utilisateurs", href: "/utilisateurs", icon: Users, permission: "utilisateurs.manage" },
  { label: "Statistiques", href: "/statistiques", icon: BarChart3, permission: "statistiques.view" },
  { label: "Profil", href: "/profil", icon: UserRound, permission: "profil.view" },
  { label: "Paramètres", href: "/parametres", icon: Settings, permission: "parametres.view" },
];
