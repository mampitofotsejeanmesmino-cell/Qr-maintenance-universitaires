import type { Metadata } from "next";
import { InscriptionForm } from "@/components/forms/inscription-form";

export const metadata: Metadata = { title: "Finaliser mon inscription" };

interface InscriptionPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function InscriptionPage({ searchParams }: InscriptionPageProps) {
  const { token } = await searchParams;
  return <InscriptionForm key={token ?? "manquant"} token={token ?? null} />;
}
