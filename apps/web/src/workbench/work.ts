import { codeOf, argsOf, entry as findEntry, fieldsFor, tidyAll, type Act, type Entry, jobOf } from "@brainbuilder/courseware/explorer";
import { run, type Language } from "@brainbuilder/courseware/runner";
import type { CodingProblem } from "@brainbuilder/learning-model";

export type Example = { id: string; label: string; args: readonly unknown[]; /** What should come out. Left out when nobody's said. */ expected?: { value: unknown } };
/** Something to work on: a problem with an answer, or some code to take apart. */
export type Work = {
  /** Drafts are kept under this. */
  id: string; title: string;
  /** The start is a gap to fill in, so there's nothing to mark until somebody's written something. */
  empty?: true;
  start: Record<Language, string>; call: Record<Language, string>;
  examples: readonly Example[];
};
/** The starting code gives up on purpose, which is no way to say hello. */
const gap = (code: string) => code.replace(/^(\s*)(\/\/|#) .*\n/m, "$1$2 Hand the answer back with return.\n").replace(/^\s*throw new Error\(.*\n/m, "\n").replace(/^(\s*)raise NotImplementedError\(.*$/m, "$1pass").trimEnd();
export const problemWork = (problem: CodingProblem): Work => ({ id: problem.id, title: problem.title, empty: true, start: { javascript: gap(problem.starterCode.javascript), python: gap(problem.starterCode.python) }, call: { javascript: problem.functionName, python: problem.functionName }, examples: problem.tests.map((test) => ({ id: test.id, label: test.label, args: test.args, expected: { value: test.expected } })) });
export function entryWork(entry: Entry, act: Act): Work {
  const code = codeOf(act, "javascript");
  return { id: `bench.${entry.id}.${act.id}`, title: entry.acts.length > 1 ? `${entry.title}: ${act.title.toLowerCase()}` : entry.title, start: { javascript: code, python: codeOf(act, "python") }, call: act.call,
    examples: jobOf(entry.id)!.presets.map((preset, i) => { const args = argsOf(act, tidyAll(fieldsFor([act]), preset.values)); return { id: `${i}`, label: preset.title, args, expected: { value: run("javascript", code, { name: act.call.javascript, args }, { quiet: true }).result } }; }) };
}
export const blankWork: Work = {
  id: "bench.blank", title: "A clear bench", call: { javascript: "play", python: "play" },
  start: { javascript: "function play(numbers) {\n  let total = 0;\n  for (const one of numbers) {\n    total += one;\n  }\n  return total;\n}", python: "def play(numbers):\n    total = 0\n    for one in numbers:\n        total += one\n    return total" },
  examples: [{ id: "0", label: "A few numbers", args: [[4, 1, 7, 3]] }],
};
export function workFrom(from: string | undefined, act: string | undefined) {
  const entry = from ? findEntry(from) : undefined;
  return entry ? { entry, work: entryWork(entry, entry.acts.find((one) => one.id === act) ?? entry.acts[0]) } : { entry: undefined, work: blankWork };
}
/** What the function calls the things it's given, read from the code itself. */
export function namesIn(code: string, language: Language, name: string, count: number): string[] {
  const safe = name.replace(/[^\w]/g, ""), found = (language === "python" ? new RegExp(`def\\s+${safe}\\s*\\(([^)]*)\\)`) : new RegExp(`function\\s+${safe}\\s*\\(([^)]*)\\)`)).exec(code)?.[1].split(",").map((one) => one.replace(/[:=].*/, "").trim()).filter(Boolean) ?? [];
  return Array.from({ length: count }, (_, i) => found[i] ?? `Number ${i + 1}`);
}
/** Reads what somebody typed as a value. A few numbers with commas between them are a list, brackets or not. */
export function readValue(text: string): { value: unknown } | undefined {
  const words = text.trim();
  if (/→|->/.test(words)) { const values = words.split(/\s*(?:→|->)\s*/).filter(Boolean).map(Number); return values.some(Number.isNaN) ? undefined : { value: values.reduceRight<object | null>((next, value) => ({ value, next }), null) }; }
  if (/^-?\d+(\.\d+)?(\s*[, ]\s*-?\d+(\.\d+)?)+$/.test(words)) return { value: words.split(/[\s,]+/).map(Number) };
  try { return { value: JSON.parse(words.replace(/\bTrue\b/g, "true").replace(/\bFalse\b/g, "false").replace(/\bNone\b/g, "null").replace(/^'(.*)'$/s, '"$1"')) }; } catch { return /^[\w ]+$/.test(words) ? { value: words } : undefined; }
}
type Link = { value: number; next: Link | null };
const isLink = (value: unknown): value is Link => typeof value === "object" && value !== null && "value" in value && "next" in value;
export function shownValue(value: unknown): string {
  if (isLink(value)) { const out: string[] = []; for (let link: Link | null = value; link && out.length < 40; link = link.next) out.push(JSON.stringify(link.value)); return out.join(" → "); }
  return JSON.stringify(value)?.replace(/,(?=\S)/g, ", ").replace(/":/g, "\": ") ?? "nothing";
}
