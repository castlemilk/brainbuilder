import { describe, expect, it } from "vitest";
import { codingProblems } from "../coding";
import { letters, numbers } from "./make";
import { hereProblems } from ".";

const problem = (id: string) => hereProblems.find((one) => one.id === id)!;
const solve = (id: string) => new Function(`${problem(id).solutions.javascript}; return ${problem(id).functionName};`)() as (...args: unknown[]) => unknown;
const stretches = <T>(list: ArrayLike<T> & { slice(a: number, b: number): unknown }) => { const out: { from: number; to: number }[] = []; for (let from = 0; from < list.length; from += 1) for (let to = from; to < list.length; to += 1) out.push({ from, to }); return out; };
const sum = (list: readonly number[]) => list.reduce((all, one) => all + one, 0);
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
};
const tidy = (value: unknown) => JSON.parse(JSON.stringify(value, (_, one) => (Object.is(one, -0) ? 0 : one)));

describe("problems the page checks itself", () => {
  it("are all in the list, each once", () => { expect(new Set(codingProblems.map((one) => one.id)).size).toBe(codingProblems.length); for (const one of hereProblems) expect(codingProblems).toContain(one); });
  it.each(hereProblems.map((one) => [one.id, one] as const))("%s agrees with the slow way, wherever it's tried", (id) => {
    expect(plainly[id], "needs a slow way to compare with").toBeTruthy();
    const quick = solve(id);
    for (let seed = 1; seed <= 400; seed += 1) { const args = plainly[id].args(seed), before = JSON.stringify(args); expect(tidy(quick(...args)), before).toEqual(tidy(plainly[id].answer(...(args as never[])))); expect(JSON.stringify(args)).toBe(before); }
  });
  it.each(hereProblems.map((one) => [one.id, one] as const))("%s covers the odd ones, and says what it wants without saying how", (_, one) => {
    expect(one.here!.cases.length).toBeGreaterThanOrEqual(7);
    expect(new Set(one.here!.cases.map((test) => test.label)).size).toBe(one.here!.cases.length);
    expect(`${one.title} ${one.ask}`).not.toMatch(/pointer|window|hash|map\b|stack|heap|binary search|dynamic|prefix|greedy|recurs|sort(ing)? first|two fingers/i);
    for (const words of [one.ask, one.prompt, one.explanation, ...one.hints, ...one.walkthrough, ...one.constraints, ...one.examples.map((example) => example.explanation)]) expect(words).not.toMatch(/—|\*\*|\[\[|`/);
  });
});
