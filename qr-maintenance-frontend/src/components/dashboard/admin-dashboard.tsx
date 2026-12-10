"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Laptop,
  Plus,
  ScanLine,
  UserPlus,
  Users,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  ActiviteMensuelleChart,
  ClassementChart,
  RepartitionChart,
} from "@/components/charts/lazy";
import { PageHeader } from "@/components/shared/page-header";
import { FadeIn } from "@/components/shared/motion";
import { StatCard } from "@/components/shared/stat-card";
import { GraviteBadge, StatutPanneBadge } from "@/components/shared/badges";
import { AffectationDialog } from "@/components/forms/affectation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TableSkeleton, ErrorState } from "@/components/shared/states";
import { useStatistiques } from "@/lib/hooks/use-utilisateurs";
import { usePannes } from "@/lib/hooks/use-pannes";
import { useAuth } from "@/lib/auth/auth-context";
import { formatRelative, formatPercent } from "@/lib/format";

const ACTIONS_RAPIDES = [
  { label: "Ajouter un équipement", href: "/equipements/nouveau", icone: Plus },
  { label: "Scanner un QR code", href: "/scan", icone: ScanLine },
  { label: "Traiter les demandes", href: "/pannes", icone: UserCheck },
  { label: "Créer un utilisateur", href: "/utilisateurs/nouveau", icone: UserPlus },
];

