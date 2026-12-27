import { casesHere, findCodingProblem } from "@brainbuilder/learning-model";
import { describe, expect, it } from "vitest";
import { algorithmLesson } from "../algorithms";
import { affords } from "./lessons-start";
import { partnerSteps, runsFrom } from "./lessons-hash";
import { tankSteps, writeSteps } from "./lessons-pointers";
import { squeezeSteps } from "./lessons-window";
import { runningTotals, stretchSteps } from "./lessons-totals";
import { codingInterviews, costs, patternOfProblem, patterns, talks, unseen } from ".";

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
      const { time } = findCodingProblem(id)!.complexity;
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
      for (const ask of [one.ask, one.twist?.ask ?? ""]) expect(ask).not.toMatch(/hash|\bmap\b|pointer|window|prefix|running total|binary search|stack|\bheap|greedy|recursion/i);
      expect(one.tempting.map(([id]) => id)).not.toContain(one.fits); expect(new Set(one.tempting.map(([id]) => id)).size).toBe(one.tempting.length);
      if (one.twist) expect(one.twist.fits, `${one.id}: a twist that changes nothing`).not.toBe(one.fits);
    }
    for (const one of patterns) expect(unseen.filter((question) => question.fits === one.id).length, one.id).toBeGreaterThanOrEqual(3);
  });
});

describe("numbers the lessons quote", () => {
  it("rules out what won't fit in a second", () => {
    expect([10, 20, 100, 400, 5000, 100_000, 1_000_000].map((size) => affords(size).at(-1))).toEqual(["O(2ⁿ)", "O(2ⁿ)", "O(n³)", "O(n³)", "O(n²)", "O(n log n)", "O(n log n)"]);
  });
  it("runs everything it draws", () => {
    expect(runsFrom([9, 4, 7, 3, 8, 5]).filter((one) => one.starts).map((one) => one.run)).toEqual([[7, 8, 9], [3, 4, 5]]);
    expect(partnerSteps([8, 3, 11, 6], 14).map((step) => [step.need, step.found])).toEqual([[6, undefined], [11, undefined], [3, 1]]);
    expect(tankSteps([2, 7, 4, 6, 3]).map((step) => step.holds)).toEqual([8, 9, 12, 4]);
    expect(writeSteps([0, 5, 0, 0, 8, 2]).at(-1)!.list).toEqual([5, 8, 2, 0, 0, 0]);
    expect(squeezeSteps([2, 3, 1, 2, 4, 3], 7).at(-1)!.best).toBe(2);
    expect(runningTotals([4, 0, 7, 2, 5, 1])).toEqual([0, 4, 4, 11, 13, 18, 19]);
    expect(stretchSteps([2, 1, -1, 3], 3).map((step) => [step.sum, step.want, step.hits])).toEqual([[2, -1, 0], [3, 0, 1], [2, -1, 0], [5, 2, 2]]);
  });
});
