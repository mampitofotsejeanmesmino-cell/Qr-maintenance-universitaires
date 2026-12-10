"use client";

import { AlertTriangle, CheckCircle2, FileWarning, ScanLine, Send } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-context";
import { GraviteBadge, StatutPanneBadge } from "@/components/shared/badges";
import { PageHeader } from "@/components/shared/page-header";
import { FadeIn } from "@/components/shared/motion";
import { StatCard } from "@/components/shared/stat-card";
import { ErrorState, TableSkeleton } from "@/components/shared/states";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePannes } from "@/lib/hooks/use-pannes";
import { formatRelative } from "@/lib/format";
import type { Panne } from "@/lib/types";

const PAGE_SIZE = 100;

const estOuverte = (p: Panne) => p.statut !== "resolue" && p.statut !== "cloturee";

/** Dashboard utilisateur (cahier des charges §8.D) : ses propres déclarations. */
export function UtilisateurDashboard() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = usePannes({
    declarantId: user?.id,
    pageSize: PAGE_SIZE,
  });

  const pannes = data?.results ?? [];
  const enCours = pannes.filter(estOuverte).length;
  const resolues = pannes.length - enCours;
  const dernieres = pannes.slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Bonjour, ${user?.prenom ?? ""}`}
        description="Suivez vos signalements de panne et l'avancement de leur traitement."
        actions={
          <>
            <Button type="button" variant="outline" asChild>
              <Link href="/scan">
                <ScanLine className="mr-2 size-4" aria-hidden="true" />
                Scanner un QR code
              </Link>
            </Button>
            <Button type="button" asChild>
              <Link href="/pannes/nouvelle">
                <Send className="mr-2 size-4" aria-hidden="true" />
                Déclarer une panne
              </Link>
            </Button>
          </>
        }
      />

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <TableSkeleton rows={3} columns={3} />
      ) : (
        <>
          <FadeIn className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Pannes déclarées" valeur={pannes.length} icone={FileWarning} />
            <StatCard label="En cours" valeur={enCours} icone={AlertTriangle} accent="warning" />
            <StatCard label="Résolues" valeur={resolues} icone={CheckCircle2} accent="success" />
          </FadeIn>

          <FadeIn delay={0.05}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Mes dernières déclarations</CardTitle>
                <CardDescription>
                  Cinq signalements les plus récents et leur état.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dernieres.length === 0 ? (
                  <EmptyState
                    icon={FileWarning}
                    title="Vous n'avez encore déclaré aucune panne."
                    description="Scannez le QR code d'un équipement défectueux pour signaler un problème."
                    action={
                      <Button type="button" size="sm" asChild>
                        <Link href="/scan">
                          <ScanLine className="mr-2 size-4" aria-hidden="true" />
                          Scanner un QR code
                        </Link>
                      </Button>
                    }
                  />
                ) : (
                  <ul className="divide-y">
                    {dernieres.map((panne) => (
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
                          <span className="flex shrink-0 gap-2">
                            <GraviteBadge gravite={panne.gravite} />
                            <StatutPanneBadge statut={panne.statut} />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </FadeIn>
        </>
      )}
    </div>
  );
}