import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildAlgorithmsDataStructuresCourse, getTechniqueLesson, techniqueLearningPlan } from "../../courseware/src/index";
import { codingCategories, codingLabProblemIds, codingProblemForLab, codingProblems, findCodingProblem, loadEveryProblem, type CodingProblem } from "./coding";

await loadEveryProblem();

// Read the private fixture only in Node tests; application imports resolve to public JSON.
const privateCatalog = new URL("./coding-catalog.json", import.meta.url);
const hasPrivateCatalog = existsSync(privateCatalog);
const publicProblems: CodingProblem[] = JSON.parse(readFileSync(new URL("./coding-public-catalog.json", import.meta.url), "utf8"));

// A public checkout can still execute every reference solution against the visible cases.
const referenceProblems: CodingProblem[] = hasPrivateCatalog
  ? JSON.parse(readFileSync(privateCatalog, "utf8"))
  : publicProblems;

/** The page's own problems, with every case it checks. */
const hereWhole: CodingProblem[] = codingProblems.filter((problem) => problem.here).map((problem) => ({ ...problem, tests: problem.here!.cases.map((test, i) => ({ id: `${problem.id}-${i + 1}`, label: test.label, args: [...test.args], expected: test.expected, hidden: false })) }));

/** The answers people see, which are longer than the catalogue's own and do the same. */
const shownWhole: CodingProblem[] = referenceProblems.map((problem) => ({ ...problem, solutions: findCodingProblem(problem.id)!.solutions, shown: true }));

const jsRunner = `
const fs = require('node:fs');
const problem = JSON.parse(fs.readFileSync(0, 'utf8'));
const solution = new Function(problem.solutions.javascript + '; return ' + problem.functionName)();
const results = problem.tests.map(test => {
  const args = JSON.parse(JSON.stringify(test.args));
  const before = JSON.stringify(args);
  const actual = solution(...args);
  if (!problem.here?.changes && JSON.stringify(args) !== before) throw new Error('Mutated input for ' + test.id);
  return { id: test.id, actual };
});
process.stdout.write(JSON.stringify(results));
`;

const pythonRunner = `
import json, sys
problem = json.load(sys.stdin)
namespace = {}
exec(compile(problem['solutions']['python'], '<reference>', 'exec'), namespace)
solution = namespace[problem['functionName']]
results = []
for test in problem['tests']:
    args = json.loads(json.dumps(test['args']))
    before = json.dumps(args, sort_keys=True)
    actual = solution(*args)
    if not (problem.get('here') or {}).get('changes') and json.dumps(args, sort_keys=True) != before:
        raise AssertionError('Mutated input for ' + test['id'])
    results.append({'id':test['id'],'actual':actual})
json.dump(results, sys.stdout, allow_nan=False)
`;

function runReference(problem: CodingProblem, language: "javascript" | "python") {
  return JSON.parse(execFileSync(language === "javascript" ? process.execPath : (process.env.PYTHON ?? "python3"),
    language === "javascript" ? ["--input-type=commonjs", "-e", jsRunner] : ["-I", "-c", pythonRunner],
    { input: JSON.stringify(problem), timeout: 5_000, encoding: "utf8", maxBuffer: 4 * 1024 * 1024 }));
}

