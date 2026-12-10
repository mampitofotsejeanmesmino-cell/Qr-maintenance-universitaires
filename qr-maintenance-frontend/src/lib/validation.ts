import { z } from "zod";

/**
 * Schémas de validation Zod (v4) — tous les messages sont en français
 * et affichés sous le champ concerné grâce à React Hook Form.
 */

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "L'adresse e-mail est obligatoire.")
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Saisissez une adresse e-mail valide."),
  password: z.string().min(1, "Le mot de passe est obligatoire."),
  remember: z.boolean().optional(),
});
export type LoginValues = z.infer<typeof loginSchema>;

/** Signalement de panne déposé par un visiteur (sans compte) — §3 et §12. */
export const signalementSchema = z.object({
  nom: z.string().trim().min(2, "Votre nom est obligatoire."),
  email: z
    .string()
    .min(1, "Votre adresse e-mail est obligatoire.")
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Saisissez une adresse e-mail valide."),
  titre: z
    .string()
    .trim()
    .min(5, "Le titre doit contenir au moins 5 caractères.")
    .max(120, "120 caractères maximum."),
  description: z
    .string()
    .trim()
    .min(20, "Décrivez la panne : au moins 20 caractères.")
    .max(2000, "2000 caractères maximum."),
  gravite: z.enum(["faible", "moyenne", "critique"], "Sélectionnez une priorité."),
});
export type SignalementValues = z.infer<typeof signalementSchema>;

/** Demande de réinitialisation de mot de passe (interface seule, §17). */
export const motDePasseOublieSchema = z.object({
  email: z
    .string()
    .min(1, "L'adresse e-mail est obligatoire.")
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Saisissez une adresse e-mail valide."),
});
export type MotDePasseOublieValues = z.infer<typeof motDePasseOublieSchema>;

export const equipementSchema = z.object({
  nom: z
    .string()
    .trim()
    .min(5, "Le nom doit contenir au moins 5 caractères.")
    .max(120, "120 caractères maximum."),
  description: z
    .string()
    .trim()
    .min(10, "Décrivez l'équipement (10 caractères minimum).")
    .max(1000, "1000 caractères maximum."),
  categorieId: z.coerce.number().min(1, "Sélectionnez une catégorie."),
  salleId: z.coerce.number().min(1, "Sélectionnez une salle."),
  marque: z.string().trim().min(1, "La marque est obligatoire."),
  modele: z.string().trim().min(1, "Le modèle est obligatoire."),
  numeroSerie: z.string().trim().min(1, "Le numéro de série est obligatoire."),
  etat: z.enum(
    ["fonctionnel", "en_panne", "en_reparation", "hors_service", "reforme"],
    "Sélectionnez un état.",
  ),
  dateAcquisition: z.string().min(1, "La date d'acquisition est obligatoire."),
  dateGarantie: z.string().optional(),
  valeurAchat: z.preprocess(
    (valeur) => (valeur === "" || valeur === undefined || valeur === null ? null : Number(valeur)),
    z.number().min(0, "Le montant doit être positif.").nullable(),
  ),
});
export type EquipementFormValues = z.infer<typeof equipementSchema>;
/** Version « saisie brute » (avant `coerce`/`preprocess`) pour React Hook Form. */
export type EquipementFormInput = z.input<typeof equipementSchema>;

export const panneSchema = z.object({
  equipementId: z.coerce.number().min(1, "Sélectionnez l'équipement concerné."),
  titre: z
    .string()
    .trim()
    .min(5, "Le titre doit contenir au moins 5 caractères.")
    .max(120, "120 caractères maximum."),
  description: z
    .string()
    .trim()
    .min(20, "Décrivez la panne : au moins 20 caractères.")
    .max(2000, "2000 caractères maximum."),
  gravite: z.enum(["faible", "moyenne", "critique"], "Sélectionnez la gravité."),
});
export type PanneFormValues = z.infer<typeof panneSchema>;
/** Version « saisie brute » (avant `coerce`) pour React Hook Form. */
export type PanneFormInput = z.input<typeof panneSchema>;

export const salleSchema = z.object({
  nom: z.string().trim().min(3, "Le nom doit contenir au moins 3 caractères.").max(80),
  batiment: z.string().trim().min(1, "Le bâtiment est obligatoire."),
  etage: z.string().trim().min(1, "L'étage est obligatoire."),
});
export type SalleFormValues = z.infer<typeof salleSchema>;

export const categorieSchema = z.object({
  nom: z.string().trim().min(3, "Le nom doit contenir au moins 3 caractères.").max(60),
  description: z.string().trim().min(10, "Décrivez la catégorie (10 caractères minimum)."),
  delaiInterventionHeures: z.coerce
    .number()
    .min(1, "Le délai doit être supérieur à 0 heure.")
    .max(720, "Le délai ne peut pas dépasser 720 heures (30 jours)."),
  icone: z.string().min(1, "Choisissez une icône."),
});
export type CategorieFormValues = z.infer<typeof categorieSchema>;
/** Version « saisie brute » (avant `coerce`) pour React Hook Form. */
export type CategorieFormInput = z.input<typeof categorieSchema>;

export const utilisateurSchema = z.object({
  email: z
    .string()
    .min(1, "L'adresse e-mail est obligatoire.")
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Saisissez une adresse e-mail valide."),
  prenom: z.string().trim().min(2, "Le prénom est obligatoire."),
  nom: z.string().trim().min(2, "Le nom est obligatoire."),
  telephone: z.string().trim().min(8, "Saisissez un numéro de téléphone valide."),
  role: z.enum(["admin", "responsable_salle", "technicien", "utilisateur"], "Sélectionnez un rôle."),
  service: z.string().trim().min(2, "Le service est obligatoire."),
  envoyerInvitation: z.boolean().optional(),
});
export type UtilisateurFormValues = z.infer<typeof utilisateurSchema>;

/** Choix du mot de passe initial depuis un lien d'invitation. */
export const invitationSchema = z
  .object({
    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
      .max(128, "128 caractères maximum."),
    password_confirmation: z.string().min(1, "Confirmez votre mot de passe."),
  })
  .refine((valeurs) => valeurs.password === valeurs.password_confirmation, {
    path: ["password_confirmation"],
    message: "Les mots de passe ne correspondent pas.",
  });
export type InvitationValues = z.infer<typeof invitationSchema>;

export const affectationSchema = z.object({
  technicienId: z.coerce.number().min(1, "Sélectionnez un technicien."),
});
export type AffectationFormValues = z.infer<typeof affectationSchema>;
/** Version « saisie brute » (avant `coerce`) pour React Hook Form. */
export type AffectationFormInput = z.input<typeof affectationSchema>;

export const rapportSchema = z.object({
  statut: z.enum(
    ["planifiee", "en_cours", "en_pause", "terminee", "annulee"],
    "Sélectionnez un statut.",
  ),
  rapport: z.string().trim().max(4000, "4000 caractères maximum."),
  piecesChangees: z.string().optional(),
  cout: z.preprocess(
    (valeur) => (valeur === "" || valeur === undefined || valeur === null ? null : Number(valeur)),
    z.number().min(0, "Le coût doit être positif.").nullable(),
  ),
});
export type RapportFormValues = z.infer<typeof rapportSchema>;
/** Version « saisie brute » (avant `preprocess`) pour React Hook Form. */
export type RapportFormInput = z.input<typeof rapportSchema>;
