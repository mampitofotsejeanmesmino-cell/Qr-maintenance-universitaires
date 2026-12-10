"use client";

import dynamic from "next/dynamic";

function ChartPlaceholder({ height = 260 }: { height?: number }) {
  return (
    <div
      className="w-full animate-pulse rounded-lg bg-muted"
      style={{ height }}
      role="status"
      aria-label="Chargement du graphique"
    />
  );
}

// recharts est volumineux : le module n'est chargé qu'au rendu des graphiques,
// après le premier affichage de la page.
export const ActiviteMensuelleChart = dynamic(
  () => import("./charts").then((module) => module.ActiviteMensuelleChart),
  { ssr: false, loading: () => <ChartPlaceholder height={280} /> },
);

export const RepartitionChart = dynamic(
  () => import("./charts").then((module) => module.RepartitionChart),
  { ssr: false, loading: () => <ChartPlaceholder /> },
);

export const ClassementChart = dynamic(
  () => import("./charts").then((module) => module.ClassementChart),
  { ssr: false, loading: () => <ChartPlaceholder /> },
);
