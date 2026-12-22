import type { Visit } from "./visits";

/**
 * Today's five. A short tray, filled once a day, with a reason for everything on it and an end. It comes from what
 * somebody has done and picked, and there's nothing in it to scroll.
 */
export const trayKey = "brainbuilder.tray.v1";
export const traySize = 5;
/** hook and quick are new things. keep, retune and word bring something back. carry picks up a half-done thing. taste asks. */
export type TrayKind = "hook" | "quick" | "keep" | "retune" | "word" | "carry" | "taste";
export type TrayCard = { id: string; kind: TrayKind; subject?: string; title: string; /** Where it came from, in the reader's words: "Put it in order". */ from?: string; /** Longest waiting first. */ since?: number };
export type TrayPick = { id: string; why: string };
export type TrayResult = "right" | "tried" | "opened" | "skipped";
export type Tray = { version: 1; day: string; cards: TrayPick[]; done: Record<string, TrayResult>; /** How many times it's been filled today. */ filled: number; seen: string[] };
export const emptyTray = (): Tray => ({ version: 1, day: "", cards: [], done: {}, filled: 0, seen: [] });
const results = ["right", "tried", "opened", "skipped"];
const text = (value: unknown): value is string => typeof value === "string" && value.length > 0 && value.length < 400;
export function trayIsReadable(value: unknown): value is Tray {
  const v = value as Tray;
  return !!v && typeof v === "object" && v.version === 1 && typeof v.day === "string" && Array.isArray(v.cards) && v.cards.every((card) => !!card && text(card.id) && text(card.why)) && !!v.done && typeof v.done === "object" && !Array.isArray(v.done) && Object.values(v.done).every((one) => results.includes(one)) && Number.isInteger(v.filled) && v.filled >= 0 && Array.isArray(v.seen) && v.seen.every(text);
}
export const readTray = (value: unknown): Tray => (trayIsReadable(value) ? value : emptyTray());
export const dayOf = (now: number) => { const date = new Date(now); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; };

export type Tastes = { likes: readonly string[]; less: readonly string[] };
const known: readonly TrayKind[] = ["keep", "retune", "word"];
/** A steady shuffle: the same person sees the same order all day, and a different one tomorrow. */
function mixed<T extends { id: string }>(list: readonly T[], seed: string): T[] {
  const score = (id: string) => { let hash = 2166136261; for (const letter of seed + id) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619); return hash >>> 0; };
  return [...list].sort((a, b) => score(a.id) - score(b.id) || (a.id < b.id ? -1 : 1));
}

