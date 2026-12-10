import { AlertTriangle, CheckCircle2, Laptop, Wrench } from "lucide-react";
import { FadeIn } from "@/components/shared/motion";

const STATS = [
  { icone: Laptop, label: "Équipements enregistrés", valeur: "128", couleur: "bg-primary text-primary-foreground" },
  { icone: AlertTriangle, label: "Pannes en cours", valeur: "12", couleur: "bg-destructive text-destructive-foreground" },
  { icone: CheckCircle2, label: "Interventions résolues", valeur: "87", couleur: "bg-success text-white" },
];

/** Hauteurs (en %) du mini graphique « pannes par mois ». */
const BARRES = [45, 65, 40, 80, 55, 35];
const MOIS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin"];

const PANNES_RECENTES = [
  { titre: "L'ordinateur ne démarre plus", salle: "Salle Informatique 02", statut: "En cours", couleur: "text-warning" },
  { titre: "Le vidéoprojecteur ne s'allume pas", salle: "Salle Informatique 01", statut: "Affectée", couleur: "text-primary" },
  { titre: "Impression avec traces noires", salle: "Administration", statut: "Résolue", couleur: "text-success" },
];

/** Aperçu démonstratif du tableau de bord (§7.6). */
export function DashboardPreview() {
  return (
    <section className="border-t bg-muted/40 py-16 md:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Un tableau de bord clair dès la connexion
          </h2>
          <p className="mt-3 text-muted-foreground">
            Des indicateurs simples, des graphiques lisibles et les pannes récentes en un coup
            d&apos;œil.
          </p>
        </div>

        <FadeIn delay={0.1}>
          <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-2xl border bg-card shadow-xl shadow-blue-950/5">
            {/* Barre factice du navigateur */}
            <div className="flex items-center gap-2 border-b bg-muted/60 px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-destructive/70" />
              <span className="size-2.5 rounded-full bg-warning/70" />
              <span className="size-2.5 rounded-full bg-success/70" />
              <span className="ml-3 truncate rounded-md bg-background px-3 py-0.5 text-xs text-muted-foreground">
                qr-maintenance.univ.fr/dashboard
              </span>
            </div>

            <div className="p-5 sm:p-6">
              {/* Cartes de statistiques */}
              <div className="grid gap-4 sm:grid-cols-3">
                {STATS.map((stat) => (
                  <div key={stat.label} className="rounded-xl border bg-background p-4">
                    <div className="flex items-center gap-3">
                      <span className={`flex size-9 items-center justify-center rounded-lg ${stat.couleur}`}>
                        <stat.icone className="size-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xl font-semibold">{stat.valeur}</p>
                        <p className="text-xs text-muted-foreground">{stat.label}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {/* Mini graphique */}
                <div className="rounded-xl border bg-background p-4">
                  <p className="text-sm font-semibold">Pannes déclarées par mois</p>
                  <div className="mt-4 flex h-28 items-end gap-2" role="img" aria-label="Graphique des pannes par mois, de janvier à juin">
                    {BARRES.map((hauteur, index) => (
                      <div key={MOIS[index]} className="flex flex-1 flex-col items-center gap-1.5">
                        <div
                          className="w-full rounded-t-md bg-primary/80 transition-all duration-300"
                          style={{ height: `${hauteur}%` }}
                        />
                        <span className="text-[10px] text-muted-foreground">{MOIS[index]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pannes récentes */}
                <div className="rounded-xl border bg-background p-4">
                  <p className="text-sm font-semibold">Pannes récentes</p>
                  <ul className="mt-2 divide-y">
                    {PANNES_RECENTES.map((panne) => (
                      <li key={panne.titre} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-medium">{panne.titre}</span>
                          <span className="block text-[11px] text-muted-foreground">{panne.salle}</span>
                        </span>
                        <span className={`flex shrink-0 items-center gap-1 text-[11px] font-medium ${panne.couleur}`}>
                          <Wrench className="size-3" aria-hidden="true" />
                          {panne.statut}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </FadeIn>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Aperçu illustratif — les données affichées sont fictives.
        </p>
      </div>
    </section>
  );
}
