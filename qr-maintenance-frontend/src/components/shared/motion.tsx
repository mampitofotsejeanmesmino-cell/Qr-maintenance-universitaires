import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Transitions d'apparition en CSS pur : aucun runtime d'animation n'est chargé
 * sur les pages protégées (les anciennes versions importaient framer-motion).
 * Les animations sont neutralisées via `prefers-reduced-motion` (globals.css).
 */
const ANIMATION = "fade-up";

/** Transition de page discrète et professionnelle. */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn(ANIMATION, "flex-1", className)}>{children}</div>;
}

/** Apparition en cascade des cartes/tableaux (utilisé sur les listes). */
export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const style: CSSProperties | undefined = delay ? { animationDelay: `${delay}s` } : undefined;
  return (
    <div className={cn(ANIMATION, className)} style={style}>
      {children}
    </div>
  );
}
