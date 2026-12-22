import { describe, expect, it } from "vitest";
import { emptyAdaptiveState, microLessons, recordMicroLesson } from "./index";
import { learningRecord, readSavedLearning } from "./learning-record";

describe("learning records", () => {
  it("has no sample progress, and does not count a scheduled zero-attempt concept", () => {
    const state = emptyAdaptiveState();
    state.concepts[microLessons[0].id] = { attempts: 0, mastery: 90, intervalDays: 1, dueAt: 0, lastPracticedAt: 0, lastScore: 1 };
    expect(learningRecord(microLessons, state, 100).practiced).toEqual([]);
  });
  it("keeps practice separate from session completion and brings due reviews first", () => {
    const now = 1_000_000;
    let state = recordMicroLesson(emptyAdaptiveState(), microLessons[0].id, 1, "confident", now);
    state = recordMicroLesson(state, microLessons[1].id, 0, "again", now);
    const record = learningRecord(microLessons, state, now + 600_001);
    expect(record.completedSessions).toBe(0);
    expect(record.dueCount).toBe(1);
    expect(record.practiced.map(item => item.lesson.id)).toEqual([microLessons[1].id, microLessons[0].id]);
  });
  it("reads only valid unique bookmark IDs", () => {
    expect(readSavedLearning(["binary-search-window", "binary-search-window", null, "../x", "Other"])).toEqual(["binary-search-window"]);
  });
});
