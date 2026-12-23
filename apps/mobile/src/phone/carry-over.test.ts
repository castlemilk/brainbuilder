import { createDPWorkshop, dynamicProgrammingLessons, createIntuitionState, intuitionTopics, buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import { emptyAdaptiveState, microLessons, recordMicroLesson } from "@brainbuilder/learning-model";
import { carryOver } from "./carry-over";
import { createKeep, putInPlace, type Files } from "./keep";

const nowhere: Files = { list: async () => [], read: async () => "", write: async () => {}, remove: async () => {} };
function phone(files: Record<string, unknown>) {
  const keep = createKeep(nowhere);
  putInPlace(keep, globalThis as unknown as Record<string, unknown>);
  for (const [key, value] of Object.entries(files)) keep.set(key, typeof value === "string" ? value : JSON.stringify(value));
  return keep;
}
const [lesson] = dynamicProgrammingLessons, [topic] = intuitionTopics, course = buildAlgorithmsDataStructuresCourse();
const practised = recordMicroLesson(emptyAdaptiveState(), microLessons[0].id, 0, "again");
const old = {
  "brainbuilder.native-adaptive.v1": { state: practised, custom: [], savedLessonIds: ["water-cycle"], courseProgress: { started: true, completedLessonIds: ["big-o-as-shape"] } },
  "brainbuilder.native-coding.v1": { version: 1, language: "python", drafts: { "pair-indices": { python: "print(1)" } }, bookmarks: { "pair-indices": true }, completed: { "pair-indices": { language: "python", completedAt: "2026-11-02T03:04:05.000Z" }, gone: { language: "python", completedAt: "2026-11-02T03:04:05.000Z" } } },
  "brainbuilder.native-dp.v1": { version: 1, workshops: { [lesson.id]: createDPWorkshop(lesson) }, drafts: { [`${lesson.id}:${lesson.challenges[0].id}`]: { answer: "4" } }, tracePositions: { [lesson.id]: 2 } },
  [`brainbuilder.native-intuition.v1.${topic.id}.r${topic.revision}`]: { version: 1, state: createIntuitionState(topic) },
};

it("puts what the old app saved where the pages look for it", () => {
  phone(old);
  const store = require("../../../web/src/adaptive/store") as typeof import("../../../web/src/adaptive/store");
  const practice = require("../../../web/src/practice/storage") as typeof import("../../../web/src/practice/storage");
  const { readDPWorkshop } = require("../../../web/src/dp/dp-storage") as typeof import("../../../web/src/dp/dp-storage");
  const { readEnrollment } = require("../../../web/src/paths/enrollment") as typeof import("../../../web/src/paths/enrollment");
  const keep = phone(old);
  carryOver(keep);
  expect(store.getProgress()).toEqual(practised);
  expect(store.getSavedLessons()).toEqual(["water-cycle"]);
  expect(readEnrollment(course)).toMatchObject({ notice: "", enrollment: { completedLessons: { "big-o-as-shape": true } } });
  expect(practice.readPracticeProgress()).toMatchObject({ solved: { "pair-indices": "2026-11-02T03:04:05.000Z" }, bookmarks: ["pair-indices"] });
  expect(practice.readDraft("pair-indices", "python", "")).toBe("print(1)");
  expect(readDPWorkshop(lesson)).toMatchObject({ workshop: createDPWorkshop(lesson), traceIndex: 2, drafts: { [lesson.challenges[0].id]: { answer: "4" } }, doneAt: undefined });
  expect(keep.get(`brainbuilder.intuition.v1:${topic.id}:${topic.revision}`)).toBe(JSON.stringify(createIntuitionState(topic)));
  // The old files are left alone.
  expect(keep.get("brainbuilder.native-coding.v1")).toBe(JSON.stringify(old["brainbuilder.native-coding.v1"]));
});

it("never covers something newer, and only ever does it once", () => {
  const keep = phone({ ...old, "brainbuilder.coding.draft.v1.pair-indices.python": "newer" });
  carryOver(keep);
  expect(keep.get("brainbuilder.coding.draft.v1.pair-indices.python")).toBe("newer");
  keep.remove("brainbuilder.saved-learning.v1");
  carryOver(keep);
  expect(keep.get("brainbuilder.saved-learning.v1")).toBeNull();
});

it("tries again next time if a file can't be read, and copes with nonsense", () => {
  const keep = phone({ "brainbuilder.native-coding.v1": "{half", "brainbuilder.native-dp.v1": { workshops: [], drafts: 3 }, "brainbuilder.native-adaptive.v1": { state: 4, custom: "x" } });
  expect(() => carryOver(keep)).not.toThrow();
  expect(keep.get("brainbuilder.carried-over.v1")).toBeNull();
  expect(Object.keys(keep.all()).filter((key) => !key.includes("native"))).toEqual([]);
});

it("does nothing on a new phone", () => {
  const keep = phone({});
  carryOver(keep);
  expect(Object.keys(keep.all())).toEqual(["brainbuilder.carried-over.v1"]);
});
