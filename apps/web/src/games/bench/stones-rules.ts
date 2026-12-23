/** Stepping stones, with the minutes between them. */
export type Stone = "start" | "tall" | "mossy" | "round" | "flat" | "home";
export const paths: readonly [Stone, Stone, number][] = [["start", "tall", 5], ["start", "mossy", 2], ["mossy", "tall", 1], ["tall", "home", 6], ["tall", "round", 2], ["mossy", "flat", 6], ["round", "home", 1], ["flat", "home", 2]];
export const minutes = (a: Stone, b: Stone) => paths.find(([x, y]) => (x === a && y === b) || (x === b && y === a))?.[2];
export const neighbours = (at: Stone) => paths.flatMap(([a, b]) => (a === at ? [b] : b === at ? [a] : []));
export function quickest(from: Stone, to: Stone) { const best: Partial<Record<Stone, number>> = { [from]: 0 }, done = new Set<Stone>(); for (;;) { const at = (Object.keys(best) as Stone[]).filter((one) => !done.has(one)).sort((a, b) => best[a]! - best[b]!)[0]; if (!at) return best[to]!; done.add(at); for (const next of neighbours(at)) best[next] = Math.min(best[next] ?? Infinity, best[at]! + minutes(at, next)!); } }
