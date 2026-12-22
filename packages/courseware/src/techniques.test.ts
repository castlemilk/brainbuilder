import { describe, expect, it } from "vitest";
import { runInNewContext } from "node:vm";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { buildAlgorithmsDataStructuresCourse, findLesson, techniqueLearningPlan, techniqueLessons, techniqueProblemIds, getProblemTechniqueIds, techniqueSources, validateCourse } from "./index";

const problems = JSON.parse(readFileSync(new URL("../../learning-model/src/coding-public-catalog.json", import.meta.url), "utf8")) as { id: string }[];

describe("the coding technique curriculum", () => {
  it("covers every public exercise through an ordered, acyclic, resolvable learning path", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    expect(techniqueLessons).toHaveLength(45);
    expect(validateCourse(course)).toEqual({ valid: true, errors: [], warnings: [] });
    for (const problem of problems) {
      const plan = techniqueLearningPlan(problem.id);
      const ids = plan.map(lesson => lesson.id);
      expect(plan.length, problem.id).toBeGreaterThan(0);
      expect(new Set(ids).size, problem.id).toBe(ids.length);
      for (const lesson of plan) {
        expect(findLesson(course, lesson.id), `${problem.id}/${lesson.id}`).toBeDefined();
        for (const prerequisite of lesson.prerequisites ?? []) {
          expect(ids.indexOf(prerequisite)).toBeGreaterThanOrEqual(0);
          expect(ids.indexOf(prerequisite)).toBeLessThan(ids.indexOf(lesson.id));
        }
      }
      expect(ids).toEqual(expect.arrayContaining(getProblemTechniqueIds(problem.id)));
    }
    for (const lesson of techniqueLessons) {
      if (!techniqueProblemIds(lesson.id).length) expect(lesson.practiceNote, lesson.id).toBeTruthy();
    }
    expect(techniqueLearningPlan("missing-exercise")).toEqual([]);
  });

  it.each(techniqueLessons)("executes the checked JavaScript example for $id", lesson => {
    const code = `${lesson.javascript}\n${lesson.example.functionName}(...args)`;
    const actual = runInNewContext(code, { args: structuredClone(lesson.example.args) }, { timeout: 1000 });
    expect(JSON.parse(JSON.stringify(actual)), lesson.id).toEqual(lesson.example.expected);
  });

  it("executes every Python example and compares the actual result with the same teaching case", () => {
    const payload = techniqueLessons.map(({ id, python, example }) => ({ id, python, example }));
    const script = [
      "import json, sys", "items=json.load(sys.stdin)", "results=[]", "for item in items:",
      "    namespace={}", "    exec(item['python'], namespace)",
      "    e=item['example']", "    actual=namespace[e['functionName']](*e['args'])",
      "    results.append({'id':item['id'],'actual':actual})", "print(json.dumps(results))"
    ].join("\n");
    const result = spawnSync("python3", ["-c", script], { input: JSON.stringify(payload), encoding: "utf8", timeout: 15000 });
    expect(result.status, result.stderr).toBe(0);
    const actual = JSON.parse(result.stdout) as { id: string; actual: unknown }[];
    expect(actual).toHaveLength(45);
    for (const entry of actual) expect(entry.actual, entry.id).toEqual(techniqueLessons.find(lesson => lesson.id === entry.id)!.example.expected);
  });

  it("has answerable fresh checks, specific feedback, substantive teaching and actual source records", () => {
    const sourceIds = new Set(techniqueSources.map(source => source.id));
    for (const lesson of techniqueLessons) {
      expect(lesson.steps.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(lesson.pitfalls.length, lesson.id).toBeGreaterThanOrEqual(2);
      for (const check of [lesson.check, ...(lesson.challenges ?? [])]) {
        expect(check.options.filter(option => option.id === check.correctOptionId)).toHaveLength(1);
        expect(new Set(check.options.map(option => option.label)).size).toBe(check.options.length);
        for (const option of check.options) expect(option.feedback.trim().split(/\s+/).length, lesson.id).toBeGreaterThanOrEqual(8);
      }
      for (const id of lesson.sourceIds) expect(sourceIds.has(id), `${lesson.id}/${id}`).toBe(true);
      for (const field of [lesson.recognition, lesson.why, lesson.invariant]) expect(field.trim().split(/\s+/).length, lesson.id).toBeGreaterThanOrEqual(8);
      const compiled = findLesson(buildAlgorithmsDataStructuresCourse(), lesson.id)!;
      expect(compiled.blocks.filter(block => block.kind === "code-trace").map(block => block.language)).toEqual(["javascript", "python"]);
      expect(compiled.blocks.filter(block => block.kind === "quiz")).toHaveLength(1 + (lesson.challenges?.length ?? 0));
      if (lesson.diagram) {
        expect(compiled.blocks.find(block => block.kind === "diagram")?.data).toEqual(lesson.diagram);
        const nodes = new Set(lesson.diagram.nodes.map(node => node.id));
        expect(nodes.size).toBe(lesson.diagram.nodes.length);
        for (const edge of lesson.diagram.edges) {
          expect(nodes.has(edge.from), lesson.id).toBe(true);
          expect(nodes.has(edge.to), lesson.id).toBe(true);
        }
      }
    }
  });

  it("publishes the current complete lesson bytes and exercise mappings", () => {
    const exported = JSON.parse(readFileSync(new URL("../../../apps/web/public/learning/coding-techniques.json", import.meta.url), "utf8"));
    expect(exported.lessons.map(({ path: _path, problemIds: _problems, ...lesson }: Record<string, unknown>) => lesson)).toEqual(techniqueLessons);
    expect(exported.coverage.map((entry: { problemId: string }) => entry.problemId)).toEqual(problems.map(problem => problem.id));
    for (const entry of exported.coverage) expect(entry.lessonIds).toEqual(getProblemTechniqueIds(entry.problemId));
  });
});
