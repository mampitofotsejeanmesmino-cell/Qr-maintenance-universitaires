"use client";

import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, QrCode, ScanLine, Wrench } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Visuel décoratif du hero : QR code + fiche équipement + intervention. */
function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
      {/* Carte principale : fiche équipement scannée */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1, ease: "easeOut" }}
        className="rounded-2xl border bg-card p-5 shadow-lg shadow-blue-900/5"
      >
        <div className="flex items-center gap-4">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <QrCode className="size-9" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">PC-INFO-001 — HP ProDesk 400</p>
            <p className="text-xs text-muted-foreground">Salle Informatique 01</p>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
              <CheckCircle2 className="size-3" /> En service
            </span>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-4 text-center">
          <div>
            <p className="text-lg font-semibold text-primary">128</p>
            <p className="text-[11px] text-muted-foreground">Équipements</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-warning">12</p>
            <p className="text-[11px] text-muted-foreground">Pannes en cours</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-success">87</p>
            <p className="text-[11px] text-muted-foreground">Résolues</p>
          </div>
        </div>
      </motion.div>

      {/* Pastille : scan en cours */}
      <motion.div
        initial={{ opacity: 0, x: -18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.25, ease: "easeOut" }}
        className="absolute -left-3 -top-5 flex items-center gap-2 rounded-xl border bg-card px-3 py-2 shadow-md sm:-left-8"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <ScanLine className="size-4" />
        </span>
        <span className="text-xs font-medium">QR scanné ✓</span>
      </motion.div>

      {/* Pastille : intervention planifiée */}
      <motion.div
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.35, ease: "easeOut" }}
        className="absolute -bottom-6 -right-2 flex items-center gap-2 rounded-xl border bg-card px-3 py-2 shadow-md sm:-right-6"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-warning/15 text-warning">
          <Wrench className="size-4" />
        </span>
        <span className="text-xs font-medium">Intervention planifiée</span>
      </motion.div>
    </div>
  );
}

/** Section principale de la page d'accueil (§7.2 du cahier des charges). */
export function Hero() {
  return (
    <section id="accueil" className="relative overflow-hidden">
      {/* Dégradé de fond très discret */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-accent/60 via-background to-background"
      />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="text-center md:text-left"
        >
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <ScanLine className="size-3.5 text-primary" aria-hidden="true" />
            Maintenance universitaire par QR code
          </span>
          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Simplifiez la maintenance de vos{" "}
            <span className="text-primary">équipements universitaires</span>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Identifiez rapidement un équipement grâce à son QR code, signalez une panne et suivez
            chaque intervention depuis une seule plateforme.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
            <Button type="button" size="lg" asChild>
              <Link href="/scan">
                <ScanLine className="mr-2 size-4" aria-hidden="true" />
                Scanner un QR code
                <ArrowRight className="ml-1 size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button type="button" size="lg" variant="outline" asChild>
              <Link href="/login">Se connecter</Link>
            </Button>
          </div>
          <p className="mt-6 text-xs text-muted-foreground">
            Aucune installation mobile nécessaire — accessible sur ordinateur, tablette et
            smartphone.
          </p>
        </motion.div>

        <HeroVisual />
      </div>
    </section>
  );
}
