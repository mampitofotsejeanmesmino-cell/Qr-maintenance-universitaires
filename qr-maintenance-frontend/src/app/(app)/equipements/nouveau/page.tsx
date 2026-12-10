"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { EquipementForm } from "@/components/forms/equipement-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories, useSalles } from "@/lib/hooks/use-referentiels";
import { useCreateEquipement } from "@/lib/hooks/use-equipements";
import type { EquipementInput } from "@/lib/api/equipements";

export default function NouvelEquipementPage() {
  const router = useRouter();
  const { data: categories, isLoading: chargementCategories } = useCategories();
  const { data: salles, isLoading: chargementSalles } = useSalles();
  const creation = useCreateEquipement();

  const soumettre = async (input: EquipementInput) => {
    try {
      const equipement = await creation.mutateAsync(input);
      router.push(`/equipements/${equipement.id}`);
    } catch {
      // L'erreur est déjà notifiée par le hook (sonner).
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <PageHeader
        title="Nouvel équipement"
        description="Enregistrez un équipement du parc : ses caractéristiques, sa salle et son état."
      />
      <Card>
        <CardContent className="pt-6">
          {chargementCategories || chargementSalles ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : (
            <EquipementForm
              categories={categories ?? []}
              salles={salles ?? []}
              soumettre={soumettre}
              enCours={creation.isPending}
            />
          )}
        </CardContent>
      </Card>
      <Link
        href="/equipements"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
        Retour aux équipements
      </Link>
    </div>
  );
}
