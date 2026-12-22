import { beforeEach, describe, expect, it } from "vitest";
import { isSuccessfulSubmission, readDraft, readPracticeProgress, saveDraft } from "./storage";
import type { CodingRunResult } from "@brainbuilder/learning-model";
beforeEach(() => localStorage.clear());
describe("coding persistence", () => {
  it("isolates problem/language drafts and retains an intentionally empty draft", () => {
    saveDraft("a", "javascript", ""); saveDraft("a", "python", "return 2");
    expect(readDraft("a", "javascript", "starter")).toBe("");
    expect(readDraft("a", "python", "starter")).toBe("return 2");
    expect(readDraft("b", "python", "starter")).toBe("starter");
  });
  it("recovers from corrupt storage", () => {
    localStorage.setItem("brainbuilder.coding.progress.v1", "broken");
    expect(readPracticeProgress()).toEqual({ solved: {}, bookmarks: [] });
  });
  it("awards completion only for a fully checked submit", () => {
    const result: CodingRunResult = { status: "passed", passed: 1, total: 1, results: [{ id: "a", label: "a", passed: true, hidden: true }], stdout: "", durationMs: 20 };
    expect(isSuccessfulSubmission("sample", result)).toBe(false);
    expect(isSuccessfulSubmission("submit", result)).toBe(true);
    expect(isSuccessfulSubmission("submit", { ...result, results: [] })).toBe(false);
    expect(isSuccessfulSubmission("submit", { ...result, status: "error" })).toBe(false);
  });
});
