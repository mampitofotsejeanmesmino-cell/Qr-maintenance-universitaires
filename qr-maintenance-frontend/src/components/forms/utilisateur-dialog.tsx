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
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/lib/constants";
import { useCreateUtilisateur, useUpdateUtilisateur } from "@/lib/hooks/use-utilisateurs";
import type { Role, Utilisateur } from "@/lib/types";
import { utilisateurSchema, type UtilisateurFormValues } from "@/lib/validation";

const ROLES = Object.entries(ROLE_LABELS) as [Role, string][];

interface UtilisateurDialogProps {
  utilisateur?: Utilisateur;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Dialog de création / édition d'un compte utilisateur. */
export function UtilisateurDialog({ utilisateur, open, onOpenChange }: UtilisateurDialogProps) {
  const creation = useCreateUtilisateur();
  const modification = useUpdateUtilisateur();
  const enCours = creation.isPending || modification.isPending;

  const form = useForm<UtilisateurFormValues>({
    resolver: zodResolver(utilisateurSchema),
    defaultValues: {
      email: "",
      prenom: "",
      nom: "",
      telephone: "",
      role: "utilisateur",
      service: "",
      envoyerInvitation: true,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset(
        utilisateur
          ? {
              email: utilisateur.email,
              prenom: utilisateur.prenom,
              nom: utilisateur.nom,
              telephone: utilisateur.telephone,
              role: utilisateur.role,
              service: utilisateur.service,
            }
          : {
              email: "",
              prenom: "",
              nom: "",
              telephone: "",
              role: "utilisateur",
              service: "",
              envoyerInvitation: true,
            },
      );
    }
  }, [open, utilisateur, form]);

  const soumettre = (values: UtilisateurFormValues) => {
    const options = { onSuccess: () => onOpenChange(false) };
    if (utilisateur)
      modification.mutate(
        { id: utilisateur.id, input: { ...values, actif: utilisateur.actif } },
        options,
      );
    else creation.mutate({ ...values, actif: true }, options);
  };

  // eslint-disable-next-line react-hooks/incompatible-library -- react-hook-form watch() is intentional here
  const roleChoisi = form.watch("role");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{utilisateur ? "Modifier l'utilisateur" : "Nouvel utilisateur"}</DialogTitle>
          <DialogDescription>
            Le rôle détermine les pages et les actions accessibles dans l'application.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(soumettre)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="prenom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prénom *</FormLabel>
                    <FormControl>
                      <Input {...field} />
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
                    <FormLabel>Nom *</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adresse e-mail *</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="prenom.nom@univ.fr" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="telephone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Téléphone *</FormLabel>
                    <FormControl>
                      <Input placeholder="06 12 34 56 78" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rôle *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full" aria-label="Sélectionner un rôle">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ROLES.map(([valeur, libelle]) => (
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
            <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
              {ROLE_DESCRIPTIONS[roleChoisi]}
            </p>
            <FormField
              control={form.control}
              name="service"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service / faculté *</FormLabel>
                  <FormControl>
                    <Input placeholder="Faculté des sciences" {...field} />
                  </FormControl>
                  <FormDescription>Utilisé pour orienter les signalements.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            {!utilisateur ? (
              <FormField
                control={form.control}
                name="envoyerInvitation"
                render={({ field }) => (
                  <FormItem className="rounded-lg border bg-muted/40 p-3">
                    <label className="flex cursor-pointer items-start gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="mt-0.5 size-4 rounded border-input accent-[var(--primary)]"
                        checked={field.value === true}
                        onChange={(event) => field.onChange(event.target.checked)}
                        aria-label="Envoyer une invitation par e-mail"
                      />
                      <span>
                        <span className="font-medium">Envoyer une invitation par e-mail</span>
                        <FormDescription>
                          Le compte est créé sans mot de passe : l'utilisateur recevra un lien
                          pour le définir lui-même, puis accédera à la connexion.
                        </FormDescription>
                      </span>
                    </label>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={enCours}>
                {enCours ? (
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
