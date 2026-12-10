"use client";

import { DoorOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FadeIn } from "@/components/shared/motion";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState, TableSkeleton } from "@/components/shared/states";
import { SalleDialog } from "@/components/forms/salle-dialog";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useDeleteSalle, useSalles } from "@/lib/hooks/use-referentiels";
import type { ColumnDef } from "@tanstack/react-table";
import type { Salle } from "@/lib/types";

type SalleAvecCompte = Salle & { equipementsCount: number };

export default function SallesPage() {
  const [recherche, setRecherche] = useState("");
  const rechercheDifferee = useDebounce(recherche, 300);
  const { data, isLoading, isError, refetch } = useSalles(rechercheDifferee || undefined);

  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [salleAModifier, setSalleAModifier] = useState<Salle | undefined>();
  const [salleASupprimer, setSalleASupprimer] = useState<Salle | null>(null);
  const suppression = useDeleteSalle();

  const colonnes: ColumnDef<SalleAvecCompte, unknown>[] = useMemo(
    () => [
      { accessorKey: "code", header: "Code" },
      { accessorKey: "nom", header: "Salle" },
      { accessorKey: "batiment", header: "Bâtiment" },
      { accessorKey: "etage", header: "Étage" },
      {
        accessorKey: "equipementsCount",
        header: "Équipements",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.equipementsCount}</span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSalleAModifier(row.original);
                setDialogOuvert(true);
              }}
            >
              <Pencil className="size-4" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only sm:ml-1">Modifier</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSalleASupprimer(row.original)}
            >
              <Trash2 className="size-4 text-destructive" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only sm:ml-1">Supprimer</span>
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Salles"
        description="Bâtiments, étages et localisation exacte des équipements de l'université."
        actions={
          <Button
            type="button"
            onClick={() => {
              setSalleAModifier(undefined);
              setDialogOuvert(true);
            }}
          >
            <Plus className="mr-2 size-4" aria-hidden="true" />
            Nouvelle salle
          </Button>
        }
      />

      <FadeIn>
        <SearchInput
          value={recherche}
          onChange={setRecherche}
          placeholder="Code, nom, bâtiment…"
          label="Rechercher une salle"
        />
      </FadeIn>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <TableSkeleton rows={5} columns={4} />
      ) : (
        <FadeIn>
          <DataTable
            columns={colonnes}
            data={(data ?? []) as SalleAvecCompte[]}
            emptyState={
              <EmptyState
                icon={DoorOpen}
                title="Aucune salle enregistrée."
                description="Ajoutez les salles de l'université pour localiser les équipements."
                action={
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setSalleAModifier(undefined);
                      setDialogOuvert(true);
                    }}
                  >
                    <Plus className="mr-2 size-4" aria-hidden="true" />
                    Ajouter une salle
                  </Button>
                }
              />
            }
          />
        </FadeIn>
      )}

      <SalleDialog
        salle={salleAModifier}
        open={dialogOuvert}
        onOpenChange={(ouvert) => {
          setDialogOuvert(ouvert);
          if (!ouvert) setSalleAModifier(undefined);
        }}
      />
      <ConfirmDialog
        open={salleASupprimer !== null}
        onOpenChange={(ouvert) => {
          if (!ouvert) setSalleASupprimer(null);
        }}
        titre="Supprimer cette salle ?"
        description={
          salleASupprimer
            ? `La salle ${salleASupprimer.code} (${salleASupprimer.nom}) sera définitivement supprimée.`
            : ""
        }
        libelleConfirmer="Supprimer"
        destructif
        enCours={suppression.isPending}
        onConfirmer={() => {
          if (!salleASupprimer) return;
          suppression.mutate(salleASupprimer.id, {
            onSuccess: () => setSalleASupprimer(null),
          });
        }}
      />
    </div>
  );
}