describe("original coding curriculum", () => {
  it("provides complete material across the algorithm families", () => {
    expect(codingProblems.length).toBeGreaterThanOrEqual(45);
    expect(new Set(codingProblems.map((problem) => problem.id)).size).toBe(codingProblems.length);
    expect(codingCategories).toEqual([...new Set(codingProblems.map((problem) => problem.category))]);
    for (const category of ["Arrays", "Strings", "Hashing", "Linked Lists", "Stacks & Queues", "Binary Trees", "Binary Search Trees", "Graphs", "Searching", "Sorting", "Recursion & Backtracking", "Dynamic Programming", "Greedy", "Heaps", "Tries", "Union Find", "Advanced"]) {
      expect(codingCategories).toContain(category);
    }
    for (const problem of codingProblems) {
      expect(["Easy", "Medium", "Hard", "Very hard"]).toContain(problem.difficulty);
      expect(problem.summary.length).toBeGreaterThan(35);
      expect(problem.prompt.length).toBeGreaterThan(100);
      expect(problem.objectives.length).toBeGreaterThanOrEqual(2);
      expect(problem.constraints.length).toBeGreaterThanOrEqual(2);
      expect(problem.hints).toHaveLength(3);
      expect(problem.explanation.length).toBeGreaterThan(350);
      expect(problem.walkthrough.length).toBeGreaterThanOrEqual(4);
      expect(problem.examples).toHaveLength(2);
      expect(problem.examples.every((example) => example.explanation.length > 50)).toBe(true);
      expect(problem.complexity.time).toMatch(/^O\(/);
      expect(problem.complexity.space).toMatch(/^O\(/);
      expect(findCodingProblem(problem.id)).toBe(problem);
    }
    expect(findCodingProblem("missing")).toBeUndefined();
  });

  it.skipIf(!hasPrivateCatalog)("matches the separately provisioned private catalog after redaction", () => {
    const expected = referenceProblems.map((problem) => ({
      ...problem,
      testCount: problem.tests.length,
      hiddenTestCount: problem.tests.filter((test) => test.hidden).length,
      tests: problem.tests.filter((test) => !test.hidden),
    }));
    expect(publicProblems).toEqual(expected);
  });

  it("ships only the published examples and valid test counts", () => {
    for (const problem of publicProblems) {
      expect(problem.tests).toHaveLength(2);
      expect(problem.tests.every((test) => !test.hidden)).toBe(true);
      expect(problem.hiddenTestCount).toBeGreaterThanOrEqual(4);
      expect(problem.testCount).toBe(problem.tests.length + problem.hiddenTestCount);
      expect(problem.examples.map((example) => ({ args: example.input, expected: example.output })))
        .toEqual(problem.tests.map((test) => ({ args: test.args, expected: test.expected })));
    }
  });

  it("covers every course unit and resolves every existing coding lab", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    const lessonIds = new Set(course.units.flatMap((unit) => unit.lessons.map((lesson) => lesson.id)));
    const coveredLessons = new Set(publicProblems.flatMap((problem) => [
      ...problem.lessonIds,
      ...techniqueLearningPlan(problem.id).map((lesson) => lesson.id),
    ]));
    // These extensions teach different APIs from the existing public runner contracts.
    const extensionLessons = new Set(["technique-red-black-insertion", "technique-segment-tree"]);
    for (const problem of publicProblems) {
      expect(problem.lessonIds.length).toBeGreaterThan(0);
      for (const lessonId of problem.lessonIds) expect(lessonIds.has(lessonId), `${problem.id} references absent lesson ${lessonId}`).toBe(true);
    }
    for (const unit of course.units) {
      expect(unit.lessons.some((lesson) => coveredLessons.has(lesson.id)), `No practice links for ${unit.id}`).toBe(true);
      for (const lesson of unit.lessons) {
        if (extensionLessons.has(lesson.id)) {
          expect(coveredLessons.has(lesson.id), `Extension must not imply an equivalent runner exercise: ${lesson.id}`).toBe(false);
          expect(getTechniqueLesson(lesson.id)?.practiceNote).toBeTruthy();
          expect(lesson.blocks.filter(block => block.kind === "quiz")).toHaveLength(3);
        } else {
          expect(coveredLessons.has(lesson.id), `No coding practice links for lesson ${lesson.id}`).toBe(true);
        }
      }
    }
    for (const lesson of course.units.flatMap((unit) => unit.lessons)) {
      for (const block of lesson.blocks) {
        if (block.kind !== "lab" || block.renderer.component !== "coding-lab") continue;
        const problem = codingProblemForLab(block.id);
        expect(problem, `No coding workspace mapped for ${block.id}`).toBeDefined();
        expect(problem?.lessonIds).toContain(lesson.id);
        const originalFunction = block.starterCode?.match(/function\s+(\w+)\(/)?.[1];
        expect(problem?.functionName).toBe(originalFunction);
      }
    }
    expect(Object.keys(codingLabProblemIds)).toHaveLength(12);
    expect(codingProblemForLab("missing")).toBeUndefined();
  });

  for (const language of ["javascript", "python"] as const) {
    describe(`${language} reference solutions in isolated processes`, () => {
      it("preserves every former course lab input/output example", () => {
        const course = buildAlgorithmsDataStructuresCourse();
        let checkedLabs = 0;
        for (const lesson of course.units.flatMap((unit) => unit.lessons)) {
          for (const block of lesson.blocks) {
            if (block.kind !== "lab" || block.renderer.component !== "coding-lab") continue;
            const problem = codingProblemForLab(block.id)!;
            const tests = (block.testCases ?? []).map((test, i) => ({ ...test, id: `${block.id}-${i}`, label: block.title, hidden: false }));
            expect(tests.length).toBeGreaterThan(0);
            expect(runReference({ ...problem, tests }, language)).toEqual(tests.map((test) => ({ id: test.id, actual: test.expected })));
            checkedLabs++;
          }
        }
        expect(checkedLabs).toBe(12);
      });

      it("shows an answer to every problem that somebody could read", () => {
        for (const problem of codingProblems) for (const line of problem.solutions[language].split("\n")) { expect(line.length, `${problem.id}: ${line}`).toBeLessThanOrEqual(100); expect(line.replace(/for \(.*?;.*?;/, "").match(/;/g)?.length ?? 0, `${problem.id}: ${line}`).toBeLessThanOrEqual(language === "python" ? 0 : 1); }
      });
      for (const problem of [...referenceProblems, ...hereWhole, ...shownWhole]) {
        it(`${problem.id}${"shown" in problem ? ", as shown," : ""} passes all ${hasPrivateCatalog ? "public and private" : "public"} cases without mutating input`, () => {
          const actual = runReference(problem, language);
          expect(actual).toEqual(problem.tests.map((test) => ({ id: test.id, actual: test.expected })));
        });
      }
    });
  }
});
