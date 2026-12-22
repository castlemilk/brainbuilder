/** Original DP teaching cases and deterministic challenges, shared by both clients. */
export type DPCellValue = number | string | null;
export interface DPBoard {
  caption: string;
  rowLabels: string[];
  columnLabels: string[];
  cells: DPCellValue[][];
  activeCells?: [number, number][];
  dependencyCells?: [number, number][];
}
export interface DPTraceStep {
  title: string;
  explanation: string;
  board: DPBoard;
}
interface DPChallengeBase {
  id: string;
  level: "guided" | "apply" | "transfer";
  title: string;
  prompt: string;
  context: string[];
  board?: DPBoard;
  hints: string[];
  solution: string[];
  successFeedback: string;
}
export type DPChallenge = DPChallengeBase & (
  { kind: "choice"; options: { id: string; label: string; feedback: string }[]; correctOptionId: string }
  | { kind: "cells"; fields: { id: string; label: string; expected: number; feedback: string }[]; incorrectFeedback: string }
);
export interface DPLesson {
  id: string;
  revision: number;
  title: string;
  summary: string;
  stage: 1 | 2 | 3 | 4;
  prerequisites: string[];
  objectives: string[];
  recognition: string;
  stateMeaning: string;
  recurrence: string;
  baseCases: string;
  evaluationOrder: string;
  why: string;
  invariant: string;
  trace: DPTraceStep[];
  javascript: string;
  python: string;
  example: { functionName: string; args: unknown[]; expected: unknown };
  complexity: { time: string; space: string };
  pitfalls: string[];
  challenges: DPChallenge[];
  practiceProblemIds: string[];
  sourceIds: string[];
}
export interface DPChallengeEvidence {
  attempts: number;
  firstAttemptCorrect: boolean | null;
  hintsUsed: number;
  revealed: boolean;
  passed: boolean;
  answer: Record<string, string>;
  feedback: string;
}
export interface DPWorkshopState {
  version: 1;
  lessonId: string;
  revision: number;
  currentChallenge: number;
  evidence: Record<string, DPChallengeEvidence>;
}
