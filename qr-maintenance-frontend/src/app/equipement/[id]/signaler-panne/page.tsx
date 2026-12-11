"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Camera, Loader2, Send } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { PublicShell } from "@/components/layout/public-shell";
import { FadeIn } from "@/components/shared/motion";
import { CardSkeleton, ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createSignalementVisiteur } from "@/lib/api/pannes";
import { queryKeys } from "@/lib/query-keys";
import { ETAT_LABELS, GRAVITE_LABELS } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/format";
import { useEquipement } from "@/lib/hooks/use-equipements";
import {
  signalementSchema,
  type SignalementValues,
} from "@/lib/validation";
import type { Equipement, GravitePanne } from "@/lib/types";

const GRAVITES = Object.entries(GRAVITE_LABELS) as [GravitePanne, string][];

function buildDescriptionSignalement(equipement: Equipement): string {
  const marqueModele = [equipement.marque, equipement.modele].filter(Boolean).join(" / ") || "—";
  const lignes = [
    `Informations de l'équipement récupérées avec sa clé primaire (ID ${equipement.id}) :`,
    `- ID (clé primaire) : ${equipement.id}`,
    `- Code inventaire : ${equipement.code}`,
    `- Nom : ${equipement.nom}`,
    `- Catégorie : ${equipement.categorieNom || "—"}`,
    `- Salle : ${equipement.salleNom || "—"}`,
    `- Marque / modèle : ${marqueModele}`,
    `- Numéro de série : ${equipement.numeroSerie || "—"}`,
    `- État : ${ETAT_LABELS[equipement.etat] ?? equipement.etat}`,
    `- Pannes ouvertes : ${equipement.pannesOuvertes}`,
    `- Mise en service : ${formatDate(equipement.dateAcquisition)}`,
    `- Garantie : ${formatDate(equipement.dateGarantie)}`,
    `- Valeur d'achat : ${formatCurrency(equipement.valeurAchat)}`,
  ];

  const description = equipement.description?.trim();
  if (description) lignes.push(`- Description : ${description.slice(0, 800)}`);
  if (equipement.referenceQr) lignes.push(`- Référence QR : ${equipement.referenceQr.slice(0, 120)}`);
  if (equipement.derniereIntervention) {
    lignes.push(`- Dernière intervention : ${equipement.derniereIntervention.slice(0, 120)}`);
  }
  lignes.push("", "Problème observé :");
  return lignes.join("\n").slice(0, 2000);
}

/**
 * Déclaration de panne publique par un visiteur (cahier des charges §6.A.6 et §12).
 * Nom et e-mail obligatoires, aucun compte requis.
 */
export default function SignalerPannePage() {
  return (
    <Suspense
      fallback={
        <PublicShell>
          <div className="mx-auto w-full max-w-xl px-4 py-12 text-center text-sm text-muted-foreground">
            Chargement…
          </div>
        </PublicShell>
      }
    >
      <SignalerPanneContent />
    </Suspense>
  );
}

function SignalerPanneContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = Number(params.id);
  const { data: equipement, isLoading, isError, refetch } = useEquipement(id);
  const [enCours, setEnCours] = useState(false);

  const form = useForm<SignalementValues>({
    resolver: zodResolver(signalementSchema),
    defaultValues: { nom: "", email: "", titre: "", description: "", gravite: "moyenne" },
  });
  const descriptionInitialiseePour = useRef<number | null>(null);

  useEffect(() => {
    if (!equipement || descriptionInitialiseePour.current === equipement.id) return;
    form.setValue("description", buildDescriptionSignalement(equipement));
    descriptionInitialiseePour.current = equipement.id;
  }, [equipement, form]);

  const soumettre = async (values: SignalementValues) => {
    setEnCours(true);
    try {
      await createSignalementVisiteur({ equipementId: id, ...values });
      queryClient.invalidateQueries({ queryKey: ["pannes"] });
      queryClient.invalidateQueries({ queryKey: ["equipements"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.statistiques });
      toast.success(
        "Votre signalement a bien été envoyé au service de maintenance.",
      );
      router.push(`/equipement/${id}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "L'envoi du signalement a échoué. Réessayez.",
      );
    } finally {
      setEnCours(false);
    }
  };

  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-xl space-y-6 px-4 py-8 sm:px-6">
        <Link
          href={`/equipement/${id}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Retour à la fiche de l&apos;équipement
        </Link>

        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight">Déclarer une panne</h1>
          <p className="text-sm text-muted-foreground">
            Décrivez le problème rencontré : le service de maintenance sera informé
            immédiatement. Aucun compte n&apos;est nécessaire.
          </p>
        </div>

        {isError ? (
          <ErrorState
            title="Équipement introuvable"
            description="Impossible de charger cet équipement. Retournez au scanner et réessayez."
            onRetry={() => refetch()}
          />
        ) : isLoading || !equipement ? (
          <CardSkeleton />
        ) : (
          <FadeIn>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Équipement concerné</CardTitle>
                <CardDescription>
                  {equipement.code} — {equipement.nom} · {equipement.salleNom}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(soumettre)}
                    className="space-y-5"
                    noValidate
                    aria-label="Formulaire de signalement de panne"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="nom"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Votre nom *</FormLabel>
                            <FormControl>
                              <Input placeholder="Ex. : Mariam Diallo" autoComplete="name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Votre adresse e-mail *</FormLabel>
                            <FormControl>
                              <Input
                                type="email"
                                placeholder="prenom.nom@exemple.com"
                                autoComplete="email"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="titre"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Titre du problème *</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex. : Le vidéoprojecteur ne s'allume pas" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description détaillée *</FormLabel>
                          <FormControl>
                            <Textarea
                              rows={5}
                              placeholder="Décrivez le problème, les symptômes observés et les essais déjà réalisés…"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Les informations de l&apos;équipement récupérées via sa clé primaire sont
                            pré-remplies. Ajoutez le problème observé à la fin.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="gravite"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Priorité *</FormLabel>
                            <Select value={field.value} onValueChange={field.onChange}>
                              <FormControl>
                                <SelectTrigger className="w-full" aria-label="Sélectionner la priorité">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {GRAVITES.map(([valeur, libelle]) => (
                                  <SelectItem key={valeur} value={valeur}>
                                    {libelle}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="space-y-2">
                        <label
                          htmlFor="photo"
                          className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Photo (facultative)
                        </label>
                        <Input
                          id="photo"
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="h-9"
                          aria-describedby="photo-aide"
                        />
                        <p id="photo-aide" className="text-xs text-muted-foreground">
                          <Camera className="mr-1 inline size-3" aria-hidden="true" />
                          Une photo aide le diagnostic (2 Mo maximum).
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button type="submit" disabled={enCours}>
                        {enCours ? (
                          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Send className="mr-2 size-4" aria-hidden="true" />
                        )}
                        Envoyer le signalement
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </FadeIn>
        )}
      </div>
    </PublicShell>
  );
}

