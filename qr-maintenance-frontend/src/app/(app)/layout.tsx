import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";

/** Layout de tout l'espace connecté : sidebar, en-tête, garde d'authentification. */
export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
