"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Wrench } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  PrioriteBadge,
  StatutInterventionBadge,
} from "@/components/shared/badges";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FadeIn } from "@/components/shared/motion";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { SearchInput } from "@/components/shared/search-input";
import { ErrorState, TableSkeleton } from "@/components/shared/states";
import { RapportDialog } from "@/components/forms/rapport-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useInterventions } from "@/lib/hooks/use-interventions";
import { useAuth } from "@/lib/auth/auth-context";
import { PRIORITE_LABELS, STATUT_INTERVENTION_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import type { Intervention, PrioriteIntervention, StatutIntervention } from "@/lib/types";

const TOUT = "__tout__";
const PAGE_SIZE = 10;

export default function InterventionsPage() {
  const { user, can } = useAuth();
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState(TOUT);
  const [priorite, setPriorite] = useState(TOUT);
  const [page, setPage] = useState(1);
  const [interventionAMaj, setInterventionAMaj] = useState<Intervention | null>(null);

  const rechercheDifferee = useDebounce(recherche, 300);

  const { data, isLoading, isError, refetch } = useInterventions({
    search: rechercheDifferee || undefined,
    statut: statut === TOUT ? undefined : (statut as StatutIntervention),
    priorite: priorite === TOUT ? undefined : (priorite as PrioriteIntervention),
    technicienId: user?.role === "technicien" ? user.id : undefined,
    page,
    pageSize: PAGE_SIZE,
  });

  const colonnes: ColumnDef<Intervention, unknown>[] = useMemo(
    () => [
      {
        accessorKey: "reference",
        header: "Référence",
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.reference}</span>,
      },
      {
        accessorKey: "equipementNom",
        header: "Équipement",
        cell: ({ row }) => (
          <div className="max-w-xs">
            <p className="truncate text-sm font-medium">{row.original.equipementNom}</p>
            <p className="truncate text-xs text-muted-foreground">
              {row.original.equipementCode}
              {row.original.panneReference ? ` · ${row.original.panneReference}` : ""}
            </p>
          </div>
        ),
      },
      { accessorKey: "technicienNom", header: "Technicien" },
      {
        accessorKey: "priorite",
        header: "Priorité",
        cell: ({ row }) => <PrioriteBadge priorite={row.original.priorite} />,
      },
      {
        accessorKey: "statut",
        header: "Statut",
        cell: ({ row }) => <StatutInterventionBadge statut={row.original.statut} />,
      },
      {
        accessorKey: "datePlanifiee",
        header: "Planifiée",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {formatDateTime(row.original.datePlanifiee)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex gap-1">
            <Button type="button" variant="ghost" size="sm" asChild>
              <Link href={`/interventions/${row.original.id}`}>
                <Eye className="size-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only sm:ml-1">Voir</span>
              </Link>
            </Button>
            {can("interventions.update") ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setInterventionAMaj(row.original)}
              >
                <Pencil className="size-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only sm:ml-1">Mettre à jour</span>
              </Button>
            ) : null}
          </div>
        ),
      },
    ],
    [can],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Interventions"
        description={
          user?.role === "technicien"
            ? "Vos interventions planifiées et réalisées."
            : "Suivi de toutes les interventions de maintenance planifiées et réalisées."
        }
      />

      <FadeIn className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={recherche}
          onChange={(valeur) => {
            setRecherche(valeur);
            setPage(1);
          }}
          placeholder="Référence, équipement, technicien…"
          label="Rechercher une intervention"
        />
        <div className="flex flex-wrap gap-2">
          <Select
            value={statut}
            onValueChange={(v) => {
              setStatut(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-44" aria-label="Filtrer par statut">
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
        <TableSkeleton rows={6} columns={5} />
      ) : (
        <FadeIn className="space-y-4">
          <DataTable
            columns={colonnes}
            data={data?.results ?? []}
            emptyState={
              <EmptyState
                icon={Wrench}
                title="Aucune intervention pour le moment."
                description="Les interventions apparaissent ici dès qu'une panne est affectée à un technicien."
              />
            }
          />
          <PaginationBar
            page={page}
            pageSize={PAGE_SIZE}
            count={data?.count ?? 0}
            onPageChange={setPage}
          />
        </FadeIn>
      )}

      <RapportDialog
        intervention={interventionAMaj}
        open={interventionAMaj !== null}
        onOpenChange={(ouvert) => {
          if (!ouvert) setInterventionAMaj(null);
        }}
      />
    </div>
  );
}

