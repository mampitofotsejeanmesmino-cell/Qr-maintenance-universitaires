import type { Utilisateur } from "../types";
import { monthsAgo } from "./dates";

/**
 * Utilisateurs de démonstration (cahier des charges §18).
 * Mot de passe commun : « demo1234 » (voir la page de connexion).
 */
export const utilisateurs: Utilisateur[] = [
  {
    id: 1,
    email: "aicha.diallo@univ.fr",
    prenom: "Aïcha",
    nom: "Diallo",
    telephone: "06 12 45 78 90",
    role: "admin",
    service: "Direction des services techniques",
    actif: true,
    dateCreation: monthsAgo(18),
  },
  {
    id: 2,
    email: "moussa.traore@univ.fr",
    prenom: "Moussa",
    nom: "Traoré",
    telephone: "06 22 33 44 55",
    role: "technicien",
    service: "Maintenance informatique",
    actif: true,
    dateCreation: monthsAgo(12),
    interventionsRealisees: 34,
  },
  {
    id: 3,
    email: "fatou.bah@univ.fr",
    prenom: "Fatou",
    nom: "Bah",
    telephone: "06 51 08 77 12",
    role: "responsable_salle",
    service: "Salle Informatique 01",
    salleId: 1,
    actif: true,
    dateCreation: monthsAgo(14),
  },
  {
    id: 4,
    email: "mamadou.camara@univ.fr",
    prenom: "Mamadou",
    nom: "Camara",
    telephone: "06 74 90 11 23",
    role: "responsable_salle",
    service: "Salle Informatique 02",
    salleId: 2,
    actif: true,
    dateCreation: monthsAgo(11),
  },
  {
    id: 5,
    email: "ibrahima.keita@univ.fr",
    prenom: "Ibrahima",
    nom: "Keita",
    telephone: "06 88 12 34 56",
    role: "utilisateur",
    service: "Faculté des sciences exactes",
    actif: true,
    dateCreation: monthsAgo(10),
  },
  {
    id: 6,
    email: "ousmane.sylla@univ.fr",
    prenom: "Ousmane",
    nom: "Sylla",
    telephone: "06 45 67 89 01",
    role: "technicien",
    service: "Maintenance audiovisuelle",
    actif: true,
    dateCreation: monthsAgo(9),
    interventionsRealisees: 27,
  },
];
