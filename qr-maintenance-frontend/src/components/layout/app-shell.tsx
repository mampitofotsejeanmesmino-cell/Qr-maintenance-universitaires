"use client";

import { Suspense, useState, type ReactNode } from "react";
import { AuthGuard, FullScreenLoader } from "@/components/layout/auth-guard";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { PageTransition } from "@/components/shared/motion";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

/**
 * Structure commune de l'espace connecté :
 * sidebar fixe (desktop), tiroir (mobile), en-tête collant et zone de contenu.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [menuOuvert, setMenuOuvert] = useState(false);

  return (
    <Suspense fallback={<FullScreenLoader label="Vérification de la session…" />}>
      <AuthGuard>
        <div className="flex min-h-dvh w-full">
          {/* Sidebar desktop */}
          <aside className="hidden w-64 shrink-0 border-r bg-card lg:block" aria-label="Menu latéral">
            <div className="sticky top-0 h-dvh">
              <Sidebar />
            </div>
          </aside>

          {/* Tiroir mobile */}
          <Sheet open={menuOuvert} onOpenChange={setMenuOuvert}>
            <SheetContent side="left" className="w-72 p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <Sidebar onNavigate={() => setMenuOuvert(false)} />
            </SheetContent>
          </Sheet>

          <div className="flex min-w-0 flex-1 flex-col">
            <Header onMenuClick={() => setMenuOuvert(true)} />
            <main className="flex flex-1 flex-col p-4 md:p-6">
              <PageTransition>{children}</PageTransition>
            </main>
          </div>
        </div>
      </AuthGuard>
    </Suspense>
  );
}
