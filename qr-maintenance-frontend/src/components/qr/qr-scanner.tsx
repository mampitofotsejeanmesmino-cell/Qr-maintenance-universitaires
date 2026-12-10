"use client";

import { Camera, CameraOff, ScanLine } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";
import { useEffect, useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const REGION_ID = "qr-scanner-region";
const CAMERA_ERROR =
  "Nous n'arrivons pas à accéder à votre caméra. Vérifiez l'autorisation du navigateur ou saisissez le code manuellement.";

interface QrScannerProps {
  onScan: (texte: string) => void;
}

/** Scanner de QR codes via la caméra du terminal (html5-qrcode). */
export function QrScanner({ onScan }: QrScannerProps) {
  const [erreur, setErreur] = useState<string | null>(null);
  const [actif, setActif] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const onScanRef = useRef(onScan);

  // Conserve la dernière référence de callback sans relancer l'effet de scan.
  useEffect(() => {
    onScanRef.current = onScan;
  });

  useEffect(() => {
    let detruit = false;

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

    // Contexte sécurité requis pour l'accès caméra (HTTPS ou localhost) :
    // l'absence de `getUserMedia` est interceptée par le `.catch()` ci-dessous.
    const scanner = new Html5Qrcode(REGION_ID, { verbose: false });
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 230, height: 230 } },
        (texte) => {
          if (detruit) return;
          onScanRef.current(texte.trim());
        },
        () => {
          /* images sans QR ignorées */
        },
      )
      .then(() => {
        if (!detruit) setActif(true);
      })
      .catch(() => {
        if (!detruit) {
          setErreur(CAMERA_ERROR);
          setActif(false);
        }
      });

    return () => {
      detruit = true;
      void arreter();
    };
  }, []);

  if (erreur) {
    return (
      <Alert variant="destructive">
        <CameraOff className="size-4" aria-hidden="true" />
        <AlertTitle>Caméra indisponible</AlertTitle>
        <AlertDescription>{erreur}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-3">
      <div
        id={REGION_ID}
        className="aspect-square w-full overflow-hidden rounded-xl border bg-black"
        aria-label="Zone de scan du QR code"
      />
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
        {actif ? (
          <>
            <Camera className="size-4 text-success" aria-hidden="true" />
            Caméra active — placez le QR code dans le cadre.
          </>
        ) : (
          <>
            <ScanLine className="size-4 animate-pulse" aria-hidden="true" />
            Démarrage de la caméra…
          </>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="w-full"
        onClick={() => setErreur(CAMERA_ERROR)}
      >
        <CameraOff className="mr-2 size-4" aria-hidden="true" />
        La caméra ne fonctionne pas ?
      </Button>
    </div>
  );
}
