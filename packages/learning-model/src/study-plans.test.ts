import { describe, expect, it } from "vitest";
import { emptyAdaptiveState, recordMicroLesson } from "./adaptive";
import { microLessons } from "./micro-content";
import { planSessionPath, readStudyPlanLocation, resolvePlanIdeas, studyPlan, studyPlanPath } from "./study-plans";

describe("study planning", () => {
  const now = new Date(2026, 10, 13, 12).getTime(), lessons = microLessons.slice(0, 5);
  it("offers bounded real queues without writing practice", () => {
    const state = emptyAdaptiveState(), before = structuredClone(state);
    for (const [minutes, count] of [[2, 1], [5, 2], [10, 4]] as const) expect(studyPlan(state, lessons, { view: "plan", minutes }, now).queue).toHaveLength(count);
    expect(state).toEqual(before); expect(studyPlan(state, [], { view: "plan" }, now).queue).toEqual([]);
  });
  it("orders earlier due reviews, new ideas and least recent practices with factual reasons", () => {
    let state = recordMicroLesson(emptyAdaptiveState(), lessons[1].id, 0, "again", now - 86400000);
    state = recordMicroLesson(state, lessons[2].id, 1, "confident", now);
    state = recordMicroLesson(state, lessons[3].id, 0, "again", now - 2 * 86400000);
    state = recordMicroLesson(state, lessons[4].id, 1, "confident", now - 1000);
    const rows = studyPlan(state, lessons, { view: "recommendations" }, now).recommendations;
    expect(rows.map(row => row.lesson.id)).toEqual([lessons[3].id, lessons[1].id, lessons[0].id, lessons[4].id, lessons[2].id]);
    expect(rows.map(row => row.label)).toEqual(["Ready for review", "Ready for review", "New to your record", "Practiced before", "Practiced before"]);
    expect(rows[0].attempts).toBe(1);
  });
  it("filters exact subjects and retains a selected first idea without duplicates", () => {
    const state = emptyAdaptiveState();
    const plan = studyPlan(state, [...lessons, lessons[0]], { view: "plan", anchor: lessons[4].id, minutes: 10 }, now);
    expect(plan.queue[0].lesson.id).toBe(lessons[4].id); expect(new Set(plan.queue.map(x => x.lesson.id)).size).toBe(4);
    const filtered = studyPlan(state, lessons, { view: "plan", subject: lessons[0].subject }, now);
    expect(filtered.queue.every(x => x.lesson.subject === lessons[0].subject)).toBe(true);
    expect(studyPlan(state, lessons, { view: "plan", subject: "missing", anchor: lessons[0].id }, now)).toMatchObject({ queue: [], missingAnchor: true });
  });
  it("preserves ordered preview IDs through session URL and excludes unavailable IDs", () => {
    const ids = [lessons[2].id, lessons[0].id, lessons[2].id];
    const url = new URL(planSessionPath(ids), "http://local");
    expect(resolvePlanIdeas(url.searchParams.getAll("idea"), lessons).map(x => x.id)).toEqual([lessons[2].id, lessons[0].id]);
    expect(resolvePlanIdeas(["missing", lessons[0].id], lessons)).toEqual([lessons[0]]);
  });
  it("round trips view, budget, subject, first choice, detail and expanded list", () => {
    const expected = { view: "plan", minutes: 10, subject: "A & B", anchor: "chosen/id", idea: "idea/id", limit: 18 } as const;
    const url = new URL(studyPlanPath(expected), "http://local");
    expect(readStudyPlanLocation(url.pathname, url.search)).toEqual(expected);
    expect(readStudyPlanLocation("/recommendations/%broken", "?minutes=99&limit=-2")).toMatchObject({ view: "recommendations", minutes: 5, limit: 6, idea: "unavailable" });
  });
});
