const pad = (n: number) => String(n).padStart(2, '0');

/** "14:05" */
export function formatClock(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const WEEKDAYS = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];
const MONTHS = ['januar', 'februar', 'marts', 'april', 'maj', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'december'];

/** "søndag 13. december" */
export function formatDate(d: Date): string {
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()}. ${MONTHS[d.getMonth()]}`;
}

/** "opdateret lige nu" / "opdateret for 5 min. siden" / "… for 3 t. siden" / "… for 2 dage siden" */
export function formatAge(updatedAt: number | null, now: number): string {
  if (updatedAt === null) return 'ingen data endnu';
  const min = Math.floor(Math.max(0, now - updatedAt) / 60_000);
  if (min < 1) return 'opdateret lige nu';
  if (min < 60) return `opdateret for ${min} min. siden`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `opdateret for ${hours} t. siden`;
  const days = Math.floor(hours / 24);
  return `opdateret for ${days} ${days === 1 ? 'dag' : 'dage'} siden`;
}

/** True when data is older than `maxAgeMs` – the widget then shows it dimmed. */
export function isStale(updatedAt: number | null, now: number, maxAgeMs: number): boolean {
  return updatedAt === null || now - updatedAt > maxAgeMs;
}
