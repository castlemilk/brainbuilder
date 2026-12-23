import { dynamicProgrammingLessons } from "./content/dynamic-programming";
export { dynamicProgrammingLessons } from "./content/dynamic-programming";
export type { DPBoard, DPCellValue, DPChallenge, DPChallengeEvidence, DPLesson, DPTraceStep, DPWorkshopState } from "./dp-types";
export * from "./dp-workshop";
export { plainStages, plainWorkshops, type PlainWorkshop } from "./dp-plain";
import { plainLesson } from "./dp-plain-challenges";
/** The same workshops in everyday words: what the web shows. */
export const plainDPLessons = dynamicProgrammingLessons.map(plainLesson);

export const dynamicProgrammingStages = [
  { id: 1 as const, title: "Define the state", summary: "Name the subproblem, establish its base, and replace repeated recursion with reusable answers." },
  { id: 2 as const, title: "Build one-dimensional and grid answers", summary: "Trace dependencies, keep the right information, and combine counting or minimum-cost states." },
  { id: 3 as const, title: "Model choices and prefixes", summary: "Include or exclude items, control reuse, and compare reachable or matching sequence prefixes." },
  { id: 4 as const, title: "Derive, debug, and implement", summary: "Distinguish edit costs, reconstruct an answer, justify costs, and choose a method for a new task." },
];

export const dynamicProgrammingSources = [
  { id: "mit-dp-foundations", title: "MIT: Memoization and bottom-up DP", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/b6d4083131dd16e7d97f56d04b6e858f_MIT6_006F11_lec19.pdf", section: "Lecture 19, pages 2–3: Fibonacci, repeated subproblems, memoization, dependency order and cost", scope: "General algorithm principles; all lesson cases, wording and board snapshots are original." },
  { id: "mit-dp-prefixes", title: "MIT: Sequence states and DP costs", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/3484e876d81aba07911a1109f5b5e81e_MIT6_006F11_lec21.pdf", section: "Lecture 21, pages 1 and 3–6: prefix state, edits, capacity and pseudo-polynomial time", scope: "State-space and dependency principles. Unit-cost edit recurrences are independently derived as minima; the source’s printed maximum typo is not adopted." },
  { id: "mit-knapsack", title: "MIT: Knapsack states and choices", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/95e744ee64464cb6bc8f8264faeea080_MIT6_006F11_rec21.pdf", section: "Recitation 21: state includes remaining capacity, include/exclude decisions and time analysis", scope: "Capacity semantics; the original teaching cases separately compare 0/1 and unlimited reuse." },
  { id: "mit-dp-2020", title: "MIT: LCS and sufficient subproblem states", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec16/", section: "Lecture 16, pages 1–3 and 8: LCS, dependency order, and constraining or expanding a state", scope: "General recurrence and sequence-comparison principles. Prefix conventions and numerical cases are original; this lecture's coin game is not cited as a minimum-coin-change algorithm." },
  { id: "mit-dp-reconstruction", title: "MIT: Recovering the chosen solution", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/9f38f5c9ff4172f8b58be390c89b61d2_MIT6_006F11_lec20.pdf", section: "Lecture 20, pages 1 and 4–5: state costs and parent pointers", scope: "Remembering or recovering decisions is additional to computing a scalar optimum; LCS tie-breaking is explicitly defined and independently checked here." },
  { id: "mit-dp-costs", title: "MIT: Numeric capacity and input size", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/7232b0ff982f501556118a8552654762_MIT6_006S20_r19.pdf", section: "Recitation 19, page 1: pseudo-polynomial versus bit-length complexity", scope: "Numeric capacity is distinct from the number of bits encoding it. The lesson’s state counts and costs are original derived cases." },
];

const dpProblemTargets: Record<string, string> = {
  "fibonacci-value": "dp-rolling", "maximum-subarray": "dp-ending-here",
  "fewest-coins": "dp-min-coins", "obstacle-paths": "dp-grid",
  "zero-one-knapsack": "dp-loop-direction", "word-segmentation": "dp-word-boundaries",
  "common-subsequence": "dp-lcs", "edit-distance": "dp-edits",
};

/** A prerequisite-ordered path to the relevant full code exercise. */
export function dpLearningPathForProblem(problemId: string) {
  const byId = new Map(dynamicProgrammingLessons.map(lesson => [lesson.id, lesson]));
  const included = new Set<string>();
  const visiting = new Set<string>();
  const visit = (id: string) => {
    if (included.has(id)) return;
    if (visiting.has(id)) throw new Error(`DP prerequisite cycle: ${id}`);
    const lesson = byId.get(id);
    if (!lesson) throw new Error(`Missing DP prerequisite: ${id}`);
    visiting.add(id);
    lesson.prerequisites.forEach(visit);
    visiting.delete(id); included.add(id);
  };
  const target = dpProblemTargets[problemId];
  if (target) visit(target);
  return dynamicProgrammingLessons.filter(lesson => included.has(lesson.id));
}
