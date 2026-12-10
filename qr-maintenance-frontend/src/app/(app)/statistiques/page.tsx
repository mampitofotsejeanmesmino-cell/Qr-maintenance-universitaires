"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  Laptop,
  Loader2,
  Timer,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  ActiviteMensuelleChart,
  ClassementChart,
  RepartitionChart,
} from "@/components/charts/lazy";
import { PageHeader } from "@/components/shared/page-header";
import { FadeIn } from "@/components/shared/motion";
import { StatCard } from "@/components/shared/stat-card";
import { ErrorState, TableSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { endpoints, STORAGE_KEYS } from "@/lib/api/config";
import { useStatistiques } from "@/lib/hooks/use-utilisateurs";
import { formatPercent } from "@/lib/format";

export default function StatistiquesPage() {
  const { data: stats, isLoading, isError, refetch } = useStatistiques();
  const [exportEnCours, setExportEnCours] = useState<"PDF" | "Excel" | null>(null);

  const exporter = (format: "PDF" | "Excel") => {
    const jeton = window.localStorage.getItem(STORAGE_KEYS.token);
    if (!jeton) {
      toast.error("Session expirée. Reconnectez-vous pour exporter.");
      return;
    }

    const chemin = format === "Excel" ? endpoints.rapports.excel : endpoints.rapports.pdf;
    document.cookie = `qrmt_report_token=${encodeURIComponent(jeton)}; path=/api/rapports; max-age=60; SameSite=Lax`;
    setExportEnCours(format);
    toast.success(`Export ${format} lancé.`);
    window.location.assign(chemin);
    window.setTimeout(() => setExportEnCours(null), 1500);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Statistiques de maintenance"
        description="Indicateurs globaux du parc, des pannes et des interventions."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => exporter("PDF")}
              disabled={exportEnCours !== null}
            >
              {exportEnCours === "PDF" ? (
                <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="mr-2 size-4" aria-hidden="true" />
              )}
              Exporter en PDF
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => exporter("Excel")}
              disabled={exportEnCours !== null}
            >
              {exportEnCours === "Excel" ? (
                <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              ) : (
                <FileSpreadsheet className="mr-2 size-4" aria-hidden="true" />
              )}
              Exporter en Excel
            </Button>
          </>
        }
      />

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading || !stats ? (
        <div className="space-y-4">
          <TableSkeleton rows={3} columns={4} />
          <TableSkeleton rows={5} columns={3} />
        </div>
      ) : (
        <>
          <FadeIn className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Équipements gérés"
              valeur={stats.equipementsTotaux}
              icone={Laptop}
              indice={`${stats.equipementsFonctionnels} en état de fonctionner`}
            />
            <StatCard
              label="Pannes ouvertes"
              valeur={stats.pannesOuvertes}
              icone={AlertTriangle}
              accent="destructive"
              indice={`${stats.pannesParMois.reduce((somme, m) => somme + m.pannes, 0)} sur 6 mois`}
            />
            <StatCard
              label="Interventions terminées"
              valeur={stats.interventionsTerminees}
              icone={CheckCircle2}
              accent="success"
              indice={`${stats.interventionsEnCours} en cours`}
            />
            <StatCard
              label="Délai moyen de résolution"
              valeur={`${stats.delaiMoyenHeures} h`}
              icone={Timer}
              accent="warning"
              indice={`Taux de résolution : ${formatPercent(stats.tauxResolution)}`}
            />
          </FadeIn>

          <FadeIn delay={0.05}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Activité mensuelle</CardTitle>
              </CardHeader>
              <CardContent>
                <ActiviteMensuelleChart data={stats.pannesParMois} />
              </CardContent>
            </Card>
          </FadeIn>
          <div className="grid gap-4 xl:grid-cols-3">
            <FadeIn delay={0.08}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-base">Pannes par gravité</CardTitle>
                </CardHeader>
                <CardContent>
                  <RepartitionChart data={stats?.pannesParGravite ?? []} />
                </CardContent>
              </Card>
            </FadeIn>
            <FadeIn delay={0.12}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-base">État du parc</CardTitle>
                </CardHeader>
                <CardContent>
                  <RepartitionChart data={stats?.equipementsParEtat ?? []} />
                </CardContent>
              </Card>
            </FadeIn>
            <FadeIn delay={0.16}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-base">Pannes par salle</CardTitle>
                </CardHeader>
                <CardContent>
                  <ClassementChart data={stats.pannesParSalle} legend="Pannes" height={240} />
                </CardContent>
              </Card>
            </FadeIn>
          </div>

          <FadeIn delay={0.2}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Wrench className="size-4" aria-hidden="true" />
                  Performance des techniciens
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs text-muted-foreground">
                        <th className="py-2 pr-4 font-medium">Technicien</th>
                        <th className="py-2 pr-4 font-medium">Interventions</th>
                        <th className="py-2 font-medium">Taux de réussite</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.topTechniciens.map((technicien) => (
                        <tr key={technicien.nom} className="border-b last:border-0">
                          <td className="py-2.5 pr-4 font-medium">{technicien.nom}</td>
                          <td className="py-2.5 pr-4">{technicien.interventions}</td>
                          <td className="py-2.5">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
                              {formatPercent(technicien.tauxReussite)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs text-muted-foreground sm:hidden">
                  Faites glisser le tableau pour voir toutes les colonnes.
                </p>
              </CardContent>
            </Card>
          </FadeIn>

        </>
      )}
    </div>
  );
}
