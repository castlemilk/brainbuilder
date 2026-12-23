import { algorithmWords } from "../courses/algorithm-words";
import type { KitCourse, KitLesson, PictureId } from "../types";
import { wordsIn } from "../check";
import { termsIn } from "../words";
import { arrayLessons } from "./arrays";
import { chainLessons } from "./chains";
import { growthLessons } from "./growth";
import { hashingLessons } from "./hashing";
import { searchingLessons } from "./searching";
import { choosingLessons } from "./choosing";
import { dynamicLessons } from "./dynamic";
import { greedyLessons } from "./greedy";
import { graphLessons } from "./graphs";
import { rangeLessons } from "./ranges";
import { heapLessons } from "./heaps";
import { sortingLessons } from "./sorting";
import { treeLessons } from "./trees";
import { tryingLessons } from "./trying";
import { stackLessons } from "./stacks";

export const algorithmsId = "algorithms-data-structures";
/** Lessons from the algorithms course, rebuilt from the kit. They keep the ids they had, so links and progress still work. */
export const algorithmLessons: readonly KitLesson[] = [...arrayLessons, ...chainLessons, ...growthLessons, ...hashingLessons, ...stackLessons, ...searchingLessons, ...sortingLessons, ...treeLessons, ...heapLessons, ...graphLessons, ...tryingLessons, ...greedyLessons, ...rangeLessons, ...dynamicLessons, ...choosingLessons];
const byId = new Map(algorithmLessons.map((lesson) => [lesson.id, lesson]));
export const algorithmLesson = (id: string) => byId.get(id);

/**
 * The way through. The course grew a unit at a time, so one topic could be in three places. Here each topic is in one,
 * from the plain idea to the harder versions of it.
 */