export function fillTray(cards: readonly TrayCard[], { tastes, seen, visit, day, filled = 0 }: { tastes: Tastes; seen: readonly string[]; visit: Visit; day: string; filled?: number }): TrayPick[] {
  const age = new Map(seen.map((id, i) => [id, i]));
  const seed = `${day}/${filled}/`;
  const picked: TrayPick[] = [];
  const has = (id: string) => picked.some((one) => one.id === id);

  // Things that are ready to come back, longest wait first. After a long gap it's one and no more: nobody comes back to do homework.
  const back = mixed(cards.filter((card) => known.includes(card.kind)), seed).sort((a, b) => Number(a.kind === "word") - Number(b.kind === "word") || (a.since ?? Infinity) - (b.since ?? Infinity));
  const returning = back.filter((card) => !(card.kind === "word" && age.has(card.id) && seen.length - age.get(card.id)! < 20))
    // Two from the same lesson would feel like a test.
    .filter((card, i, all) => card.kind === "retune" || all.findIndex((one) => one.from === card.from) === i).slice(0, visit === "away" ? 1 : 2)
    .map((card) => ({ id: card.id, why: card.kind === "retune" ? "This one’s drifted a little" : card.kind === "word" ? `A word you met in ${card.from}` : `From ${card.from}, to see if it stuck` }));

  const carrying = cards.filter((card) => card.kind === "carry").slice(0, 1).map((card) => ({ id: card.id, why: "You’re part way through this" }));
  // Ask about taste while there's little to go on, and never the same pair twice.
  const asking = tastes.likes.length < 3 ? mixed(cards.filter((card) => card.kind === "taste" && !age.has(card.id)), seed).slice(0, 1).map((card) => ({ id: card.id, why: "So tomorrow’s five suit you better" })) : [];

  const room = traySize - returning.length - carrying.length - asking.length;
  const likes = (card: TrayCard) => !!card.subject && tastes.likes.includes(card.subject), less = (card: TrayCard) => !!card.subject && tastes.less.includes(card.subject);
  const fresh = mixed(cards.filter((card) => card.kind === "hook" || card.kind === "quick"), seed);
  // Unseen first. When everything's been seen, the one seen longest ago comes round again.
  const order = (card: TrayCard) => (age.get(card.id) ?? -1);
  const news: TrayPick[] = [];
  let last = "";
  while (news.length < room) {
    const left = fresh.filter((card) => !news.some((one) => one.id === card.id) && !has(card.id));
    if (!left.length) break;
    const kind = left.some((card) => !less(card)) ? left.filter((card) => !less(card)) : left;
    const unseen = kind.filter((card) => !age.has(card.id)), pool = unseen.length ? unseen : [...kind].sort((a, b) => order(a) - order(b)).slice(0, 3);
    // One in every tray comes from outside what they've picked, or tastes only ever get narrower.
    const surprise = tastes.likes.length > 0 && news.length === room - 1;
    const score = (card: TrayCard) => (likes(card) ? (surprise ? -4 : 4) : 0) + (card.subject === last ? -5 : 0) + (card.kind === "hook" ? 1 : 0);
    const best = pool.reduce((top, card) => (score(card) > score(top) ? card : top));
    news.push({ id: best.id, why: age.has(best.id) ? "Worth another look" : likes(best) ? `You liked the look of ${best.subject!.toLowerCase()}` : surprise ? "Outside your usual, for a change" : `Something from ${best.subject ? best.subject.toLowerCase() : "the workshop"}` });
    last = best.subject ?? "";
  }
  // Open with something new and easy to play, tuck the returning ones in the middle, and end on the thing they were making.
  const [first, ...rest] = news;
  picked.push(...(first ? [first] : []), ...returning.slice(0, 1), ...rest.slice(0, 1), ...asking, ...returning.slice(1), ...rest.slice(1), ...carrying);
  return picked.slice(0, traySize);
}

/** The same five all day. A new day gets a new tray, and so does asking for one. */
export function todaysTray(tray: Tray, cards: readonly TrayCard[], options: { tastes: Tastes; visit: Visit; now?: number; refill?: boolean }): Tray {
  const day = dayOf(options.now ?? Date.now());
  const there = new Set(cards.map((card) => card.id));
  const same = tray.day === day && tray.cards.length > 0;
  // Something that's gone since this morning, like a machine that got retuned from the bench, counts as dealt with.
  if (same && !options.refill) {
    const gone = tray.cards.filter((card) => !there.has(card.id) && !(card.id in tray.done));
    return gone.length ? { ...tray, done: { ...tray.done, ...Object.fromEntries(gone.map((card) => [card.id, "opened" as const])) } } : tray;
  }
  const filled = tray.day === day ? tray.filled + 1 : 1;
  return { ...tray, day, filled, done: {}, cards: fillTray(cards, { tastes: options.tastes, visit: options.visit, seen: tray.seen, day, filled }) };
}
/** Somebody's just said what they like. What they've played stays, and the rest of the five is dealt again. */
export function dealAgain(tray: Tray, cards: readonly TrayCard[], options: { tastes: Tastes; visit: Visit; now?: number }): Tray {
  const day = dayOf(options.now ?? Date.now());
  if (tray.day !== day) return tray;
  const played = tray.cards.filter((card) => card.id in tray.done), filled = tray.filled + 1;
  const fresh = fillTray(cards.filter((card) => !played.some((one) => one.id === card.id)), { tastes: options.tastes, visit: options.visit, seen: tray.seen, day, filled });
  return { ...tray, filled, cards: [...played, ...fresh].slice(0, Math.max(traySize, played.length)) };
}
export function finishCard(tray: Tray, id: string, result: TrayResult): Tray {
  if (!tray.cards.some((card) => card.id === id) || (tray.done[id] && result !== "right")) return tray;
  return { ...tray, done: { ...tray.done, [id]: tray.done[id] ?? result }, seen: [...tray.seen.filter((one) => one !== id), id].slice(-300) };
}
export const nextCard = (tray: Tray) => tray.cards.findIndex((card) => !(card.id in tray.done));
export const trayLeft = (tray: Tray) => tray.cards.filter((card) => !(card.id in tray.done)).length;
