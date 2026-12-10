"use client";

import { Download, Printer, QrCode } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  buildQrPayload,
  downloadQrSvg,
  generateQrDataUrl,
} from "@/lib/qr";
import { toast } from "sonner";

interface QrCardProps {
  /** Code équipement encodé dans le QR (ex. EQP-2024-001). */
  code: string;
  id?: number;
  nom: string;
  description?: string;
  showActions?: boolean;
}

/** Affiche le QR code d'un équipement avec ses actions de téléchargement. */
export function QrCard({ code, id, nom, description, showActions = true }: QrCardProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const payload = buildQrPayload(code, id);

  useEffect(() => {
    let alive = true;
    generateQrDataUrl(payload)
      .then((url) => {
        if (alive) setDataUrl(url);
      })
      .catch(() => {
        if (alive) toast.error("Impossible de générer le QR code.");
      });
    return () => {
      alive = false;
    };
  }, [payload]);

  const telechargerPng = () => {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `qr-${code}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("QR code téléchargé au format PNG.");
  };

  const telechargerSvg = async () => {
    try {
      await downloadQrSvg(payload, `qr-${code}.svg`);
      toast.success("QR code téléchargé au format SVG.");
    } catch {
      toast.error("Impossible de télécharger le QR code.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <QrCode className="size-4" aria-hidden="true" />
          QR code de l'équipement
        </CardTitle>
        <CardDescription>{description ?? "Scannez ce code pour ouvrir la fiche de l'équipement."}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="flex size-56 items-center justify-center rounded-xl border bg-white p-3">
          {dataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={dataUrl} alt={`QR code de l'équipement ${nom}`} className="size-full object-contain" />
          ) : (
            <Skeleton className="size-full" aria-label="Génération du QR code" />
          )}
        </div>
        <p className="text-center text-sm font-medium">{nom}</p>
        <p className="text-center font-mono text-xs text-muted-foreground">{code}</p>
        {showActions ? (
          <div className="flex w-full flex-col gap-2 sm:flex-row">
            <Button type="button" variant="outline" className="flex-1" onClick={telechargerPng} disabled={!dataUrl}>
              <Download className="mr-2 size-4" aria-hidden="true" />
              PNG
            </Button>
            <Button type="button" variant="outline" className="flex-1" onClick={telechargerSvg} disabled={!dataUrl}>
              <Download className="mr-2 size-4" aria-hidden="true" />
              SVG
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => window.print()}
              disabled={!dataUrl}
            >
              <Printer className="mr-2 size-4" aria-hidden="true" />
              Imprimer
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
