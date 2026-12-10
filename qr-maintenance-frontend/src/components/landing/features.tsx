import { BarChart3, Database, History, QrCode, Send, UserCog } from "lucide-react";
import { FadeIn } from "@/components/shared/motion";

const FONCTIONNALITES = [
  {
    icone: Database,
    titre: "Inventaire centralisé",
    description:
      "Tous les équipements de l'université regroupés dans une base unique : ordinateurs, vidéoprojecteurs, imprimantes, matériel de laboratoire, onduleurs…",
  },
  {
    icone: QrCode,
    titre: "QR code unique par équipement",
    description:
      "Chaque équipement reçoit un QR code à imprimer et à coller. Un scan suffit pour ouvrir sa fiche complète, depuis n'importe quel smartphone.",
  },
  {
    icone: Send,
    titre: "Déclaration rapide de panne",
    description:
      "Un formulaire court et clair permet de signaler une panne en moins d'une minute, avec photo et priorité, depuis le téléphone ou le poste fixe.",
  },
  {
    icone: UserCog,
    titre: "Affectation des techniciens",
    description:
      "L'administrateur affecte chaque panne au bon technicien, qui met à jour le statut, ajoute un diagnostic et un compte-rendu de réparation.",
  },
  {
    icone: History,
    titre: "Historique complet",
    description:
      "Chaque panne, chaque intervention et chaque changement d'état est conservé : l'historique de l'équipement est toujours consultable.",
  },
  {
    icone: BarChart3,
    titre: "Statistiques de maintenance",
    description:
      "Pannes par salle, par catégorie, délai moyen de résolution, techniciens les plus actifs : des indicateurs pour décider plus facilement.",
  },
];

/** Section fonctionnalités (§7.4). */
export function Features() {
  return (
    <section id="fonctionnalites" className="border-t bg-muted/40 py-16 md:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Tout ce qu&apos;il faut pour gérer la maintenance
          </h2>
          <p className="mt-3 text-muted-foreground">
            Une plateforme unique, pensée pour les services techniques et les acteurs de
            l&apos;université.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FONCTIONNALITES.map((f, index) => (
            <FadeIn key={f.titre} delay={index * 0.05} className="h-full">
              <article className="h-full rounded-xl border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <f.icone className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold">{f.titre}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {f.description}
                </p>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
