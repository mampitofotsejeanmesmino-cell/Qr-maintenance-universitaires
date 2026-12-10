"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { AlertTriangle, Eye, Send, UserPlus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { GraviteBadge, StatutPanneBadge } from "@/components/shared/badges";
import { AffectationDialog } from "@/components/forms/affectation-dialog";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FadeIn } from "@/components/shared/motion";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { SearchInput } from "@/components/shared/search-input";
import { ErrorState, TableSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { usePannes } from "@/lib/hooks/use-pannes";
import { useAuth } from "@/lib/auth/auth-context";
import { GRAVITE_LABELS, STATUT_PANNE_LABELS } from "@/lib/constants";
import { formatRelative } from "@/lib/format";
import type { GravitePanne, Panne, StatutPanne } from "@/lib/types";

const TOUT = "__tout__";
const PAGE_SIZE = 10;

export default function PannesPage() {
  const { can } = useAuth();
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState(TOUT);
  const [gravite, setGravite] = useState(TOUT);
  const [page, setPage] = useState(1);
  const [panneAEffectuer, setPanneAEffectuer] = useState<number | null>(null);

  const rechercheDifferee = useDebounce(recherche, 300);

  const { data, isLoading, isError, refetch } = usePannes({
    search: rechercheDifferee || undefined,
    statut: statut === TOUT ? undefined : (statut as StatutPanne),
    gravite: gravite === TOUT ? undefined : (gravite as GravitePanne),
    page,
    pageSize: PAGE_SIZE,
  });

  const colonnes: ColumnDef<Panne, unknown>[] = useMemo(
    () => [
      {
        accessorKey: "reference",
        header: "Référence",
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.reference}</span>,
      },
      {
        accessorKey: "titre",
        header: "Signalement",
        cell: ({ row }) => (
          <div className="max-w-sm">
            <p className="truncate font-medium">{row.original.titre}</p>
            <p className="truncate text-xs text-muted-foreground">
              {row.original.equipementCode} · {row.original.salleNom}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "gravite",
        header: "Gravité",
        cell: ({ row }) => <GraviteBadge gravite={row.original.gravite} />,
      },
      {
        accessorKey: "statut",
        header: "Statut",
        cell: ({ row }) => <StatutPanneBadge statut={row.original.statut} />,
      },
      {
        accessorKey: "technicienNom",
        header: "Technicien",
        cell: ({ row }) =>
          row.original.technicienNom ?? (
            <span className="text-xs italic text-muted-foreground">Non affectée</span>
          ),
      },
      {
        accessorKey: "dateDeclaration",
        header: "Déclarée",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {formatRelative(row.original.dateDeclaration)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex gap-1">
            <Button type="button" variant="ghost" size="sm" asChild>
              <Link href={`/pannes/${row.original.id}`}>
                <Eye className="size-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only sm:ml-1">Voir</span>
              </Link>
            </Button>
            {can("pannes.affecter") && !row.original.technicienId ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setPanneAEffectuer(row.original.id)}
              >
                <UserPlus className="size-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only sm:ml-1">Affecter</span>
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
        title="Pannes"
        description="Tous les signalements de pannes de l'université et leur état de résolution."
        actions={
          <Button type="button" asChild>
            <Link href="/pannes/nouvelle">
              <Send className="mr-2 size-4" aria-hidden="true" />
              Déclarer une panne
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
          placeholder="Référence, titre, équipement…"
          label="Rechercher une panne"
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
              {(Object.entries(STATUT_PANNE_LABELS) as [StatutPanne, string][]).map(
                ([valeur, libelle]) => (
                  <SelectItem key={valeur} value={valeur}>
                    {libelle}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
          <Select
            value={gravite}
            onValueChange={(v) => {
              setGravite(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-40" aria-label="Filtrer par gravité">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TOUT}>Toutes gravités</SelectItem>
              {(Object.entries(GRAVITE_LABELS) as [GravitePanne, string][]).map(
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
                icon={AlertTriangle}
                title="Bonne nouvelle : aucune panne ne correspond à vos critères de recherche."
                description="Modifiez les filtres pour élargir les résultats, ou déclarez un nouveau signalement."
                action={
                  <Button type="button" size="sm" asChild>
                    <Link href="/pannes/nouvelle">
                      <Send className="mr-2 size-4" aria-hidden="true" />
                      Déclarer une panne
                    </Link>
                  </Button>
                }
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

      <AffectationDialog
        panneId={panneAEffectuer}
        open={panneAEffectuer !== null}
        onOpenChange={(ouvert) => {
          if (!ouvert) setPanneAEffectuer(null);
        }}
      />
    </div>
  );
}

