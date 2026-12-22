import type { AdaptiveState, MicroLesson } from "./adaptive";

export const savedLearningKey = "brainbuilder.saved-learning.v1";
export function readSavedLearning(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)))].slice(0, 500) : [];
}

/** Practice history and scheduling, deliberately separate from mastery claims. */
export function learningRecord(lessons: MicroLesson[], state: AdaptiveState, now = Date.now()) {
  const practiced = lessons.flatMap(lesson => {
    const progress = state.concepts[lesson.id];
    return progress?.attempts > 0 ? [{ lesson, progress, due: progress.dueAt <= now }] : [];
  }).sort((a, b) => Number(b.due) - Number(a.due) || a.progress.dueAt - b.progress.dueAt);
  return { practiced, dueCount: practiced.filter(item => item.due).length, completedSessions: state.completedSessions };
}
