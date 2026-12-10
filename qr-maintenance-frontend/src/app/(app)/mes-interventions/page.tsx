"use client";

import { ClipboardList, Eye, ScanLine } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { PrioriteBadge, StatutInterventionBadge } from "@/components/shared/badges";
import { EmptyState } from "@/components/shared/empty-state";
import { FadeIn } from "@/components/shared/motion";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { SearchInput } from "@/components/shared/search-input";
import { ErrorState, TableSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useInterventions } from "@/lib/hooks/use-interventions";
import { PRIORITE_LABELS, STATUT_INTERVENTION_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { PrioriteIntervention, StatutIntervention } from "@/lib/types";

const TOUT = "__tout__";
const PAGE_SIZE = 10;

/** « Mes interventions » : les interventions affectées au technicien connecté (§6.B.18). */
export default function MesInterventionsPage() {
  const { user } = useAuth();
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState(TOUT);
  const [priorite, setPriorite] = useState(TOUT);
  const [page, setPage] = useState(1);
  const rechercheDifferee = useDebounce(recherche, 300);
  const estTechnicien = user?.role === "technicien";

  const { data, isLoading, isError, refetch } = useInterventions({
    search: rechercheDifferee || undefined,
    statut: statut === TOUT ? undefined : (statut as StatutIntervention),
    priorite: priorite === TOUT ? undefined : (priorite as PrioriteIntervention),
    technicienId: estTechnicien ? user.id : undefined,
    page,
    pageSize: PAGE_SIZE,
  });

  const interventions = data?.results ?? [];


  return (
    <div className="space-y-6">
      <PageHeader
        title="Mes interventions"
        description={
          estTechnicien
            ? "Les interventions qui vous sont affectées, de l'affectation à la clôture."
            : "Toutes les interventions suivies par l'équipe, de l'affectation à la clôture."
        }
        actions={
          <Button type="button" variant="outline" asChild>
            <Link href="/scan">
              <ScanLine className="mr-2 size-4" aria-hidden="true" />
              Scanner un QR
            </Link>
          </Button>
        }
      />

      <FadeIn className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={recherche}
          onChange={(valeur) => {
            setRecherche(valeur);
            setPage(1);
          }}
          placeholder="Référence, équipement…"
          label="Rechercher dans mes interventions"
        />
        <div className="flex flex-wrap gap-2">
          <Select
            value={statut}
            onValueChange={(v) => {
              setStatut(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-48" aria-label="Filtrer par statut">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TOUT}>Tous statuts</SelectItem>
              {(Object.entries(STATUT_INTERVENTION_LABELS) as [StatutIntervention, string][]).map(
                ([valeur, libelle]) => (
                  <SelectItem key={valeur} value={valeur}>
                    {libelle}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
          <Select
            value={priorite}
            onValueChange={(v) => {
              setPriorite(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-40" aria-label="Filtrer par priorité">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TOUT}>Toutes priorités</SelectItem>
              {(Object.entries(PRIORITE_LABELS) as [PrioriteIntervention, string][]).map(
                ([valeur, libelle]) => (
                  <SelectItem key={valeur} value={valeur}>
                    {libelle}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
        </div>
      </FadeIn>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <TableSkeleton rows={5} columns={3} />
      ) : interventions.length === 0 ? (
        <FadeIn>
          <EmptyState
            icon={ClipboardList}
            title={
              estTechnicien
                ? "Aucune intervention ne vous est affectée pour le moment."
                : "Aucune intervention pour le moment."
            }
            description={
              estTechnicien
                ? "Les nouvelles affectations apparaîtront ici dès que l'administrateur ou le responsable de salle vous les attribuera."
                : "Les interventions apparaîtront ici dès qu'une panne sera affectée à un technicien."
            }
          />
        </FadeIn>
      ) : (
        <FadeIn className="space-y-4">
          <ul className="grid gap-3 md:grid-cols-2">
            {interventions.map((intervention) => (
              <li key={intervention.id}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="space-y-3 pt-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{intervention.equipementNom}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {intervention.reference} · {intervention.equipementCode}
                          {intervention.panneReference
                            ? ` · panne ${intervention.panneReference}`
                            : ""}
                        </p>
                      </div>
                      <StatutInterventionBadge statut={intervention.statut} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <PrioriteBadge priorite={intervention.priorite} />
                        <span className="text-xs text-muted-foreground">
                          prévue le {formatDate(intervention.datePlanifiee)}
                        </span>
                      </div>
                      <Button type="button" variant="outline" size="sm" asChild>
                        <Link href={`/interventions/${intervention.id}`}>
                          <Eye className="mr-1.5 size-4" aria-hidden="true" />
                          Ouvrir
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
          <PaginationBar
            page={page}
            pageSize={PAGE_SIZE}
            count={data?.count ?? 0}
            onPageChange={setPage}
          />
        </FadeIn>
      )}
    </div>
  );
}
