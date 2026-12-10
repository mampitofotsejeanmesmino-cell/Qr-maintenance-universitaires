"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Laptop, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { EtatBadge } from "@/components/shared/badges";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { SearchInput } from "@/components/shared/search-input";
import { ErrorState, TableSkeleton } from "@/components/shared/states";
import { FadeIn } from "@/components/shared/motion";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories, useSalles } from "@/lib/hooks/use-referentiels";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useEquipements } from "@/lib/hooks/use-equipements";
import { useAuth } from "@/lib/auth/auth-context";
import { ETAT_LABELS } from "@/lib/constants";
import type { Equipement, EtatEquipement } from "@/lib/types";
import { getEquipementByCode } from "@/lib/api/equipements";

const TOUT = "__tout__";
const PAGE_SIZE = 10;

export default function EquipementsPage() {
  const router = useRouter();
  const { can } = useAuth();

  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState(TOUT);
  const [salle, setSalle] = useState(TOUT);
  const [etat, setEtat] = useState(TOUT);
  const [page, setPage] = useState(1);

  const rechercheDifferee = useDebounce(recherche, 300);
  const { data: categories } = useCategories();
  const { data: salles } = useSalles();

  const params = useMemo(
    () => ({
      search: rechercheDifferee || undefined,
      categorieId: categorie === TOUT ? undefined : Number(categorie),
      salleId: salle === TOUT ? undefined : Number(salle),
      etat: etat === TOUT ? undefined : (etat as EtatEquipement),
      page,
      pageSize: PAGE_SIZE,
    }),
    [rechercheDifferee, categorie, salle, etat, page],
  );

  const { data, isLoading, isError, refetch } = useEquipements(params);

  // QR scanné : redirige vers la fiche correspondante (?code=EQP-…).
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code");
    if (!code) return;
    let abandonne = false;
    getEquipementByCode(code).then((equipement) => {
      if (!abandonne && equipement) router.replace(`/equipements/${equipement.id}`);
    });
    return () => {
      abandonne = true;
    };
  }, [router]);

  const colonnes: ColumnDef<Equipement, unknown>[] = useMemo(
    () => [
      {
        accessorKey: "code",
        header: "Code",
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.code}</span>,
      },
      {
        accessorKey: "nom",
        header: "Équipement",
        cell: ({ row }) => (
          <div className="max-w-md">
            <p className="truncate font-medium">{row.original.nom}</p>
            <p className="truncate text-xs text-muted-foreground">
              {row.original.marque} {row.original.modele}
            </p>
          </div>
        ),
      },
      { accessorKey: "salleNom", header: "Salle" },
      { accessorKey: "categorieNom", header: "Catégorie" },
      {
        accessorKey: "etat",
        header: "État",
        cell: ({ row }) => <EtatBadge etat={row.original.etat} />,
      },
      {
        accessorKey: "pannesOuvertes",
        header: "Pannes",
        cell: ({ row }) => (
          <span
            className={
              row.original.pannesOuvertes > 0
                ? "font-semibold text-destructive"
                : "text-muted-foreground"
            }
          >
            {row.original.pannesOuvertes}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <Button type="button" variant="ghost" size="sm" asChild>
            <Link href={`/equipements/${row.original.id}`}>
              Voir
              <ExternalLink className="ml-2 size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Équipements"
        description="Parc informatique, audiovisuel et scientifique de l'université."
        actions={
          can("equipements.create") ? (
            <Button type="button" asChild>
              <Link href="/equipements/nouveau">
                <Plus className="mr-2 size-4" aria-hidden="true" />
                Nouvel équipement
              </Link>
            </Button>
          ) : undefined
        }
      />

      <FadeIn className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={recherche}
          onChange={(valeur) => {
            setRecherche(valeur);
            setPage(1);
          }}
          placeholder="Code, nom, marque, salle…"
          label="Rechercher un équipement"
        />
        <div className="flex flex-wrap gap-2">
          <Select
            value={categorie}
            onValueChange={(v) => {
              setCategorie(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-44" aria-label="Filtrer par catégorie">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TOUT}>Toutes catégories</SelectItem>
              {(categories ?? []).map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {c.nom}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={salle}
            onValueChange={(v) => {
              setSalle(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-44" aria-label="Filtrer par salle">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TOUT}>Toutes salles</SelectItem>
              {(salles ?? []).map((s) => (
                <SelectItem key={s.id} value={String(s.id)}>
                  {s.code}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={etat}
            onValueChange={(v) => {
              setEtat(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-40" aria-label="Filtrer par état">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TOUT}>Tous états</SelectItem>
              {(Object.entries(ETAT_LABELS) as [EtatEquipement, string][]).map(([valeur, libelle]) => (
                <SelectItem key={valeur} value={valeur}>
                  {libelle}
                </SelectItem>
              ))}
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
                icon={Laptop}
                title="Aucun équipement ne correspond à vos critères."
                description="Ajustez la recherche ou les filtres — ou enregistrez un nouvel équipement pour l'ajouter au parc."
                action={
                  can("equipements.create") ? (
                    <Button type="button" size="sm" asChild>
                      <Link href="/equipements/nouveau">
                        <Plus className="mr-2 size-4" aria-hidden="true" />
                        Ajouter un équipement
                      </Link>
                    </Button>
                  ) : undefined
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
    </div>
  );
}

