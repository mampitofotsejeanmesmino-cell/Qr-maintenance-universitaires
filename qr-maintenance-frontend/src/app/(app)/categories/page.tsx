"use client";

import { Clock, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { useState } from "react";
import { CATEGORIE_ICONS } from "@/components/shared/badges";
import { EmptyState } from "@/components/shared/empty-state";
import { FadeIn } from "@/components/shared/motion";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState, CardSkeleton } from "@/components/shared/states";
import { CategorieDialog } from "@/components/forms/categorie-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useCategories, useDeleteCategorie } from "@/lib/hooks/use-referentiels";
import type { Categorie } from "@/lib/types";

export default function CategoriesPage() {
  const [recherche, setRecherche] = useState("");
  const rechercheDifferee = useDebounce(recherche, 300);
  const { data, isLoading, isError, refetch } = useCategories(rechercheDifferee || undefined);

  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [categorieAModifier, setCategorieAModifier] = useState<Categorie | undefined>();
  const [categorieASupprimer, setCategorieASupprimer] = useState<Categorie | null>(null);
  const suppression = useDeleteCategorie();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Catégories"
        description="Types d'équipements gérés et délais d'intervention associés."
        actions={
          <Button
            type="button"
            onClick={() => {
              setCategorieAModifier(undefined);
              setDialogOuvert(true);
            }}
          >
            <Plus className="mr-2 size-4" aria-hidden="true" />
            Nouvelle catégorie
          </Button>
        }
      />

      <FadeIn>
        <SearchInput
          value={recherche}
          onChange={setRecherche}
          placeholder="Nom ou description…"
          label="Rechercher une catégorie"
        />
      </FadeIn>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (data ?? []).length === 0 ? (
        <EmptyState
          icon={Tags}
          title="Aucune catégorie enregistrée."
          description="Créez des catégories (ordinateurs, vidéoprojecteurs…) pour classer les équipements."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {(data ?? []).map((categorie, index) => {
            const Icone = CATEGORIE_ICONS[categorie.icone] ?? Tags;
            return (
              <FadeIn key={categorie.id} delay={index * 0.03}>
                <Card className="h-full">
                  <CardHeader className="flex flex-row items-start justify-between space-y-0">
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <Icone className="size-5" aria-hidden="true" />
                      </span>
                      <CardTitle className="text-base">{categorie.nom}</CardTitle>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Modifier la catégorie ${categorie.nom}`}
                        onClick={() => {
                          setCategorieAModifier(categorie);
                          setDialogOuvert(true);
                        }}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Supprimer la catégorie ${categorie.nom}`}
                        onClick={() => setCategorieASupprimer(categorie)}
                      >
                        <Trash2 className="size-4 text-destructive" aria-hidden="true" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">{categorie.description}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-medium">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {categorie.delaiInterventionHeures} h
                      </span>
                      <span className="rounded-full bg-muted px-2.5 py-1 font-medium">
                        {categorie.equipementsCount ?? 0} équipement(s)
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </FadeIn>
            );
          })}
        </div>
      )}
      <CategorieDialog
        categorie={categorieAModifier}
        open={dialogOuvert}
        onOpenChange={(ouvert) => {
          setDialogOuvert(ouvert);
          if (!ouvert) setCategorieAModifier(undefined);
        }}
      />
      <ConfirmDialog
        open={categorieASupprimer !== null}
        onOpenChange={(ouvert) => {
          if (!ouvert) setCategorieASupprimer(null);
        }}
        titre="Supprimer cette catégorie ?"
        description={
          categorieASupprimer
            ? `La catégorie « ${categorieASupprimer.nom} » sera définitivement supprimée.`
            : ""
        }
        libelleConfirmer="Supprimer"
        destructif
        enCours={suppression.isPending}
        onConfirmer={() => {
          if (!categorieASupprimer) return;
          suppression.mutate(categorieASupprimer.id, {
            onSuccess: () => setCategorieASupprimer(null),
          });
        }}
      />

    </div>
  );
}
