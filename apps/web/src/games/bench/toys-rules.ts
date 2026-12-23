/** The coats: where yours is gets settled as late as it honestly can be, so nobody wins by luck. */
export type Rail = { low: number; high: number; reads: { at: number; number: number }[] };
export const ticket = 104;
export const newRail = (coats: number): Rail => ({ low: 0, high: coats - 1, reads: [] });
export function read(rail: Rail, at: number): Rail {
  if (at < rail.low || at > rail.high) return rail;
  if (rail.low === rail.high) return { ...rail, reads: [...rail.reads, { at, number: ticket }] };
  const left = at - rail.low, right = rail.high - at;
  // It's on the longer side. The numbers go up by at least three a coat, so every number read so far stays true.
  return right >= left ? { low: at + 1, high: rail.high, reads: [...rail.reads, { at, number: ticket - 3 * (rail.high - at) }] } : { low: rail.low, high: at - 1, reads: [...rail.reads, { at, number: ticket + 3 * (at - rail.low) }] };
}
export const found = (rail: Rail) => rail.reads.at(-1)?.number === ticket;
/** Looks needed when each one halves what's left. */
export const fewest = (coats: number) => Math.floor(Math.log2(coats)) + 1;

/** The field: it holds so much, the rest runs off, and some of it drains away every day. */
export type Field = { water: number; rained: number; days: number; spilled: boolean };
export const fieldHolds = 4, rainNeeded = 7, drainsDaily = 2;
export const newField = (): Field => ({ water: 0, rained: 0, days: 1, spilled: false });
export const rain = (field: Field): Field => (field.spilled ? field : field.water >= fieldHolds ? { ...field, rained: field.rained + 1, spilled: true } : { ...field, water: field.water + 1, rained: field.rained + 1 });
export const nextDay = (field: Field): Field => ({ ...field, water: Math.max(0, field.water - drainsDaily), days: field.days + 1 });

export const daysInYear = 365;
export const birthday = (pick = Math.random) => Math.floor(pick() * daysInYear);
export function dateOf(day: number) { const date = new Date(Date.UTC(2025, 0, 1 + day)); return { month: date.getUTCMonth(), date: date.getUTCDate(), words: date.toLocaleDateString("en-AU", { day: "numeric", month: "long", timeZone: "UTC" }) }; }

export const coins = [1, 3, 4] as const;
export function fewestCoins(total: number) { const best = [0]; for (let n = 1; n <= total; n++) best[n] = 1 + Math.min(...coins.filter((coin) => coin <= n).map((coin) => best[n - coin])); return best[total]; }
