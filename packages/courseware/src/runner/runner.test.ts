import { codingProblems, loadEveryProblem } from "@brainbuilder/learning-model";
import { describe, expect, it } from "vitest";
import { run, same } from "./index";

await loadEveryProblem();

const answers = codingProblems.map((problem) => [problem.id, problem] as const);
describe.each(["javascript", "python"] as const)("running %s", (language) => {
  it.each(answers)("gets every example right with the worked answer to %s", (_, problem) => {
    for (const test of problem.tests) {
      const trace = run(language, problem.solutions[language], { name: problem.functionName, args: test.args });
      expect(trace.trouble).toBeUndefined();
      expect(same(trace.result, test.expected), `${JSON.stringify(trace.result)} for ${JSON.stringify(test.expected)}`).toBe(true);
      expect(trace.steps.length).toBeGreaterThan(1);
    }
  });
});
