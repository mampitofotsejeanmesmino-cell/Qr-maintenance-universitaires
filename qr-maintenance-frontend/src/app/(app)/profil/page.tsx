"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Phone, Save, ShieldCheck, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth/auth-context";
import { RoleBadge } from "@/components/shared/badges";
import { FadeIn } from "@/components/shared/motion";
import { PageHeader } from "@/components/shared/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { z } from "zod";

const profilSchema = z.object({
  prenom: z.string().trim().min(2, "Le prénom est obligatoire."),
  nom: z.string().trim().min(2, "Le nom est obligatoire."),
  telephone: z.string().trim().min(8, "Saisissez un numéro de téléphone valide."),
});
type ProfilValues = z.infer<typeof profilSchema>;

/** Mon profil — consultation et édition des coordonnées (§6.B.19). */
export default function ProfilPage() {
  const { user, updateProfile } = useAuth();

  const form = useForm<ProfilValues>({
    resolver: zodResolver(profilSchema),
    defaultValues: {
      prenom: user?.prenom ?? "",
      nom: user?.nom ?? "",
      telephone: user?.telephone ?? "",
    },
  });

  const soumettre = (values: ProfilValues) => {
    updateProfile(values);
    toast.success("Votre profil a été mis à jour.");
  };

  const initials = user ? `${user.prenom.charAt(0)}${user.nom.charAt(0)}`.toUpperCase() : "?";

  return (
    <div className="space-y-6">
      <PageHeader title="Mon profil" description="Vos coordonnées et votre rôle sur la plateforme." />

      <div className="grid gap-6 lg:grid-cols-3">
        <FadeIn>
          <Card>
            <CardContent className="flex flex-col items-center gap-3 pt-6 text-center">
              <Avatar className="size-16">
                <AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">
                  {user?.prenom} {user?.nom}
                </p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
              {user ? <RoleBadge role={user.role} /> : null}
              <dl className="mt-2 w-full space-y-2 text-left text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  <span>{user ? ROLE_LABELS[user.role] : ""}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="size-4" aria-hidden="true" />
                  <span className="truncate">{user?.email}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="size-4" aria-hidden="true" />
                  <span>{user?.telephone}</span>
                </div>
              </dl>
              {user ? (
                <p className="text-xs text-muted-foreground">
                  Compte créé le {formatDate(user.dateCreation)} · {user.service}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.05} className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserRound className="size-4" aria-hidden="true" />
                Modifier mes informations
              </CardTitle>
              <CardDescription>
                L&apos;e-mail et le rôle sont gérés par l&apos;administrateur de la plateforme.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(soumettre)}
                  className="space-y-4"
                  noValidate
                  aria-label="Formulaire de modification du profil"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="prenom"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Prénom</FormLabel>
                          <FormControl>
                            <Input autoComplete="given-name" {...field} />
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
                          <FormLabel>Nom</FormLabel>
                          <FormControl>
                            <Input autoComplete="family-name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="telephone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Téléphone</FormLabel>
                        <FormControl>
                          <Input type="tel" autoComplete="tel" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end">
                    <Button type="submit">
                      <Save className="mr-2 size-4" aria-hidden="true" />
                      Enregistrer les modifications
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </FadeIn>
      </div>
    </div>
  );
}

