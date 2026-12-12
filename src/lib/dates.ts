// Formatage de dates déterministe (identique serveur / client, pas de dépendance au fuseau).

const pad = (n: number) => String(n).padStart(2, "0");

/** Date locale -> AAAA-MM-JJ */
export function ymd(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** AAAA-MM-JJ (ou ISO complet) -> JJ/MM/AAAA */
export function formatDate(value: string): string {
  const [y, m, d] = value.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

/** AAAA-MM-JJ -> JJ/MM */
export function formatDayMonth(value: string): string {
  const [, m, d] = value.slice(0, 10).split("-");
  return `${d}/${m}`;
}
