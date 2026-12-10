"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { EquipementForm } from "@/components/forms/equipement-form";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, CardSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCategories, useSalles } from "@/lib/hooks/use-referentiels";
import { useEquipement, useUpdateEquipement } from "@/lib/hooks/use-equipements";
import type { EquipementInput } from "@/lib/api/equipements";

export default function ModifierEquipementPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const router = useRouter();

  const { data: equipement, isLoading, isError, refetch } = useEquipement(id);
  const { data: categories, isLoading: chargementCategories } = useCategories();
  const { data: salles, isLoading: chargementSalles } = useSalles();
  const modification = useUpdateEquipement();

  const soumettre = async (input: EquipementInput) => {
    try {
      await modification.mutateAsync({ id, input });
      router.push(`/equipements/${id}`);
    } catch {
      /* toast déjà affiché par le hook */
    }
  };

  if (isError) {
    return (
      <ErrorState
        title="Équipement introuvable"
        description="Cette fiche n'existe pas ou a été supprimée."
        onRetry={() => refetch()}
      />
    );
  }

  if (isLoading || !equipement || chargementCategories || chargementSalles) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <PageHeader
        title="Modifier l'équipement"
        description={`Mise à jour de la fiche ${equipement.code}.`}
      />
      <Card>
        <CardContent className="pt-6">
          <EquipementForm
            categories={categories ?? []}
            salles={salles ?? []}
            equipement={equipement}
            soumettre={soumettre}
            enCours={modification.isPending}
            libelleBouton="Enregistrer les modifications"
          />
        </CardContent>
      </Card>
      <Button type="button" variant="outline" asChild>
        <Link href={`/equipements/${id}`}>
          <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
          Retour à la fiche
        </Link>
      </Button>
    </div>
  );
}
