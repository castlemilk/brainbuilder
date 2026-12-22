import { describe, expect, it } from "vitest";
import { actOnIntuition, createIntuitionState, intuitionForLesson, intuitionSelectionAmount, intuitionSummary, intuitionSources, intuitionTopics, isIntuitionSelectionCorrect, restoreIntuitionState } from "./intuition";
import type { IntuitionState, IntuitionTopic } from "./intuition";
import { techniqueLessons, techniqueSources } from "./techniques";
import { dynamicProgrammingLessons, dynamicProgrammingSources } from "./dynamic-programming";

function answer(topic: IntuitionTopic, state: IntuitionState) {
  for (const id of topic.puzzles[state.currentPuzzle].answer) state = actOnIntuition(topic, state, { type: "toggle", id });
  return actOnIntuition(topic, state, { type: "check" });
}

describe("optional intuition boards", () => {
  it("provides three different, source-linked boards and a bounded analogy per requested topic", () => {
    expect(intuitionTopics).toHaveLength(10);
    const allSources = new Set([...techniqueSources, ...dynamicProgrammingSources, ...intuitionSources].map(source => source.id));
    for (const topic of intuitionTopics) {
      expect(topic.revision).toBeGreaterThan(0);
      for (const value of [topic.eli5, topic.bridge, topic.analogyLimit, topic.objective, topic.takeaway]) expect(value.length).toBeGreaterThan(30);
      expect(topic.puzzles.map(puzzle => puzzle.level)).toEqual(["guided", "apply", "transfer"]);
      expect(new Set(topic.puzzles.map(puzzle => puzzle.id)).size).toBe(3);
      for (const id of topic.lessonIds) expect(techniqueLessons.some(lesson => lesson.id === id)).toBe(true);
      for (const id of topic.dpLessonIds ?? []) expect(dynamicProgrammingLessons.some(lesson => lesson.id === id)).toBe(true);
      for (const id of topic.sourceIds) expect(allSources.has(id), id).toBe(true);
      for (const puzzle of topic.puzzles) {
        const ids = puzzle.board.tiles.map(tile => tile.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(puzzle.answer.length).toBeGreaterThan(0);
        expect(puzzle.answer.every(id => ids.includes(id))).toBe(true);
        if (puzzle.selection === "single") expect(puzzle.answer).toHaveLength(1);
        for (const edge of puzzle.board.edges ?? []) expect(ids.includes(edge.from) && ids.includes(edge.to)).toBe(true);
        for (const value of [puzzle.prompt, puzzle.hint, puzzle.explanation, puzzle.misconception]) expect(value.length).toBeGreaterThan(20);
      }
    }
    expect(intuitionForLesson("dp-knapsack")?.id).toBe(intuitionForLesson("technique-capacity-dp")?.id);
    expect(intuitionForLesson("made-up-imported-lesson")).toBeUndefined();
  });

  it("all 30 boards are reachable and completion remains separate from code-runner progress", () => {
    for (const topic of intuitionTopics) {
      let state = createIntuitionState(topic);
      for (let i = 0; i < topic.puzzles.length; i++) {
        state = answer(topic, state);
        expect(state.roundSolved).toBe(true);
        expect(restoreIntuitionState(topic, JSON.parse(JSON.stringify(state)))).toEqual(state);
        const before = state;
        expect(actOnIntuition(topic, state, { type: "check" })).toBe(before);
        if (i < topic.puzzles.length - 1) state = actOnIntuition(topic, state, { type: "next" });
      }
      expect(intuitionSummary(topic, state)).toEqual({ completed: 3, total: 3, complete: true, firstTry: 3, assisted: false, mistakes: 0 });
      expect(state).not.toHaveProperty("problemId");
    }
  });

  it("wrong submissions, hint, reveal, restart and remount preserve evidence and unlocking rules", () => {
    const topic = intuitionTopics[0];
    let state = createIntuitionState(topic);
    expect(actOnIntuition(topic, state, { type: "next" })).toBe(state);
    expect(actOnIntuition(topic, state, { type: "check" })).toBe(state);
    expect(actOnIntuition(topic, state, { type: "toggle", id: "unknown" })).toBe(state);
    const wrong = topic.puzzles[0].board.tiles.find(tile => !topic.puzzles[0].answer.includes(tile.id))!;
    state = actOnIntuition(topic, state, { type: "toggle", id: wrong.id });
    state = actOnIntuition(topic, state, { type: "check" });
    expect(state.firstAttemptCorrect[0]).toBe(false);
    expect(state.solved[0]).toBe(false);
    expect(state.feedback).toBe(topic.puzzles[0].misconception);
    state = actOnIntuition(topic, state, { type: "hint" });
    state = actOnIntuition(topic, state, { type: "reveal" });
    expect(state.solved[0]).toBe(false);
    expect(actOnIntuition(topic, state, { type: "next" })).toBe(state);
    state = actOnIntuition(topic, state, { type: "reset" });
    expect(state.selected).toEqual([]);
    expect(state.attempts[0]).toBe(1);
    expect(state.hintsUsed[0]).toBe(true);
    expect(state.revealed[0]).toBe(true);
    state = restoreIntuitionState(topic, state);
    state = answer(topic, state);
    expect(intuitionSummary(topic, state)).toMatchObject({ completed: 1, firstTry: 0, assisted: true, mistakes: 1 });
    state = actOnIntuition(topic, state, { type: "reset" });
    state = answer(topic, state);
    expect(intuitionSummary(topic, state).mistakes).toBe(1); // a successful replay is not a mistake
    expect(state.attempts[0]).toBe(3);
    expect(state.firstAttemptCorrect[0]).toBe(false);
    expect(state.solved[0]).toBe(true);
  });

  it("multiple selection has order-independent exact-set evaluation, no duplicates and a computed board total", () => {
    const topic = intuitionTopics.find(item => item.puzzles.some(puzzle => puzzle.metrics))!;
    const index = topic.puzzles.findIndex(puzzle => puzzle.metrics);
    const puzzle = topic.puzzles[index];
    expect(isIntuitionSelectionCorrect(puzzle, [...puzzle.answer].reverse())).toBe(true);
    expect(isIntuitionSelectionCorrect(puzzle, [...puzzle.answer, puzzle.answer[0]])).toBe(false);
    const state = { ...createIntuitionState(topic), currentPuzzle: index, selected: [...puzzle.answer] };
    expect(intuitionSelectionAmount(topic, state)).toBe(puzzle.board.tiles.filter(tile => puzzle.answer.includes(tile.id)).reduce((sum, tile) => sum + (tile.amount ?? 0), 0));
  });

  it("rejects stale, impossible and malformed saves without trusting serialized mastery", () => {
    const topic = intuitionTopics[0], fresh = createIntuitionState(topic);
    for (const saved of [null, {}, { ...fresh, revision: 0 }, { ...fresh, currentPuzzle: 2 },
      { ...fresh, selected: ["unknown"] }, { ...fresh, selected: [topic.puzzles[0].answer[0], topic.puzzles[0].answer[0]] },
      { ...fresh, solved: [true, false, false] }, { ...fresh, attempts: [1, 0, 0] },
      { ...fresh, firstAttemptCorrect: [true, null, null] }, { ...fresh, roundSolved: true },
      { ...fresh, hintsUsed: [false, true, false] }, { ...fresh, revealed: [false, false, true] },
      { ...fresh, attempts: [0, 1, 0], incorrectAttempts: [0, 1, 0], firstAttemptCorrect: [null, false, null] },
      { ...fresh, incorrectAttempts: [-1, 0, 0] }, { ...fresh, feedback: "x".repeat(12001) }]) expect(restoreIntuitionState(topic, saved)).toEqual(fresh);
  });

  it("never mutates a frozen state or gives a clean first try after a wrong answer and replay", () => {
    const topic = intuitionTopics[0];
    const state = createIntuitionState(topic);
    Object.values(state).filter(Array.isArray).forEach(Object.freeze);
    Object.freeze(state);
    const changed = actOnIntuition(topic, state, { type: "toggle", id: topic.puzzles[0].answer[0] });
    expect(changed).not.toBe(state);
    expect(state.selected).toEqual([]);
    const solved = actOnIntuition(topic, changed, { type: "check" });
    const reset = actOnIntuition(topic, solved, { type: "reset" });
    const replay = answer(topic, reset);
    expect(intuitionSummary(topic, replay).firstTry).toBe(1);
    expect(intuitionSummary(topic, replay).mistakes).toBe(0);
  });
});
