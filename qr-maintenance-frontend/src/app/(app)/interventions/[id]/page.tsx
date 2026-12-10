"use client";

import {
  ArrowLeft,
  Calendar,
  CircleDollarSign,
  ClipboardList,
  Clock,
  Laptop,
  Package,
  Pencil,
  Timer,
  User,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  PrioriteBadge,
  StatutInterventionBadge,
} from "@/components/shared/badges";
import { RapportDialog } from "@/components/forms/rapport-dialog";
import { FadeIn } from "@/components/shared/motion";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, CardSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useIntervention } from "@/lib/hooks/use-interventions";
import { useAuth } from "@/lib/auth/auth-context";
import { formatCurrency, formatDateTime, formatDuration } from "@/lib/format";

export default function FicheInterventionPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { can } = useAuth();
  const { data: intervention, isLoading, isError, refetch } = useIntervention(id);
  const [rapportOuvert, setRapportOuvert] = useState(false);

  if (isError) {
    return (
      <ErrorState
        title="Intervention introuvable"
        description="Cette intervention n'existe pas ou a été supprimée."
        onRetry={() => refetch()}
      />
    );
  }

  if (isLoading || !intervention) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  const details = [
    {
      icon: User,
      label: "Technicien",
      valeur: intervention.technicienNom,
    },
    {
      icon: Calendar,
      label: "Planifiée le",
      valeur: formatDateTime(intervention.datePlanifiee),
    },
    {
      icon: Clock,
      label: "Démarrée le",
      valeur: intervention.dateDebut ? formatDateTime(intervention.dateDebut) : "Pas encore démarrée",
    },
    {
      icon: Timer,
      label: "Clôturée le",
      valeur: intervention.dateFin ? formatDateTime(intervention.dateFin) : "En cours",
    },
    {
      icon: ClipboardList,
      label: "Durée",
      valeur: formatDuration(intervention.dureeMinutes),
    },
    {
      icon: CircleDollarSign,
      label: "Coût",
      valeur: formatCurrency(intervention.cout),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Intervention ${intervention.reference}`}
        description={`${intervention.equipementNom} — ${intervention.equipementCode}`}
        actions={
          <>
            <Button type="button" variant="outline" asChild>
              <Link href="/interventions">
                <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
                Liste
              </Link>
            </Button>
            <Button type="button" variant="outline" asChild>
              <Link href={`/equipements/${intervention.equipementId}`}>
                <Laptop className="mr-2 size-4" aria-hidden="true" />
                Fiche équipement
              </Link>
            </Button>
            {can("interventions.update") ? (
              <Button type="button" onClick={() => setRapportOuvert(true)}>
                <Pencil className="mr-2 size-4" aria-hidden="true" />
                Mettre à jour
              </Button>
            ) : null}
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatutInterventionBadge statut={intervention.statut} />
        <PrioriteBadge priorite={intervention.priorite} />
        {intervention.panneReference ? (
          <Link
            href={`/pannes/${intervention.panneId}`}
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Panne {intervention.panneReference}
          </Link>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Détails de l'intervention</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {details.map((info) => (
                  <div key={info.label} className="flex items-start gap-3">
                    <info.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-muted-foreground">{info.label}</dt>
                      <dd className="text-sm font-medium">{info.valeur}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.05}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="size-4" aria-hidden="true" />
                Rapport et pièces
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="whitespace-pre-wrap text-sm leading-6">
                {intervention.rapport || "Aucun rapport n'a encore été rédigé pour cette intervention."}
              </p>
              {intervention.piecesChangees.length > 0 ? (
                <div>
                  <p className="mb-2 text-xs text-muted-foreground">Pièces remplacées</p>
                  <ul className="flex flex-wrap gap-2">
                    {intervention.piecesChangees.map((piece) => (
                      <li
                        key={piece}
                        className="rounded-full border bg-muted px-3 py-1 text-xs font-medium"
                      >
                        {piece}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Aucune pièce remplacée.</p>
              )}
            </CardContent>
          </Card>
        </FadeIn>
      </div>

      <RapportDialog
        intervention={intervention}
        open={rapportOuvert}
        onOpenChange={setRapportOuvert}
      />
    </div>
  );
}

