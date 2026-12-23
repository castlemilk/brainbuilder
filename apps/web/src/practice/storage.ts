import type { Language } from "@brainbuilder/courseware/runner";
import { codingProblems, type CodingRunResult } from "@brainbuilder/learning-model";

export type PracticeProgress = { solved: Record<string, string>; bookmarks: string[]; lastProblemId?: string };
const progressKey = "brainbuilder.coding.progress.v1";
export function readPracticeProgress(): PracticeProgress {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(progressKey) ?? "null");
    if (!stored || typeof stored !== "object") return { solved: {}, bookmarks: [] };
    const data = stored as Partial<PracticeProgress>;
    const valid = new Set(codingProblems.map((problem) => problem.id));
    return {
      solved: Object.fromEntries(Object.entries(data.solved ?? {}).filter(([id, date]) => valid.has(id) && typeof date === "string")),
      bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks.filter((id) => typeof id === "string" && valid.has(id)) : [],
      lastProblemId: typeof data.lastProblemId === "string" && valid.has(data.lastProblemId) ? data.lastProblemId : undefined
    };
  } catch { return { solved: {}, bookmarks: [] }; }
}
export function savePracticeProgress(progress: PracticeProgress): boolean {
  try { localStorage.setItem(progressKey, JSON.stringify(progress)); return true; } catch { return false; }
}
export function readDraft(id: string, language: Language, starter: string): string {
  try { return localStorage.getItem(`brainbuilder.coding.draft.v1.${id}.${language}`) ?? starter; } catch { return starter; }
}
export function saveDraft(id: string, language: Language, source: string): boolean {
  try { localStorage.setItem(`brainbuilder.coding.draft.v1.${id}.${language}`, source); return true; } catch { return false; }
}
export function isSuccessfulSubmission(mode: "sample" | "submit", result: CodingRunResult): boolean {
  return mode === "submit" && result.status === "passed" && result.total > 0
    && result.passed === result.total && result.results.length === result.total && result.results.every((test) => test.passed);
}
