import QRCode from "qrcode";

/** Adresse encodée dans le QR code d'un équipement. */
export function buildQrPayload(code: string, id?: number): string {
  const params = new URLSearchParams({ code });
  if (id != null && Number.isInteger(id) && id > 0) params.set("id", String(id));
  const query = params.toString();
  if (typeof window === "undefined") return `/equipements?${query}`;
  return `${window.location.origin}/equipements?${query}`;
}

/** Génère le data URL (PNG) du QR code d'un équipement. */
export async function generateQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: 512,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#09090b", light: "#ffffff" },
  });
}

/** Génère le QR code au format SVG (impression haute qualité). */
export async function generateQrSvg(payload: string): Promise<string> {
  return QRCode.toString(payload, {
    type: "svg",
    width: 512,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#09090b", light: "#ffffff" },
  });
}

/** Déclenche le téléchargement d'un fichier depuis son contenu. */
export function downloadFile(content: string, filename: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Télécharge le QR code d'un équipement (SVG vectoriel). */
export async function downloadQrSvg(payload: string, filename: string): Promise<void> {
  const svg = await generateQrSvg(payload);
  downloadFile(svg, filename, "image/svg+xml");
}