export type Chapter = { id: string; title: string; promise: string; part: string; lessons: readonly string[] };
export const algorithmChapters: readonly Chapter[] = [
  { id: "growth", title: "How work grows", promise: "Tell which way will still be quick when there’s a lot more of it.", part: "scale", lessons: ["big-o-as-shape", "loops-and-growth", "complexity-tradeoffs", "problem-reading"] },
  { id: "arrays", title: "Rows of things", promise: "Walk a list once and come away with the answer.", part: "columns", lessons: ["array-indexing", "two-pointers", "technique-sequence-cursors", "challenge-merge-arrays", "technique-modular-reversal", "technique-prefix-suffix", "sliding-window"] },
  { id: "hashing", title: "Straight to the drawer", promise: "Find, count and match things without looking through them.", part: "drawers", lessons: ["hash-table-load", "technique-hash-membership", "challenge-two-sum", "technique-frequency-signatures", "technique-distinct-window"] },
  { id: "stacks", title: "Piles and queues", promise: "Know who’s next, and why the order you keep things in matters.", part: "stack", lessons: ["stack-queue-contracts", "technique-stack-nesting", "technique-monotonic-stack", "technique-two-stack-queue", "technique-augmented-stack"] },
  { id: "chains", title: "Chains", promise: "Relink a chain without dropping any of it.", part: "loop", lessons: ["linked-list-pointers", "technique-linked-rewiring", "technique-fast-slow", "technique-floyd-entry", "technique-lru-recency"] },
  { id: "searching", title: "Searching", promise: "Throw away half of what’s left with every look.", part: "columns", lessons: ["linear-search", "binary-search-invariants", "binary-search-code", "jump-search", "technique-lower-bound", "technique-rotated-search"] },
  { id: "sorting", title: "Sorting", promise: "Put things in order, and pick the way that suits them.", part: "columns", lessons: ["sorting-invariants", "bubble-sort", "challenge-bubble-impl", "merge-sort", "quick-sort", "selection-partition", "technique-sorting-partition", "choose-sort"] },
  { id: "trees", title: "Trees", promise: "Store things so that every step down rules out a branch.", part: "tree", lessons: ["tree-traversal", "tree-traversals", "technique-tree-recursion", "technique-tree-visit-order", "bst-insert", "technique-bst-search-insert", "technique-bst-ancestor-bounds", "tree-rotations", "technique-bst-rotations", "technique-red-black-insertion", "technique-trie-prefix"] },
  { id: "heaps", title: "Always the smallest first", promise: "Keep the most urgent thing on top, however fast they arrive.", part: "tree", lessons: ["heap-invariants", "technique-heap-top-k", "technique-heap-streams"] },
  { id: "graphs", title: "Networks", promise: "Find your way through anything with places and links.", part: "network", lessons: ["graph-representations", "bfs-dfs-frontiers", "graph-bfs-dfs", "technique-graph-frontiers", "technique-dfs-bfs-choice", "technique-grid-components", "topological-order", "technique-topological-ready", "shortest-paths", "dijkstra", "technique-dijkstra-settling", "union-find-components", "technique-union-find"] },
  { id: "backtracking", title: "Try it, then undo it", promise: "Explore every choice without getting lost in them.", part: "switch", lessons: ["backtracking-prune", "technique-backtracking-undo", "technique-duplicate-permutations", "technique-constraint-queens"] },
  { id: "greedy", title: "Grabbing the best", promise: "Tell when the best choice now is part of the best choice overall.", part: "scale", lessons: ["greedy-choice", "greedy-intervals", "technique-greedy-exchange", "technique-greedy-reach"] },
  { id: "dynamic", title: "Never work it out twice", promise: "Build a big answer out of small ones you’ve written down.", part: "table", lessons: ["recursion-to-memo", "dp-fib", "technique-dp-state-design", "technique-rolling-sequence-dp", "dp-table-fill", "technique-grid-counting-dp", "coin-change", "dp-knapsack", "technique-capacity-dp", "dp-lcs", "edit-distance", "technique-paired-prefix-dp", "technique-boundary-feasibility-dp"] },
  { id: "ranges", title: "Questions about a stretch", promise: "Answer for any stretch, even while the numbers keep changing.", part: "columns", lessons: ["technique-fenwick-blocks", "technique-segment-tree"] },
  { id: "choosing", title: "Putting it together", promise: "Read a new problem and know what to reach for.", part: "gears", lessons: ["choose-data-structure", "capstone-arcade"] },
];
export const chapterOf = (lesson: string) => algorithmChapters.find((chapter) => chapter.lessons.includes(lesson));
/** Every lesson, in the order the chapters teach them. */
export const algorithmOrder = algorithmChapters.flatMap((chapter) => chapter.lessons);

/** A word belongs to the first lesson that uses it. */
const usedIn = (lesson: KitLesson) => new Set(lesson.sections.flatMap((section) => section.blocks.flatMap((block) => wordsIn(block).flatMap(termsIn))));
const inOrder = algorithmOrder.flatMap((id) => byId.get(id) ?? []).map((lesson) => ({ id: lesson.id, words: usedIn(lesson) }));
const terms = algorithmWords.map((term) => ({ ...term, lesson: inOrder.find((lesson) => lesson.words.has(term.id))?.id }));

/** The rebuilt lessons as a course, for the parts of the app that work on any of them. */
export const algorithmsKit: KitCourse = {
  id: algorithmsId, version: 1, title: "Algorithms and data structures", subject: "Software engineering", picture: "card-drawer" satisfies PictureId,
  promise: "Pick the right way to store something, find it and put it in order.", opening: "",
  can: ["Say how much more work twice as much stuff will be, before you write anything", "Pick between rows, chains, drawers, piles, trees and networks for a real job", "Run searching, sorting and route-finding by hand, and say why each step is safe", "Spot when grabbing the best now works, and when you have to try things or write answers down", "Write it, in the language you like, and catch the usual slips"], terms, lessons: algorithmLessons, sources: [],
};
