"use client";

import { Camera, CameraOff, Loader2, ScanLine } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";
import { useEffect, useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const REGION_ID = "qr-scanner-region";

interface QrScannerProps {
  onScan: (texte: string) => void;
}

type Statut = "inactif" | "demarrage" | "actif";

function decrireErreurCamera(err: unknown): string {
  const brut = err instanceof Error ? err.message : String(err ?? "");
  if (/notallowed|permission|denied|refus/i.test(brut)) {
    return "Accès à la caméra refusé. Autorisez la caméra pour ce site dans les réglages du navigateur (icône cadenas / paramètres du site), puis réessayez.";
  }
  if (/notfound|devicesnotfound|no camera|aucune/i.test(brut)) {
    return "Aucune caméra détectée sur cet appareil.";
  }
  if (/notreadable|trackstart|in use|utilis/i.test(brut)) {
    return "La caméra est déjà utilisée par une autre application. Fermez-la puis réessayez.";
  }
  if (/security|secure context|https/i.test(brut)) {
    return "La caméra nécessite une connexion sécurisée (HTTPS). Ouvrez le site via son adresse https://.";
  }
  return `Impossible d'accéder à la caméra${brut ? ` (${brut})` : ""}. Vérifiez l'autorisation du navigateur ou saisissez le code manuellement.`;
}

/** Scanner de QR codes via la caméra du terminal (html5-qrcode). */
export function QrScanner({ onScan }: QrScannerProps) {
  const [erreur, setErreur] = useState<string | null>(null);
  const [statut, setStatut] = useState<Statut>("inactif");
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const onScanRef = useRef(onScan);

  useEffect(() => {
    onScanRef.current = onScan;
  });

  const arreter = async () => {
    const scanner = scannerRef.current;
    scannerRef.current = null;
    if (scanner) {
      try {
        if (scanner.isScanning) await scanner.stop();
        scanner.clear();
      } catch {
        /* déjà arrêté */
      }
    }
  };

  const demarrer = async () => {
    setErreur(null);
    setStatut("demarrage");

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setErreur(
        "La caméra nécessite une connexion sécurisée (HTTPS). Ouvrez le site via son adresse https://, pas via une adresse http:// ni une IP locale.",
      );
      setStatut("inactif");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setErreur(
        "Ce navigateur ne prend pas en charge l'accès à la caméra. Utilisez un navigateur récent ou saisissez le code manuellement.",
      );
      setStatut("inactif");
      return;
    }

    try {
      await arreter();
      const scanner = new Html5Qrcode(REGION_ID, { verbose: false });
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 230, height: 230 } },
        (texte) => {
          onScanRef.current(texte.trim());
        },
        () => {
          /* images sans QR ignorées */
        },
      );
      setStatut("actif");
    } catch (err) {
      await arreter();
      setErreur(decrireErreurCamera(err));
      setStatut("inactif");
    }
  };

  useEffect(() => {
    return () => {
      void arreter();
    };
  }, []);

  return (
    <div className="space-y-3">
      <div className="relative">
        <div
          id={REGION_ID}
          className="aspect-square w-full overflow-hidden rounded-xl border bg-black"
          aria-label="Zone de scan du QR code"
        />
        {statut !== "actif" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-black/70 p-6 text-center text-white">
            {statut === "demarrage" ? (
              <Loader2 className="size-8 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="size-8" aria-hidden="true" />
            )}
            <p className="text-sm">
              {statut === "demarrage"
                ? "Démarrage de la caméra…"
                : "Activez la caméra pour scanner le QR code."}
            </p>
            {statut !== "demarrage" && (
              <Button type="button" onClick={() => void demarrer()}>
                <Camera className="mr-2 size-4" aria-hidden="true" />
                Activer la caméra
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
        {statut === "actif" ? (
          <>
            <Camera className="size-4 text-success" aria-hidden="true" />
            Caméra active — placez le QR code dans le cadre.
          </>
        ) : (
          <>
            <ScanLine className="size-4" aria-hidden="true" />
            La caméra reste inactive tant que vous ne l&apos;activez pas.
          </>
        )}
      </div>

      {erreur && (
        <Alert variant="destructive">
          <CameraOff className="size-4" aria-hidden="true" />
          <AlertTitle>Caméra indisponible</AlertTitle>
          <AlertDescription>{erreur}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
