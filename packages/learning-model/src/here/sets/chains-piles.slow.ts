import { chain, type Chain } from "../linked";
import { letters, numbers } from "../make";
import { flat, stretches, type Slow } from "../slow";

/** A number as a chain of digits, ones first, and back again. */
const digits = (value: number) => chain([...String(value)].reverse().map(Number));
const asNumber = (first: Chain) => Number(flat(first).reverse().join(""));
/** Calls that make sense: “before” only names an act that’s there, and never the one that’s moving. */
function showCalls(seed: number): (string | number)[][] {
  const calls: (string | number)[][] = [], there = new Set<number>();
  for (const pick of numbers(seed % 12, 0, 9999, seed)) {
    const act = 1 + (pick % 5), others = [...there].filter((one) => one !== act), name = ["first", "last", "before", "before", "out"][(pick >> 4) % 5];
    if (name === "before" && !others.length) continue;
    calls.push(name === "before" ? [name, act, others[(pick >> 7) % others.length]] : [name, act]);
    if (name === "out") there.delete(act); else there.add(act);
  }
  return calls;
}

export const plainly: Slow = {
  "one-of-each": { args: (seed) => [chain(numbers(seed % 9, -3, 3, seed).sort((a, b) => a - b))], answer: (first: Chain) => chain([...new Set(flat(first))]) },
  "running-order": { args: (seed) => [showCalls(seed)], answer: (calls: [string, number, number?][]) => { let list: number[] = []; for (const [name, act, other] of calls) { list = list.filter((one) => one !== act); if (name === "first") list = [act, ...list]; if (name === "last") list = [...list, act]; if (name === "before") list = list.flatMap((one) => (one === other ? [act, one] : [one])); } return list; } },
  "add-digit-chains": { args: (seed) => [digits(numbers(1, 0, 1200, seed)[0]), digits(numbers(1, 0, seed % 2 ? 99 : 99_999, seed + 1)[0])], answer: (first: Chain, second: Chain) => digits(asNumber(first) + asNumber(second)) },
  "two-stories-one-ending": { args: (seed) => { const size = 1 + (seed % 9), picks = numbers(size, 0, 999, seed), turn = (at: number) => (at === -1 || seed % 2 ? at : size - 1 - at), next = picks.map((pick, i) => (i + 1 < size && pick % 5 ? i + 1 + (pick % (size - i - 1)) : -1)), list = next.map((_, i) => turn(next[turn(i)])); return [list, picks[0] % size, (picks.at(-1)! + 1) % size]; }, answer: (next: number[], first: number, second: number) => { const path = (from: number): number[] => (from === -1 ? [] : [from, ...path(next[from])]); return path(first).find((page) => path(second).includes(page)) ?? -1; } },
  "join-two-queues": { args: (seed) => [0, 1].map((extra) => chain(numbers((seed >> (extra * 3)) % 7, -5, 5, seed + extra).sort((a, b) => a - b))), answer: (first: Chain, second: Chain) => chain([...flat(first), ...flat(second)].sort((a, b) => a - b)) },
  "shift-the-rota": { args: (seed) => [chain(numbers(seed % 7, 0, 9, seed)), (seed % 31) - 15], answer: (first: Chain, places: number) => { const list = flat(first); for (let i = 0; i < Math.abs(places) && list.length; i += 1) if (places > 0) list.unshift(list.pop()!); else list.push(list.shift()!); return chain(list); } },
  "light-right-heavy": { args: (seed) => [chain(numbers(seed % 9, -3, 3, seed)), (seed % 9) - 4], answer: (first: Chain, target: number) => { const list = flat(first); return chain([...list.filter((one) => one < target), ...list.filter((one) => one === target), ...list.filter((one) => one > target)]); } },
  "same-from-either-end": { args: (seed) => { const half = numbers(seed % 5, 0, 2, seed), all = [...half, ...(seed % 3 ? [seed % 4] : []), ...[...half].reverse()]; if (seed % 2 && all.length) all[(seed >> 2) % all.length] = seed % 3; return [chain(all)]; }, answer: (first: Chain) => flat(first).join() === flat(first).reverse().join() },
  "lace-from-both-ends": { args: (seed) => [chain(numbers(seed % 11, 0, 9, seed))], answer: (first: Chain) => { const list = flat(first), out: number[] = []; while (list.length) out.push(out.length % 2 ? list.pop()! : list.shift()!); return chain(out); } },
  "swap-with-your-neighbour": { args: (seed) => [chain(numbers(seed % 9, 0, 9, seed))], answer: (first: Chain) => { const list = flat(first); return chain(list.map((one, i) => list[i ^ 1] ?? one)); } },
  "who-sees-the-sea": { args: (seed) => [numbers(seed % 9, 1, 6, seed), seed % 2 ? "left" : "right"], answer: (heights: number[], side: string) => heights.flatMap((height, i) => ((side === "left" ? heights.slice(0, i) : heights.slice(i + 1)).every((one) => one < height) ? [i] : [])) },
  "number-candles": { args: (seed) => [letters(1 + (seed % 8), "01234", seed), seed % (1 + (seed % 8))], answer: (digits: string, cuts: number) => { let ways = [digits]; for (let i = 0; i < cuts; i += 1) ways = ways.flatMap((one) => [...one].map((_, at) => one.slice(0, at) + one.slice(at + 1))); return ways.reduce((best, one) => (one > best ? one : best)); } },
  "plates-in-order": { args: (seed) => [numbers(seed % 9, 1, 9, seed)], answer: (plates: number[]) => [...plates].sort((a, b) => b - a) },
  "goats-on-a-bridge": { args: (seed) => [numbers(seed % 10, 0, 11, seed).map((one) => (one < 6 ? one - 6 : one - 5))], answer: (goats: number[]) => { const left = [...goats]; for (;;) { const at = left.findIndex((one, i) => one > 0 && left[i + 1] < 0); if (at < 0) return left; const sum = left[at] + left[at + 1]; left.splice(at, 2, ...(sum > 0 ? [left[at]] : sum < 0 ? [left[at + 1]] : [])); } } },
  "tidy-folder-path": { args: (seed) => [(seed % 2 ? "/" : "") + numbers(1 + (seed % 8), 0, 9, seed).map((pick) => ["a", "b", "c", "..", "..", "..", ".", "", "...", "d"][pick]).join("/") || "."], answer: (path: string) => { const top = path[0] === "/"; let list = path.split("/").filter((one) => one && one !== "."); for (;;) { const at = list.findIndex((one, i) => one === ".." && (i ? list[i - 1] !== ".." : top)); if (at < 0) break; list = list.filter((_, i) => i !== at && i !== at - 1); } return (top ? "/" : "") + list.join("/") || "."; } },
  "biggest-clear-plot": { args: (seed) => { const wide = 1 + (seed % 5), squares = numbers(wide * (seed % 6), 0, 9, seed); return [Array.from({ length: seed % 6 }, (_, row) => squares.slice(row * wide, row * wide + wide).map((one) => (one < 3 ? 1 : 0)))]; }, answer: (land: number[][]) => { let best = 0; for (const down of stretches(land)) for (const across of stretches(land[0])) if (land.slice(down.from, down.to + 1).every((row) => row.slice(across.from, across.to + 1).every((one) => one === 0))) best = Math.max(best, (down.to - down.from + 1) * (across.to - across.from + 1)); return best; } },
};
