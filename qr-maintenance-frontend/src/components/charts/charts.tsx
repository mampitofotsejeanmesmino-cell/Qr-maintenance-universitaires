"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/** Palette sobre et accessible (contraste suffisant sur fond clair). */
const PALETTE = [
  "#18181b",
  "#3f3f46",
  "#71717a",
  "#a1a1aa",
  "#2563eb",
  "#d97706",
  "#dc2626",
  "#16a34a",
];

const tooltipStyle = {
  backgroundColor: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "0.5rem",
  fontSize: 13,
  color: "var(--popover-foreground)",
} as const;

interface SerieMois {
  mois: string;
  pannes: number;
  interventions: number;
}

/** Pannes déclarées et interventions clôturées par mois. */
export function ActiviteMensuelleChart({ data }: { data: SerieMois[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
        <XAxis dataKey="mois" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fillOpacity: 0.06 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="pannes" name="Pannes déclarées" fill={PALETTE[4]} radius={[4, 4, 0, 0]} />
        <Bar dataKey="interventions" name="Interventions terminées" fill={PALETTE[3]} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

interface DonneeRepartition {
  nom: string;
  valeur: number;
}

/** Graphique en secteurs (répartition par catégorie, gravité, état…). */
export function RepartitionChart({
  data,
  height = 260,
}: {
  data: DonneeRepartition[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="valeur"
          nameKey="nom"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={2}
        >
          {(data ?? []).map((_, index) => (
            <Cell key={index} fill={PALETTE[index % PALETTE.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

/** Barres horizontales (classements : techniciens, salles…). */
export function ClassementChart({
  data,
  dataKey = "valeur",
  legend,
  height = 260,
}: {
  data: Record<string, string | number>[];
  dataKey?: string;
  legend?: string;
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="nom"
          tick={{ fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={100}
          tickFormatter={(valeur) => {
            const texte = String(valeur);
            return texte.length > 14 ? `${texte.slice(0, 13)}…` : texte;
          }}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          cursor={{ fillOpacity: 0.06 }}
          formatter={(value) => [value, legend ?? "Valeur"]}
        />
        <Bar dataKey={dataKey} name={legend ?? "Valeur"} fill={PALETTE[4]} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
