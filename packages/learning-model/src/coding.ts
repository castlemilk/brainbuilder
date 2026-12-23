import { plainProblems } from "./coding-plain";
import catalog from "./coding-public-catalog.json";

export type CodingLanguage = "javascript" | "python";
/** Everything the server's checker can be built to run. Ask `checkedLanguages` which of them a server has today. */
export type CheckedLanguage = CodingLanguage | "java" | "cpp" | "go";
export type CodingDifficulty = "Easy" | "Medium" | "Hard";

export interface CodingProblem {
  id: string;
  title: string;
  category: string;
  difficulty: CodingDifficulty;
  summary: string;
  /** What it asks, in a sentence or two. `prompt` is the exact version. */
  ask: string;
  prompt: string;
  objectives: string[];
  constraints: string[];
  examples: { input: unknown[]; output: unknown; explanation: string }[];
  hints: string[];
  explanation: string;
  walkthrough: string[];
  complexity: { time: string; space: string };
  lessonIds: string[];
  functionName: string;
  starterCode: Record<CodingLanguage, string>;
  solutions: Record<CodingLanguage, string>;
  testCount: number;
  hiddenTestCount: number;
  tests: { id: string; label: string; args: unknown[]; expected: unknown; hidden: boolean }[];
}

export interface CodingRunRequest {
  problemId: string;
  language: CheckedLanguage;
  code: string;
  mode: "sample" | "submit";
}

export interface CodingRunResult {
  status: "passed" | "failed" | "error" | "timeout";
  passed: number;
  total: number;
  results: { id: string; label: string; passed: boolean; hidden: boolean; expected?: unknown; actual?: unknown; error?: string }[];
  stdout: string;
  durationMs: number;
  error?: string;
}

/** The generated learner catalog excludes private test inputs and answers. */
/** The catalogue holds the exact task and its checks. The name, the question and the hints are said plainly. */
export const codingProblems: CodingProblem[] = (catalog as Omit<CodingProblem, "ask">[]).map((problem) => { const { title, ask, hints } = plainProblems[problem.id]; return { ...problem, title, ask, hints: [...hints] }; });
export const codingCategories = [...new Set(codingProblems.map((problem) => problem.category))];

export function findCodingProblem(id: string): CodingProblem | undefined {
  return codingProblems.find((problem) => problem.id === id);
}

/** Every former inline course coding exercise opens this same tested workspace. */
export const codingLabProblemIds: Readonly<Record<string, string>> = {
  "bst-insert-lab": "search-path",
  "challenge-two-sum-lab": "pair-indices",
  "challenge-merge-arrays-lab": "merge-runs",
  "challenge-bubble-impl-lab": "bubble-sort",
  "dijkstra-lab": "weighted-distances",
  "dp-knapsack-lab": "zero-one-knapsack",
  "coin-change-lab": "fewest-coins",
  "edit-distance-lab": "edit-distance",
  "greedy-intervals-lab": "meeting-schedule",
  "backtracking-prune-lab": "target-subsets",
  "union-find-components-lab": "connected-components",
  "topological-order-lab": "dependency-order",
};

export function codingProblemForLab(blockId: string): CodingProblem | undefined {
  const problemId = codingLabProblemIds[blockId];
  return problemId ? findCodingProblem(problemId) : undefined;
}
