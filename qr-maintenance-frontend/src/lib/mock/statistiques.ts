import type { Statistiques } from "../types";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { equipements } from "./equipements";
import { interventions } from "./interventions";
import { pannes } from "./pannes";

const STATUTS_CLOTURES = new Set(["resolue", "cloturee"]);

function countBy<T>(items: T[], key: (item: T) => string): Record<string, number> {
  return items.reduce<Record<string, number>>((acc, item) => {
    const k = key(item);
    acc[k] = (acc[k] ?? 0) + 1;
    return acc;
  }, {});
}

/** Agrège toutes les métriques affichées sur le tableau de bord et les statistiques. */
export function buildStatistiques(): Statistiques {
  const equipementById = new Map(equipements.map((e) => [e.id, e]));

  const pannesOuvertes = pannes.filter((p) => !STATUTS_CLOTURES.has(p.statut));
  const interventionsEnCours = interventions.filter((i) =>
    ["planifiee", "en_cours", "en_pause"].includes(i.statut),
  );
  const interventionsTerminees = interventions.filter((i) => i.statut === "terminee");

  // Délai moyen entre la déclaration et la clôture (heures).
  const delais = pannes
    .filter((p) => p.statut === "cloturee" && p.interventionId)
    .map((p) => {
      const intervention = interventions.find((i) => i.id === p.interventionId);
      if (!intervention?.dateFin) return null;
      const hours =
        (new Date(intervention.dateFin).getTime() - new Date(p.dateDeclaration).getTime()) /
        3_600_000;
      return hours > 0 ? hours : null;
    })
    .filter((v): v is number => v !== null);
  const delaiMoyenHeures =
    delais.length > 0 ? Math.round((delais.reduce((a, b) => a + b, 0) / delais.length) * 10) / 10 : 0;

  // 6 derniers mois.
  const mois: { date: Date; label: string }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    mois.push({ date: d, label: format(d, "MMM", { locale: fr }) });
  }
  const sameMonth = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

  const pannesParMois = mois.map(({ date, label }) => ({
    mois: label,
    pannes: pannes.filter((p) => sameMonth(new Date(p.dateDeclaration), date)).length,
    interventions: interventions.filter(
      (i) => i.dateFin && sameMonth(new Date(i.dateFin), date),
    ).length,
  }));

  const parCategorie = countBy(
    pannes,
    (p) => equipementById.get(p.equipementId)?.categorieNom ?? "Non classé",
  );

  return {
    equipementsTotaux: equipements.length,
    equipementsFonctionnels: equipements.filter((e) => e.etat === "fonctionnel").length,
    equipementsEnPanne: equipements.filter((e) =>
      ["en_panne", "en_reparation", "hors_service"].includes(e.etat),
    ).length,
    pannesOuvertes: pannesOuvertes.length,
    interventionsEnCours: interventionsEnCours.length,
    interventionsTerminees: interventionsTerminees.length,
    tauxResolution:
      pannes.length > 0
        ? Math.round((pannes.filter((p) => STATUTS_CLOTURES.has(p.statut)).length / pannes.length) * 100)
        : 0,
    delaiMoyenHeures,
    pannesParMois,
    pannesParCategorie: Object.entries(parCategorie)
      .map(([nom, valeur]) => ({ nom, valeur }))
      .sort((a, b) => b.valeur - a.valeur),
    pannesParGravite: ["critique", "moyenne", "faible"].map((nom) => ({
      nom: nom.charAt(0).toUpperCase() + nom.slice(1),
      valeur: pannes.filter((p) => p.gravite === nom).length,
    })),
    equipementsParEtat: [
      { nom: "Fonctionnel", valeur: equipements.filter((e) => e.etat === "fonctionnel").length },
      { nom: "En panne", valeur: equipements.filter((e) => e.etat === "en_panne").length },
      { nom: "En réparation", valeur: equipements.filter((e) => e.etat === "en_reparation").length },
      { nom: "Hors service", valeur: equipements.filter((e) => e.etat === "hors_service").length },
      { nom: "Réformé", valeur: equipements.filter((e) => e.etat === "reforme").length },
    ],
    topTechniciens: Object.entries(
      countBy(interventions, (i) => i.technicienNom),
    )
      .map(([nom, total]) => {
        const terminees = interventions.filter(
          (i) => i.technicienNom === nom && i.statut === "terminee",
        ).length;
        return { nom, interventions: total, tauxReussite: Math.round((terminees / total) * 100) };
      })
      .sort((a, b) => b.interventions - a.interventions)
      .slice(0, 5),
    pannesParSalle: Object.entries(
      countBy(pannes, (p) => equipementById.get(p.equipementId)?.salleNom ?? "Inconnue"),
    )
      .map(([nom, valeur]) => ({ nom, valeur }))
      .sort((a, b) => b.valeur - a.valeur)
      .slice(0, 6),
  };
}
