import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  valeur: string | number;
  icone: LucideIcon;
  indice?: string;
  accent?: "default" | "destructive" | "success" | "warning";
}

const ACCENTS = {
  default: "bg-primary text-primary-foreground",
  destructive: "bg-destructive text-destructive-foreground",
  success: "bg-success text-white",
  warning: "bg-warning text-black",
} as const;

/** Carte de chiffre clé du tableau de bord. */
export function StatCard({ label, valeur, icone: Icon, indice, accent = "default" }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 pt-6">
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-lg", ACCENTS[accent])}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight">{valeur}</p>
          {indice ? <p className="truncate text-xs text-muted-foreground">{indice}</p> : null}
        </div>
      </CardContent>
    </Card>
  );
}
