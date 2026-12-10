"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  QrCode,
  ScanLine,
  Wrench,
} from "lucide-react";
import Link from "next/link";

const ATOUTS = [
  { icon: QrCode, texte: "Un QR code unique par équipement, généré et imprimable." },
  { icon: ScanLine, texte: "Scan instantané au smartphone, sans application native." },
  { icon: Wrench, texte: "Déclaration de pannes et suivi des interventions en temps réel." },
  { icon: BarChart3, texte: "Statistiques de maintenance et historique centralisé." },
  { icon: FileSpreadsheet, texte: "Un référentiel unique : fini les fichiers Excel dispersés." },
];

const QR_SIZE = 15;

/**
 * Motif déterministe façon QR code (repères de détection aux 3 coins + modules).
 * Déterministe (sans Math.random) pour garantir la parité serveur/client.
 */
function estModule(x: number, y: number): boolean {
  const dansRepere = (cx: number, cy: number) => {
    if (x < cx || x > cx + 4 || y < cy || y > cy + 4) return false;
    const dx = x - cx;
    const dy = y - cy;
    return dx === 0 || dx === 4 || dy === 0 || dy === 4 || (dx === 2 && dy === 2);
  };
  if (dansRepere(0, 0) || dansRepere(QR_SIZE - 5, 0) || dansRepere(0, QR_SIZE - 5)) {
    return true;
  }
  if (
    (x <= 4 && y <= 4) ||
    (x >= QR_SIZE - 5 && y <= 4) ||
    (x <= 4 && y >= QR_SIZE - 5)
  ) {
    return false;
  }
  return (x * 3 + y * 5 + x * y) % 5 < 2;
}

/** Carte blanche contenant le QR animé + une ligne de scan balayante. */
function QrCodeAnime({ reduit }: { reduit: boolean }) {
  return (
    <div className="relative mx-auto w-56 shrink-0 sm:w-64">
      {/* Halo pulsé derrière la carte */}
      {!reduit ? (
        <motion.div
          aria-hidden="true"
          className="absolute -inset-4 rounded-3xl bg-sky-400/25 blur-2xl"
          animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.05, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}

      <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-2xl shadow-blue-950/40">
        <div
          className="grid"
          style={{ gridTemplateColumns: `repeat(${QR_SIZE}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {Array.from({ length: QR_SIZE * QR_SIZE }).map((_, index) => {
            const x = index % QR_SIZE;
            const y = Math.floor(index / QR_SIZE);
            return (
              <div
                key={index}
                className={estModule(x, y) ? "aspect-square bg-slate-900" : "aspect-square"}
              />
            );
          })}
        </div>

        {/* Ligne de scan */}
        {!reduit ? (
          <motion.div
            aria-hidden="true"
            className="absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-sky-400/50 to-transparent"
            initial={{ top: "-2.5rem" }}
            animate={{ top: ["-2.5rem", "110%"] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
          />
        ) : null}
      </div>

      {/* Viseur : 4 coins */}
      <span aria-hidden="true" className="absolute -left-3 -top-3 size-7 rounded-tl-lg border-l-4 border-t-4 border-white/80" />
      <span aria-hidden="true" className="absolute -right-3 -top-3 size-7 rounded-tr-lg border-r-4 border-t-4 border-white/80" />
      <span aria-hidden="true" className="absolute -bottom-3 -left-3 size-7 rounded-bl-lg border-b-4 border-l-4 border-white/80" />
      <span aria-hidden="true" className="absolute -bottom-3 -right-3 size-7 rounded-br-lg border-b-4 border-r-4 border-white/80" />
    </div>
  );
}

/** Petite carte flottante (statut équipement, intervention, statistique). */
function CarteFlottante({
  className,
  delay,
  reduit,
  children,
}: {
  className: string;
  delay: number;
  reduit: boolean;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={reduit ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -8, 0] }}
      transition={
        reduit
          ? { duration: 0.3, delay }
          : {
              opacity: { duration: 0.4, delay, ease: "easeOut" },
              y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay },
            }
      }
      className={`absolute flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-card-foreground shadow-lg shadow-blue-950/30 ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Panneau décoratif de la page de connexion : illustration animée du projet
 * (QR code scanné, fiche équipement, intervention, statistiques) générée en
 * CSS/React — aucune image externe. Les animations sont désactivées quand
 * l'utilisateur préfère les mouvements réduits (prefers-reduced-motion).
 */
export function LoginVisual() {
  const reduit = useReducedMotion() ?? false;

  return (
    <section className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br from-primary via-primary to-brand-dark p-8 text-primary-foreground lg:flex lg:p-12">
      {/* Trame de points décorative */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:24px_24px]"
      />
      {/* Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-1/4 size-72 rounded-full bg-sky-400/20 blur-3xl"
      />

      <Link
        href="/"
        className="relative inline-flex items-center gap-2 text-sm text-primary-foreground/90 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-white"
        tabIndex={-1}
      >
        ← Retour à l&apos;accueil
      </Link>

      <div className="relative flex flex-1 flex-col items-center gap-10 py-10 lg:flex-row lg:justify-between lg:gap-6">
        {/* Texte de présentation */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="max-w-md text-center lg:text-left"
        >
          <div className="flex items-center justify-center gap-3 lg:justify-start">
            <span className="flex size-11 items-center justify-center rounded-xl bg-white/15">
              <QrCode className="size-6" aria-hidden="true" />
            </span>
            <div className="text-left">
              <p className="text-lg font-semibold">QR-Maintenance</p>
              <p className="text-sm text-primary-foreground/80">Universitaire</p>
            </div>
          </div>
          <h1 className="mt-6 text-2xl font-semibold leading-tight tracking-tight md:text-3xl">
            Toute la maintenance des équipements de l&apos;université, au même endroit.
          </h1>
          <ul className="mt-6 hidden space-y-3 text-sm lg:block">
            {ATOUTS.map((atout) => (
              <li key={atout.texte} className="flex items-start gap-3 text-primary-foreground/90">
                <atout.icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {atout.texte}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Illustration animée */}
        <div className="relative py-8">
          <QrCodeAnime reduit={reduit} />

          {/* Statut équipement */}
          <CarteFlottante className="-left-4 top-0 sm:-left-14" delay={0.2} reduit={reduit}>
            <span className="flex size-8 items-center justify-center rounded-lg bg-success/10 text-success">
              <CheckCircle2 className="size-4" />
            </span>
            <span className="text-xs">
              <span className="block font-mono font-medium">PC-INFO-001</span>
              <span className="block text-muted-foreground">En service</span>
            </span>
          </CarteFlottante>

          {/* Intervention */}
          <CarteFlottante className="-right-4 top-1/3 sm:-right-12" delay={0.5} reduit={reduit}>
            <span className="flex size-8 items-center justify-center rounded-lg bg-warning/15 text-warning">
              <Wrench className="size-4" />
            </span>
            <span className="text-xs">
              <span className="block font-medium">Intervention</span>
              <span className="block text-muted-foreground">Technicien affecté</span>
            </span>
          </CarteFlottante>

          {/* Statistique */}
          <CarteFlottante className="-bottom-2 left-4 sm:left-10" delay={0.8} reduit={reduit}>
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <BarChart3 className="size-4" />
            </span>
            <span className="text-xs">
              <span className="block font-semibold">87 résolues</span>
              <span className="block text-muted-foreground">Interventions terminées</span>
            </span>
          </CarteFlottante>
        </div>
      </div>

      <p className="relative text-xs text-primary-foreground/70">
        Application web responsive — ordinateur, tablette et smartphones.
      </p>
    </section>
  );
}

