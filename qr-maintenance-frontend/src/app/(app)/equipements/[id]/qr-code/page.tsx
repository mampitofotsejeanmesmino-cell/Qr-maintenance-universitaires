"use client";

import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, CardSkeleton } from "@/components/shared/states";
import { QrCard } from "@/components/qr/qr-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useEquipement } from "@/lib/hooks/use-equipements";

/** Fiche d'impression du QR code d'un équipement. */
export default function QrEquipementPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data: equipement, isLoading, isError, refetch } = useEquipement(id);

  if (isError) {
    return (
      <ErrorState
        title="Équipement introuvable"
        description="Cette fiche n'existe pas ou a été supprimée."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-lg space-y-6">
      <PageHeader
        title="QR code d'impression"
        description="Collez l'étiquette sur l'équipement : un scan ouvre directement sa fiche."
      />

      {isLoading || !equipement ? (
        <CardSkeleton />
      ) : (
        <Card>
          <CardContent className="pt-6">
            <QrCard
              id={equipement.id}
              code={equipement.code}
              nom={equipement.nom}
              description={`Salle : ${equipement.salleNom}`}
            />
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" asChild>
          <Link href={`/equipements/${id}`}>
            <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
            Retour à la fiche
          </Link>
        </Button>
        <Button type="button" variant="outline" onClick={() => window.print()}>
          <Printer className="mr-2 size-4" aria-hidden="true" />
          Imprimer la page
        </Button>
      </div>
    </div>
  );
}
