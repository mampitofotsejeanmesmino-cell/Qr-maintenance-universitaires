"use client";

import { LayoutDashboard, LogIn, QrCode } from "lucide-react";
import Link from "next/link";
import { type ReactNode } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { Button } from "@/components/ui/button";
import { LandingFooter } from "@/components/landing/landing-footer";

interface PublicShellProps {
  children: ReactNode;
  /** Masque le pied de page (pages très courtes comme la connexion). */
  hideFooter?: boolean;
}

/**
 * Structure des pages publiques (visiteur) : en-tête léger, contenu, pied de page.
 * Un utilisateur connecté voit un raccourci vers son tableau de bord.
 */
export function PublicShell({ children, hideFooter = false }: PublicShellProps) {
  const { user } = useAuth();

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-ring"
            aria-label="QR-Maintenance Universitaire — accueil"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <QrCode className="size-4" aria-hidden="true" />
            </span>
            <span className="truncate text-sm font-semibold">
              QR-Maintenance <span className="hidden sm:inline">Universitaire</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {user ? (
              <Button type="button" size="sm" asChild>
                <Link href="/dashboard">
                  <LayoutDashboard className="mr-1.5 size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Tableau de bord</span>
                </Link>
              </Button>
            ) : (
              <Button type="button" size="sm" variant="outline" asChild>
                <Link href="/login">
                  <LogIn className="mr-1.5 size-4" aria-hidden="true" />
                  Se connecter
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {!hideFooter ? <LandingFooter /> : null}
    </div>
  );
}