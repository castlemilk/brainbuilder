import { describe, expect, it } from "vitest";
import { codingProblems } from "../coding";
import { chain, type Chain, type Tree } from "./linked";
import { slowSets } from "./sets/slow";
import { above, flat, spans, sprout, stretches, sum, type Slow } from "./slow";
import { letters, numbers } from "./make";
import { hereProblems, loadEveryProblem } from ".";

await loadEveryProblem();

const problem = (id: string) => hereProblems.find((one) => one.id === id)!;
const solve = (id: string) => new Function(`${problem(id).solutions.javascript}; return ${problem(id).functionName};`)() as (...args: unknown[]) => unknown;
/** A sum that makes sense, written backwards. */
function backwards(seed: number): string[] { const out: string[] = [], picks = numbers(40, 0, 99, seed); let waiting = 0; for (const pick of picks.slice(0, 1 + (seed % 14))) { if (waiting >= 2 && pick % 2) { out.push(["+", "-", "*"][pick % 3]); waiting -= 1; } else { out.push(String((pick % 19) - 9)); waiting += 1; } } while (waiting > 1) { out.push("+"); waiting -= 1; } return out; }
/** The slowest, plainest way to do each one. The quick answers have to agree with it on hundreds of small cases. */
const plainly: Slow = {
  ...slowSets,
  "stretch-totals": { args: (seed) => [numbers(seed % 9, -3, 3, seed), (seed % 7) - 3], answer: (values: number[], target: number) => stretches(values).filter(({ from, to }) => sum(values.slice(from, to + 1)) === target).length },
  "three-that-cancel": { args: (seed) => [numbers(seed % 9, -4, 4, seed)], answer: (values: number[]) => { const found = new Map<string, number[]>(); values.forEach((a, i) => values.forEach((b, j) => values.forEach((c, k) => { if (i < j && j < k && a + b + c === 0) { const three = [a, b, c].sort((x, y) => x - y); found.set(three.join(), three); } }))); return [...found.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]); } },
  "widest-tank": { args: (seed) => [numbers(seed % 9, 0, 9, seed)], answer: (heights: number[]) => Math.max(0, ...stretches(heights).map(({ from, to }) => Math.min(heights[from], heights[to]) * (to - from))) },
  "zeroes-last": { args: (seed) => [numbers(seed % 9, -1, 1, seed)], answer: (values: number[]) => [...values.filter(Boolean), ...values.filter((one) => !one)] },
  "best-days": { args: (seed) => [numbers(1 + (seed % 9), -9, 9, seed), 1 + (seed % (1 + (seed % 9)))], answer: (takings: number[], days: number) => Math.max(...stretches(takings).filter(({ from, to }) => to - from + 1 === days).map(({ from, to }) => sum(takings.slice(from, to + 1)))) },
  "shortest-enough": { args: (seed) => [numbers(seed % 9, 1, 9, seed), 1 + (seed % 25)], answer: (values: number[], target: number) => { const good = stretches(values).filter(({ from, to }) => sum(values.slice(from, to + 1)) >= target).map(({ from, to }) => to - from + 1); return good.length ? Math.min(...good) : 0; } },
  "all-one-letter": { args: (seed) => [letters(seed % 9, "ABC", seed), seed % 3], answer: (text: string, changes: number) => Math.max(0, ...stretches(text).filter(({ from, to }) => { const piece = [...text.slice(from, to + 1)]; return piece.length - Math.max(...piece.map((letter) => piece.filter((one) => one === letter).length)) <= changes; }).map(({ from, to }) => to - from + 1)) },
  "smallest-cover": { args: (seed) => [letters(seed % 9, "abc", seed), letters(1 + (seed % 3), "abc", seed + 5)], answer: (text: string, wanted: string) => stretches(text).map(({ from, to }) => text.slice(from, to + 1)).filter((piece) => [...new Set(wanted)].every((letter) => [...piece].filter((one) => one === letter).length >= [...wanted].filter((one) => one === letter).length)).reduce((best, piece) => (!best || piece.length < best.length ? piece : best), "") },
  "backwards-sums": { args: (seed) => [backwards(seed)], answer: (tokens: string[]) => { const list = [...tokens]; while (list.length > 1) { const at = list.findIndex((one) => /^[-+*/]$/.test(one)), a = Number(list[at - 2]), b = Number(list[at - 1]), sign = list[at]; list.splice(at - 2, 3, String(sign === "+" ? a + b : sign === "-" ? a - b : sign === "*" ? a * b : Math.trunc(a / b))); } return Number(list[0]); } },
  "biggest-poster": { args: (seed) => [numbers(seed % 9, 0, 7, seed)], answer: (heights: number[]) => Math.max(0, ...stretches(heights).map(({ from, to }) => Math.min(...heights.slice(from, to + 1)) * (to - from + 1))) },
  "smallest-boat": { args: (seed) => [numbers(1 + (seed % 7), 1, 9, seed), 1 + (seed % (1 + (seed % 7)))], answer: (parcels: number[], days: number) => { for (let limit = Math.max(...parcels); ; limit += 1) { let used = 1, load = 0; for (const one of parcels) { if (load + one > limit) { used += 1; load = 0; } load += one; } if (used <= days) return limit; } } },
  "join-bookings": { args: (seed) => [spans(seed)], answer: (list: number[][]) => { const taken = (at: number) => list.some(([from, to]) => from <= at && at < to), out: number[][] = []; for (let at = 0; at < 40; at += 1) if (taken(at)) { if (out.length && out[out.length - 1][1] === at) out[out.length - 1][1] = at + 1; else out.push([at, at + 1]); } return out; } },
  "drop-from-end": { args: (seed) => [chain(numbers(1 + (seed % 8), -9, 9, seed)), 1 + (seed % (1 + (seed % 8)))], answer: (first: Chain, place: number) => { const values = flat(first); values.splice(values.length - place, 1); return chain(values); } },
  "longest-way": { args: (seed) => [sprout(seed)], answer: (root: Tree) => { const ways = above(root); let best = 0; for (const a of ways) for (const b of ways) { let same = 0; while (same < a.length && a[same] === b[same]) same += 1; best = Math.max(best, a.length + b.length - 2 * same); } return best; } },
  "shared-boss": { args: (seed) => { const root = sprout(2 + (seed % 7) + 9 * seed), all = above(root).map((one) => one.at(-1)!); return [root, all[seed % all.length], all[(seed + 1) % all.length]]; }, answer: (root: Tree, first: number, second: number) => { const ways = above(root), over = (value: number) => ways.find((one) => one.at(-1) === value)!; return over(first).filter((one) => over(second).includes(one)).at(-1); } },
  "tree-rows": { args: (seed) => [sprout(seed)], answer: (root: Tree) => { const rows: number[][] = []; for (const one of above(root)) (rows[one.length - 1] ??= []).push(one.at(-1)!); return rows; } },
  "most-common": { args: (seed) => { const values = numbers(1 + (seed % 9), -3, 3, seed); return [values, 1 + (seed % new Set(values).size)]; }, answer: (values: number[], k: number) => { const often = (value: number) => values.filter((one) => one === value).length; return [...new Set(values)].sort((a, b) => often(b) - often(a) || a - b).slice(0, k); } },
  "running-middle": { args: (seed) => [numbers(seed % 9, -9, 9, seed)], answer: (values: number[]) => values.map((_, i) => { const sorted = values.slice(0, i + 1).sort((a, b) => a - b), half = i >> 1; return i % 2 ? (sorted[half] + sorted[half + 1]) / 2 : sorted[half]; }) },
  "damp-spreads": { args: (seed) => { const wide = 1 + (seed % 4), all = numbers(wide * (seed % 5), 0, 5, seed).map((one) => [1, 1, 1, 0, 2, 1][one]); return [Array.from({ length: seed % 5 }, (_, i) => all.slice(i * wide, (i + 1) * wide))]; }, answer: (wall: number[][]) => { let now = wall.map((row) => [...row]), days = 0; for (;;) { if (!now.flat().includes(1)) return days; const next = now.map((row, r) => row.map((one, c) => (one === 1 && [now[r - 1]?.[c], now[r + 1]?.[c], row[c - 1], row[c + 1]].includes(2) ? 2 : one))); if (JSON.stringify(next) === JSON.stringify(now)) return -1; now = next; days += 1; } } },
  "two-teams": { args: (seed) => { const people = 1 + (seed % 7), ends = numbers(2 * (seed % 8), 0, people - 1, seed); return [people, Array.from({ length: seed % 8 }, (_, i) => [ends[2 * i], ends[2 * i + 1]]).filter(([a, b]) => a !== b)]; }, answer: (people: number, rows: number[][]) => Array.from({ length: 2 ** people }, (_, i) => i).some((split) => rows.every(([a, b]) => ((split >> a) & 1) !== ((split >> b) & 1))) },
  "every-topping": { args: (seed) => [[...new Set(numbers(seed % 6, -9, 9, seed))]], answer: (toppings: number[]) => Array.from({ length: 2 ** toppings.length }, (_, i) => toppings.filter((_, at) => !((i >> (toppings.length - 1 - at)) & 1))) },
  "word-in-grid": { args: (seed) => { const wide = 1 + (seed % 3); return [Array.from({ length: 1 + (seed % 4) }, (_, i) => letters(wide, "abc", seed * 5 + i)), letters(1 + (seed % 5), "abc", seed + 11)]; }, answer: (grid: string[], word: string) => { let ways = grid.flatMap((row, r) => [...row].map((_, c) => [[r, c]])).filter(([[r, c]]) => grid[r][c] === word[0]); for (const letter of word.slice(1)) ways = ways.flatMap((way) => grid.flatMap((row, r) => [...row].map((_, c) => [r, c])).filter(([r, c]) => grid[r][c] === letter && Math.abs(r - way.at(-1)![0]) + Math.abs(c - way.at(-1)![1]) === 1 && !way.some(([a, b]) => a === r && b === c)).map((square) => [...way, square])); return ways.length > 0; } },
  "no-two-neighbours": { args: (seed) => [numbers(seed % 10, 0, 12, seed)], answer: (takings: number[]) => Math.max(...Array.from({ length: 2 ** takings.length }, (_, i) => (i & (i >> 1) ? 0 : sum(takings.filter((_, at) => (i >> at) & 1))))) },
  "longest-climb": { args: (seed) => [numbers(seed % 9, -5, 5, seed)], answer: (heights: number[]) => Math.max(...Array.from({ length: 2 ** heights.length }, (_, i) => { const kept = heights.filter((_, at) => (i >> at) & 1); return kept.every((one, at) => !at || one > kept[at - 1]) ? kept.length : 0; })) },
  "equal-split": { args: (seed) => [numbers(seed % 9, 1, 9, seed)], answer: (weights: number[]) => Array.from({ length: 2 ** weights.length }, (_, i) => i).some((split) => 2 * sum(weights.filter((_, at) => (split >> at) & 1)) === sum(weights)) },
  "one-trade": { args: (seed) => [numbers(seed % 9, 0, 20, seed)], answer: (prices: number[]) => Math.max(0, ...stretches(prices).map(({ from, to }) => prices[to] - prices[from])) },
  "fewest-jumps": { args: (seed) => { const springs = numbers(1 + (seed % 9), 0, 4, seed); return [springs.map((one, i) => (i % 2 ? one : Math.max(1, one)) || (springs[i - 1] >= 2 ? 0 : 1))]; }, answer: (springs: number[]) => { const from = (i: number): number => (i >= springs.length - 1 ? 0 : 1 + Math.min(Infinity, ...Array.from({ length: springs[i] }, (_, far) => from(i + far + 1)))); return from(0); } },
  "rooms-needed": { args: (seed) => [spans(seed)], answer: (list: number[][]) => Math.max(0, ...Array.from({ length: 40 }, (_, at) => list.filter(([from, to]) => from <= at && at < to).length)) },
};
const tidy = (value: unknown) => JSON.parse(JSON.stringify(value, (_, one) => (Object.is(one, -0) ? 0 : one)));

