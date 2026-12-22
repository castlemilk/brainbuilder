import { moduleBiteId } from "./custom-learning";
import { findLesson, type Course } from "@brainbuilder/courseware";
import type { FeedBite, LearningHome, LearningMode } from "@brainbuilder/learning-model";

type ModuleLinks = { lab?: string } & ({ lesson: string; bite?: never } | { bite: string; lesson?: never });

// Module IDs are shared by the offline catalogue and the learning API.
// Missing content must never silently open the first unrelated lesson or lab.
const links = new Map<string, ModuleLinks>([
  ["big-o", { lesson: "big-o-as-shape" }],
  ["searching", { bite: "binary-search-bite" }],
  ["sorting", { lesson: "bubble-sort", lab: "bubble-sort-lab" }],
  ["recursion", { lesson: "recursion-to-memo", lab: "collapse-tree-lab" }],
  ["advanced-patterns", { lesson: "topological-order", lab: "topo-peel-lab" }],
  ["arrays", { lesson: "array-indexing" }],
  ["linked-lists", { lesson: "linked-list-pointers" }],
  ["trees", { bite: "trees-bite", lab: "tree-height-lab" }],
  ["graphs", { lesson: "bfs-dfs-frontiers", lab: "dijkstra-frontier-lab" }],
  ["hashing", { lesson: "hash-table-load" }],
]);

export function topicResources(home: LearningHome, course: Course, pathId: string, moduleId?: string) {
  const custom = pathId.startsWith("custom-");
  const target: ModuleLinks | undefined = custom
    ? { bite: moduleBiteId(pathId, moduleId), lab: pathId + "-lab" }
    : moduleId
      ? links.get(moduleId)
      : undefined;
  const bite = home.feed.find((item) => item.id === target?.bite);
  const lab = home.playgrounds.find((item) => item.id === target?.lab);
  const lesson = target?.lesson ? findLesson(course, target.lesson) : undefined;
  return { bite, lab, lesson, preferredMode: custom ? bite?.modes[0] : undefined };
}

export function bitePath(id: string, mode: LearningMode = "visual") {
  return `/feed?bite=${encodeURIComponent(id)}${mode === "visual" ? "" : "&mode=" + mode}`;
}

export function biteSummary(bite: FeedBite) {
  return bite.id === "trees-bite"
    ? "Trace a search from the root to see how tree height affects the number of steps."
    : bite.prompt;
}
