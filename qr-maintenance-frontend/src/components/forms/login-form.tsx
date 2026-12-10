"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/auth-context";

import { NAV_ITEMS } from "@/components/layout/nav-items";
import { can as roleCan } from "@/lib/permissions";
import { loginSchema, type LoginValues } from "@/lib/validation";


/** Clé locale de l'adresse e-mail mémorisée par « Se souvenir de moi ». */
const REMEMBER_EMAIL_KEY = "qrmt_remember_email";

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [enCours, setEnCours] = useState(false);
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [inscriptionReussie, setInscriptionReussie] = useState(false);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false },
  });

  // Repropose l'adresse e-mail enregistrée par « Se souvenir de moi ».
  useEffect(() => {
    const emailConnu = localStorage.getItem(REMEMBER_EMAIL_KEY);
    if (emailConnu) form.setValue("email", emailConnu);
    if (new URLSearchParams(window.location.search).get("inscription") === "reussie") {
      queueMicrotask(() => setInscriptionReussie(true));
    }
  }, [form]);

  const soumettre = async (values: LoginValues) => {
    setEnCours(true);
    try {
      const user = await login(values.email, values.password);
      if (values.remember) localStorage.setItem(REMEMBER_EMAIL_KEY, values.email);
      else localStorage.removeItem(REMEMBER_EMAIL_KEY);
      toast.success(`Bienvenue, ${user.prenom} !`);
      const depuis = new URLSearchParams(window.location.search).get("from");
      const premierAcces =
        NAV_ITEMS.find((item) => roleCan(user.role, item.permission))?.href ?? "/equipements";
      router.replace(depuis || premierAcces);
    } catch (error) {
      form.setError("root", {
        message: error instanceof Error ? error.message : "La connexion a échoué.",
      });
    } finally {
      setEnCours(false);
    }
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(soumettre)}
          className="space-y-4"
          noValidate
          aria-label="Formulaire de connexion"
        >
          {inscriptionReussie ? (
            <Alert className="border-success/40 bg-success/5" role="status">
              <AlertTitle>Inscription terminée</AlertTitle>
              <AlertDescription>
                Votre mot de passe est enregistré. Connectez-vous avec votre adresse e-mail.
              </AlertDescription>
            </Alert>
          ) : null}

          {form.formState.errors.root ? (
            <Alert variant="destructive" role="alert">
              <AlertTitle>Connexion impossible</AlertTitle>
              <AlertDescription>{form.formState.errors.root.message}</AlertDescription>
            </Alert>
          ) : null}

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
                      placeholder="••••••••"
                      autoComplete="current-password"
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

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                className="size-4 rounded border-input accent-[var(--primary)]"
                aria-label="Se souvenir de moi"
                {...form.register("remember")}
              />
              Se souvenir de moi
            </label>
            <Link
              href="/mot-de-passe-oublie"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              Mot de passe oublié ?
            </Link>
          </div>

          <Button type="submit" className="w-full" disabled={enCours}>
            {enCours ? (
              <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="mr-2 size-4" aria-hidden="true" />
            )}
            Se connecter
          </Button>
        </form>
      </Form>
    </div>
  );
}