/** Dashboard administrateur (cahier des charges §8.A) : vue d'ensemble complète. */
export function AdminDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading, isError, refetch } = useStatistiques();
  const { data: pannes, isLoading: chargementPannes } = usePannes({ pageSize: 100 });
  const [panneAAffecter, setPanneAAffecter] = useState<number | null>(null);

  const demandesEnAttente = (pannes?.results ?? []).filter(
    (panne) => !panne.technicienId && ["ouverte", "en_analyse"].includes(panne.statut),
  );
  const pannesAffectees = (pannes?.results ?? []).filter(
    (panne) => panne.statut === "affectee",
  ).length;
  const pannesRecentes = (pannes?.results ?? []).slice(0, 5);
  const horsService = stats?.equipementsParEtat?.find((e) => e.nom === "Hors service")?.valeur ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Bonjour, ${user?.prenom ?? ""}`}
        description="Vue d'ensemble de la maintenance des équipements de l'université."
        actions={
          <>
            <Button type="button" variant="outline" asChild>
              <Link href="/scan">
                <ScanLine className="mr-2 size-4" aria-hidden="true" />
                Scanner un QR
              </Link>
            </Button>
            <Button type="button" asChild>
              <Link href="/pannes">
                <AlertTriangle className="mr-2 size-4" aria-hidden="true" />
                Demandes de pannes
              </Link>
            </Button>
          </>
        }
      />

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <TableSkeleton key={i} rows={1} columns={1} />
          ))}
        </div>
      ) : (
        <>
          <FadeIn className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label="Équipements au total"
              valeur={stats.equipementsTotaux ?? 0}
              icone={Laptop}
              indice={`${stats.equipementsFonctionnels ?? 0} en service`}
            />
            <StatCard
              label="Équipements en service"
              valeur={stats.equipementsFonctionnels ?? 0}
              icone={CheckCircle2}
              accent="success"
            />
            <StatCard
              label="Pannes déclarées"
              valeur={stats.pannesOuvertes ?? 0}
              icone={AlertTriangle}
              accent="destructive"
              indice="ouvertes actuellement"
            />
            <StatCard
              label="Pannes affectées"
              valeur={pannesAffectees}
              icone={UserCheck}
              accent="warning"
              indice="confiées aux techniciens"
            />
            <StatCard
              label="Équipements hors service"
              valeur={horsService}
              icone={AlertTriangle}
              accent="destructive"
            />
          </FadeIn>

          {/* Actions rapides */}
          <FadeIn delay={0.05}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Actions rapides</CardTitle>
                <CardDescription>Les raccourcis des opérations courantes.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {ACTIONS_RAPIDES.map((action) => (
                  <Button key={action.href} type="button" variant="outline" size="sm" asChild>
                    <Link href={action.href}>
                      <action.icone className="mr-1.5 size-4" aria-hidden="true" />
                      {action.label}
                    </Link>
                  </Button>
                ))}
              </CardContent>
            </Card>
          </FadeIn>

          {/* Demandes reçues : l'administrateur affecte, il n'exécute pas l'intervention */}
          <FadeIn delay={0.08}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Demandes de pannes reçues
                  {demandesEnAttente.length > 0 ? (
                    <span className="ml-2 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
                      {demandesEnAttente.length} en attente
                    </span>
                  ) : null}
                </CardTitle>
                <CardDescription>
                  Signalements envoyés par les utilisateurs. Affectez chaque demande à un
                  technicien libre : la panne passera au statut « Affectée » et le technicien
                  réalisera l'intervention.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {chargementPannes ? (
                  <TableSkeleton rows={3} columns={3} />
                ) : demandesEnAttente.length === 0 ? (
                  <EmptyState
                    icon={AlertTriangle}
                    title="Aucune demande en attente d'affectation."
                    description="Les nouvelles pannes signalées par les utilisateurs apparaîtront ici."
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

          {/* Graphiques */}
          <div className="grid gap-4 xl:grid-cols-3">
            <FadeIn delay={0.1} className="xl:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Activité des 6 derniers mois</CardTitle>
                  <CardDescription>
                    Pannes déclarées et pannes résolues par mois.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ActiviteMensuelleChart data={stats?.pannesParMois ?? []} />
                </CardContent>
              </Card>
            </FadeIn>
            <FadeIn delay={0.15}>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Pannes par salle</CardTitle>
                  <CardDescription>Répartition des signalements selon les locaux.</CardDescription>
                </CardHeader>
                <CardContent>
                  <RepartitionChart data={stats?.pannesParSalle ?? []} height={250} />
                </CardContent>
              </Card>
            </FadeIn>
          </div>

          <FadeIn delay={0.1}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Pannes par catégorie</CardTitle>
                <CardDescription>Répartition par type d'équipement.</CardDescription>
              </CardHeader>
              <CardContent>
                <RepartitionChart data={stats?.pannesParCategorie ?? []} height={240} />
              </CardContent>
            </Card>
          </FadeIn>


          {/* Listes */}
          <div className="grid gap-4 xl:grid-cols-3">
            <FadeIn className="xl:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Cinq dernières pannes signalées</CardTitle>
                  <CardDescription>Les signalements les plus récents de l'université.</CardDescription>
                </CardHeader>
                <CardContent>
                  {chargementPannes ? (
                    <TableSkeleton rows={4} columns={3} />
                  ) : (
                    <ul className="divide-y">
                      {pannesRecentes.map((panne) => (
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
            <FadeIn delay={0.05}>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Techniciens les plus actifs</CardTitle>
                  <CardDescription>Interventions réalisées.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ClassementChart
                    data={(stats?.topTechniciens ?? []).map((t) => ({ nom: t.nom, valeur: t.interventions }))}
                    dataKey="valeur"
                    legend="Interventions"
                    height={220}
                  />
                </CardContent>
              </Card>
            </FadeIn>
          </div>

          {/* Résolution */}
          <FadeIn delay={0.1}>
            <Card>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-success text-white">
                    <CheckCircle2 className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm text-muted-foreground">Taux de résolution</p>
                    <p className="text-2xl font-semibold tracking-tight">
                      {formatPercent(stats.tauxResolution ?? 0)}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Délai moyen de résolution : <strong>{stats.delaiMoyenHeures ?? 0} h</strong> ·{" "}
                  <Users className="mr-1 inline size-4" aria-hidden="true" />
                  {stats.interventionsTerminees ?? 0} pannes résolues
                </p>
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

