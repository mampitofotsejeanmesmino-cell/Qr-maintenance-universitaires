"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, QrCode, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const LIENS = [
  { label: "Accueil", href: "#accueil" },
  { label: "Fonctionnalités", href: "#fonctionnalites" },
  { label: "Comment ça marche ?", href: "#comment-ca-marche" },
];

/** Barre de navigation publique de la page d'accueil (menu hamburger animé sur mobile). */
export function LandingNavbar() {
  const [ouvert, setOuvert] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-ring"
          aria-label="QR-Maintenance Universitaire — accueil"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <QrCode className="size-5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold">QR-Maintenance</span>
            <span className="block text-xs text-muted-foreground">Universitaire</span>
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-6 md:flex">
          {LIENS.map((lien) => (
            <a
              key={lien.href}
              href={lien.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {lien.label}
            </a>
          ))}
          <Button type="button" asChild>
            <Link href="/login">Se connecter</Link>
          </Button>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Button type="button" size="sm" asChild>
            <Link href="/login">Se connecter</Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setOuvert((v) => !v)}
            aria-expanded={ouvert}
            aria-controls="menu-mobile"
            aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {ouvert ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </Button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {ouvert ? (
          <motion.nav
            id="menu-mobile"
            aria-label="Navigation mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t md:hidden"
          >
            <div className="space-y-1 px-4 py-3">
              {LIENS.map((lien) => (
                <a
                  key={lien.href}
                  href={lien.href}
                  onClick={() => setOuvert(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {lien.label}
                </a>
              ))}
              <Link
                href="/login"
                onClick={() => setOuvert(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                Connexion
              </Link>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
