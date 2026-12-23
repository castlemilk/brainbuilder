import { codeOf, argsOf, entry as findEntry, fieldsFor, tidyAll, type Act, type Entry, jobOf } from "@brainbuilder/courseware/explorer";
import { answersIn, type Answer, type TypedLanguage } from "@brainbuilder/courseware/answers";
import { languages, run, type Language } from "@brainbuilder/courseware/runner";
import { codingProblems, type CodingProblem } from "@brainbuilder/learning-model";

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
const names = Object.fromEntries(codingProblems.map((problem) => [problem.id, problem.functionName]));
/** The start and the worked answer. JavaScript and Python come with the problem, and the rest with the course. */
export function answerFor(problem: CodingProblem, language: Language): Answer {
  return language === "javascript" || language === "python" ? { start: problem.starterCode[language], answer: problem.solutions[language].replace(/^ {4,8}(?=\S| )/gm, (space) => space.slice(4)) } : answersIn(language satisfies TypedLanguage, names)[problem.id];
}
const each = <T>(make: (language: Language) => T) => Object.fromEntries(languages.map((language) => [language, make(language)])) as Record<Language, T>;
export const problemWork = (problem: CodingProblem): Work => ({ id: problem.id, title: problem.title, empty: true, start: each((language) => gap(answerFor(problem, language).start)), call: each(() => problem.functionName), examples: problem.tests.map((test) => ({ id: test.id, label: test.label, args: test.args, expected: { value: test.expected } })) });
export function entryWork(entry: Entry, act: Act): Work {
  const code = codeOf(act, "javascript");
  return { id: `bench.${entry.id}.${act.id}`, title: entry.acts.length > 1 ? `${entry.title}: ${act.title.toLowerCase()}` : entry.title, start: each((language) => codeOf(act, language)), call: each((language) => act.call[language] ?? act.call.javascript),
    examples: jobOf(entry.id)!.presets.map((preset, i) => { const args = argsOf(act, tidyAll(fieldsFor([act]), preset.values)); return { id: `${i}`, label: preset.title, args, expected: { value: run("javascript", code, { name: act.call.javascript, args }, { quiet: true }).result } }; }) };
}
export const blankWork: Work = {
  id: "bench.blank", title: "A clear bench", call: each(() => "play"),
  start: { javascript: "function play(numbers) {\n  let total = 0;\n  for (const one of numbers) {\n    total += one;\n  }\n  return total;\n}", python: "def play(numbers):\n    total = 0\n    for one in numbers:\n        total += one\n    return total",
    typescript: "function play(numbers: number[]): number {\n  let total = 0;\n  for (const one of numbers) {\n    total += one;\n  }\n  return total;\n}", java: "int play(int[] numbers) {\n  int total = 0;\n  for (int one : numbers) {\n    total += one;\n  }\n  return total;\n}",
    cpp: "int play(vector<int> numbers) {\n  int total = 0;\n  for (int one : numbers) {\n    total += one;\n  }\n  return total;\n}", go: "func play(numbers []int) int {\n\ttotal := 0\n\tfor _, one := range numbers {\n\t\ttotal += one\n\t}\n\treturn total\n}" },
  examples: [{ id: "0", label: "A few numbers", args: [[4, 1, 7, 3]] }],
};
export function workFrom(from: string | undefined, act: string | undefined) {
  const entry = from ? findEntry(from) : undefined;
  return entry ? { entry, work: entryWork(entry, entry.acts.find((one) => one.id === act) ?? entry.acts[0]) } : { entry: undefined, work: blankWork };
}
/** What the function calls the things it's given, read from the code itself. */
export function namesIn(code: string, language: Language, name: string, count: number): string[] {
  const safe = name.replace(/[^\w]/g, ""), inside = (language === "python" ? new RegExp(`def\\s+${safe}\\s*\\(([^)]*)\\)`) : language === "javascript" || language === "typescript" ? new RegExp(`function\\s+${safe}\\s*\\(((?:[^()]|\\([^()]*\\))*)\\)`) : new RegExp(`\\b${safe}\\s*\\(([^)]*)\\)`)).exec(code)?.[1] ?? "";
  // A comma inside `Map<String, Integer>` doesn't start a new one.
  let deep = 0; const parts = [""]; for (const one of inside) { if ("<[{(".includes(one)) deep += 1; else if (">]})".includes(one)) deep -= 1; if (one === "," && !deep) parts.push(""); else parts[parts.length - 1] += one; }
  const found = parts.map((one) => (language === "java" || language === "cpp" ? /(\w+)\s*$/.exec(one)?.[1] : language === "go" ? /^\s*(\w+)/.exec(one)?.[1] : one.replace(/[:=].*/s, "").trim()) ?? "").filter(Boolean);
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
