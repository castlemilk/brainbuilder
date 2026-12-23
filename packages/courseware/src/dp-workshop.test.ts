import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { dynamicProgrammingLessons, plainDPLessons, plainWorkshops, dynamicProgrammingSources, dynamicProgrammingStages, dpLearningPathForProblem } from "./dynamic-programming";
import { advanceDPChallenge, createDPWorkshop, dpWorkshopComplete, dpWorkshopSummary, restoreDPWorkshop, revealDPSolution, selectDPChallenge, submitDPChallenge, useDPHint } from "./dp-workshop";
import type { DPBoard, DPChallenge } from "./dp-types";

const answerFor = (challenge: DPChallenge) => challenge.kind === "choice" ? { choice: challenge.correctOptionId } : Object.fromEntries(challenge.fields.map(field => [field.id, String(field.expected)]));
const publicProblems = JSON.parse(readFileSync(new URL("../../learning-model/src/coding-public-catalog.json", import.meta.url), "utf8")) as { id: string }[];

describe("DP curriculum and progressive workshop rules", () => {
  it("orders sixteen substantive lessons across four stages and covers every existing DP exercise", () => {
    expect(dynamicProgrammingLessons).toHaveLength(16);
    expect(dynamicProgrammingStages).toHaveLength(4);
    const preceding = new Set<string>();
    const ids = new Set<string>();
    for (const lesson of dynamicProgrammingLessons) {
      expect(ids.has(lesson.id)).toBe(false); ids.add(lesson.id);
      expect(lesson.prerequisites.every(id => preceding.has(id))).toBe(true);
      preceding.add(lesson.id);
      for (const field of ["recognition", "stateMeaning", "recurrence", "baseCases", "evaluationOrder", "why", "invariant"] as const) expect(lesson[field].length, `${lesson.id}:${field}`).toBeGreaterThan(30);
      expect(lesson.trace.length).toBeGreaterThanOrEqual(4);
      expect(lesson.challenges.map(challenge => challenge.level)).toEqual(["guided", "apply", "transfer"]);
      expect(lesson.pitfalls.length).toBeGreaterThanOrEqual(2);
      expect(lesson.sourceIds.every(id => dynamicProgrammingSources.some(source => source.id === id))).toBe(true);
      expect(lesson.practiceProblemIds.every(id => publicProblems.some(problem => problem.id === id))).toBe(true);
      for (const challenge of lesson.challenges) {
        expect(ids.has(challenge.id)).toBe(false); ids.add(challenge.id);
        expect(challenge.context.length).toBeGreaterThan(0);
        expect(challenge.hints.length).toBeGreaterThanOrEqual(2);
        expect(challenge.solution.length).toBeGreaterThanOrEqual(2);
        expect(challenge.successFeedback.trim().length).toBeGreaterThan(20);
        if (challenge.kind === "cells") {
          expect(challenge.fields.length).toBeGreaterThan(0);
          expect(new Set(challenge.fields.map(field => field.id)).size).toBe(challenge.fields.length);
          expect(challenge.fields.every(field => Number.isSafeInteger(field.expected) && field.feedback.length > 20)).toBe(true);
        } else {
          expect(new Set(challenge.options.map(option => option.id)).size).toBe(challenge.options.length);
          expect(challenge.options.length).toBeGreaterThanOrEqual(3);
          expect(challenge.options.filter(option => option.id === challenge.correctOptionId)).toHaveLength(1);
          expect(challenge.options.every(option => option.feedback.length > 20)).toBe(true);
        }
      }
    }
    for (const stage of dynamicProgrammingStages) expect(dynamicProgrammingLessons.filter(lesson => lesson.stage === stage.id)).toHaveLength(4);
    for (const id of ["fibonacci-value", "maximum-subarray", "fewest-coins", "obstacle-paths", "zero-one-knapsack", "word-segmentation", "common-subsequence", "edit-distance"]) expect(dpLearningPathForProblem(id).length, id).toBeGreaterThan(0);
    expect(dpLearningPathForProblem("missing")).toEqual([]);
  });

  it("exposes dimensionally valid labelled boards with bounded update/dependency cells", () => {
    const boards: DPBoard[] = dynamicProgrammingLessons.flatMap(lesson => [...lesson.trace.map(step => step.board), ...lesson.challenges.flatMap(challenge => challenge.board ? [challenge.board] : [])]);
    for (const board of boards) {
      expect(board.caption.length).toBeGreaterThan(10);
      expect(board.rowLabels.length).toBe(board.cells.length);
      expect(board.cells.every(row => row.length === board.columnLabels.length)).toBe(true);
      expect(board.cells.flat().every(value => value === null || typeof value === "string" || Number.isFinite(value))).toBe(true);
      for (const [row, column] of [...board.activeCells ?? [], ...board.dependencyCells ?? []]) {
        expect(row).toBeGreaterThanOrEqual(0); expect(row).toBeLessThan(board.rowLabels.length);
        expect(column).toBeGreaterThanOrEqual(0); expect(column).toBeLessThan(board.columnLabels.length);
      }
    }
  });

  for (const lesson of dynamicProgrammingLessons) {
    it(`${lesson.id} executes its JavaScript teaching example without mutating arguments`, () => {
      const args = structuredClone(lesson.example.args), before = JSON.stringify(args);
      const result = runInNewContext(`${lesson.javascript}; ${lesson.example.functionName}(...args)`, { args }, { timeout: 1000 });
      expect(JSON.parse(JSON.stringify(result))).toEqual(lesson.example.expected);
      expect(JSON.stringify(args)).toBe(before);
    });
    it(`${lesson.id} requires every ordered fresh challenge, preserving first attempts`, () => {
      let state = createDPWorkshop(lesson);
      expect(advanceDPChallenge(lesson, state)).toBe(state);
      expect(selectDPChallenge(lesson, state, 2)).toBe(state);
      expect(dpWorkshopComplete(lesson, state)).toBe(false);
      for (let index = 0; index < lesson.challenges.length; index++) {
        const challenge = lesson.challenges[index]!;
        expect(state.currentChallenge).toBe(index);
        state = submitDPChallenge(lesson, state, answerFor(challenge));
        expect(state.evidence[challenge.id]?.passed).toBe(true);
        expect(submitDPChallenge(lesson, state, answerFor(challenge))).toBe(state);
        state = advanceDPChallenge(lesson, state);
      }
      expect(dpWorkshopComplete(lesson, state)).toBe(true);
      expect(dpWorkshopSummary(lesson, state)).toMatchObject({ completed: 3, total: 3, firstAttemptCorrect: 3, assisted: 0, attempts: 3 });
      expect(restoreDPWorkshop(lesson, JSON.parse(JSON.stringify(state)))).toEqual(state);
    });
  }

  it("executes all Python teaching examples in an isolated process", () => {
    const payload = dynamicProgrammingLessons.map(lesson => ({ id: lesson.id, code: lesson.python, ...lesson.example }));
    const script = "import sys,json\npayload=json.load(sys.stdin)\nfor item in payload:\n ns={}\n exec(item['code'],ns)\n args=item['args']\n before=json.dumps(args,sort_keys=True)\n actual=ns[item['functionName']](*args)\n assert actual==item['expected'], (item['id'],actual,item['expected'])\n assert json.dumps(args,sort_keys=True)==before,item['id']\nprint('16 Python examples passed')";
    const run = spawnSync(process.env.PYTHON ?? "python3", ["-I", "-c", script], { input: JSON.stringify(payload), encoding: "utf8", timeout: 10000 });
    expect(run.status, run.stderr || run.stdout).toBe(0);
  });

  it("wrong answers, hints, reveal, resume and retries preserve honest assistance evidence", () => {
    const lesson = dynamicProgrammingLessons[0]!, challenge = lesson.challenges[0]!;
    let state = createDPWorkshop(lesson);
    const wrong = challenge.kind === "choice" ? { choice: challenge.options.find(option => option.id !== challenge.correctOptionId)!.id } : Object.fromEntries(challenge.fields.map(field => [field.id, String(field.expected + 1)]));
    state = submitDPChallenge(lesson, state, wrong);
    expect(state.evidence[challenge.id]).toMatchObject({ passed: false, attempts: 1, firstAttemptCorrect: false });
    expect(state.evidence[challenge.id]?.feedback.length).toBeGreaterThan(30);
    state = useDPHint(lesson, state); state = revealDPSolution(lesson, state);
    expect(dpWorkshopComplete(lesson, state)).toBe(false);
    expect(advanceDPChallenge(lesson, state)).toBe(state);
    state = restoreDPWorkshop(lesson, JSON.parse(JSON.stringify(state)));
    state = submitDPChallenge(lesson, state, answerFor(challenge));
    expect(state.evidence[challenge.id]).toMatchObject({ passed: true, attempts: 2, firstAttemptCorrect: false, hintsUsed: 1, revealed: true });
    expect(dpWorkshopSummary(lesson, state)).toMatchObject({ completed: 1, assisted: 1, firstAttemptCorrect: 0 });
    expect(restoreDPWorkshop({ ...lesson, revision: lesson.revision + 1 }, state).evidence[challenge.id]?.passed).toBe(false);
  });

  it("incomplete, malformed and nonfinite numeric input never consumes an attempt or passes", () => {
    const lesson = dynamicProgrammingLessons.find(item => item.challenges.some(challenge => challenge.kind === "cells"))!;
    let state = createDPWorkshop(lesson);
    while (lesson.challenges[state.currentChallenge]?.kind !== "cells") {
      state = submitDPChallenge(lesson, state, answerFor(lesson.challenges[state.currentChallenge]!));
      state = advanceDPChallenge(lesson, state);
    }
    const challenge = lesson.challenges[state.currentChallenge]!;
    if (challenge.kind !== "cells") throw new Error("Expected number fields");
    for (const value of ["", "NaN", "Infinity", "2.5", "3abc", "9007199254740993"]) {
      const next = submitDPChallenge(lesson, state, Object.fromEntries(challenge.fields.map(field => [field.id, value])));
      expect(next.evidence[challenge.id]).toMatchObject({ attempts: 0, passed: false, firstAttemptCorrect: null });
    }
  });
});

