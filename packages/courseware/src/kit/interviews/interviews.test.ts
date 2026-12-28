import { casesHere, findCodingProblem, loadEveryProblem } from "@brainbuilder/learning-model";
import { describe, expect, it } from "vitest";
import { algorithmLesson } from "../algorithms";
import { affords } from "./lessons-start";
import { partnerSteps, runsFrom } from "./lessons-hash";
import { tankSteps, writeSteps } from "./lessons-pointers";
import { squeezeSteps } from "./lessons-window";
import { bestFew, halves } from "./lessons-heap";
import { addressOf, countLetters, groundwork, halvings, joinedSteps } from "./lessons-basics";
import { bestTo, endingAt } from "./lessons-build";
import { dampDays } from "./lessons-graphs";
import { biggestFirst, hopSteps } from "./lessons-greedy";
import { choosing } from "./lessons-trying";
import { gapSteps, turnSteps } from "./lessons-links";
import { wayUp } from "./lessons-trees";
import { runningTotals, stretchSteps } from "./lessons-totals";
import { codingInterviews, costs, patternIds, patternOfProblem, patterns, recaps, talks, unseen } from ".";

await loadEveryProblem();

/** Older pages use their own letters. This is the same cost in the ones used here. */
const older: Readonly<Record<string, string>> = { "middle-link": "O(n)", "cycle-entry": "O(n)", "kth-largest": "O(n log k)", "merge-streams": "O(n log k)", "count-islands": "O(n)", "damp-spreads": "O(n)", "word-in-grid": "O(n × 3ᴸ)", "fewest-coins": "O(n × m)", "word-segmentation": "O(n × m)", "edit-distance": "O(n × m)" };
describe("the approaches", () => {
  it("each lead to a lesson here, lessons to do first, and problems that can be checked and talked about", () => {
    for (const one of patterns) {
      expect(codingInterviews.lessons.some((lesson) => lesson.id === one.lesson), one.lesson).toBe(true);
      for (const id of one.first) expect(algorithmLesson(id), id).toBeDefined();
      for (const id of one.problems) { const problem = findCodingProblem(id); expect(problem, id).toBeDefined(); expect(casesHere(problem!)?.cases.length, id).toBeGreaterThanOrEqual(6); expect(talks[id], id).toBeDefined(); }
    }
    expect(Object.keys(talks).filter((id) => !patternOfProblem(id))).toEqual([]);
    const all = patterns.flatMap((one) => one.problems); expect(new Set(all).size).toBe(all.length);
  });
  it("say the same cost as the problem's own page", () => {
    for (const [id, talk] of Object.entries(talks)) {
      const time = older[id] ?? findCodingProblem(id)!.complexity.time;
      if (id === "anagram-groups") continue; // Its page gives both ways, by word and by letter.
      expect(time.replace(/m \+ n|n \+ m|q/, "n").replace("log(n + 1)", "log n").startsWith(talk.time), `${id}: ${time} and ${talk.time}`).toBe(true);
      expect(costs.indexOf(talk.slow.time), id).toBeGreaterThanOrEqual(costs.indexOf(talk.time));
      expect(talk.asks.length).toBeGreaterThanOrEqual(3); expect(talk.plan.length).toBeGreaterThanOrEqual(3);
      for (const step of talk.plan) expect(step).not.toMatch(/[`*]|—/);
    }
  });
});

describe("questions with nothing to say what they're about", () => {
  it("never name an approach, and cover every one of them", () => {
    expect(new Set(unseen.map((one) => one.id)).size).toBe(unseen.length);
    for (const one of unseen) {
      for (const ask of [one.ask, one.twist?.ask ?? ""]) expect(ask).not.toMatch(/hash|\bmap\b|pointer|window|prefix|running total|binary search|stack|\bheap|linked list|greedy|recursion/i);
      expect(one.tempting.map(([id]) => id)).not.toContain(one.fits); expect(new Set(one.tempting.map(([id]) => id)).size).toBe(one.tempting.length);
      if (one.twist) expect(one.twist.fits, `${one.id}: a twist that changes nothing`).not.toBe(one.fits);
    }
    for (const one of patterns) expect(unseen.filter((question) => question.fits === one.id).length, one.id).toBeGreaterThanOrEqual(3);
  });
});

it("says the night before what each lesson says, for every approach", () => {
  for (const id of patternIds) { const { hear, cost, careful } = recaps[id]; expect(cost, id).toMatch(/O\(|boxes/); for (const line of [hear, careful]) expect(line.length, `${id}: ${line}`).toBeLessThanOrEqual(130); }
});
it("the basics go somewhere, each once", () => {
  expect(new Set(groundwork.map((one) => one.lesson)).size).toBe(groundwork.length);
  for (const one of groundwork) expect(one.course === "here" ? codingInterviews.lessons.some(({ id }) => id === one.lesson) : algorithmLesson(one.lesson), one.lesson).toBeTruthy();
});
describe("numbers the lessons quote", () => {
  it("rules out what won't fit in a second", () => {
    expect([10, 20, 100, 400, 5000, 100_000, 1_000_000].map((size) => affords(size).at(-1))).toEqual(["O(2ⁿ)", "O(2ⁿ)", "O(n³)", "O(n³)", "O(n²)", "O(n log n)", "O(n log n)"]);
  });
  it("runs everything it draws", () => {
    expect(runsFrom([9, 4, 7, 3, 8, 5]).filter((one) => one.starts).map((one) => one.run)).toEqual([[7, 8, 9], [3, 4, 5]]);
    expect(partnerSteps([8, 3, 11, 6], 14).map((step) => [step.need, step.found])).toEqual([[6, undefined], [11, undefined], [3, 1]]);
    expect(turnSteps(["a", "b", "c"]).at(-1)!.links).toEqual([{ from: "b", to: "a", mark: "good" }, { from: "c", to: "b", mark: "good" }]);
    expect(gapSteps(5, 2).at(-1)).toEqual({ front: 5, back: 3 });
    expect(wayUp({ v: "a", l: { v: "b", l: { v: "c" }, r: { v: "d" } } }).at(-1)).toEqual({ id: "a", left: 2, right: 0, up: 3, best: 2 });
    expect(bestFew([6, 2, 9, 4, 7, 1], 3).at(-1)).toEqual({ value: 1, kept: [6, 7, 9], out: 1 });
    expect(halves([5, 2, 8, 9]).map((one) => one.middle)).toEqual([5, 3.5, 5, 6.5]);
    expect([0, 3].map(addressOf)).toEqual([800, 824]); expect([1, 16, 1000, 1024, 1_000_000].map(halvings)).toEqual([0, 4, 9, 10, 19]); expect(joinedSteps(100_000)).toBeGreaterThan(1_000_000_000); expect(countLetters("banana").at(-1)).toEqual({ b: 1, a: 3, n: 2 });
    expect(dampDays([[2, 1, 1, 1], [1, 0, 1, 1], [1, 1, 1, 2]]).at(-1)).toEqual([[0, 1, 2, 2], [1, -2, 2, 1], [2, 2, 1, 0]]);
    expect(choosing(3).filter((one) => one.way.length === 3).map((one) => one.way)).toEqual(["yyy", "yyn", "yny", "ynn", "nyy", "nyn", "nny", "nnn"]);
    expect(bestTo([7, 2, 3, 9, 1])).toEqual([7, 7, 10, 16, 16]); expect(endingAt([5, 2, 8, 6, 3, 6])).toEqual([1, 1, 2, 2, 2, 3]);
    expect(hopSteps([3, 1, 4, 1, 1, 2, 1, 0]).map((step) => [step.from, step.to])).toEqual([[0, 0], [1, 3], [4, 6], [7, 7]]); expect(biggestFirst([1, 3, 4], 6)).toEqual([4, 1, 1]);
    expect(tankSteps([2, 7, 4, 6, 3]).map((step) => step.holds)).toEqual([8, 9, 12, 4]);
    expect(writeSteps([0, 5, 0, 0, 8, 2]).at(-1)!.list).toEqual([5, 8, 2, 0, 0, 0]);
    expect(squeezeSteps([2, 3, 1, 2, 4, 3], 7).at(-1)!.best).toBe(2);
    expect(runningTotals([4, 0, 7, 2, 5, 1])).toEqual([0, 4, 4, 11, 13, 18, 19]);
    expect(stretchSteps([2, 1, -1, 3], 3).map((step) => [step.sum, step.want, step.hits])).toEqual([[2, -1, 0], [3, 0, 1], [2, -1, 0], [5, 2, 2]]);
  });
});
