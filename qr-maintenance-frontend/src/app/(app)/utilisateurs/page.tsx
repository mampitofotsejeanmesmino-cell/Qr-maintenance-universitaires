"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { KeyRound, Pencil, Plus, Users, UserX } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { UtilisateurDialog } from "@/components/forms/utilisateur-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FadeIn } from "@/components/shared/motion";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { SearchInput } from "@/components/shared/search-input";
import { ErrorState, TableSkeleton } from "@/components/shared/states";
import { RoleBadge } from "@/components/shared/badges";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/lib/hooks/use-debounce";
import {
  useRenvoyerInvitation,
  useToggleUtilisateur,
  useUtilisateurs,
} from "@/lib/hooks/use-utilisateurs";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { Role, Utilisateur } from "@/lib/types";

const TOUT = "__tout__";
const PAGE_SIZE = 10;

/** Gestion des comptes — réservée à l'administrateur (cahier des charges §14). */
export default function UtilisateursPage() {
  const [recherche, setRecherche] = useState("");
  const [role, setRole] = useState(TOUT);
  const [statut, setStatut] = useState(TOUT);
  const [page, setPage] = useState(1);
  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [utilisateurAModifier, setUtilisateurAModifier] = useState<Utilisateur | undefined>();
  const [aDesactiver, setADesactiver] = useState<Utilisateur | null>(null);
  const bascule = useToggleUtilisateur();
  const invitation = useRenvoyerInvitation();

  const rechercheDifferee = useDebounce(recherche, 300);

  const { data, isLoading, isError, refetch } = useUtilisateurs({
    search: rechercheDifferee || undefined,
    role: role === TOUT ? undefined : (role as Role),
    actif: statut === TOUT ? undefined : statut === "actif",
    page,
    pageSize: PAGE_SIZE,
  });

  const colonnes: ColumnDef<Utilisateur, unknown>[] = useMemo(
    () => [
      {
        accessorKey: "nom",
        header: "Nom",
        cell: ({ row }) => (
          <div>
            <p className="font-medium">
              {row.original.prenom} {row.original.nom}
            </p>
            <p className="text-xs text-muted-foreground">{row.original.service}</p>
          </div>
        ),
      },
      {
        accessorKey: "email",
        header: "E-mail",
        cell: ({ row }) => <span className="text-sm">{row.original.email}</span>,
      },
      {
        accessorKey: "role",
        header: "Rôle",
        cell: ({ row }) => <RoleBadge role={row.original.role} />,
      },
      { accessorKey: "telephone", header: "Téléphone" },
      {
        accessorKey: "actif",
        header: "Statut",
        cell: ({ row }) => (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${
              row.original.actif ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
            }`}
          >
            {row.original.actif ? "Actif" : "Désactivé"}
          </span>
        ),
      },
      {
        accessorKey: "dateCreation",
        header: "Créé le",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {formatDate(row.original.dateCreation)}
          </span>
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
                setUtilisateurAModifier(row.original);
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
              onClick={() => setADesactiver(row.original)}
            >
              <UserX
                className={`size-4 ${row.original.actif ? "text-destructive" : "text-success"}`}
                aria-hidden="true"
              />
              <span className="sr-only sm:not-sr-only sm:ml-1">
                {row.original.actif ? "Désactiver" : "Réactiver"}
              </span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => invitation.mutate(row.original.id)}
              aria-label={`Renvoyer l'invitation à ${row.original.prenom} ${row.original.nom}`}
              disabled={invitation.isPending}
            >
              <KeyRound className="size-4" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only sm:ml-1">Inviter</span>
            </Button>
          </div>
        ),
      },
    ],
    [invitation],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Utilisateurs"
        description="Comptes et rôles de la plateforme. La création est réservée à l'administrateur."
        actions={
          <Button type="button" asChild>
            <Link href="/utilisateurs/nouveau">
              <Plus className="mr-2 size-4" aria-hidden="true" />
              Ajouter un utilisateur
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
          placeholder="Nom, prénom, e-mail…"
          label="Rechercher un utilisateur"
        />
        <div className="flex flex-wrap gap-2">
          <Select
            value={role}
            onValueChange={(v) => {
              setRole(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-52" aria-label="Filtrer par rôle">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TOUT}>Tous les rôles</SelectItem>
              {(Object.entries(ROLE_LABELS) as [Role, string][]).map(([valeur, libelle]) => (
                <SelectItem key={valeur} value={valeur}>
                  {libelle}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={statut}
            onValueChange={(v) => {
              setStatut(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-40" aria-label="Filtrer par statut">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TOUT}>Tous statuts</SelectItem>
              <SelectItem value="actif">Actifs</SelectItem>
              <SelectItem value="inactif">Désactivés</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </FadeIn>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : (
        <FadeIn className="space-y-4">
          <DataTable
            columns={colonnes}
            data={data?.results ?? []}
            emptyState={
              <EmptyState
                icon={Users}
                title="Aucun utilisateur ne correspond à vos critères."
                description="Modifiez la recherche ou les filtres, ou créez un nouveau compte."
                action={
                  <Button type="button" size="sm" asChild>
                    <Link href="/utilisateurs/nouveau">
                      <Plus className="mr-2 size-4" aria-hidden="true" />
                      Ajouter un utilisateur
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

      <UtilisateurDialog
        utilisateur={utilisateurAModifier}
        open={dialogOuvert}
        onOpenChange={(ouvert) => {
          setDialogOuvert(ouvert);
          if (!ouvert) setUtilisateurAModifier(undefined);
        }}
      />

      <ConfirmDialog
        open={aDesactiver !== null}
        onOpenChange={(ouvert) => {
          if (!ouvert) setADesactiver(null);
        }}
        titre={aDesactiver?.actif ? "Désactiver ce compte ?" : "Réactiver ce compte ?"}
        description={
          aDesactiver
            ? aDesactiver.actif
              ? `${aDesactiver.prenom} ${aDesactiver.nom} ne pourra plus se connecter. Son historique est conservé.`
              : `${aDesactiver.prenom} ${aDesactiver.nom} pourra de nouveau se connecter.`
            : ""
        }
        libelleConfirmer={aDesactiver?.actif ? "Désactiver" : "Réactiver"}
        destructif={aDesactiver?.actif}
        enCours={bascule.isPending}
        onConfirmer={() => {
          if (!aDesactiver) return;
          bascule.mutate(aDesactiver.id, { onSuccess: () => setADesactiver(null) });
        }}
      />
    </div>
  );
}

