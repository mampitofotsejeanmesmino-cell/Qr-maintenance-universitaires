"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Laptop,
  Loader2,
  Plus,
  ScanLine,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import {
  EtatBadge,
  GraviteBadge,
  StatutPanneBadge,
  StatusBadge,
} from "@/components/shared/badges";
import { AffectationDialog } from "@/components/forms/affectation-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { FadeIn } from "@/components/shared/motion";
import { StatCard } from "@/components/shared/stat-card";
import { ErrorState, TableSkeleton } from "@/components/shared/states";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEquipements } from "@/lib/hooks/use-equipements";
import { useInterventions } from "@/lib/hooks/use-interventions";
import { usePannes } from "@/lib/hooks/use-pannes";
import { useTechniciens } from "@/lib/hooks/use-utilisateurs";
import { formatRelative } from "@/lib/format";

const PAGE_SIZE = 100;

/** Dashboard responsable : gestion de toutes les pannes et équipements, toutes salles. */
export function ResponsableDashboard() {
  const { user } = useAuth();
  const [panneAAffecter, setPanneAAffecter] = useState<number | null>(null);

  const {
    data: equipementsData,
    isLoading: chargementEquipements,
    isError: erreurEquipements,
    refetch: refetchEquipements,
  } = useEquipements({ pageSize: PAGE_SIZE });

  const {
    data: pannesData,
    isLoading: chargementPannes,
    isError: erreurPannes,
    refetch: refetchPannes,
  } = usePannes({ pageSize: PAGE_SIZE });

  const { data: techniciens = [], isLoading: chargementTechniciens } = useTechniciens();
  const { data: interventionsData, isLoading: chargementInterventions } = useInterventions({
    pageSize: PAGE_SIZE,
  });

  const equipements = equipementsData?.results ?? [];
  const enPanne = equipements.filter((e) => e.etat === "en_panne").length;
  const horsService = equipements.filter((e) => e.etat === "hors_service").length;
  const aAttention = equipements.filter((e) => e.etat !== "fonctionnel").slice(0, 5);

  // Le responsable gère toutes les pannes, toutes salles confondues.
  const toutesPannes = pannesData?.results ?? [];
  const demandesEnAttente = toutesPannes.filter(
    (p) => !p.technicienId && ["ouverte", "en_analyse"].includes(p.statut),
  );
  const ouvertes = toutesPannes.filter((p) => p.statut !== "resolue" && p.statut !== "cloturee");
  const recentes = toutesPannes.slice(0, 5);

  // Un technicien est considéré occupé lorsqu'il a une intervention « en cours ».
  const techniciensOccupes = new Set(
    (interventionsData?.results ?? [])
      .filter((intervention) => intervention.statut === "en_cours")
      .map((intervention) => intervention.technicienId),
  );
  const techniciensTries = [...techniciens].sort(
    (a, b) => Number(techniciensOccupes.has(a.id)) - Number(techniciensOccupes.has(b.id)),
  );
  const techniciensDisponibles = techniciensTries.filter(
    (technicien) => !techniciensOccupes.has(technicien.id),
  ).length;
  const chargementTechniciensBloc = chargementTechniciens || chargementInterventions;

  const chargement = chargementEquipements || chargementPannes;
  const erreur = erreurEquipements || erreurPannes;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Bonjour, ${user?.prenom ?? ""}`}
        description="Vue d'ensemble des pannes et des équipements, toutes salles confondues."
        actions={
          <>
            <Button type="button" variant="outline" asChild>
              <Link href="/scan">
                <ScanLine className="mr-2 size-4" aria-hidden="true" />
                Scanner un QR
              </Link>
            </Button>
            <Button type="button" asChild>
              <Link href="/equipements/nouveau">
                <Plus className="mr-2 size-4" aria-hidden="true" />
                Ajouter un équipement
              </Link>
            </Button>
          </>
        }
      />

      {erreur ? (
        <ErrorState onRetry={() => { void refetchEquipements(); void refetchPannes(); }} />
      ) : chargement ? (
        <TableSkeleton rows={3} columns={3} />
      ) : (
        <>
          <FadeIn className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Équipements du parc"
              valeur={equipementsData?.count ?? 0}
              icone={Laptop}
            />
            <StatCard
              label="Pannes ouvertes"
              valeur={ouvertes.length}
              icone={AlertTriangle}
              accent="warning"
            />
            <StatCard
              label="Équipements en panne"
              valeur={enPanne}
              icone={AlertTriangle}
              accent="destructive"
              indice={`${horsService} hors service`}
            />
          </FadeIn>

          <FadeIn delay={0.04}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Demandes de pannes reçues
                  {demandesEnAttente.length > 0 ? (
                    <span className="ml-2 rounded-full bg-warning/15 px-2 py-0.5 text-xs font-semibold text-foreground">
                      {demandesEnAttente.length} en attente
                    </span>
                  ) : null}
                </CardTitle>
                <CardDescription>
                  Signalements des utilisateurs, toutes salles confondues. Affectez-les à un
                  technicien libre : la panne passera au statut « Affectée » et le technicien
                  réalisera l'intervention.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {demandesEnAttente.length === 0 ? (
                  <EmptyState
                    icon={AlertTriangle}
                    title="Aucune demande en attente d'affectation."
                    description="Les nouvelles pannes signalées apparaîtront ici."
                  />
                ) : (
                  <ul className="divide-y">
                    {demandesEnAttente.map((panne) => (
                      <li
                        key={panne.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <Link
                            href={`/pannes/${panne.id}`}
                            className="block truncate text-sm font-medium hover:underline"
                          >
                            {panne.titre}
                          </Link>
                          <p className="truncate text-xs text-muted-foreground">
                            {panne.reference} · {panne.equipementCode} · {panne.declarantNom} ·{" "}
                            {formatRelative(panne.dateDeclaration)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <GraviteBadge gravite={panne.gravite} />
                          <StatutPanneBadge statut={panne.statut} />
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => setPanneAAffecter(panne.id)}
                          >
                            <UserCheck className="mr-1.5 size-4" aria-hidden="true" />
                            Affecter
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </FadeIn>

          <div className="grid gap-4 xl:grid-cols-2">
            <FadeIn delay={0.05}>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Pannes récentes</CardTitle>
                  <CardDescription>Les derniers signalements, toutes salles confondues.</CardDescription>
                </CardHeader>
                <CardContent>
                  {recentes.length === 0 ? (
                    <EmptyState
                      icon={AlertTriangle}
                      title="Aucune panne enregistrée."
                      description="Profitez-en : votre parc est au vert."
                    />
                  ) : (
                    <ul className="divide-y">
                      {recentes.map((panne) => (
                        <li key={panne.id}>
                          <Link
                            href={`/pannes/${panne.id}`}
                            className="flex flex-wrap items-center justify-between gap-2 py-3 transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium">{panne.titre}</span>
                              <span className="block text-xs text-muted-foreground">
                                {panne.reference} · {panne.equipementCode} ·{" "}
                                {formatRelative(panne.dateDeclaration)}
                              </span>
                            </span>
                            <StatutPanneBadge statut={panne.statut} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </FadeIn>

            <FadeIn delay={0.1}>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Équipements à surveiller</CardTitle>
                  <CardDescription>
                    En panne, en réparation ou hors service sur tout le parc.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {aAttention.length === 0 ? (
                    <EmptyState
                      icon={Laptop}
                      title="Tous vos équipements sont en bon état."
                      description="Rien à signaler pour le moment."
                    />
                  ) : (
                    <ul className="divide-y">
                      {aAttention.map((equipement) => (
                        <li key={equipement.id}>
                          <Link
                            href={`/equipements/${equipement.id}`}
                            className="flex flex-wrap items-center justify-between gap-2 py-3 transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium">
                                {equipement.nom}
                              </span>
                              <span className="block text-xs text-muted-foreground">
                                {equipement.code} · {equipement.salleNom}
                              </span>
                            </span>
                            <EtatBadge etat={equipement.etat} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </FadeIn>
          </div>

          <FadeIn delay={0.15}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Techniciens
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    {techniciensDisponibles} disponible{techniciensDisponibles > 1 ? "s" : ""} sur{" "}
                    {techniciensTries.length}
                  </span>
                </CardTitle>
                <CardDescription>
                  Liste des techniciens actifs et de leur disponibilité, calculée à partir des
                  interventions en cours.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {chargementTechniciensBloc ? (
                  <TableSkeleton rows={3} columns={2} />
                ) : techniciensTries.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="Aucun technicien actif."
                    description="Les comptes techniciens créés par l'administrateur apparaîtront ici."
                  />
                ) : (
                  <ul className="divide-y">
                    {techniciensTries.map((technicien) => {
                      const occupe = techniciensOccupes.has(technicien.id);
                      const initiales =
                        `${(technicien.prenom ?? "").charAt(0)}${(technicien.nom ?? "").charAt(0)}`.toUpperCase() ||
                        "?";
                      return (
                        <li
                          key={technicien.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                              aria-hidden="true"
                            >
                              {initiales}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium">
                                {technicien.prenom} {technicien.nom}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {technicien.email}
                                {technicien.telephone ? ` · ${technicien.telephone}` : ""}
                              </p>
                            </div>
                          </div>
                          {occupe ? (
                            <StatusBadge
                              label="En intervention"
                              variant="default"
                              icon={Loader2}
                            />
                          ) : (
                            <StatusBadge
                              label="Disponible"
                              variant="secondary"
                              icon={CheckCircle2}
                            />
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          </FadeIn>
        </>
      )}

      <AffectationDialog
        panneId={panneAAffecter}
        open={panneAAffecter !== null}
        onOpenChange={(ouvert) => {
          if (!ouvert) setPanneAAffecter(null);
        }}
      />
    </div>
  );
}

