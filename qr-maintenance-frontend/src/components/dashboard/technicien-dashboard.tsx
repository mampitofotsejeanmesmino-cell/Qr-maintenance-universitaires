"use client";

import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  ScanLine,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-context";
import { PrioriteBadge, StatutInterventionBadge } from "@/components/shared/badges";
import { PageHeader } from "@/components/shared/page-header";
import { FadeIn } from "@/components/shared/motion";
import { StatCard } from "@/components/shared/stat-card";
import { ErrorState, TableSkeleton } from "@/components/shared/states";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useInterventions } from "@/lib/hooks/use-interventions";
import { formatDate } from "@/lib/format";
import type { Intervention } from "@/lib/types";

const PAGE_SIZE = 100;

const estTerminee = (i: Intervention) => i.statut === "terminee" || i.statut === "annulee";

/** Dashboard technicien (cahier des charges §8.C) : ses interventions uniquement. */
export function TechnicienDashboard() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useInterventions({
    technicienId: user?.id,
    pageSize: PAGE_SIZE,
  });

  const interventions = data?.results ?? [];
  const enCours = interventions.filter((i) => i.statut === "en_cours").length;
  const enAttente = interventions.filter(
    (i) => i.statut === "planifiee" || i.statut === "en_pause",
  ).length;
  const terminees = interventions.filter((i) => i.statut === "terminee").length;
  const urgentes = interventions
    .filter((i) => !estTerminee(i) && (i.priorite === "urgente" || i.priorite === "haute"))
    .slice(0, 5);
  const nouvelles = interventions.filter((i) => i.statut === "planifiee").slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Bonjour, ${user?.prenom ?? ""}`}
        description="Vos interventions de maintenance, de l'affectation à la clôture."
        actions={
          <>
            <Button type="button" variant="outline" asChild>
              <Link href="/scan">
                <ScanLine className="mr-2 size-4" aria-hidden="true" />
                Scanner un QR
              </Link>
            </Button>
            <Button type="button" asChild>
              <Link href="/mes-interventions">
                Voir mes interventions
                <ArrowRight className="ml-2 size-4" aria-hidden="true" />
              </Link>
            </Button>
          </>
        }
      />

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <TableSkeleton rows={4} columns={4} />
      ) : (
        <>
          <FadeIn className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Interventions affectées" valeur={interventions.length} icone={ClipboardList} />
            <StatCard label="En cours" valeur={enCours} icone={Loader2} accent="warning" />
            <StatCard label="En attente" valeur={enAttente} icone={Clock} />
            <StatCard label="Terminées" valeur={terminees} icone={CheckCircle2} accent="success" />
          </FadeIn>

          <div className="grid gap-4 xl:grid-cols-2">
            <FadeIn delay={0.05}>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Interventions prioritaires</CardTitle>
                  <CardDescription>Priorité urgente ou haute, encore à traiter.</CardDescription>
                </CardHeader>
                <CardContent>
                  {urgentes.length === 0 ? (
                    <EmptyState
                      icon={CheckCircle2}
                      title="Aucune intervention urgente."
                      description="Tout est sous contrôle pour le moment."
                    />
                  ) : (
                    <ul className="divide-y">
                      {urgentes.map((intervention) => (
                        <li key={intervention.id}>
                          <Link
                            href={`/interventions/${intervention.id}`}
                            className="flex flex-wrap items-center justify-between gap-2 py-3 transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium">
                                {intervention.equipementNom}
                              </span>
                              <span className="block text-xs text-muted-foreground">
                                {intervention.reference} · prévue le{" "}
                                {formatDate(intervention.datePlanifiee)}
                              </span>
                            </span>
                            <span className="flex shrink-0 gap-2">
                              <PrioriteBadge priorite={intervention.priorite} />
                              <StatutInterventionBadge statut={intervention.statut} />
                            </span>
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
                  <CardTitle className="flex items-center gap-2 text-base">
                    <UserCheck className="size-4 text-primary" aria-hidden="true" />
                    Nouvelles affectations reçues
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                      {nouvelles.length}
                    </span>
                  </CardTitle>
                  <CardDescription>
                    Tâches confiées par l'administrateur ou le responsable de salle, à prendre en
                    charge.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {nouvelles.length === 0 ? (
                    <EmptyState
                      icon={CheckCircle2}
                      title="Aucune nouvelle affectation."
                      description="Les tâches attribuées par l'administrateur ou le responsable apparaîtront ici."
                    />
                  ) : (
                    <ul className="divide-y">
                      {nouvelles.map((intervention) => (
                        <li key={intervention.id}>
                          <Link
                            href={`/interventions/${intervention.id}`}
                            className="flex flex-wrap items-center justify-between gap-2 py-3 transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium">
                                {intervention.equipementNom}
                              </span>
                              <span className="block text-xs text-muted-foreground">
                                {intervention.reference} · {intervention.equipementCode} ·{" "}
                                {formatDate(intervention.datePlanifiee)}
                              </span>
                            </span>
                            <span className="flex shrink-0 gap-2">
                              <PrioriteBadge priorite={intervention.priorite} />
                              <StatutInterventionBadge statut={intervention.statut} />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </FadeIn>
          </div>
        </>
      )}
    </div>
  );
}

