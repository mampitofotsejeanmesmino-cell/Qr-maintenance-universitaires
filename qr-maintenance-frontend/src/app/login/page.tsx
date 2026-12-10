import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms/login-form";
import { LoginVisual } from "@/components/login/login-visual";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col lg:flex-row">
      {/* Panneau décoratif animé (illustration du projet) */}
      <LoginVisual />

      {/* Formulaire */}
      <section className="flex flex-1 items-center justify-center bg-background p-6 md:p-10">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-4 inline-flex text-sm text-muted-foreground hover:text-foreground lg:hidden"
          >
            ← Retour à l&apos;accueil
          </Link>
          <header className="mb-6 space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight">Bon retour parmi nous</h2>
            <p className="text-sm text-muted-foreground">
              Connectez-vous pour accéder à la plateforme de maintenance.
            </p>
          </header>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
