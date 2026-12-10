import { ArrowRight, ScanLine, Send, Wrench } from "lucide-react";
import { FadeIn } from "@/components/shared/motion";

const ETAPES = [
  {
    icone: ScanLine,
    titre: "Scanner le QR code",
    description:
      "Placez le QR code collé sur l'équipement dans le cadre du scanner : la fiche s'ouvre instantanément, sans application à installer.",
  },
  {
    icone: Send,
    titre: "Déclarer la panne",
    description:
      "Décrivez le problème en quelques mots, ajoutez une photo si besoin et choisissez la priorité. Le signalement part immédiatement au service de maintenance.",
  },
  {
    icone: Wrench,
    titre: "Suivre la réparation",
    description:
      "Un technicien est affecté, suit l'intervention et clôture la panne. Vous retrouvez tout l'historique sur la fiche de l'équipement.",
  },
];

/** Section « Comment ça marche ? » (§7.3). */
export function HowItWorks() {
  return (
    <section id="comment-ca-marche" className="border-t bg-background py-16 md:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Comment ça marche ?</h2>
          <p className="mt-3 text-muted-foreground">
            Trois étapes suffisent pour passer d&apos;une panne détectée à un équipement réparé.
          </p>
        </div>

        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {ETAPES.map((etape, index) => (
            <li key={etape.titre} className="relative">
              <FadeIn delay={index * 0.08}>
                <div className="h-full rounded-xl border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                      <etape.icone className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold text-muted-foreground">
                      Étape {index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{etape.titre}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {etape.description}
                  </p>
                </div>
              </FadeIn>
              {index < ETAPES.length - 1 ? (
                <ArrowRight
                  className="absolute -right-4 top-1/2 hidden size-5 -translate-y-1/2 text-muted-foreground/60 md:block"
                  aria-hidden="true"
                />
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
