"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { PublicShell } from "@/components/layout/public-shell";
import { FadeIn } from "@/components/shared/motion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { accepterInvitation, verifierInvitation } from "@/lib/api/invitations";
import type { InvitationInfo } from "@/lib/types";
import { invitationSchema, type InvitationValues } from "@/lib/validation";

interface InscriptionFormProps {
  token: string | null;
}

/** Finalisation de l'inscription après ouverture du lien reçu par e-mail. */
export function InscriptionForm({ token }: InscriptionFormProps) {
  const router = useRouter();
  const [invitation, setInvitation] = useState<InvitationInfo | null>(null);
  const [erreur, setErreur] = useState<string | null>(
    token ? null : "Ce lien d'invitation est incomplet. Demandez-en un nouveau à l'administrateur.",
  );
  const [verification, setVerification] = useState(Boolean(token));
  const [termine, setTermine] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [afficherMdp, setAfficherMdp] = useState(false);

  const form = useForm<InvitationValues>({
    resolver: zodResolver(invitationSchema),
    defaultValues: { password: "", password_confirmation: "" },
  });

  useEffect(() => {
    if (!token) return;
    let actif = true;
    verifierInvitation(token)
      .then((info) => {
        if (actif) setInvitation(info);
      })
      .catch((e: Error) => {
        if (actif) setErreur(e.message || "Ce lien d'invitation n'est plus valide.");
      })
      .finally(() => {
        if (actif) setVerification(false);
      });
    return () => {
      actif = false;
    };
  }, [token]);

  useEffect(() => {
    if (!termine) return;
    const timer = setTimeout(() => router.replace("/login?inscription=reussie"), 2500);
    return () => clearTimeout(timer);
  }, [termine, router]);

  const soumettre = async (values: InvitationValues) => {
    if (!token) return;
    setEnCours(true);
    try {
      const resultat = await accepterInvitation(token, values.password);
      toast.success(resultat.message);
      setTermine(true);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Impossible d'enregistrer le mot de passe.";
      form.setError("root", { message });
      toast.error(message);
    } finally {
      setEnCours(false);
    }
  };

  return (
    <PublicShell hideFooter>
      <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <FadeIn>
          <Card>
            <CardHeader className="space-y-2 text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <CardTitle className="text-xl">Finaliser votre inscription</CardTitle>
              <CardDescription>
                Choisissez votre mot de passe pour activer votre compte.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {verification ? (
                <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Vérification du lien…
                </div>
              ) : null}

              {!verification && erreur ? (
                <Alert variant="destructive" role="alert">
                  <AlertTitle>Lien invalide</AlertTitle>
                  <AlertDescription>{erreur}</AlertDescription>
                </Alert>
              ) : null}

              {!verification && termine ? (
                <Alert className="border-success/40 bg-success/5" role="status">
                  <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
                  <AlertTitle>Inscription terminée</AlertTitle>
                  <AlertDescription>
                    Votre mot de passe est enregistré. Vous allez être redirigé vers la connexion.
                  </AlertDescription>
                </Alert>
              ) : null}

              {!verification && invitation && !termine ? (
                <>
                  <div className="space-y-1 rounded-lg border bg-muted/40 p-3 text-sm">
                    <p>
                      <span className="text-muted-foreground">Compte : </span>
                      <span className="font-medium">{invitation.email}</span>
                    </p>
                    <p>
                      <span className="text-muted-foreground">Rôle : </span>
                      <span className="font-medium">{invitation.role_label}</span>
                    </p>
                    {invitation.invited_by ? (
                      <p>
                        <span className="text-muted-foreground">Invité par : </span>
                        <span className="font-medium">{invitation.invited_by}</span>
                      </p>
                    ) : null}
                  </div>

                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(soumettre)}
                      className="space-y-4"
                      noValidate
                      aria-label="Formulaire de finalisation de l'inscription"
                    >
                      {form.formState.errors.root ? (
                        <Alert variant="destructive" role="alert">
                          <AlertTitle>Inscription impossible</AlertTitle>
                          <AlertDescription>{form.formState.errors.root.message}</AlertDescription>
                        </Alert>
                      ) : null}

                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mot de passe</FormLabel>
                            <div className="relative">
                              <FormControl>
                                <Input
                                  type={afficherMdp ? "text" : "password"}
                                  placeholder="8 caractères minimum"
                                  autoComplete="new-password"
                                  className="pr-10"
                                  {...field}
                                />
                              </FormControl>
                              <button
                                type="button"
                                onClick={() => setAfficherMdp((v) => !v)}
                                aria-label={afficherMdp ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                                aria-pressed={afficherMdp}
                                className="absolute right-0 top-0 flex h-full items-center justify-center px-3 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                              >
                                {afficherMdp ? (
                                  <EyeOff className="size-4" aria-hidden="true" />
                                ) : (
                                  <Eye className="size-4" aria-hidden="true" />
                                )}
                              </button>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="password_confirmation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirmer le mot de passe</FormLabel>
                            <FormControl>
                              <Input
                                type={afficherMdp ? "text" : "password"}
                                placeholder="••••••••"
                                autoComplete="new-password"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button type="submit" className="w-full" disabled={enCours}>
                        {enCours ? (
                          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <ShieldCheck className="mr-2 size-4" aria-hidden="true" />
                        )}
                        Créer mon mot de passe
                      </Button>
                    </form>
                  </Form>
                </>
              ) : null}

              <Link
                href="/login"
                className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Retour à la connexion
              </Link>
            </CardContent>
          </Card>
        </FadeIn>
      </div>
    </PublicShell>
  );
}
