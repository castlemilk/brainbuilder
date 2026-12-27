import { casesHere, codingProblems, loadEveryProblem } from "@brainbuilder/learning-model";
import { describe, expect, it } from "vitest";
import { answersIn, loadEveryAnswer } from "../answers";
import { languages, run, same, type Language } from "../runner";
import { checkHere, jumble, piecesOf, programOf, shuffled, worthJumbling } from ".";

await Promise.all([loadEveryProblem(), loadEveryAnswer()]);

const names = Object.fromEntries(codingProblems.map((problem) => [problem.id, problem.functionName]));
const answer = (id: string, language: Language) => (language === "javascript" || language === "python" ? codingProblems.find((one) => one.id === id)!.solutions[language] : answersIn(language, names)[id].answer);

describe.each(languages)("lines in %s", (language) => {
  it("takes every answer apart and puts it back so that it still works", () => {
    for (const problem of codingProblems) {
      const code = answer(problem.id, language), again = programOf(language, piecesOf(language, code));
      for (const test of problem.tests) { const { result, trouble } = run(language, again, { name: problem.functionName, args: test.args }, { quiet: true }); expect(trouble, `${problem.id}\n${again}`).toBeUndefined(); expect(same(result, test.expected), problem.id).toBe(true); }
      const { above, loose, below } = jumble(language, code);
      expect(loose.length).toBeLessThanOrEqual(8);
      expect(programOf(language, [...above, ...loose, ...below])).toBe(again);
      const mixed = shuffled(loose, problem.id); expect([...mixed].sort((a, b) => a.id - b.id)).toEqual(loose); if (new Set(loose.map((one) => one.text)).size > 1) expect(mixed.map((one) => one.text)).not.toEqual(loose.map((one) => one.text));
    }
    expect(codingProblems.filter((problem) => !worthJumbling(language, answer(problem.id, language))).length, "too short to jumble").toBeLessThanOrEqual(6);
  });
});

const here = codingProblems.filter((problem) => casesHere(problem)).map((problem) => ({ ...problem, here: casesHere(problem) }));
describe.each(languages)("checking in the page, in %s", (language) => {
  it.each(here.map((problem) => [problem.id, problem] as const))("passes a good answer to %s", (id, problem) => {
    const good = answer(id, language), result = checkHere({ language, code: good, name: problem.functionName, answer: good, ...problem.here! });
    expect(result.cases.filter((one) => !one.right)).toEqual([]); expect(result.passed).toBe(true); if (problem.here!.big) expect(result.big).toMatchObject({ right: true, times: 1 });
  });
});
describe("a slow answer", () => {
  const slow: Record<string, string> = {
    "stretch-totals": "function countStretches(values, target) { let count = 0; for (let i = 0; i < values.length; i++) { let total = 0; for (let j = i; j < values.length; j++) { total += values[j]; if (total === target) count++; } } return count; }",
    "three-that-cancel": "function threeThatCancel(values) { const list = [...values].sort((a, b) => a - b), out = [], seen = new Set(); for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) for (let k = j + 1; k < list.length; k++) if (list[i] + list[j] + list[k] === 0) { const key = [list[i], list[j], list[k]].join(); if (!seen.has(key)) { seen.add(key); out.push([list[i], list[j], list[k]]); } } return out; }",
    "widest-tank": "function biggestTank(h) { let best = 0; for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) best = Math.max(best, Math.min(h[i], h[j]) * (j - i)); return best; }",
    "best-days": "function bestDays(takings, days) { let best = -Infinity; for (let i = 0; i + days <= takings.length; i++) { let total = 0; for (let j = i; j < i + days; j++) total += takings[j]; best = Math.max(best, total); } return best; }",
    "shortest-enough": "function shortestEnough(v, target) { let best = Infinity; for (let i = 0; i < v.length; i++) { let total = 0; for (let j = i; j < v.length; j++) { total += v[j]; if (total >= target) { best = Math.min(best, j - i + 1); break; } } } return best === Infinity ? 0 : best; }",
    "zeroes-last": "function zeroesLast(values) { const list = [...values]; for (let i = 0; i < list.length; i++) for (let j = 0; j + 1 < list.length; j++) if (list[j] === 0) [list[j], list[j + 1]] = [list[j + 1], list[j]]; return list; }",
  };
  it.each(Object.entries(slow))("is right on the small cases of %s, and told it's slow on the big one", (id, code) => {
    const problem = codingProblems.find((one) => one.id === id)!, result = checkHere({ language: "javascript", code, name: problem.functionName, answer: problem.solutions.javascript, ...problem.here! });
    expect(result.cases.filter((one) => !one.right)).toEqual([]); expect(result.passed).toBe(false); expect(result.big).toMatchObject({ right: false, slow: true }); expect(result.big!.times).toBeGreaterThanOrEqual(14);
  });
  it("stops at code that can't be read, and shows what a wrong answer gave", () => {
    const problem = codingProblems.find((one) => one.id === "best-days")!, check = (code: string) => checkHere({ language: "javascript", code, name: "bestDays", answer: problem.solutions.javascript, ...problem.here! });
    expect(check("function bestDays(takings, days) {").cases).toHaveLength(1);
    const wrong = check("function bestDays(takings, days) { return 0; }"); expect(wrong.cases).toHaveLength(8); expect(wrong.cases[0]).toMatchObject({ right: false, result: 0, expected: 16 }); expect(wrong.big).toBeUndefined();
  });
});
