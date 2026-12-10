"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { PublicShell } from "@/components/layout/public-shell";
import { FadeIn } from "@/components/shared/motion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  motDePasseOublieSchema,
  type MotDePasseOublieValues,
} from "@/lib/validation";

/**
 * Page « mot de passe oublié » (cahier des charges §17.1) :
 * interface seule, la réelle sera gérée par l'API Django.
 */
export default function MotDePasseOubliePage() {
  const [enCours, setEnCours] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  const form = useForm<MotDePasseOublieValues>({
    resolver: zodResolver(motDePasseOublieSchema),
    defaultValues: { email: "" },
  });

  const soumettre = async (values: MotDePasseOublieValues) => {
    setEnCours(true);
    // Simulation de l'appel API (sera remplacé par POST /auth/mot-de-passe-oublie/).
    await new Promise((resolve) => setTimeout(resolve, 700));
    setEnCours(false);
    setEnvoye(true);
    form.reset({ email: values.email });
  };

  return (
    <PublicShell hideFooter>
      <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <FadeIn>
          <Card>
            <CardHeader className="space-y-2 text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Mail className="size-5" aria-hidden="true" />
              </span>
              <CardTitle className="text-xl">Mot de passe oublié ?</CardTitle>
              <CardDescription>
                Indiquez votre adresse e-mail : nous vous enverrons un lien pour créer un nouveau
                mot de passe.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {envoye ? (
                <Alert className="border-success/40 bg-success/5">
                  <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
                  <AlertTitle>Demande enregistrée</AlertTitle>
                  <AlertDescription>
                    Si un compte existe pour cette adresse, un e-mail de réception viendra
                    d&apos;ici quelques minutes. Vérifiez aussi vos courriers indésirables.
                  </AlertDescription>
                </Alert>
              ) : null}

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(soumettre)}
                  className="space-y-4"
                  noValidate
                  aria-label="Formulaire de réinitialisation de mot de passe"
                >
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Adresse e-mail</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="prenom.nom@univ.fr"
                            autoComplete="email"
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
                      <Mail className="mr-2 size-4" aria-hidden="true" />
                    )}
                    Envoyer le lien de réinitialisation
                  </Button>
                </form>
              </Form>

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