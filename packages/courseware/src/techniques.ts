import type { Course, CourseLesson, CourseUnit, QuizBlock } from "./index";
import { foundationTechniques } from "./content/techniques-foundations";
import { algorithmTechniques } from "./content/techniques-algorithms";
import { graphRangeTechniques } from "./content/techniques-graph-range";
import { redBlackTechniques } from "./content/techniques-red-black";
import type { TechniqueLesson } from "./technique-types";

export type { TechniqueLesson } from "./technique-types";

export const techniqueSources = [
  { id: "public-catalog", title: "Brainbuilder exercise contracts", url: "/practice", section: "Public examples, constraints and reference approaches", scope: "Exercise conventions; original constructed examples are independently executed." },
  { id: "princeton-basics", title: "Princeton: Stacks and Queues", url: "https://algs4.cs.princeton.edu/13stacks/", section: "Linked lists, stacks, queues and resizing arrays", scope: "Operation contracts and amortized array/stack behavior." },
  { id: "princeton-hash", title: "Princeton: Hash Tables", url: "https://algs4.cs.princeton.edu/34hash/", section: "Hash functions, collisions and uniform hashing assumptions", scope: "Expected lookup cost and key equality; not guaranteed worst-case constant lookup." },
  { id: "princeton-pq", title: "Princeton: Priority Queues", url: "https://algs4.cs.princeton.edu/24pq/", section: "Binary heaps, swim/sink, TopM and multiway merging", scope: "Heap representation and logarithmic insert/remove operations." },
  { id: "princeton-bst", title: "Princeton: Binary Search Trees", url: "https://algs4.cs.princeton.edu/32bst/", section: "Search, insert and ordered operations", scope: "Search-tree order and height-dependent costs." },
  { id: "princeton-trie", title: "Princeton: Tries", url: "https://algs4.cs.princeton.edu/52trie/", section: "Trie symbol tables and prefix matching", scope: "Character paths, terminal values and collecting matching prefixes." },
  { id: "princeton-graph", title: "Princeton: Graphs and Shortest Paths", url: "https://algs4.cs.princeton.edu/41graph/", section: "Adjacency lists, depth-first and breadth-first search; linked chapters 4.2 and 4.4", scope: "Traversal costs, directed ordering and weighted path relaxation." },
  { id: "princeton-directed", title: "Princeton: Directed Graphs", url: "https://algs4.cs.princeton.edu/42digraph/", section: "Directed reachability, cycles and topological order", scope: "Dependency ordering and directed frontier semantics." },
  { id: "princeton-shortest-paths", title: "Princeton: Shortest Paths", url: "https://algs4.cs.princeton.edu/44sp/", section: "Edge relaxation and Dijkstra's algorithm", scope: "Nonnegative edge requirement and settled-distance proof." },
  { id: "princeton-sorting", title: "Princeton: Quicksort", url: "https://algs4.cs.princeton.edu/23quicksort/", section: "Partitioning and recursive subarray sorting", scope: "Partition invariants, duplicates and worst-case recursion." },
  { id: "princeton-union-find", title: "Princeton: Union-Find", url: "https://algs4.cs.princeton.edu/15uf/", section: "Weighted quick-union with path compression", scope: "Root equivalence, redundant connections and amortized connectivity costs." },
  { id: "mit-algorithms", title: "MIT 6.006: Algorithm Lecture Notes", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/", section: "Lectures 2–4, 9, 13–16 and 19–22: models, sorting, trees, graph search and dynamic programming", scope: "Problem decomposition, memoization, table dependencies, edit distance and knapsack." },
  { id: "mit-greedy", title: "MIT 6.046J: Greedy Algorithms", url: "https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/pages/lecture-notes/", section: "Lecture 1: interval scheduling", scope: "Earliest-finish exchange argument for maximum-cardinality compatible intervals." },
  { id: "fenwick-reference", title: "CP-Algorithms: Fenwick Tree", url: "https://cp-algorithms.com/data_structures/fenwick.html", section: "Overview and one-based indexing approach", scope: "Lowbit blocks, prefix aggregation, update paths and range subtraction." },
  { id: "ecma-map", title: "ECMAScript: Map Objects", url: "https://tc39.es/ecma262/multipage/keyed-collections.html#sec-map-objects", section: "24.1 Map Objects", scope: "Insertion order and the average sublinear access requirement; constant lookup depends on the implementation model." },
  { id: "princeton-balanced", title: "Princeton: Balanced Search Trees", url: "https://algs4.cs.princeton.edu/33balanced/", section: "Red-black BSTs: color representation, rotations, flipping colors and height bounds", scope: "Left-leaning 2–3 tree representation and logarithmic balanced search." },
  { id: "princeton-red-black-code", title: "Princeton: RedBlackBST implementation", url: "https://algs4.cs.princeton.edu/33balanced/RedBlackBST.java.html", section: "put, rotateLeft, rotateRight, flipColors and invariant checks", scope: "Insertion repair order and explicit checks for the left-leaning variant; deletion is outside this lesson." },
  { id: "princeton-bfs-paths", title: "Princeton: BreadthFirstPaths implementation", url: "https://algs4.cs.princeton.edu/41graph/BreadthFirstPaths.java.html", section: "bfs and pathTo", scope: "Discovery on enqueue, parent links and reconstruction of fewest-edge paths." },
  { id: "princeton-dfs-frames", title: "Princeton: NonrecursiveDFS implementation", url: "https://algs4.cs.princeton.edu/41graph/NonrecursiveDFS.java.html", section: "Iterator and stack traversal loop", scope: "Explicit frames resume the next neighbor, preserve recursive traversal order and bound the active stack." },
  { id: "cmu-range-queries", title: "CMU 15-451: Range Queries", url: "https://www.cs.cmu.edu/~15451-s24/notes.pdf", section: "Lecture 8 §§8.2–8.3 and §8.5.1, printed pp. 86–90 and 92–93", scope: "Balanced aggregate blocks, associative range queries and point updates; minima do not require an inverse." }
];

export const techniqueLessons: TechniqueLesson[] = [...foundationTechniques, ...algorithmTechniques, ...redBlackTechniques, ...graphRangeTechniques];
export function getTechniqueLesson(id: string): TechniqueLesson | undefined {
  return techniqueLessons.find(lesson => lesson.id === id);
}

const technique = (id: string) => `technique-${id}`;
const problemTechniques: Record<string, string[]> = {
  "pair-indices": ["hash-membership"], "merge-runs": ["sequence-cursors"], "deduplicate-run": ["sequence-cursors"],
  "rotate-array": ["modular-reversal"], "maximum-subarray": ["rolling-sequence-dp"], "products-without-self": ["prefix-suffix"],
  "consecutive-span": ["hash-membership"], "clean-palindrome": ["sequence-cursors"], "first-unique": ["frequency-signatures"],
  "distinct-window": ["distinct-window"], "run-encoding": ["sequence-cursors"], "anagram-groups": ["frequency-signatures"],
  "balanced-brackets": ["stack-nesting"], "warmer-days": ["monotonic-stack"], "queue-from-stacks": ["two-stack-queue"],
  "minimum-stack": ["augmented-stack"], "reverse-links": ["linked-rewiring"], "middle-link": ["fast-slow"], "cycle-entry": ["floyd-entry"],
  "tree-orders": ["tree-visit-order"], "tree-height": ["tree-recursion"], "mirror-tree": ["tree-recursion"],
  "validate-search-tree": ["bst-ancestor-bounds"], "closest-search-value": ["bst-search-insert"], "insert-search-value": ["bst-search-insert"],
  "left-rotation": ["bst-rotations"], "kth-largest": ["heap-top-k"], "merge-streams": ["heap-streams"],
  "hop-distances": ["graph-frontiers", "dfs-bfs-choice"], "depth-first-order": ["graph-frontiers", "dfs-bfs-choice"], "count-islands": ["grid-components"],
  "weighted-distances": ["dijkstra-settling"], "dependency-order": ["topological-ready"], "linear-lookup": ["sequence-cursors", "@linear-search"],
  "binary-first": ["lower-bound"], "jump-lookup": ["lower-bound", "@jump-search"], "rotated-lookup": ["rotated-search"],
  "bubble-sort": ["sorting-partition", "@bubble-sort"], "merge-sort": ["sorting-partition", "@merge-sort"], "quick-sort": ["sorting-partition", "@quick-sort"],
  "target-subsets": ["backtracking-undo"], "unique-permutations": ["duplicate-permutations"], "queen-placements": ["constraint-queens"],
  "fibonacci-value": ["rolling-sequence-dp"], "zero-one-knapsack": ["capacity-dp"], "common-subsequence": ["paired-prefix-dp"],
  "fewest-coins": ["capacity-dp"], "edit-distance": ["paired-prefix-dp"], "obstacle-paths": ["grid-counting-dp"],
  "word-segmentation": ["boundary-feasibility-dp"], "meeting-schedule": ["greedy-exchange"], "jump-reachability": ["greedy-reach"],
  "prefix-suggestions": ["trie-prefix"], "connected-components": ["union-find"], "first-redundant-edge": ["union-find"],
  "least-recent-cache": ["lru-recency"], "mutable-range-sums": ["fenwick-blocks"], "search-path": ["bst-search-insert"],
  "stretch-totals": ["prefix-suffix"], "three-that-cancel": ["@two-pointers"], "widest-tank": ["@two-pointers"], "zeroes-last": ["@two-pointers"],
  "backwards-sums": ["@stack-queue-contracts"], "biggest-poster": ["monotonic-stack"], "smallest-boat": ["lower-bound"], "join-bookings": ["@greedy-intervals"], "rooms-needed": ["@greedy-intervals"],
  "drop-from-end": ["linked-rewiring"], "longest-way": ["tree-recursion"], "shared-boss": ["tree-recursion"], "tree-rows": ["@tree-traversals"], "most-common": ["heap-top-k"], "running-middle": ["@heap-invariants"],
  "best-days": ["@sliding-window"], "shortest-enough": ["@sliding-window"], "all-one-letter": ["distinct-window"], "smallest-cover": ["distinct-window"]
};
export function getProblemTechniqueIds(problemId: string): string[] {
  return (problemTechniques[problemId] ?? []).map(id => id.startsWith("@") ? id.slice(1) : technique(id));
}
/** Includes exercises that use a lesson as a necessary prerequisite. */
export function techniqueProblemIds(lessonId: string): string[] {
  const requires = (id: string, seen = new Set<string>()): boolean => {
    if (id === lessonId) return true;
    if (seen.has(id)) return false;
    seen.add(id);
    return (getTechniqueLesson(id)?.prerequisites ?? []).some(prerequisite => requires(prerequisite, seen));
  };
  return Object.keys(problemTechniques).filter(id => getProblemTechniqueIds(id).some(lesson => requires(lesson)));
}

export function techniqueCourseLesson(item: TechniqueLesson): CourseLesson {
  const check = item.check;
  const checks: QuizBlock[] = [check, ...(item.challenges ?? [])].map((challenge, index) => {
    const offset = [...item.id].reduce((sum, char) => sum + char.charCodeAt(0), index) % challenge.options.length;
    const options = [...challenge.options.slice(offset), ...challenge.options.slice(0, offset)];
    return {
      id: `${item.id}-check${index ? `-${index + 1}` : ""}`,
      title: item.challenges?.length ? ["1. Guided prediction", "2. Apply a changed case", "3. Transfer the idea"][index] : "Apply it to a fresh case",
      kind: "quiz", modality: "practice", question: challenge.question,
      options: options.map(({ id, label }) => ({ id, label })), correctOptionId: challenge.correctOptionId,
      feedback: challenge.options.find(option => option.id === challenge.correctOptionId)!.feedback,
      incorrectFeedback: "Use the invariant to trace this case. Read the explanation for your choice before trying again.",
      optionFeedback: Object.fromEntries(challenge.options.map(option => [option.id, option.feedback])), xp: 12
    };
  });
  return {
    id: item.id, title: item.title, summary: item.summary, estimatedMinutes: 12,
    outcomes: item.objectives, prerequisites: item.prerequisites,
    sources: item.sourceIds.map(id => techniqueSources.find(source => source.id === id)!).filter(Boolean),
    learningGuide: {
      why: item.why, mentalModel: item.invariant,
      workedExample: `${item.steps[0].body} ${item.steps[item.steps.length - 1].body}`,
      commonTrap: item.pitfalls.join(" "), practicePrompt: check.question,
      explainBack: `Explain the signal (${item.recognition}), the state you keep, and why the next update preserves it.`
    },
    explainer: {
      question: item.title, explanation: item.why,
      steps: item.steps, answer: item.resolution ?? `${item.summary} ${item.invariant}`
    },
    blocks: [
      { id: `${item.id}-idea`, title: "Recognize the technique", kind: "text", modality: "read", body: [item.recognition, item.why, `Invariant: ${item.invariant}`] },
      ...(item.diagram ? [{ id: `${item.id}-diagram`, title: "See the structure", kind: "diagram" as const, modality: "read" as const,
        renderer: { family: "svg" as const, component: "structure-diagram", fallback: item.diagram.alt, nativeTarget: "both" as const }, data: item.diagram, prompt: item.diagram.caption }] : []),
      { id: `${item.id}-worked`, title: "Worked example", kind: "text", modality: "read", body: item.steps.map(step => `${step.title}\n${step.body}`) },
      ...(item.comparison ? [{ id: `${item.id}-comparison`, title: item.comparison.question, kind: "text" as const, modality: "read" as const,
        body: [...item.comparison.steps.map(step => `${step.title}\n${step.body}`), item.comparison.answer] }] : []),
      { id: `${item.id}-javascript`, title: "JavaScript pattern", kind: "code-trace", modality: "interact", language: "javascript", code: item.javascript, tracePoints: item.steps.map(step => `${step.title}: ${step.body}`) },
      { id: `${item.id}-python`, title: "Python pattern", kind: "code-trace", modality: "interact", language: "python", code: item.python, tracePoints: item.steps.map(step => `${step.title}: ${step.body}`) },
      { id: `${item.id}-costs`, title: "Costs and common traps", kind: "text", modality: "read", body: [`Time: ${item.complexity.time}\nSpace: ${item.complexity.space}`, ...item.pitfalls] },
      ...checks,
      ...(item.practiceNote ? [{ id: `${item.id}-practice-scope`, title: "Where to apply it", kind: "text" as const, modality: "read" as const, body: [item.practiceNote] }] : []),
      { id: `${item.id}-reflect`, title: "Transfer the technique", kind: "reflection", modality: "reflect", prompt: "What constraint would make this technique unsuitable? Explain the change in state or proof you would need." }
    ]
  };
}

const groups: TechniqueLesson["group"][] = ["Sequences & Hashing", "Stacks & Linked Structures", "Trees & Heaps", "Graphs", "Search & Backtracking", "Dynamic Programming", "Greedy & Advanced Structures"];
export function buildTechniqueUnits(): CourseUnit[] {
  return groups.map((group, index) => ({ id: `techniques-${index + 1}`, title: `${group}: Problem-Solving Techniques`,
    summary: "Recognize the problem signal, trace the invariant, implement the pattern, then apply it in coding practice.",
    lessons: techniqueLessons.filter(lesson => lesson.group === group).map(techniqueCourseLesson) }));
}
export function planTechniqueLessons(problemId: string, course: Course): CourseLesson[] {
  const lessons = new Map(course.units.flatMap(unit => unit.lessons).map(lesson => [lesson.id, lesson]));
  const result: CourseLesson[] = [];
  const visited = new Set<string>();
  const visiting = new Set<string>();
  const visit = (id: string) => {
    if (visited.has(id)) return;
    if (visiting.has(id)) throw new Error(`Technique prerequisite cycle at ${id}`);
    const lesson = lessons.get(id);
    if (!lesson) throw new Error(`Missing technique prerequisite: ${id}`);
    visiting.add(id);
    for (const prerequisite of lesson.prerequisites ?? []) visit(prerequisite);
    visiting.delete(id); visited.add(id); result.push(lesson);
  };
  for (const id of getProblemTechniqueIds(problemId)) visit(id);
  return result;
}
