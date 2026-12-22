import type { Who } from "../run/rules";

/** What Pip takes from a few examples: whatever they all have in common. It has no way of knowing which part mattered. */
export type Fruit = { id: number; ripe: boolean; big: boolean };
export const stall: readonly Fruit[] = [[true, true], [false, true], [true, false], [true, true], [false, false], [true, false], [false, true], [true, true]].map(([ripe, big], id) => ({ id, ripe, big }));
export function rule(shown: readonly Fruit[]) { return { ripe: shown.length && shown.every((one) => one.ripe === shown[0].ripe) ? shown[0].ripe : undefined, big: shown.length && shown.every((one) => one.big === shown[0].big) ? shown[0].big : undefined }; }
export const picks = (shown: readonly Fruit[], all = stall) => { const { ripe, big } = rule(shown); return all.filter((one) => (ripe === undefined || one.ripe === ripe) && (big === undefined || one.big === big)); };
export function verdict(shown: readonly Fruit[]): { right: boolean; text: string } {
  const took = picks(shown), left = stall.filter((one) => one.ripe && !took.includes(one)).length, hard = took.filter((one) => !one.ripe).length, { big } = rule(shown);
  if (!hard && !left) return { right: true, text: "Every ripe one, big and small. You showed Pip enough to see that size doesn’t matter." };
  if (hard) return { right: false, text: `Pip took ${hard} red ${hard === 1 ? "one" : "ones"} as well, because you showed it one.` };
  return { right: false, text: `Pip left the ${big ? "small" : "big"} ripe ones behind. You only showed it ${big ? "big" : "small"} ones, so it thought that mattered.` };
}

/** Stepping stones, with the minutes between them. */
export type Stone = "start" | "tall" | "mossy" | "round" | "flat" | "home";
export const paths: readonly [Stone, Stone, number][] = [["start", "tall", 5], ["start", "mossy", 2], ["mossy", "tall", 1], ["tall", "home", 6], ["tall", "round", 2], ["mossy", "flat", 6], ["round", "home", 1], ["flat", "home", 2]];
export const minutes = (a: Stone, b: Stone) => paths.find(([x, y]) => (x === a && y === b) || (x === b && y === a))?.[2];
export const neighbours = (at: Stone) => paths.flatMap(([a, b]) => (a === at ? [b] : b === at ? [a] : []));
export function quickest(from: Stone, to: Stone) { const best: Partial<Record<Stone, number>> = { [from]: 0 }, done = new Set<Stone>(); for (;;) { const at = (Object.keys(best) as Stone[]).filter((one) => !done.has(one)).sort((a, b) => best[a]! - best[b]!)[0]; if (!at) return best[to]!; done.add(at); for (const next of neighbours(at)) best[next] = Math.min(best[next] ?? Infinity, best[at]! + minutes(at, next)!); } }

export type StopId = "stall" | "puddle" | "stones";
export const outings: Record<Who, { stops: StopId[]; trips: number; title: string; text: string; end: string }> = {
  new: { stops: ["stall", "stones"], trips: 1, title: "Pip’s never been out before", text: "Take it to the peach stall. Tap where you want it to go.", end: "First time out, and it came home with peaches. One’s on the windowsill, to remember it by." },
  next: { stops: ["puddle", "stones"], trips: 2, title: "Pip’s already got its peaches", text: "It remembered what you showed it yesterday. Now there’s water over the road.", end: "The road’s dry and Pip knows why. There are two trips on the windowsill now." },
  month: { stops: ["stall", "puddle", "stones"], trips: 4, title: "Pip’s been waiting by the door", text: "Out you go. It could use a hand at the peach stall first.", end: "A long one, to make up for lost time. One more for the windowsill." },
};
