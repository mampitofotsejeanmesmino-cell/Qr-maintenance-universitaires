"use client";

import { ArrowLeft, ScanLine } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { PanneForm } from "@/components/forms/panne-form";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, CardSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEquipements } from "@/lib/hooks/use-equipements";
import { useCreatePanne } from "@/lib/hooks/use-pannes";
import { useAuth } from "@/lib/auth/auth-context";
import type { PanneInput } from "@/lib/api/pannes";

function ContenuDeclaration() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useEquipements({ pageSize: 100 });
  const creation = useCreatePanne();

  // Pré-sélection depuis la fiche d'un équipement (?equipement=12)
  const equipementInitial = Number(searchParams.get("equipement") ?? 0) || undefined;
  const [pret, setPret] = useState(false);
  // Attendre la fin du premier rendu client évite tout décalage d'hydratation.
  useEffect(() => {
    const id = requestAnimationFrame(() => setPret(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const soumettre = async (input: PanneInput) => {
    try {
      const panne = await creation.mutateAsync(input);
      router.push(`/pannes/${panne.id}`);
    } catch {
      /* toast déjà affiché par le hook */
    }
  };

  if (isError) {
    return (
      <ErrorState
        description="Impossible de charger la liste des équipements. Vérifiez votre connexion puis réessayez."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        title="Déclarer une panne"
        description="Décrivez le problème rencontré : le service de maintenance en sera informé immédiatement."
      />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Nouveau signalement</CardTitle>
          <CardDescription>
            Tous les champs marqués d'un astérisque sont obligatoires. Plus le signalement est
            précis, plus l'intervention sera rapide.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading || !user || !pret ? (
            <div className="space-y-4">
              <CardSkeleton />
            </div>
          ) : (
            <PanneForm
              equipements={data?.results ?? []}
              equipementInitial={equipementInitial}
              declarantId={user.id}
              soumettre={soumettre}
              enCours={creation.isPending}
            />
          )}
        </CardContent>
      </Card>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" asChild>
          <Link href="/pannes">
            <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
            Retour aux pannes
          </Link>
        </Button>
        <Button type="button" variant="outline" asChild>
          <Link href="/scan">
            <ScanLine className="mr-2 size-4" aria-hidden="true" />
            Scanner le QR de l'équipement
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default function NouvellePannePage() {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <ContenuDeclaration />
    </Suspense>
  );
}
