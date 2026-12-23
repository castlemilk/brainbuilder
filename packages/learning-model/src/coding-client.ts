import type { CodingRunRequest, CodingRunResult } from "./coding";

/** Shared web/native transport. Test selection and grading stay on the server. */
export async function runCodingProblem(
  apiUrl: string | undefined,
  request: CodingRunRequest,
  options: { signal?: AbortSignal; fetcher?: typeof fetch } = {}
): Promise<CodingRunResult> {
  const fetcher = options.fetcher ?? fetch;
  const base = (apiUrl ?? "").replace(/\/+$/, "");
  const response = await fetcher(`${base}/api/code/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    signal: options.signal
  });
  if (!response.ok) {
    let message = "";
    try {
      const body = await response.json() as { error?: unknown };
      if (typeof body.error === "string") message = body.error.slice(0, 1000);
    } catch { /* A reverse proxy may return HTML; keep a useful error. */ }
    if (response.status === 429) throw new Error(message || "The runner is busy. Wait a moment and run again.");
    if (response.status === 503) throw new Error(message || "The execution service is unavailable. Try again shortly.");
    throw new Error(message || `The execution service returned ${response.status}. Try running again.`);
  }
  const body: unknown = await response.json();
  if (!isCodingRunResult(body)) throw new Error("The runner returned an invalid result. Try again shortly.");
  return body;
}

/** What this server can check today. A server that can't be reached, or is older than this question, gives nothing. */
export async function checkedLanguages(apiUrl: string | undefined, options: { signal?: AbortSignal; fetcher?: typeof fetch } = {}): Promise<readonly string[] | undefined> {
  try {
    const response = await (options.fetcher ?? fetch)(`${(apiUrl ?? "").replace(/\/+$/, "")}/api/code/health`, { signal: options.signal });
    const { languages } = await response.json() as { languages?: unknown };
    return Array.isArray(languages) ? languages.filter((one): one is string => typeof one === "string") : undefined;
  } catch { return undefined; }
}

export function isCodingRunResult(value: unknown): value is CodingRunResult {
  if (!value || typeof value !== "object") return false;
  const result = value as CodingRunResult;
  return ["passed", "failed", "error", "timeout"].includes(result.status)
    && Number.isInteger(result.passed) && result.passed >= 0
    && Number.isInteger(result.total) && result.total > 0 && result.passed <= result.total
    && Number.isFinite(result.durationMs) && result.durationMs >= 0
    && typeof result.stdout === "string"
    && (result.error === undefined || typeof result.error === "string")
    && Array.isArray(result.results) && result.results.length <= result.total
    && result.results.every((test) => test && typeof test.id === "string" && typeof test.label === "string"
      && typeof test.passed === "boolean" && typeof test.hidden === "boolean"
      && (test.error === undefined || typeof test.error === "string"))
    && (result.status !== "passed" || (result.passed === result.total && result.results.length === result.total
      && result.results.every((test) => test.passed)));
}
