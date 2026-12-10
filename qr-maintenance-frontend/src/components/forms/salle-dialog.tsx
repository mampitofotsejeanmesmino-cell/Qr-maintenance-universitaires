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
import { useCreateSalle, useUpdateSalle } from "@/lib/hooks/use-referentiels";
import type { Salle } from "@/lib/types";
import { salleSchema, type SalleFormValues } from "@/lib/validation";

interface SalleDialogProps {
  salle?: Salle;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Dialog de création / édition d'une salle. */
export function SalleDialog({ salle, open, onOpenChange }: SalleDialogProps) {
  const creation = useCreateSalle();
  const modification = useUpdateSalle();
  const enCours = creation.isPending || modification.isPending;

  const form = useForm<SalleFormValues>({
    resolver: zodResolver(salleSchema),
    defaultValues: { nom: "", batiment: "", etage: "" },
  });

  useEffect(() => {
    if (open) {
      form.reset(
        salle
          ? { nom: salle.nom, batiment: salle.batiment, etage: salle.etage }
          : { nom: "", batiment: "", etage: "" },
      );
    }
  }, [open, salle, form]);

  const soumettre = (values: SalleFormValues) => {
    const options = {
      onSuccess: () => onOpenChange(false),
    };
    if (salle) modification.mutate({ id: salle.id, input: values }, options);
    else creation.mutate(values, options);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{salle ? "Modifier la salle" : "Nouvelle salle"}</DialogTitle>
          <DialogDescription>
            Les salles permettent de localiser précisément les équipements de l'université.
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
                    <Input placeholder="Salle informatique A" {...field} />
                  </FormControl>
                  <FormDescription>Le code est généré automatiquement.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="batiment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bâtiment *</FormLabel>
                    <FormControl>
                      <Input placeholder="Bâtiment A" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="etage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Étage *</FormLabel>
                    <FormControl>
                      <Input placeholder="Rez-de-chaussée" {...field} />
                    </FormControl>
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
