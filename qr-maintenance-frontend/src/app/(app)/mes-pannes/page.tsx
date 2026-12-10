"use client";

import { AlertTriangle, Eye, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { GraviteBadge, StatutPanneBadge } from "@/components/shared/badges";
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
import { usePannes } from "@/lib/hooks/use-pannes";
import { STATUT_PANNE_LABELS } from "@/lib/constants";
import { formatRelative } from "@/lib/format";
import type { StatutPanne } from "@/lib/types";

const TOUT = "__tout__";
const PAGE_SIZE = 10;

/** « Mes déclarations » : les pannes déposées par l'utilisateur connecté (§6.B.17). */
export default function MesPannesPage() {
  const { user } = useAuth();
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState(TOUT);
  const [page, setPage] = useState(1);
  const rechercheDifferee = useDebounce(recherche, 300);

  const { data, isLoading, isError, refetch } = usePannes({
    search: rechercheDifferee || undefined,
    statut: statut === TOUT ? undefined : (statut as StatutPanne),
    declarantId: user?.id,
    page,
    pageSize: PAGE_SIZE,
  });

  const pannes = data?.results ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mes pannes"
        description="L'historique de vos signalements et leur état de traitement."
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
          placeholder="Titre, équipement, référence…"
          label="Rechercher dans mes pannes"
        />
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
      </FadeIn>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <TableSkeleton rows={5} columns={3} />
      ) : pannes.length === 0 ? (
        <FadeIn>
          <EmptyState
            icon={AlertTriangle}
            title="Vous n'avez encore déclaré aucune panne."
            description="Scannez le QR code d'un équipement ou déclarez un signalement pour démarrer."
            action={
              <Button type="button" size="sm" asChild>
                <Link href="/pannes/nouvelle">
                  <Send className="mr-2 size-4" aria-hidden="true" />
                  Déclarer une panne
                </Link>
              </Button>
            }
          />
        </FadeIn>
      ) : (
        <FadeIn className="space-y-4">
          <ul className="grid gap-3 md:grid-cols-2">
            {pannes.map((panne) => (
              <li key={panne.id}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="space-y-3 pt-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{panne.titre}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {panne.reference} · {panne.equipementCode} · {panne.salleNom}
                        </p>
                      </div>
                      <StatutPanneBadge statut={panne.statut} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <GraviteBadge gravite={panne.gravite} />
                        <span className="text-xs text-muted-foreground">
                          déclarée {formatRelative(panne.dateDeclaration)}
                        </span>
                      </div>
                      <Button type="button" variant="outline" size="sm" asChild>
                        <Link href={`/pannes/${panne.id}`}>
                          <Eye className="mr-1.5 size-4" aria-hidden="true" />
                          Voir le suivi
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