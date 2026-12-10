"use client";

import { Bell, KeyRound, Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { FadeIn } from "@/components/shared/motion";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Commutateur d'option accessible (bouton + aria-pressed). */
function ToggleOption({
  libelle,
  description,
  actif,
  onToggle,
}: {
  libelle: string;
  description: string;
  actif: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
      <div>
        <Label htmlFor={`opt-${libelle}`} className="cursor-pointer">
          {libelle}
        </Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        id={`opt-${libelle}`}
        type="button"
        role="switch"
        aria-checked={actif}
        aria-label={libelle}
        onClick={onToggle}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
          actif ? "bg-primary" : "bg-border"
        }`}
      >
        <span
          className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${
            actif ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

/** Paramètres de l'espace connecté (§6.B.20) — interface prête pour l'API Django. */
export default function ParametresPage() {
  const [notificationsPannes, setNotificationsPannes] = useState(true);
  const [notificationsInterventions, setNotificationsInterventions] = useState(true);
  const [resumeHebdo, setResumeHebdo] = useState(false);

  const changerMotDePasse = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Simulation : POST /auth/changer-mot-de-passe/ sera branché sur Django.
    toast.success("Votre mot de passe a été modifié (simulation).");
    event.currentTarget.reset();
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Paramètres" description="Sécurité du compte et préférences d'affichage." />

      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <KeyRound className="size-4" aria-hidden="true" />
                Changer mon mot de passe
              </CardTitle>
              <CardDescription>
                Utilisez un mot de passe d&apos;au moins 8 caractères, avec une majuscule et un
                chiffre.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={changerMotDePasse}
                className="space-y-4"
                aria-label="Formulaire de changement de mot de passe"
              >
                <div className="space-y-2">
                  <Label htmlFor="ancien-mdp">Mot de passe actuel</Label>
                  <Input id="ancien-mdp" type="password" autoComplete="current-password" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nouveau-mdp">Nouveau mot de passe</Label>
                  <Input
                    id="nouveau-mdp"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmer-mdp">Confirmer le nouveau mot de passe</Label>
                  <Input
                    id="confirmer-mdp"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit">
                    <Save className="mr-2 size-4" aria-hidden="true" />
                    Mettre à jour le mot de passe
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.05} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Bell className="size-4" aria-hidden="true" />
                Notifications
              </CardTitle>
              <CardDescription>
                Choisissez les alertes que vous souhaitez recevoir par e-mail.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <ToggleOption
                libelle="Nouvelles pannes"
                description="Être averti quand une panne est déclarée sur mon périmètre."
                actif={notificationsPannes}
                onToggle={() => setNotificationsPannes((v) => !v)}
              />
              <ToggleOption
                libelle="Changements d'intervention"
                description="Statuts, affectations et clôtures des interventions."
                actif={notificationsInterventions}
                onToggle={() => setNotificationsInterventions((v) => !v)}
              />
              <ToggleOption
                libelle="Résumé hebdomadaire"
                description="Un bilan synthétique envoyé chaque lundi matin."
                actif={resumeHebdo}
                onToggle={() => setResumeHebdo((v) => !v)}
              />
            </CardContent>
          </Card>
        </FadeIn>
      </div>
    </div>
  );
}

