"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIE_ICONS } from "@/components/shared/badges";
import { useCreateCategorie, useUpdateCategorie } from "@/lib/hooks/use-referentiels";
import type { Categorie } from "@/lib/types";
import {
  categorieSchema,
  type CategorieFormInput,
  type CategorieFormValues,
} from "@/lib/validation";

const ICONES = Object.keys(CATEGORIE_ICONS);

interface CategorieDialogProps {
  categorie?: Categorie;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Dialog de création / édition d'une catégorie d'équipements. */
export function CategorieDialog({ categorie, open, onOpenChange }: CategorieDialogProps) {
  const creation = useCreateCategorie();
  const modification = useUpdateCategorie();
  const enCours = creation.isPending || modification.isPending;

  const form = useForm<CategorieFormInput, unknown, CategorieFormValues>({
    resolver: zodResolver(categorieSchema),
    defaultValues: { nom: "", description: "", delaiInterventionHeures: 24, icone: "computer" },
  });

  useEffect(() => {
    if (open) {
      form.reset(
        categorie
          ? {
              nom: categorie.nom,
              description: categorie.description,
              delaiInterventionHeures: categorie.delaiInterventionHeures,
              icone: categorie.icone,
            }
          : { nom: "", description: "", delaiInterventionHeures: 24, icone: "computer" },
      );
    }
  }, [open, categorie, form]);

  const soumettre = (values: CategorieFormValues) => {
    const options = { onSuccess: () => onOpenChange(false) };
    if (categorie) modification.mutate({ id: categorie.id, input: values }, options);
    else creation.mutate(values, options);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{categorie ? "Modifier la catégorie" : "Nouvelle catégorie"}</DialogTitle>
          <DialogDescription>
            Le délai d'intervention est l'engagement de service affiché aux utilisateurs.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(soumettre)} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="nom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom *</FormLabel>
                  <FormControl>
                    <Input placeholder="Vidéoprojecteur" {...field} />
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
                    <Textarea rows={3} placeholder="Périmètre de la catégorie…" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="delaiInterventionHeures"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Délai d'intervention (heures) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={720}
                        {...field}
                        value={field.value === undefined || field.value === null ? "" : String(field.value)}
                      />
                    </FormControl>
                    <FormDescription>Engagement de service.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="icone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Icône *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full" aria-label="Sélectionner une icône">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ICONES.map((cle) => (
                          <SelectItem key={cle} value={cle}>
                            {cle}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={enCours}>
                {enCours ? <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" /> : <Save className="mr-2 size-4" aria-hidden="true" />}
                Enregistrer
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