describe("the workshops in everyday words", () => {
  it.each(dynamicProgrammingLessons)("keeps the reviewed answers and scoring: $id", (reviewed) => {
    const plain = plainDPLessons.find((lesson) => lesson.id === reviewed.id)!, words = plainWorkshops[reviewed.id];
    expect(words.steps).toHaveLength(reviewed.trace.length);
    expect([words.box, words.start, words.fill, words.order, words.why].every(Boolean)).toBe(true);
    expect(plain.trace.map((step) => step.board.cells)).toEqual(reviewed.trace.map((step) => step.board.cells));
    let state = createDPWorkshop(plain);
    plain.challenges.forEach((challenge, i) => {
      const original = reviewed.challenges[i];
      expect(challenge.id).toBe(original.id);
      const said = [challenge.title, challenge.prompt, challenge.successFeedback, ...challenge.context, ...challenge.hints, ...challenge.solution, ...(challenge.kind === "choice" ? challenge.options.flatMap((option) => [option.label, option.feedback]) : [challenge.incorrectFeedback, ...challenge.fields.map((field) => field.label)])];
      expect(said.filter((text) => !text?.trim())).toEqual([]);
      expect(challenge.hints).toHaveLength(original.hints.length);
      const answer = original.kind === "choice" ? { choice: original.correctOptionId } : Object.fromEntries(original.fields.map((field) => [field.id, String(field.expected)]));
      state = submitDPChallenge(plain, state, answer);
      expect(state.evidence[challenge.id]).toMatchObject({ passed: true, firstAttemptCorrect: true });
      if (i < plain.challenges.length - 1) state = advanceDPChallenge(plain, state);
    });
  });
});
