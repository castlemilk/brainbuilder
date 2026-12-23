import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import { buildLearningHome } from "@brainbuilder/learning-model";
import { expect, it } from "vitest";
import { withCustomPaths, type CustomPathRecord } from "./custom-learning";
import { readRoute } from "./routes";
import { bitePath, topicResources } from "./topic-resources";

const course = buildAlgorithmsDataStructuresCourse();
const home = buildLearningHome("alex");

it("links every topic module to its own lesson, independent of titles or catalogue order", () => {
  const ids = new Set<string>();
  for (const path of home.paths) {
    for (const module of path.modules) {
      const { lesson, bite } = topicResources(home, course, path.id, module.id);
      const id = lesson?.id ?? bite?.id;
      expect(id, module.id).toBeTruthy();
      expect(ids.has(id!), module.id).toBe(false);
      ids.add(id!);
    }
  }
  const sorting = topicResources(home, course, "algorithms-101", "sorting");
  expect(sorting.lesson?.id).toBe("bubble-sort");
  expect(sorting.lab?.id).toBe("bubble-sort-lab");
  expect(topicResources(home, course, "data-structures", "hashing").lesson?.id).toBe("hash-table-load");
});

it("retains a custom learning mode without redirecting unrelated modules to the custom lesson", () => {
  const draft: CustomPathRecord = { id: "custom-sound", kind: "topic", mode: "audio", title: "Sound", completed: [] };
  const next = withCustomPaths(home, [draft]);
  const custom = topicResources(next, course, draft.id);
  expect(custom.preferredMode).toBe("audio");
  expect(custom.bite?.id).toBe("custom-sound-bite");
  expect(topicResources(next, course, "data-structures", "trees").bite?.id).toBe("trees-bite");
  expect(topicResources(next, course, "data-structures", "unknown").bite).toBeUndefined();
});

it("round-trips lesson modes and encoded IDs, tolerating malformed links", () => {
  const previous = location.href;
  try {
    for (const mode of ["visual", "text", "audio", "interactive"] as const) {
      history.replaceState({}, "", bitePath("a/b & c", mode));
      expect(readRoute()).toEqual({ name: "feed", biteId: "a/b & c", mode });
    }
    history.replaceState({}, "", "/topics/broken%ZZ/");
    expect(readRoute()).toEqual({ name: "topic", topicId: "broken%ZZ" });
  } finally {
    history.replaceState({}, "", previous);
  }
});
