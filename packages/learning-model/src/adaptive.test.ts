import { describe, expect, it } from "vitest";
import { emptyAdaptiveState, isGameCorrect, parseLearningMaterial, readAdaptiveState, recommendLessons, recordMicroLesson, sessionLength } from "./adaptive";
import { microLessons } from "./micro-content";
const now = new Date("2026-09-07T12:00:00Z").getTime();
describe("adaptive microlearning", () => {
  it("validates every authored lesson and its accepted game answers", () => {
    expect(parseLearningMaterial(JSON.stringify({ lessons: microLessons }))).toEqual(microLessons);
    for (const lesson of microLessons) for (const game of lesson.games) {
      const answer = game.kind === "choice" ? game.answer : game.kind === "order" ? game.items : Object.fromEntries(game.pairs.map(p => [p.term, p.meaning]));
      expect(isGameCorrect(game, answer)).toBe(true);
      expect(isGameCorrect(game, game.kind === "choice" ? (game.answer + 1) % game.options.length : game.kind === "order" ? [...game.items].reverse() : {})).toBe(false);
    }
  });
  it("prioritizes due review, then new ideas, and explains each choice", () => {
    const state = recordMicroLesson(emptyAdaptiveState(), microLessons[1].id, 1, "confident", now);
    expect(recommendLessons(microLessons, state, "All subjects", now)[0].lesson.id).toBe(microLessons[0].id);
    const due = state.concepts[microLessons[1].id].dueAt;
    expect(recommendLessons(microLessons, state, "All subjects", due)[0]).toMatchObject({ lesson: { id: microLessons[1].id }, reason: "Ready for a spaced review" });
    expect(recommendLessons(microLessons, state, "History", now)).toHaveLength(1);
    expect(recommendLessons([], state)).toEqual([]);
  });
  it("shortens spacing after a miss and uses confidence without overriding accuracy", () => {
    const state = recordMicroLesson(emptyAdaptiveState(), "test", 1, "confident", now);
    const success = recordMicroLesson(state, "test", 1, "confident", now + 86400000);
    expect(success.concepts.test.intervalDays).toBeGreaterThan(state.concepts.test.intervalDays);
    expect(recordMicroLesson(success, "test", 0, "confident", now).concepts.test.dueAt).toBe(now + 600000);
    expect(recordMicroLesson(success, "test", 1, "again", now).concepts.test.intervalDays).toBe(0);
  });
  it("does not award XP for replays before review is due", () => {
    const first = recordMicroLesson(emptyAdaptiveState(), "test", 1, "okay", now);
    const replay = recordMicroLesson(first, "test", 1, "confident", now + 1000);
    expect(replay.xp).toBe(first.xp);
    expect(replay.concepts.test.mastery).toBe(first.concepts.test.mastery);
    expect(replay.concepts.test.dueAt).toBe(first.concepts.test.dueAt);
    expect(replay.concepts.test.intervalDays).toBe(first.concepts.test.intervalDays);
    expect(replay.studyDates).toHaveLength(1);
    expect(Object.keys(replay.concepts)).toEqual(["test"]);
  });
  it("bounds session lengths and rejects invalid scores", () => {
    expect([2, 5, 10].map(sessionLength)).toEqual([1, 2, 4]);
    for (const score of [NaN, Infinity, -1, 2]) expect(() => recordMicroLesson(emptyAdaptiveState(), "test", score, "okay", now)).toThrow();
  });
  it("rejects malformed packs without accepting partial content", () => {
    const pack = () => structuredClone(microLessons[0]);
    expect(() => parseLearningMaterial("not json")).toThrow(/valid lesson JSON/);
    expect(() => parseLearningMaterial(JSON.stringify({ lessons: [pack(), pack()] }))).toThrow(/unique/);
    const bad = pack(); if (bad.games[0].kind === "choice") bad.games[0].answer = 8;
    expect(() => parseLearningMaterial(JSON.stringify({ lessons: [bad] }))).toThrow(/answers/);
    const repeated = pack(); if (repeated.games[2].kind === "order") repeated.games[2].items = ["same", "same"];
    expect(() => parseLearningMaterial(JSON.stringify({ lessons: [repeated] }))).toThrow();
    expect(() => parseLearningMaterial(JSON.stringify({ lessons: [{ ...pack(), games: [pack().games[0], pack().games[0], pack().games[0]] }] }))).toThrow(/one choice/);
  });
  it("rejects IDs that collide with prototype properties", () => {
    expect(() => parseLearningMaterial(JSON.stringify({ lessons: [{ ...microLessons[0], id: "constructor" }] }))).toThrow();
  });
  it("accepts fenced JSON but strips unknown fields", () => {
    const lesson = { ...microLessons[0], unsafe: "extra" };
    expect(parseLearningMaterial('```json\n' + JSON.stringify({ lessons: [lesson] }) + '\n```')[0]).not.toHaveProperty("unsafe");
  });
  it("recovers corrupt stored state without NaN progress", () => {
    expect(readAdaptiveState(null)).toEqual(emptyAdaptiveState());
    expect(readAdaptiveState({ version: 1, concepts: { broken: { mastery: NaN } }, xp: Infinity, studyDates: [null, "bad"], completedSessions: -3 })).toEqual(emptyAdaptiveState());
  });
});
