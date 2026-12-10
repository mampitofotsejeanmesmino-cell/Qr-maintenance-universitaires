import { Home, QrCode, SearchX } from "lucide-react";
import Link from "next/link";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

/** Page 404 personnalisée (cahier des charges §6.B.22). */
export default function NotFound() {
  return (
    <PublicShell hideFooter>
      <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-16 sm:px-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 pt-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <SearchX className="size-7" aria-hidden="true" />
            </span>
            <p className="text-4xl font-bold">404</p>
            <div className="space-y-1.5">
              <h1 className="text-xl font-semibold">Page introuvable</h1>
              <p className="text-sm text-muted-foreground">
                La page que vous recherchez n&apos;existe pas ou a été déplacée. Vous pouvez
                retourner à l&apos;accueil ou scanner un QR code.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
              <Button type="button" asChild>
                <Link href="/">
                  <Home className="mr-2 size-4" aria-hidden="true" />
                  Retour à l&apos;accueil
                </Link>
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/scan">
                  <QrCode className="mr-2 size-4" aria-hidden="true" />
                  Scanner un QR
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PublicShell>
  );
}