import { describe, expect, it, vi } from "vitest";
import { isCodingRunResult, checkedLanguages, runCodingProblem } from "./coding-client";
import type { CodingRunResult } from "./coding";
const passed: CodingRunResult = { status: "passed", passed: 1, total: 1, results: [{ id: "a", label: "Example", passed: true, hidden: false }], stdout: "", durationMs: 10 };
describe("coding transport", () => {
  it("passes only the problem id/source/language/mode and forwards cancellation", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => passed });
    const signal = new AbortController().signal;
    const request = { problemId: "two-sum", code: "function twoSum() {}", language: "javascript", mode: "submit" } as const;
    expect(await runCodingProblem("https://api.example/", request, { fetcher, signal })).toEqual(passed);
    expect(fetcher).toHaveBeenCalledWith("https://api.example/api/code/run", expect.objectContaining({ method: "POST", body: JSON.stringify(request), signal }));
  });
  it("defaults to a same-origin API and returns a useful busy error", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: false, status: 429, json: async () => ({}) });
    await expect(runCodingProblem(undefined, { problemId: "x", code: "", language: "python", mode: "sample" }, { fetcher })).rejects.toThrow("busy");
    expect(fetcher.mock.calls[0][0]).toBe("/api/code/run");
  });
  it("asks which languages a server can check, and takes silence for an answer", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ready: true, languages: ["javascript", "java"] }) });
    expect(await checkedLanguages("https://example.test/", { fetcher })).toEqual(["javascript", "java"]);
    expect(fetcher.mock.calls[0][0]).toBe("https://example.test/api/code/health");
    fetcher.mockRejectedValue(new TypeError("offline"));
    expect(await checkedLanguages("", { fetcher })).toBeUndefined();
  });
  it("rejects incomplete or inconsistent acceptance results", () => {
    expect(isCodingRunResult(passed)).toBe(true);
    expect(isCodingRunResult({ ...passed, results: [] })).toBe(false);
    expect(isCodingRunResult({ ...passed, total: 0, passed: 0 })).toBe(false);
    expect(isCodingRunResult({ ...passed, results: [{ ...passed.results[0], passed: false }] })).toBe(false);
    expect(isCodingRunResult({ ...passed, status: "arbitrary" })).toBe(false);
  });
  it("preserves runtime failures but rejects malformed server data", async () => {
    const request = { problemId: "x", code: "", language: "python", mode: "sample" } as const;
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: "passed" }) });
    await expect(runCodingProblem("", request, { fetcher })).rejects.toThrow("invalid result");
    fetcher.mockResolvedValue({ ok: false, status: 503, json: async () => ({ error: "No sandbox available" }) });
    await expect(runCodingProblem("", request, { fetcher })).rejects.toThrow("No sandbox available");
  });
});
