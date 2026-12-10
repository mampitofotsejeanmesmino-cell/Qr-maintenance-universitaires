"use client";

import { QrCode } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

const LIENS = [
  { label: "Accueil", href: "/" },
  { label: "Connexion", href: "/login" },
];

/** Pied de page public (§7.7). */
export function LandingFooter() {
  return (
    <footer className="border-t bg-brand-dark text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-white/10">
              <QrCode className="size-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold">QR-Maintenance Universitaire</span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">
            Projet de gestion de maintenance des équipements universitaires par QR code.
          </p>
        </div>

        <nav aria-label="Liens du pied de page" className="space-y-2">
          <p className="text-sm font-semibold">Navigation</p>
          {LIENS.map((lien) => (
            <Link
              key={lien.href}
              href={lien.href}
              className="block text-sm text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            >
              {lien.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() =>
              toast.info("La politique de confidentialité sera publiée avec la version finale.")
            }
            className="block text-sm text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white"
          >
            Politique de confidentialité
          </button>
        </nav>

        <div className="text-sm text-white/60 md:text-right">
          <p>© 2026 QR-Maintenance Universitaire</p>
          <p className="mt-1">Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
