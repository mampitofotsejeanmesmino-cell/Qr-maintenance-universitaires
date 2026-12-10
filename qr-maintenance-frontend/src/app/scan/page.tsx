"use client";

import { Loader2, ScanLine, Search } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { PublicShell } from "@/components/layout/public-shell";
import { FadeIn } from "@/components/shared/motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getEquipement, getEquipementByCode } from "@/lib/api/equipements";

// html5-qrcode (~centaines de Ko) n'est téléchargé qu'une fois la page de scan
// affichée, et non avec le reste de l'application.
const QrScanner = dynamic(
  () => import("@/components/qr/qr-scanner").then((module) => module.QrScanner),
  {
    ssr: false,
    loading: () => (
      <div
        className="aspect-square w-full animate-pulse rounded-xl border bg-muted"
        role="status"
        aria-label="Chargement du scanner"
      />
    ),
  },
);

/** Extrait la clé primaire et le code équipement d'un QR (URL encodée ou code brut). */
function extraireQr(texte: string): { id?: number; code: string } {
  try {
    const url = new URL(texte);
    const code = url.searchParams.get("code") ?? texte.trim();
    const idBrut = url.searchParams.get("id");
    const id = idBrut ? Number(idBrut) : undefined;
    return {
      code,
      id: id != null && Number.isInteger(id) && id > 0 ? id : undefined,
    };
  } catch {
    return { code: texte.trim() };
  }
}

/**
 * Scan de QR code — page publique (cahier des charges §6.A.4 et §11).
 * Accessible aux visiteurs : après un scan réussi, la fiche publique s'ouvre.
 */
export default function ScanPage() {
  const router = useRouter();
  const [recherche, setRecherche] = useState("");
  const [enCours, setEnCours] = useState(false);
  const occupation = useRef(false);

  const ouvrirFiche = async (texte: string) => {
    if (occupation.current) return;
    occupation.current = true;
    setEnCours(true);
    try {
      const { id, code } = extraireQr(texte);
      let equipement: Awaited<ReturnType<typeof getEquipement>> | null = null;
      if (id) {
        try {
          equipement = await getEquipement(id);
        } catch {
          equipement = null;
        }
      }
      if (!equipement && code) {
        equipement = await getEquipementByCode(code);
      }
      if (equipement) {
        toast.success(`Équipement trouvé : ${equipement.nom}`);
        router.push(`/equipement/${equipement.id}`);
        return;
      }
      toast.error(
        `Aucun équipement ne correspond à « ${code} ». Vérifiez le QR code ou saisissez-le manuellement.`,
      );
    } catch {
      toast.error("La recherche du QR code a échoué. Réessayez.");
    } finally {
      setEnCours(false);
      occupation.current = false;
    }
  };

  const rechercherManuel = (event: React.FormEvent) => {
    event.preventDefault();
    if (!recherche.trim()) {
      toast.info("Saisissez le code de l'équipement (ex. PC-INFO-001).");
      return;
    }
    void ouvrirFiche(recherche);
  };

  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-xl space-y-6 px-4 py-10 sm:px-6">
        <div className="space-y-2 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ScanLine className="size-6" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight">Scanner un QR code</h1>
          <p className="text-sm text-muted-foreground">
            Placez le QR code de l&apos;équipement dans le cadre pour l&apos;identifier.
          </p>
        </div>

        <FadeIn>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ScanLine className="size-4" aria-hidden="true" />
                Caméra
              </CardTitle>
              <CardDescription>
                Autorisez l&apos;accès à la caméra quand le navigateur vous le demande.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QrScanner onScan={(texte) => void ouvrirFiche(texte)} />
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={0.05}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Saisie manuelle</CardTitle>
              <CardDescription>
                Si la caméra ne fonctionne pas, saisissez le code inventaire manuellement.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={rechercherManuel}
                className="flex flex-col gap-2 sm:flex-row"
                aria-label="Recherche par code"
              >
                <Input
                  value={recherche}
                  onChange={(event) => setRecherche(event.target.value)}
                  placeholder="PC-INFO-001"
                  aria-label="Code de l'équipement"
                  className="w-full font-mono sm:w-auto sm:flex-1"
                />
                <Button type="submit" disabled={enCours} className="w-full shrink-0 sm:w-auto">
                  {enCours ? (
                    <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Search className="mr-2 size-4" aria-hidden="true" />
                  )}
                  Rechercher
                </Button>
              </form>
            </CardContent>
          </Card>
        </FadeIn>
      </div>
    </PublicShell>
  );
}