"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Loader2, UserCheck } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAffecterPanne } from "@/lib/hooks/use-pannes";
import { useInterventions } from "@/lib/hooks/use-interventions";
import { useTechniciens } from "@/lib/hooks/use-utilisateurs";
import {
  affectationSchema,
  type AffectationFormInput,
  type AffectationFormValues,
} from "@/lib/validation";

interface AffectationDialogProps {
  panneId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Affecte une demande de panne au technicien libre ; le statut passe à « affectée ». */
export function AffectationDialog({ panneId, open, onOpenChange }: AffectationDialogProps) {
  const { data: techniciens, isLoading } = useTechniciens();
  const { data: interventions, isLoading: chargementInterventions } = useInterventions({
    pageSize: 100,
  });
  const affecter = useAffecterPanne();

  const techniciensOccupes = new Set(
    (interventions?.results ?? [])
      .filter((intervention) => intervention.statut === "en_cours")
      .map((intervention) => intervention.technicienId),
  );
  const techniciensTries = [...(techniciens ?? [])].sort(
    (a, b) => Number(techniciensOccupes.has(a.id)) - Number(techniciensOccupes.has(b.id)),
  );
  const aucunTechnicienLibre = techniciensTries.length > 0 &&
    techniciensTries.every((technicien) => techniciensOccupes.has(technicien.id));

  const form = useForm<AffectationFormInput, unknown, AffectationFormValues>({
    resolver: zodResolver(affectationSchema),
    defaultValues: { technicienId: 0 },
  });

  const soumettre = (values: AffectationFormValues) => {
    if (!panneId) return;
    affecter.mutate(
      { id: panneId, technicienId: values.technicienId },
      {
        onSuccess: () => {
          form.reset({ technicienId: 0 });
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Affecter la demande à un technicien</DialogTitle>
          <DialogDescription>
            Choisissez un technicien libre : il prendra l'intervention en charge. Le statut de la
            panne passera à « Affectée » et l'intervention sera créée automatiquement.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(soumettre)} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="technicienId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Technicien *</FormLabel>
                  <Select
                    value={field.value ? String(field.value) : undefined}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full" aria-label="Sélectionner un technicien">
                        <SelectValue
                          placeholder={
                            isLoading ? "Chargement des techniciens…" : "Choisir un technicien…"
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {techniciensTries.map((technicien) => {
                        const occupe = techniciensOccupes.has(technicien.id);
                        return (
                          <SelectItem
                            key={technicien.id}
                            value={String(technicien.id)}
                            disabled={occupe}
                          >
                            {technicien.prenom} {technicien.nom} — {technicien.service}
                            {occupe ? " · en intervention" : " · disponible"}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Seuls les techniciens actifs et actuellement libres peuvent être choisis.
                    {chargementInterventions ? " Vérification des disponibilités…" : ""}
                  </FormDescription>
                  {aucunTechnicienLibre ? (
                    <p className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs text-destructive">
                      <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                      Aucun technicien n'est libre pour le moment. Réessayez lorsqu'une
                      intervention sera terminée.
                    </p>
                  ) : null}
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={affecter.isPending}>
                {affecter.isPending ? (
                  <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <UserCheck className="mr-2 size-4" aria-hidden="true" />
                )}
                Affecter
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
