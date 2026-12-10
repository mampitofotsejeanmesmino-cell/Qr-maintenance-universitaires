import type { Categorie, Salle } from "../types";

export const salles: Salle[] = [
  { id: 1, code: "S101", nom: "Salle informatique A", batiment: "Bâtiment A", etage: "Rez-de-chaussée" },
  { id: 2, code: "S102", nom: "Salle informatique B", batiment: "Bâtiment A", etage: "1er étage" },
  { id: 3, code: "L204", nom: "Laboratoire de physique", batiment: "Bâtiment B", etage: "2e étage" },
  { id: 4, code: "A305", nom: "Amphithéâtre 3", batiment: "Bâtiment C", etage: "Rez-de-chaussée" },
  { id: 5, code: "S210", nom: "Salle des professeurs", batiment: "Bâtiment A", etage: "2e étage" },
  { id: 6, code: "IM12", nom: "Local imprimerie", batiment: "Bâtiment D", etage: "Rez-de-chaussée" },
  { id: 7, code: "R001", nom: "Salle serveurs", batiment: "Bâtiment A", etage: "Sous-sol" },
];

export const categories: Categorie[] = [
  {
    id: 1,
    nom: "Ordinateur",
    description: "Postes fixes, portables et mini-tours destinés à l'enseignement et à l'administration.",
    delaiInterventionHeures: 24,
    icone: "computer",
  },
  {
    id: 2,
    nom: "Vidéoprojecteur",
    description: "Projecteurs de salle pour amphis, salles de cours et laboratoires.",
    delaiInterventionHeures: 48,
    icone: "projector",
  },
  {
    id: 3,
    nom: "Imprimante",
    description: "Imprimantes réseau et copieuses des espaces de travail.",
    delaiInterventionHeures: 24,
    icone: "printer",
  },
  {
    id: 4,
    nom: "Matériel de laboratoire",
    description: "Instruments de mesure et d'expérimentation utilisés en travaux pratiques.",
    delaiInterventionHeures: 72,
    icone: "flask",
  },
  {
    id: 5,
    nom: "Onduleur",
    description: "Onduleurs et solutions d'alimentation électrique de secours.",
    delaiInterventionHeures: 12,
    icone: "battery",
  },
  {
    id: 6,
    nom: "Équipement réseau",
    description: "Switchs, routeurs et équipements d'infrastructure réseau.",
    delaiInterventionHeures: 24,
    icone: "network",
  },
];
