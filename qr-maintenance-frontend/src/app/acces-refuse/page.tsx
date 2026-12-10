import { Home, LayoutDashboard, ShieldX } from "lucide-react";
import Link from "next/link";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

/** Page 403 — accès refusé au rôle connecté (cahier des charges §6.B.21). */
export default function AccesRefusePage() {
  return (
    <PublicShell hideFooter>
      <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-16 sm:px-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 pt-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <ShieldX className="size-7" aria-hidden="true" />
            </span>
            <p className="text-4xl font-bold">403</p>
            <div className="space-y-1.5">
              <h1 className="text-xl font-semibold">Accès refusé</h1>
              <p className="text-sm text-muted-foreground">
                Votre rôle ne vous donne pas le droit de consulter cette page. Si vous pensez
                qu&apos;il s&apos;agit d&apos;une erreur, contactez l&apos;administrateur de la
                plateforme.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
              <Button type="button" asChild>
                <Link href="/dashboard">
                  <LayoutDashboard className="mr-2 size-4" aria-hidden="true" />
                  Tableau de bord
                </Link>
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/">
                  <Home className="mr-2 size-4" aria-hidden="true" />
                  Accueil
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PublicShell>
  );
}