"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  ExternalLink,
  Laptop,
  UserCheck,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  GraviteBadge,
  StatutInterventionBadge,
  StatutPanneBadge,
} from "@/components/shared/badges";
import { AffectationDialog } from "@/components/forms/affectation-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { FadeIn } from "@/components/shared/motion";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, CardSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePanne, useUpdateStatutPanne } from "@/lib/hooks/use-pannes";
import { useInterventions } from "@/lib/hooks/use-interventions";
import { useAuth } from "@/lib/auth/auth-context";
import { STATUT_PANNE_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import type { StatutPanne } from "@/lib/types";

const PROCHAIN_STATUTS: StatutPanne[] = ["en_analyse", "resolue", "cloturee"];

export default function FichePannePage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { can } = useAuth();

  const { data: panne, isLoading, isError, refetch } = usePanne(id);
  const { data: interventions } = useInterventions({ pageSize: 100 });
  const changementStatut = useUpdateStatutPanne();

  const [affectationOuverte, setAffectationOuverte] = useState(false);
  const [statutAVoir, setStatutAVoir] = useState<StatutPanne | null>(null);

  if (isError) {
    return (
      <ErrorState
        title="Panne introuvable"
        description="Ce signalement n'existe pas ou a été supprimé."
        onRetry={() => refetch()}
      />
    );
  }

  if (isLoading || !panne) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  const interventionLiee = interventions?.results.find((i) => i.id === panne.interventionId);

  return (
    <div className="space-y-6">
      <PageHeader
        title={panne.titre}
        description={`${panne.reference} — ${panne.equipementNom}`}
        actions={
          <>
            <Button type="button" variant="outline" asChild>
              <Link href="/pannes">
                <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
                Liste
              </Link>
            </Button>
            <Button type="button" variant="outline" asChild>
              <Link href={`/equipements/${panne.equipementId}`}>
                <Laptop className="mr-2 size-4" aria-hidden="true" />
                Fiche équipement
              </Link>
            </Button>
            {can("pannes.affecter") && !panne.technicienId ? (
              <Button type="button" onClick={() => setAffectationOuverte(true)}>
                <UserCheck className="mr-2 size-4" aria-hidden="true" />
                Affecter à un technicien
              </Button>
            ) : null}
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatutPanneBadge statut={panne.statut} />
        <GraviteBadge gravite={panne.gravite} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Description du problème</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="whitespace-pre-wrap text-sm leading-6">{panne.description}</p>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Déclarée par</dt>
                  <dd className="font-medium">{panne.declarantNom}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="size-3.5" aria-hidden="true" />
                    Date de déclaration
                  </dt>
                  <dd className="font-medium">{formatDateTime(panne.dateDeclaration)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Salle</dt>
                  <dd className="font-medium">{panne.salleNom}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Technicien affecté</dt>
                  <dd className="font-medium">{panne.technicienNom ?? "Aucun pour le moment"}</dd>
                </div>
              </dl>
              {can("pannes.change_statut") ? (
                <div className="flex flex-wrap items-center gap-2 border-t pt-4">
                  <span className="text-xs text-muted-foreground">Changer le statut :</span>
                  {PROCHAIN_STATUTS.filter((s) => s !== panne.statut).map((s) => (
                    <Button
                      key={s}
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={changementStatut.isPending}
                      onClick={() => setStatutAVoir(s)}
                    >
                      {STATUT_PANNE_LABELS[s]}
                    </Button>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.05}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Wrench className="size-4" aria-hidden="true" />
                Intervention liée
              </CardTitle>
            </CardHeader>
            <CardContent>
              {interventionLiee ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatutInterventionBadge statut={interventionLiee.statut} />
                    <span className="font-mono text-xs text-muted-foreground">
                      {interventionLiee.reference}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Technicien :{" "}
                    <span className="font-medium text-foreground">
                      {interventionLiee.technicienNom}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Planifiée le :{" "}
                    <span className="font-medium text-foreground">
                      {formatDateTime(interventionLiee.datePlanifiee)}
                    </span>
                  </p>
                  <Button type="button" variant="outline" size="sm" asChild>
                    <Link href={`/interventions/${interventionLiee.id}`}>
                      Voir l'intervention
                      <ExternalLink className="ml-2 size-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="flex items-start gap-3 text-sm text-muted-foreground">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <p>
                    Aucune intervention n'est encore liée à cette panne. Affectez-la à un
                    technicien pour planifier l'intervention.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </FadeIn>
      </div>

      <AffectationDialog
        panneId={panne.id}
        open={affectationOuverte}
        onOpenChange={setAffectationOuverte}
      />
      <ConfirmDialog
        open={statutAVoir !== null}
        onOpenChange={(ouvert) => {
          if (!ouvert) setStatutAVoir(null);
        }}
        titre="Changer le statut ?"
        description={
          statutAVoir
            ? `La panne ${panne.reference} passera au statut « ${STATUT_PANNE_LABELS[statutAVoir]} ».`
            : ""
        }
        libelleConfirmer="Confirmer"
        enCours={changementStatut.isPending}
        onConfirmer={() => {
          if (!statutAVoir) return;
          changementStatut.mutate(
            { id: panne.id, statut: statutAVoir },
            { onSuccess: () => setStatutAVoir(null) },
          );
        }}
      />

    </div>
  );
}
