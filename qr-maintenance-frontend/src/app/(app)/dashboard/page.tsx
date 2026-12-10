"use client";

import dynamic from "next/dynamic";
import { FullScreenLoader } from "@/components/layout/auth-guard";
import { TableSkeleton } from "@/components/shared/states";
import { useAuth } from "@/lib/auth/auth-context";

function DashboardSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Chargement du tableau de bord">
      <TableSkeleton rows={2} columns={4} />
      <TableSkeleton rows={4} columns={3} />
    </div>
  );
}

// Chaque tableau de bord est chargé à la demande : seul celui du rôle connecté
// est téléchargé (les graphiques et formulaires des autres rôles sont ignorés).
const AdminDashboard = dynamic(
  () => import("@/components/dashboard/admin-dashboard").then((m) => m.AdminDashboard),
  { ssr: false, loading: DashboardSkeleton },
);
const ResponsableDashboard = dynamic(
  () => import("@/components/dashboard/responsable-dashboard").then((m) => m.ResponsableDashboard),
  { ssr: false, loading: DashboardSkeleton },
);
const TechnicienDashboard = dynamic(
  () => import("@/components/dashboard/technicien-dashboard").then((m) => m.TechnicienDashboard),
  { ssr: false, loading: DashboardSkeleton },
);
const UtilisateurDashboard = dynamic(
  () => import("@/components/dashboard/utilisateur-dashboard").then((m) => m.UtilisateurDashboard),
  { ssr: false, loading: DashboardSkeleton },
);

/**
 * Tableau de bord (cahier des charges §8) : affiche la vue adaptée au rôle
 * de l'utilisateur connecté (admin, responsable_salle, technicien, utilisateur).
 */
export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) return <FullScreenLoader label="Chargement du tableau de bord…" />;

  switch (user.role) {
    case "admin":
      return <AdminDashboard />;
    case "responsable_salle":
      return <ResponsableDashboard />;
    case "technicien":
      return <TechnicienDashboard />;
    case "utilisateur":
      return <UtilisateurDashboard />;
    default:
      return <UtilisateurDashboard />;
  }
}
