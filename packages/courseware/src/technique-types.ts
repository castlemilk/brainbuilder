/** Original instructional material, independent of the private grading catalog. */
export interface TechniqueLesson {
  id: string;
  title: string;
  group: "Sequences & Hashing" | "Stacks & Linked Structures" | "Trees & Heaps" | "Graphs" | "Search & Backtracking" | "Dynamic Programming" | "Greedy & Advanced Structures";
  summary: string;
  prerequisites: string[];
  objectives: string[];
  recognition: string;
  why: string;
  invariant: string;
  /** Direct answer to the lesson's opening question, including its conditions. */
  resolution?: string;
  steps: { title: string; body: string }[];
  javascript: string;
  python: string;
  example: { functionName: string; args: unknown[]; expected: unknown };
  complexity: { time: string; space: string };
  pitfalls: string[];
  check: {
    question: string;
    options: { id: string; label: string; feedback: string }[];
    correctOptionId: string;
  };
  /** Further application and transfer checks, after the first guided check. */
  challenges?: TechniqueLesson["check"][];
  comparison?: { question: string; steps: { title: string; body: string }[]; answer: string };
  /** Exact constructed states, rendered visually on web with a portable text equivalent. */
  diagram?: {
    alt: string;
    caption: string;
    nodes: { id: string; label: string; x: number; y: number }[];
    edges: { from: string; to: string; label?: string }[];
  };
  /** Makes an extension's practice scope explicit when no equivalent runner exercise exists. */
  practiceNote?: string;
  sourceIds: string[];
}
