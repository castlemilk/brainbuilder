import type { Words } from "../types";

/**
 * The approaches interviews keep coming back to. Each has the name an interviewer would use, the lessons that teach it
 * properly, one lesson here on telling it apart and writing it, and problems to do alone, easiest first.
 */
export const patternIds = ["hash", "pointers", "window", "totals", "stack", "search", "intervals", "links", "trees", "heap"] as const;
export type PatternId = (typeof patternIds)[number];
export type Pattern = {
  id: PatternId;
  /** What an interviewer calls it. */ name: string;
  /** What it does, for somebody choosing between them. */ does: string;
  /** The drawing that stands for it. */ topic: string;
  /** The lesson in this course. */ lesson: string;
  /** Lessons in the algorithms course to do first if it's new, in order. */ first: readonly string[];
  /** To write alone, easiest first. */ problems: readonly string[];
};
export const patterns: readonly Pattern[] = [
  { id: "hash", name: "Hash map or set", does: "Remember what’s gone by, and ask for it by name", topic: "hashing", lesson: "seen-it-before", first: ["hash-table-load", "technique-hash-membership", "challenge-two-sum", "technique-frequency-signatures"], problems: ["first-unique", "pair-indices", "anagram-groups", "consecutive-span"] },
  { id: "pointers", name: "Two pointers", does: "Two places in one list, moving by a rule", topic: "arrays", lesson: "two-places-at-once", first: ["array-indexing", "two-pointers", "technique-sequence-cursors"], problems: ["zeroes-last", "clean-palindrome", "merge-runs", "widest-tank", "three-that-cancel"] },
  { id: "window", name: "Sliding window", does: "A stretch that grows at one end and shrinks at the other", topic: "arrays", lesson: "stretch-and-squeeze", first: ["sliding-window", "technique-distinct-window"], problems: ["best-days", "distinct-window", "shortest-enough", "all-one-letter", "smallest-cover"] },
  { id: "totals", name: "Prefix sums", does: "Running totals, and one take away another", topic: "ranges", lesson: "one-take-away-another", first: ["technique-prefix-suffix"], problems: ["products-without-self", "stretch-totals"] },
  { id: "stack", name: "Stack", does: "Keep things waiting, and take the newest first", topic: "stacks", lesson: "waiting-on-top", first: ["stack-queue-contracts", "technique-stack-nesting", "technique-monotonic-stack"], problems: ["balanced-brackets", "backwards-sums", "warmer-days", "minimum-stack", "biggest-poster"] },
  { id: "search", name: "Binary search", does: "Halve what’s left, in a list or in the possible answers", topic: "searching", lesson: "guess-and-halve", first: ["binary-search-invariants", "binary-search-code", "technique-lower-bound"], problems: ["binary-first", "smallest-boat", "rotated-lookup"] },
  { id: "intervals", name: "Sort the intervals", does: "Put starts or ends in order, then walk along once", topic: "greedy", lesson: "by-start-or-end", first: ["choose-sort", "greedy-intervals"], problems: ["join-bookings", "meeting-schedule", "rooms-needed"] },
  { id: "links", name: "Linked list", does: "Move the links, and never lose the next one", topic: "chains", lesson: "hold-the-next-one", first: ["linked-list-pointers", "technique-linked-rewiring", "technique-fast-slow", "technique-floyd-entry"], problems: ["middle-link", "reverse-links", "drop-from-end", "cycle-entry"] },
  { id: "trees", name: "Tree recursion", does: "Ask the left, ask the right, and join the two answers", topic: "trees", lesson: "ask-each-side", first: ["tree-traversal", "tree-traversals", "technique-tree-recursion", "technique-bst-ancestor-bounds"], problems: ["tree-height", "tree-rows", "longest-way", "validate-search-tree", "shared-boss"] },
  { id: "heap", name: "Heap", does: "Keep the best few, or the next one, without sorting", topic: "heaps", lesson: "the-best-few", first: ["heap-invariants", "technique-heap-top-k", "technique-heap-streams"], problems: ["kth-largest", "most-common", "merge-streams", "running-middle"] },
];
export const pattern = (id: PatternId) => patterns.find((one) => one.id === id)!;
export const patternOfLesson = (lesson: string) => patterns.find((one) => one.lesson === lesson);
export const patternOfProblem = (problem: string) => patterns.find((one) => one.problems.includes(problem));

/**
 * The costs people are asked for, quickest first. In O(n log w), w is how far apart the smallest and biggest answers
 * could be. In O(n log k), k is how many you keep. In O(h), h is how tall the tree is.
 */
export const costs = ["O(1)", "O(log n)", "O(k)", "O(h)", "O(n)", "O(n log k)", "O(n log w)", "O(n log n)", "O(n²)", "O(2ⁿ)"] as const;
export type Cost = (typeof costs)[number];
/** Offered only when they're the answer, because their letter would need explaining. */
const special: readonly Cost[] = ["O(k)", "O(h)", "O(n log k)", "O(n log w)"];
/** Four costs to choose from, the right one and the nearest to it. */
export function costsNear(right: Cost, among: readonly Cost[] = costs): Cost[] {
  const all = among.filter((cost) => cost === right || !special.includes(cost)), at = all.indexOf(right), from = Math.max(0, Math.min(at - 2, all.length - 4));
  return all.slice(from, from + 4);
}

/** A question with nothing to say which approach it wants. */
export type Unseen = {
  id: string;
  /** Asked the way an interviewer would. */ ask: string;
  fits: PatternId;
  /** What somebody might reach for instead, and why it isn't the one. */ tempting: readonly (readonly [PatternId, Words])[];
  /** The words that give it away. */ clue: Words;
  time: Cost;
  /** One thing changes, and so might the answer. */ twist?: { ask: string; fits: PatternId; why: Words };
};
