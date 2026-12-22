import { expect, it } from "vitest";
import { emptyAdaptiveState, recordMicroLesson } from "./adaptive";
import { microLessons } from "./micro-content";
import { readReviewQueueLocation, reviewQueue, reviewQueuePath, reviewSessionPath, reviewSessionReturn } from "./review-queue";
const now = new Date(2026, 10, 13, 12).getTime(), lessons = microLessons.slice(0, 5);
it("uses saved dated practice only and leaves records unchanged", () => {
  const state = emptyAdaptiveState(); state.studyDates = ["2026-11-12"];
  const before = structuredClone(state), queue = reviewQueue(state, lessons, { view: "queue" }, now);
  expect(queue.rows).toEqual([]); expect(queue.hasPractice).toBe(false); expect(state).toEqual(before);
});
it("partitions on the exact due instant and orders dates before library ties", () => {
  let state = recordMicroLesson(emptyAdaptiveState(), lessons[1].id, 0, "again", now - 86400000);
  state = recordMicroLesson(state, lessons[0].id, 0, "again", now - 2 * 86400000);
  state = recordMicroLesson(state, lessons[2].id, 1, "confident", now);
  state.concepts[lessons[1].id].dueAt = now;
  const queue = reviewQueue(state, [...lessons, lessons[0]], { view: "queue", size: 4 }, now);
  expect(queue.due.map(x => x.lesson.id)).toEqual([lessons[0].id, lessons[1].id]); expect(queue.upcoming.map(x => x.lesson.id)).toEqual([lessons[2].id]); expect(queue.batch).toHaveLength(2);
  expect(reviewQueue(state, lessons, { view: "queue" }, now - 1).due).toHaveLength(1);
});
it("filters subjects, caps exact batches and preserves unavailable records", () => {
  let state = emptyAdaptiveState(); for (const lesson of lessons) state = recordMicroLesson(state, lesson.id, 0, "again", now - 86400000);
  state = recordMicroLesson(state, "missing-material", 0, "again", now - 86400000);
  const before = structuredClone(state);
  for (const size of [1, 2, 4] as const) expect(reviewQueue(state, lessons, { view: "queue", size }, now).batch).toHaveLength(size);
  const queue = reviewQueue(state, lessons, { view: "queue", subject: "Science" }, now); expect(queue.rows.every(x => x.lesson.subject === "Science")).toBe(true); expect(queue.unavailable).toBe(1); expect(state).toEqual(before);
});
it("keeps early successful spacing and moves a difficult early attempt sooner", () => {
  const initial = recordMicroLesson(emptyAdaptiveState(), lessons[0].id, 1, "confident", now), dueAt = initial.concepts[lessons[0].id].dueAt;
  const early = recordMicroLesson(initial, lessons[0].id, 1, "confident", now + 60000);
  expect(early.concepts[lessons[0].id].dueAt).toBe(dueAt); expect(early.concepts[lessons[0].id].attempts).toBe(2);
  const retry = recordMicroLesson(early, lessons[0].id, 0, "again", now + 120000);
  expect(retry.concepts[lessons[0].id].dueAt).toBeLessThan(dueAt);
  expect(reviewQueue(retry, lessons, { view: "queue", filter: "upcoming" }, now + 120000).rows).toHaveLength(1);
  expect(reviewQueue(retry, lessons, { view: "queue" }, retry.concepts[lessons[0].id].dueAt).rows).toHaveLength(1);
});
it("retains queue context through detail, spacing and canonical session returns", () => {
  const location = { view: "queue", filter: "upcoming", subject: "A & B", size: 4, limit: 18, idea: "idea/id" } as const;
  const path = reviewQueuePath(location), url = new URL(path, "http://local"); expect(readReviewQueueLocation(url.pathname, url.search)).toEqual(location);
  const session = new URL(reviewSessionPath(["a", "b"], location), "http://local"); expect(session.searchParams.getAll("idea")).toEqual(["a", "b"]); expect(reviewSessionReturn(session.search)).toBe(path);
  expect(reviewSessionReturn("?reviewReturn=https://other/reviews")).toBeUndefined(); expect(reviewSessionReturn("?reviewReturn=//other/reviews")).toBeUndefined();
});
it("recovers malformed route values and exposes missing ideas honestly", () => {
  expect(readReviewQueueLocation("/reviews/idea/%bad", "?size=99&limit=-1&filter=bad")).toMatchObject({ idea: "unavailable", size: 2, limit: 6, filter: "due" });
  expect(reviewQueue(emptyAdaptiveState(), lessons, { view: "queue", idea: lessons[0].id }, now).detail).toBeUndefined();
});
