/** When somebody was last here, so the app can meet them where they are. Nothing about it counts against them. */
export const visitsKey = "brainbuilder.visits.v1";
export type Visits = { version: 1; first: number; started: number; last: number; /** How long they'd been away when this visit began. */ away: number };
const hour = 3_600_000, day = 24 * hour;
const time = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;
export function readVisits(value: unknown): Visits | undefined {
  const v = value as Visits | undefined;
  return v && typeof v === "object" && v.version === 1 && [v.first, v.started, v.last, v.away].every(time) ? v : undefined;
}
/** A visit goes on until there's a gap of four hours. */
export function arrive(visits: Visits | undefined, now = Date.now()): Visits {
  if (!visits) return { version: 1, first: now, started: now, last: now, away: 0 };
  if (now - visits.last < 4 * hour) return now <= visits.last ? visits : { ...visits, last: now };
  return { ...visits, started: now, last: now, away: now - visits.last };
}
export type Visit = "new" | "today" | "back" | "away";
/** Two weeks is about when picking up where you left off starts to feel like work. */
export const longGap = 14 * day;
export function visitKind(visits: Visits | undefined, begun: boolean): Visit {
  if (!begun) return "new";
  if (!visits || !visits.away) return "today";
  if (visits.away >= longGap) return "away";
  const before = new Date(visits.started - visits.away), now = new Date(visits.started);
  return before.toDateString() === now.toDateString() ? "today" : "back";
}
export const daysAway = (visits: Visits | undefined) => Math.round((visits?.away ?? 0) / day);

/** The day by somebody's own clock. */
export const dayOf = (now: number) => { const date = new Date(now); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; };
