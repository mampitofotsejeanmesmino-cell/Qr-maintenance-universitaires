"use client";

import { ArrowLeft, ChevronDown, ChevronUp, Info, QrCode, Send, Wrench } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { EtatBadge, StatutPanneBadge } from "@/components/shared/badges";
import { FadeIn } from "@/components/shared/motion";
import { CardSkeleton, ErrorState } from "@/components/shared/states";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEquipement } from "@/lib/hooks/use-equipements";
import { usePannes } from "@/lib/hooks/use-pannes";
import { formatRelative } from "@/lib/format";

/**
 * Fiche publique d'un équipement après scan (cahier des charges §6.A.5 et §11).
 * Adaptée smartphone : identité, salle, statut, dernière panne et actions.
 */
export default function EquipementPublicPage() {
  return (
    <Suspense
      fallback={
        <PublicShell>
          <div className="mx-auto w-full max-w-xl px-4 py-12 text-center text-sm text-muted-foreground">
            Chargement de la fiche…
          </div>
        </PublicShell>
      }
    >
      <EquipementPublicContent />
    </Suspense>
  );
}

function EquipementPublicContent() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data: equipement, isLoading, isError, refetch } = useEquipement(id);
  const { data: pannes } = usePannes({ equipementId: id, pageSize: 1 });
  const [infosOuvertes, setInfosOuvertes] = useState(false);

  const dernierePanne = pannes?.results?.[0];

  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-xl space-y-6 px-4 py-8 sm:px-6">
        <Link
          href="/scan"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Retour au scanner
        </Link>

        {isError ? (
          <ErrorState
            title="Équipement introuvable"
            description="Ce QR code ne correspond à aucun équipement connu. Vérifiez le code ou ressaisissez-le manuellement."
            onRetry={() => refetch()}
          />
        ) : isLoading || !equipement ? (
          <CardSkeleton />
        ) : (
          <>
            <FadeIn>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                      <QrCode className="size-7" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 space-y-1">
                      <h1 className="text-lg font-semibold leading-snug">{equipement.nom}</h1>
                      <p className="font-mono text-sm text-muted-foreground">{equipement.code}</p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <EtatBadge etat={equipement.etat} />
                        <span className="text-xs text-muted-foreground">{equipement.salleNom}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </FadeIn>

            <FadeIn delay={0.05}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Wrench className="size-4" aria-hidden="true" />
                    Dernière panne
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {dernierePanne ? (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium">{dernierePanne.titre}</p>
                        <StatutPanneBadge statut={dernierePanne.statut} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {dernierePanne.reference} · déclarée{" "}
                        {formatRelative(dernierePanne.dateDeclaration)}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Aucune panne n&apos;a été déclarée sur cet équipement. Beau travail !
                    </p>
                  )}
                </CardContent>
              </Card>
            </FadeIn>

            <FadeIn delay={0.1} className="space-y-3">
              <Button type="button" size="lg" className="w-full" asChild>
                <Link href={`/equipement/${equipement.id}/signaler-panne`}>
                  <Send className="mr-2 size-4" aria-hidden="true" />
                  Signaler une panne
                </Link>
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="w-full"
                onClick={() => setInfosOuvertes((v) => !v)}
                aria-expanded={infosOuvertes}
              >
                <Info className="mr-2 size-4" aria-hidden="true" />
                Voir les informations
                {infosOuvertes ? (
                  <ChevronUp className="ml-1 size-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="ml-1 size-4" aria-hidden="true" />
                )}
              </Button>
            </FadeIn>

            {infosOuvertes ? (
              <FadeIn>
                <Alert>
                  <Info className="size-4" aria-hidden="true" />
                  <AlertTitle>Informations de l&apos;équipement</AlertTitle>
                  <AlertDescription>
                    <dl className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
                      <div className="flex justify-between gap-2 sm:block">
                        <dt className="text-xs font-medium">Catégorie</dt>
                        <dd className="text-sm">{equipement.categorieNom}</dd>
                      </div>
                      <div className="flex justify-between gap-2 sm:block">
                        <dt className="text-xs font-medium">Marque / modèle</dt>
                        <dd className="text-sm">
                          {equipement.marque} {equipement.modele}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 sm:block">
                        <dt className="text-xs font-medium">Numéro de série</dt>
                        <dd className="font-mono text-sm">{equipement.numeroSerie}</dd>
                      </div>
                      <div className="flex justify-between gap-2 sm:block">
                        <dt className="text-xs font-medium">Pannes ouvertes</dt>
                        <dd className="text-sm">{equipement.pannesOuvertes}</dd>
                      </div>
                    </dl>
                  </AlertDescription>
                </Alert>
              </FadeIn>
            ) : null}
          </>
        )}
      </div>
    </PublicShell>
  );
}

