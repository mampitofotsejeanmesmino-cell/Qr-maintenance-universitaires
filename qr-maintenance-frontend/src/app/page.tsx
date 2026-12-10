import { Benefits } from "@/components/landing/benefits";
import { DashboardPreview } from "@/components/landing/dashboard-preview";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingNavbar } from "@/components/landing/landing-navbar";

/**
 * Page d'accueil publique (cahier des charges §7).
 * Parcours visiteur : navbar → hero → comment ça marche → fonctionnalités →
 * bénéfices → aperçu du tableau de bord → pied de page.
 */
export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <LandingNavbar />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <Features />
        <Benefits />
        <DashboardPreview />
      </main>
      <LandingFooter />
    </div>
  );
}