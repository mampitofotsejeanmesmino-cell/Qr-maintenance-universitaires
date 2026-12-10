"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Clock,
  History,
  Laptop,
  MapPin,
  Pencil,
  QrCode,
  Send,
  Tag,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { EtatBadge } from "@/components/shared/badges";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, CardSkeleton } from "@/components/shared/states";
import { QrCard } from "@/components/qr/qr-card";
import { FadeIn } from "@/components/shared/motion";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDeleteEquipement, useEquipement, useHistorique } from "@/lib/hooks/use-equipements";
import { useAuth } from "@/lib/auth/auth-context";
import { TYPE_EVENEMENT_LABELS } from "@/lib/constants";
import { formatDate, formatDateTime, formatCurrency } from "@/lib/format";

export default function FicheEquipementPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const router = useRouter();
  const { can } = useAuth();

  const { data: equipement, isLoading, isError, refetch } = useEquipement(id);
  const { data: historique, isLoading: chargementHistorique } = useHistorique(id);
  const suppression = useDeleteEquipement();
  const [confirmationOuverte, setConfirmationOuverte] = useState(false);

  if (isError) {
    return (
      <div className="space-y-4">
        <ErrorState
          title="Équipement introuvable"
          description="Cette fiche n'existe pas ou a été supprimée."
          onRetry={() => refetch()}
        />
        <Button type="button" variant="outline" asChild>
          <Link href="/equipements">
            <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
            Retour à la liste
          </Link>
        </Button>
      </div>
    );
  }

  if (isLoading || !equipement) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <CardSkeleton />
      </div>
    );
  }

  const confirmerSuppression = async () => {
    try {
      await suppression.mutateAsync(id);
      router.push("/equipements");
    } catch {
      /* toast déjà affiché par le hook */
    }
  };

  const caracteristiques: { label: string; valeur: string; icon: typeof Laptop }[] = [
    { label: "Marque", valeur: equipement.marque, icon: Laptop },
    { label: "Modèle", valeur: equipement.modele, icon: Laptop },
    { label: "Numéro de série", valeur: equipement.numeroSerie, icon: Tag },
    { label: "Salle", valeur: equipement.salleNom, icon: MapPin },
    { label: "Catégorie", valeur: equipement.categorieNom, icon: Tag },
    { label: "Date d'acquisition", valeur: formatDate(equipement.dateAcquisition), icon: Calendar },
    {
      label: "Fin de garantie",
      valeur: equipement.dateGarantie ? formatDate(equipement.dateGarantie) : "Hors garantie",
      icon: Clock,
    },
    { label: "Valeur d'achat", valeur: formatCurrency(equipement.valeurAchat), icon: Tag },
    {
      label: "Dernière intervention",
      valeur: equipement.derniereIntervention
        ? formatDate(equipement.derniereIntervention)
        : "Aucune",
      icon: History,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={equipement.nom}
        description={`${equipement.code} — ${equipement.description}`}
        actions={
          <>
            <Button type="button" variant="outline" asChild>
              <Link href="/equipements">
                <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
                Liste
              </Link>
            </Button>
            <Button type="button" variant="outline" asChild>
              <Link href={`/pannes/nouvelle?equipement=${equipement.id}`}>
                <Send className="mr-2 size-4" aria-hidden="true" />
                Déclarer une panne
              </Link>
            </Button>
            {can("equipements.edit") ? (
              <Button type="button" variant="outline" asChild>
                <Link href={`/equipements/${equipement.id}/modifier`}>
                  <Pencil className="mr-2 size-4" aria-hidden="true" />
                  Modifier
                </Link>
              </Button>
            ) : null}
            <Button type="button" asChild>
              <Link href={`/equipements/${equipement.id}/qr-code`}>
                <QrCode className="mr-2 size-4" aria-hidden="true" />
                Voir le QR
              </Link>
            </Button>
            {can("equipements.delete") ? (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmationOuverte(true)}
              >
                <Trash2 className="mr-2 size-4" aria-hidden="true" />
                Supprimer
              </Button>
            ) : null}
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <EtatBadge etat={equipement.etat} />
        {equipement.pannesOuvertes > 0 ? (
          <span className="inline-flex items-center gap-1 text-sm text-destructive">
            <AlertTriangle className="size-4" aria-hidden="true" />
            {equipement.pannesOuvertes} panne(s) ouverte(s)
          </span>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <FadeIn className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Caractéristiques</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {caracteristiques.map((info) => (
                  <div key={info.label} className="flex items-start gap-3">
                    <info.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-muted-foreground">{info.label}</dt>
                      <dd className="text-sm font-medium">{info.valeur}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="size-4" aria-hidden="true" />
                Historique complet
              </CardTitle>
            </CardHeader>
            <CardContent>
              {chargementHistorique ? (
                <p className="text-sm text-muted-foreground">Chargement de l'historique…</p>
              ) : historique && historique.length > 0 ? (
                <ol className="relative ml-3 space-y-5 border-l pl-5">
                  {historique.map((evenement) => (
                    <li key={evenement.id} className="relative">
                      <span className="absolute -left-[27px] top-1 size-3 rounded-full border-2 border-background bg-primary" />
                      <p className="text-sm font-medium">{evenement.libelle}</p>
                      <p className="text-xs text-muted-foreground">
                        {TYPE_EVENEMENT_LABELS[evenement.type] ?? "Événement"} ·{" "}
                        {formatDateTime(evenement.date)} · {evenement.auteur}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Aucun événement enregistré pour cet équipement pour le moment.
                </p>
              )}
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.1}>
          <QrCard id={equipement.id} code={equipement.code} nom={equipement.nom} />
        </FadeIn>
      </div>

      <ConfirmDialog
        open={confirmationOuverte}
        onOpenChange={setConfirmationOuverte}
        titre="Supprimer cet équipement ?"
        description={`L'équipement ${equipement.code} et son QR code seront retirés du parc. Cette action est irréversible.`}
        libelleConfirmer="Supprimer"
        destructif
        enCours={suppression.isPending}
        onConfirmer={confirmerSuppression}
      />
    </div>
  );
}

