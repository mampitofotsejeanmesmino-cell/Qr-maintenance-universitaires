"use client";

import { useRouter } from "next/navigation";
import { UtilisateurDialog } from "@/components/forms/utilisateur-dialog";
import { PageHeader } from "@/components/shared/page-header";

/**
 * Création d'un compte utilisateur (cahier des charges §6.B.15 et §14).
 * Le formulaire s'ouvre en modale ; la fermeture ramène à la liste.
 */
export default function NouvelUtilisateurPage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ajouter un utilisateur"
        description="Créez un compte, attribuez-lui un rôle et invitez la personne à définir son mot de passe par e-mail."
      />
      <UtilisateurDialog
        open
        onOpenChange={(ouvert) => {
          if (!ouvert) router.push("/utilisateurs");
        }}
      />
    </div>
  );
}