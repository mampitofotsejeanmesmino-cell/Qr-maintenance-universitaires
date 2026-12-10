import type { NextRequest } from "next/server";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api").replace(/\/$/, "");

const CHEMINS: Record<string, string> = {
  pdf: "rapports/pdf/",
  excel: "rapports/excel/",
};

export async function GET(
  requete: NextRequest,
  { params }: { params: Promise<{ format: string }> },
) {
  const { format } = await params;
  const chemin = CHEMINS[format];

  if (!chemin) {
    return Response.json({ detail: "Format de rapport inconnu." }, { status: 404 });
  }

  const jeton = requete.cookies.get("qrmt_report_token")?.value;
  if (!jeton) {
    return Response.json({ detail: "Session expirée. Reconnectez-vous." }, { status: 401 });
  }

  const reponse = await fetch(`${API_URL}/${chemin}`, {
    headers: { Authorization: `Bearer ${jeton}` },
    cache: "no-store",
  });

  if (!reponse.ok) {
    const corps = await reponse.text().catch(() => "");
    return Response.json(
      { detail: corps || "Impossible de générer le rapport." },
      { status: reponse.status },
    );
  }

  return new Response(await reponse.arrayBuffer(), {
    status: 200,
    headers: {
      "Content-Type": reponse.headers.get("content-type") ?? "application/octet-stream",
      "Content-Disposition":
        reponse.headers.get("content-disposition") ??
        `attachment; filename="rapport_maintenance.${format}"`,
      "Cache-Control": "no-store",
    },
  });
}
