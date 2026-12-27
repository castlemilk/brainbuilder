import { describe, expect, it } from "vitest";
import { codingProblems } from "../coding";
import { chain, type Chain, type Tree } from "./linked";
import { letters, numbers } from "./make";
import { hereProblems } from ".";

const problem = (id: string) => hereProblems.find((one) => one.id === id)!;
const solve = (id: string) => new Function(`${problem(id).solutions.javascript}; return ${problem(id).functionName};`)() as (...args: unknown[]) => unknown;
const stretches = <T>(list: ArrayLike<T> & { slice(a: number, b: number): unknown }) => { const out: { from: number; to: number }[] = []; for (let from = 0; from < list.length; from += 1) for (let to = from; to < list.length; to += 1) out.push({ from, to }); return out; };
const sum = (list: readonly number[]) => list.reduce((all, one) => all + one, 0);
const spans = (seed: number) => { const starts = numbers(seed % 8, 0, 20, seed), long = numbers(seed % 8, 1, 6, seed + 1); return starts.map((from, i) => [from, from + long[i]]); };
/** A sum that makes sense, written backwards. */
function backwards(seed: number): string[] { const out: string[] = [], picks = numbers(40, 0, 99, seed); let waiting = 0; for (const pick of picks.slice(0, 1 + (seed % 14))) { if (waiting >= 2 && pick % 2) { out.push(["+", "-", "*"][pick % 3]); waiting -= 1; } else { out.push(String((pick % 19) - 9)); waiting += 1; } } while (waiting > 1) { out.push("+"); waiting -= 1; } return out; }
/** A tree of any shape, and every one in it with everyone above it. */
function sprout(seed: number, most = 9): Tree { let root: Tree = null; for (const pick of numbers(seed % most, 0, 1023, seed)) { const fresh: Tree = { value: (pick * 7) % 1024, left: null, right: null }; if (!root) { root = fresh; continue; } let here: NonNullable<Tree> = root, turn = pick; for (;;) { const side = turn % 2 ? "left" : "right"; turn >>= 1; if (!here[side]) { here[side] = fresh; break; } here = here[side]!; } } return root; }
const above = (node: Tree, over: number[] = []): number[][] => (node ? [[...over, node.value], ...above(node.left, [...over, node.value]), ...above(node.right, [...over, node.value])] : []);
const flat = (first: Chain): number[] => (first ? [first.value, ...flat(first.next)] : []);
/** The slowest, plainest way to do each one. The quick answers have to agree with it on hundreds of small cases. */
const plainly: Record<string, { args: (seed: number) => unknown[]; answer: (...args: never[]) => unknown }> = {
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
