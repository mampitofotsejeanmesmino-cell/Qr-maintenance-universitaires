import { format, formatDistanceToNow, type Locale } from "date-fns";
import { fr } from "date-fns/locale";

/** Date courte : 07/10/2026 */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  return format(toDate(value), "dd/MM/yyyy", { locale: fr });
}

/** Date et heure : 07/10/2026 14:30 */
export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  return format(toDate(value), "dd/MM/yyyy HH:mm", { locale: fr });
}

/** Date longue lisible : 7 octobre 2026 */
export function formatLongDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  return format(toDate(value), "d MMMM yyyy", { locale: fr });
}

/** Relatif : il y a 3 heures */
export function formatRelative(value: string | Date | null | undefined): string {
  if (!value) return "—";
  return formatDistanceToNow(toDate(value), { addSuffix: true, locale: fr });
}

/** Durée en minutes : 1 h 25 min */
export function formatDuration(minutes: number | null | undefined): string {
  if (minutes == null) return "—";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} h ${m} min` : `${h} h`;
}

/** Montant en ariary : 1 250 Ar */
export function formatCurrency(value: number | null | undefined): string {
  if (value == null) return "—";
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(value)} Ar`;
}

/** Nombre : 1 250 */
export function formatNumber(value: number | null | undefined): string {
  if (value == null) return "—";
  return new Intl.NumberFormat("fr-FR").format(value);
}

/** Pourcentage : 87 % */
export function formatPercent(value: number | null | undefined): string {
  if (value == null) return "—";
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(value)} %`;
}

/** Concatène le prénom et le nom. */
export function formatFullName(prenom: string, nom: string): string {
  return `${prenom} ${nom}`.trim();
}

const locale: Locale | undefined = fr;

function toDate(value: string | Date): Date {
  return typeof value === "string" ? new Date(value) : value;
}

export { locale };
