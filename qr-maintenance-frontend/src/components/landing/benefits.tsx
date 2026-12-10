import { BarChart3, Check, Clock, LayoutDashboard, Smartphone } from "lucide-react";
import { FadeIn } from "@/components/shared/motion";

const BENEFICES = [
  {
    icone: Clock,
    titre: "Gain de temps",
    description:
      "Fini les appels téléphoniques et les feuilles volantes : le signalement prend moins d'une minute.",
  },
  {
    icone: LayoutDashboard,
    titre: "Suivi centralisé",
    description:
      "Un seul endroit pour les équipements, les pannes et les interventions de toute l'université.",
  },
  {
    icone: Check,
    titre: "Meilleure traçabilité",
    description:
      "Chaque action est datée et attribuée : l'historique d'un équipement est consultable à tout moment.",
  },
  {
    icone: BarChart3,
    titre: "Décisions facilitées",
    description:
      "Les statistiques identifient les équipements défaillants et les salles les plus touchées.",
  },
  {
    icone: Smartphone,
    titre: "Utilisable sur téléphone",
    description:
      "Interface web responsive : ordinateur, tablette, Android et iPhone, sans application native.",
  },
];

/** Section bénéfices (§7.5). */
export function Benefits() {
  return (
    <section className="border-t bg-background py-16 md:py-20">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 md:grid-cols-2 md:items-center">
        <FadeIn>
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Une maintenance plus claire, pour tout le monde
            </h2>
            <p className="mt-3 text-muted-foreground">
              Remplacez les signalements oraux, les fichiers Excel dispersés et les historiques
              incomplets par un processus simple et suivi.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Administrateurs, responsables de salle, techniciens et enseignants travaillent enfin
              avec la même information, au bon moment.
            </p>
          </div>
        </FadeIn>

        <ul className="space-y-4">
          {BENEFICES.map((b, index) => (
            <li key={b.titre}>
              <FadeIn delay={index * 0.05}>
                <div className="flex items-start gap-4 rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success">
                    <b.icone className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold">{b.titre}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{b.description}</p>
                  </div>
                </div>
              </FadeIn>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
