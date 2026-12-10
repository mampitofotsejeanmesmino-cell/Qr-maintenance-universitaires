"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ETAT_LABELS } from "@/lib/constants";
import type { Categorie, Equipement, EtatEquipement, Salle } from "@/lib/types";
import { equipementSchema, type EquipementFormInput, type EquipementFormValues } from "@/lib/validation";
import type { EquipementInput } from "@/lib/api/equipements";

const ETATS = Object.entries(ETAT_LABELS) as [EtatEquipement, string][];

interface EquipementFormProps {
  categories: Categorie[];
  salles: Salle[];
  equipement?: Equipement;
  soumettre: (input: EquipementInput) => Promise<unknown> | unknown;
  enCours?: boolean;
  libelleBouton?: string;
}

/** Formulaire de création et d'édition d'un équipement (validation Zod). */
export function EquipementForm({
  categories,
  salles,
  equipement,
  soumettre,
  enCours = false,
  libelleBouton = "Enregistrer l'équipement",
}: EquipementFormProps) {
  const form = useForm<EquipementFormInput, unknown, EquipementFormValues>({
    resolver: zodResolver(equipementSchema),
    defaultValues: {
      nom: equipement?.nom ?? "",
      description: equipement?.description ?? "",
      categorieId: equipement?.categorieId ?? 0,
      salleId: equipement?.salleId ?? 0,
      marque: equipement?.marque ?? "",
      modele: equipement?.modele ?? "",
      numeroSerie: equipement?.numeroSerie ?? "",
      etat: equipement?.etat ?? "fonctionnel",
      dateAcquisition: equipement ? equipement.dateAcquisition.slice(0, 10) : "",
      dateGarantie: equipement?.dateGarantie ? equipement.dateGarantie.slice(0, 10) : "",
      valeurAchat: equipement?.valeurAchat ?? null,
    },
  });

  const onSubmit = (values: EquipementFormValues) =>
    soumettre({
      nom: values.nom,
      description: values.description,
      categorieId: values.categorieId,
      salleId: values.salleId,
      marque: values.marque,
      modele: values.modele,
      numeroSerie: values.numeroSerie,
      etat: values.etat,
      dateAcquisition: values.dateAcquisition,
      dateGarantie: values.dateGarantie ? values.dateGarantie : null,
      valeurAchat: values.valeurAchat,
    });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6"
        noValidate
        aria-label="Formulaire d'équipement"
      >
        <div className="rounded-md border bg-muted/40 px-3 py-2">
          <p className="text-sm font-medium">Code équipement</p>
          <p className="font-mono text-sm">{equipement?.code ?? "Généré automatiquement"}</p>
          <p className="text-xs text-muted-foreground">
            Identifiant unique généré automatiquement, il ne peut pas être modifié.
          </p>
        </div>

        <FormField
          control={form.control}
          name="numeroSerie"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Numéro de série *</FormLabel>
              <FormControl>
                <Input placeholder="SN-123456" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="nom"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom de l'équipement *</FormLabel>
              <FormControl>
                <Input placeholder="Poste Dell OptiPlex 7090 – Salle S101" {...field} />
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
              <FormLabel>Description *</FormLabel>
              <FormControl>
                <Textarea
                  rows={3}
                  placeholder="Usage, emplacement précis, particularités…"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="categorieId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Catégorie *</FormLabel>
                <Select
                  value={field.value ? String(field.value) : undefined}
                  onValueChange={field.onChange}
                >
                  <FormControl>
                    <SelectTrigger className="w-full" aria-label="Sélectionner une catégorie">
                      <SelectValue placeholder="Choisir…" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((categorie) => (
                      <SelectItem key={categorie.id} value={String(categorie.id)}>
                        {categorie.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="salleId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Salle *</FormLabel>
                <Select
                  value={field.value ? String(field.value) : undefined}
                  onValueChange={field.onChange}
                >
                  <FormControl>
                    <SelectTrigger className="w-full" aria-label="Sélectionner une salle">
                      <SelectValue placeholder="Choisir…" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {salles.map((salle) => (
                      <SelectItem key={salle.id} value={String(salle.id)}>
                        {salle.nom} ({salle.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField
            control={form.control}
            name="marque"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Marque *</FormLabel>
                <FormControl>
                  <Input placeholder="Dell" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="modele"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Modèle *</FormLabel>
                <FormControl>
                  <Input placeholder="OptiPlex 7090" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="etat"
            render={({ field }) => (
              <FormItem>
                <FormLabel>État *</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full" aria-label="Sélectionner un état">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {ETATS.map(([valeur, libelle]) => (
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
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField
            control={form.control}
            name="dateAcquisition"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date d'acquisition *</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dateGarantie"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fin de garantie</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormDescription>Facultatif.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="valeurAchat"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valeur d'achat (Ar)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="780"
                    value={(field.value as number | string | null) ?? ""}
                    onChange={(event) => field.onChange(event.target.value)}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end gap-3">
          <Button type="submit" disabled={enCours}>
            {enCours ? (
              <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="mr-2 size-4" aria-hidden="true" />
            )}
            {libelleBouton}
          </Button>
        </div>

      </form>
    </Form>
  );
}
