"use client";

import { Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { EXTRA_ACCESS } from "@/lib/permissions";

/** Écran de chargement plein cadre (vérification de session). */
export function FullScreenLoader({ label = "Chargement…" }: { label?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3" role="status">
      <Loader2 className="size-7 animate-spin text-muted-foreground" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

/**
 * Protège toutes les pages de l'espace connecté :
 * session absente → redirection vers /login, session en cours → chargement.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const { user, loading, can } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?from=${encodeURIComponent(pathname)}`);
      return;
    }
    // Le rôle n'a aucun accès à cette page : page 403 dédiée (cf. cahier des charges §17.3).
    const autorise = NAV_ITEMS.filter((item) => can(item.permission));
    const accessible =
      autorise.some((item) => pathname === item.href || pathname.startsWith(`${item.href}/`)) ||
      EXTRA_ACCESS[user.role].some((prefix) => pathname.startsWith(prefix));
    if (!accessible) {
      router.replace("/acces-refuse");
    }
  }, [loading, user, pathname, router, can]);

  if (loading || !user) {
    return <FullScreenLoader label="Vérification de la session…" />;
  }

  return <>{children}</>;
}
