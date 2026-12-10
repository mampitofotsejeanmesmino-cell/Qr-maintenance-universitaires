// Utilitaires de dates relatives pour que les données de démonstration
// restent « fraîches » quels que soient le jour et l'heure de la démo.

export function iso(d: Date): string {
  return d.toISOString();
}

/** Date il y a N jours (heure local paramétrable). */
export function daysAgo(days: number, hour = 9, minute = 30): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return iso(d);
}

/** Date dans N jours. */
export function daysAhead(days: number, hour = 9, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return iso(d);
}

/** Date il y a N mois. */
export function monthsAgo(months: number, day = 12): string {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  d.setDate(day);
  d.setHours(10, 0, 0, 0);
  return iso(d);
}