describe("problems the page checks itself", () => {
  it("are all in the list, each once", () => { expect(new Set(codingProblems.map((one) => one.id)).size).toBe(codingProblems.length); for (const one of hereProblems) expect(codingProblems).toContain(one); });
  it.each(hereProblems.map((one) => [one.id, one] as const))("%s agrees with the slow way, wherever it's tried", (id) => {
    expect(plainly[id], "needs a slow way to compare with").toBeTruthy();
    const quick = solve(id);
    for (let seed = 1; seed <= 400; seed += 1) { const args = plainly[id].args(seed), before = JSON.stringify(args); const plain = tidy(plainly[id].answer(...(args as never[]))); expect(tidy(quick(...args)), before).toEqual(plain); if (!problem(id).here!.changes) expect(JSON.stringify(args)).toBe(before); }
  });
  it.each(hereProblems.map((one) => [one.id, one] as const))("%s covers the odd ones, and says what it wants without saying how", (_, one) => {
    expect(one.here!.cases.length).toBeGreaterThanOrEqual(7);
    expect(new Set(one.here!.cases.map((test) => test.label)).size).toBe(one.here!.cases.length);
    expect(`${one.title} ${one.ask}`).not.toMatch(/pointer|window|hash|map\b|stack|heap|binary search|dynamic|prefix|greedy|recurs|sort(ing)? first|two fingers/i);
    for (const words of [one.ask, one.prompt, one.explanation, ...one.hints, ...one.walkthrough, ...one.constraints, ...one.examples.map((example) => example.explanation)]) expect(words).not.toMatch(/—|\*\*|\[\[|`/);
  });
});
