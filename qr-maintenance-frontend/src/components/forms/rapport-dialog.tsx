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
import { STATUT_INTERVENTION_LABELS } from "@/lib/constants";
import { useUpdateIntervention } from "@/lib/hooks/use-interventions";
import type { Intervention, StatutIntervention } from "@/lib/types";
import { rapportSchema, type RapportFormInput, type RapportFormValues } from "@/lib/validation";

const STATUTS = Object.entries(STATUT_INTERVENTION_LABELS) as [StatutIntervention, string][];

interface RapportDialogProps {
  intervention: Intervention | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Met à jour l'avancement et le rapport d'une intervention. */
export function RapportDialog({ intervention, open, onOpenChange }: RapportDialogProps) {
  const miseAJour = useUpdateIntervention();

  const form = useForm<RapportFormInput, unknown, RapportFormValues>({
    resolver: zodResolver(rapportSchema),
    defaultValues: { statut: "en_cours", rapport: "", piecesChangees: "", cout: null },
  });

  useEffect(() => {
    if (open && intervention) {
      form.reset({
        statut: intervention.statut,
        rapport: intervention.rapport,
        piecesChangees: intervention.piecesChangees.join(", "),
        cout: intervention.cout,
      });
    }
  }, [open, intervention, form]);

  const soumettre = (values: RapportFormValues) => {
    if (!intervention) return;
    miseAJour.mutate(
      {
        id: intervention.id,
        input: {
          statut: values.statut,
          rapport: values.rapport,
          piecesChangees: values.piecesChangees
            ? values.piecesChangees.split(",").map((p) => p.trim()).filter(Boolean)
            : [],
          cout: values.cout,
        },
      },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Mettre à jour l'intervention</DialogTitle>
          <DialogDescription>
            {intervention ? `${intervention.reference} — ${intervention.equipementNom}` : ""}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(soumettre)} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="statut"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Statut *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full" aria-label="Sélectionner un statut">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {STATUTS.map(([valeur, libelle]) => (
                        <SelectItem key={valeur} value={valeur}>
                          {libelle}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Le passage à « Terminée » clôture la panne liée et rend l'équipement
                    fonctionnel.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="rapport"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rapport d'intervention</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder="Diagnostic, actions réalisées, recommandations…"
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
                name="piecesChangees"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pièces remplacées</FormLabel>
                    <FormControl>
                      <Input placeholder="Ventilateur CPU, câble HDMI…" {...field} />
                    </FormControl>
                    <FormDescription>Séparées par des virgules.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cout"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Coût (Ar)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        placeholder="0"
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
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={miseAJour.isPending}>
                {miseAJour.isPending ? (
                  <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="mr-2 size-4" aria-hidden="true" />
                )}
                Enregistrer
              </Button>
            </DialogFooter>

          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
