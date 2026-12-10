"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { GRAVITE_LABELS } from "@/lib/constants";
import type { Equipement, GravitePanne } from "@/lib/types";
import { panneSchema, type PanneFormInput, type PanneFormValues } from "@/lib/validation";
import type { PanneInput } from "@/lib/api/pannes";

const GRAVITES = Object.entries(GRAVITE_LABELS) as [GravitePanne, string][];

interface PanneFormProps {
  equipements: Equipement[];
  equipementInitial?: number;
  declarantId: number;
  soumettre: (input: PanneInput) => Promise<unknown> | unknown;
  enCours?: boolean;
}

/** Formulaire public de déclaration d'une panne. */
export function PanneForm({
  equipements,
  equipementInitial,
  declarantId,
  soumettre,
  enCours = false,
}: PanneFormProps) {
  const form = useForm<PanneFormInput, unknown, PanneFormValues>({
    resolver: zodResolver(panneSchema),
    defaultValues: {
      equipementId: equipementInitial ?? 0,
      titre: "",
      description: "",
      gravite: "moyenne",
    },
  });

  const onSubmit = (values: PanneFormValues) =>
    soumettre({ ...values, declarantId });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-5"
        noValidate
        aria-label="Formulaire de déclaration de panne"
      >
        <FormField
          control={form.control}
          name="equipementId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Équipement concerné *</FormLabel>
              <Select
                value={field.value ? String(field.value) : undefined}
                onValueChange={field.onChange}
              >
                <FormControl>
                  <SelectTrigger className="w-full" aria-label="Sélectionner l'équipement en panne">
                    <SelectValue placeholder="Rechercher un équipement…" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {equipements.map((equipement) => (
                    <SelectItem key={equipement.id} value={String(equipement.id)}>
                      {equipement.code} — {equipement.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                Vous pouvez aussi scanner le QR code de l'équipement depuis la page Scanner.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="titre"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Titre du problème *</FormLabel>
              <FormControl>
                <Input placeholder="Ex. : Démarrage impossible, écran noir" {...field} />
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
                Plus le signalement est précis, plus le technicien peut préparer son intervention.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="gravite"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Gravité *</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full" aria-label="Sélectionner la gravité">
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
              <FormDescription>
                « Critique » : l'équipement est totalement inutilisable et bloque une activité.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={enCours}>
            {enCours ? (
              <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="mr-2 size-4" aria-hidden="true" />
            )}
            Déclarer la panne
          </Button>
        </div>
      </form>
    </Form>
  );
}
