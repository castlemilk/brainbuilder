import type { Chapter } from "../kit/algorithms";
import { drawer, run, type Language, type Look, type Picture, type Trace, type Value } from "../runner";
import { cpp } from "./code/cpp";
import { go } from "./code/go";
import { java } from "./code/java";
import { typescript } from "./code/typescript";
import { finding } from "./finding";
import { keeping } from "./keeping";
import { pairing } from "./pairing";
import { ordering } from "./sorting";
import { lettering, stretching } from "./stretching";
import { joining, turning, without } from "./turning";
import type { Act, Entry, Field, Given, Job, Note, Values } from "./types";

export * from "./types";
/** Every job, in the order the course teaches them. A new chapter adds its jobs here, and everything else follows. */
const drafts: readonly Job[] = [keeping, finding, pairing, stretching, turning, joining, without, lettering, ordering];
const pages = (raw: string) => new Map(raw.trim().split(/^# /m).slice(1).map((one) => [one.slice(0, one.indexOf("\n")).trim(), one.slice(one.indexOf("\n") + 1).trimEnd()] as const));
const more = { typescript: pages(typescript), java: pages(java), cpp: pages(cpp), go: pages(go) };
const everyLanguage = (entry: Entry, act: Act): Act => { const found = Object.entries(more).flatMap(([language, all]) => { const code = all.get(`${entry.id}.${act.id}`); return code ? [[language, code] as const] : []; }); return { ...act, code: { ...act.code, ...Object.fromEntries(found) }, call: { ...act.call, ...Object.fromEntries(found.map(([language]) => [language, act.call.javascript])) } }; };
export const jobs: readonly Job[] = drafts.map((job) => ({ ...job, entries: job.entries.map((entry) => ({ ...entry, acts: entry.acts.map((act) => everyLanguage(entry, act)) })) }));
export const entries: readonly Entry[] = jobs.flatMap((job) => job.entries);
export const entry = (id: string) => entries.find((one) => one.id === id);
export const jobOf = (id: string) => jobs.find((job) => job.entries.some((one) => one.id === id));
export const jobsIn = (chapter: Chapter["id"]) => jobs.filter((job) => job.chapter === chapter);
/** Lessons with no entry of their own that lean on one taught next door. */
const alongside: Record<string, string> = { "binary-search-invariants": "binary-search", "technique-lower-bound": "binary-search", "technique-sequence-cursors": "two-fingers", "challenge-two-sum": "remember", "hash-table-load": "remember", "technique-linked-rewiring": "linked-list", "challenge-bubble-impl": "bubble-sort", "technique-sorting-partition": "quick-sort", "selection-partition": "quick-sort", "choose-sort": "merge-sort" };
/** The entries that show what a lesson teaches. */
export const entriesFor = (lesson: string) => { const own = entries.filter((one) => one.lesson === lesson); return own.length ? own : entries.filter((one) => one.id === alongside[lesson]); };
export const entriesForProblem = (problem: string) => entries.filter((one) => one.problems?.includes(problem));

const noteAt = /\s*(?:\/\/|#)= (\w+)\s*$/;
/** The code as somebody would write it, without the marks. */
export const codeOf = (act: Act, language: Language) => (act.code[language] ?? "").split("\n").map((line) => line.replace(noteAt, "")).join("\n");
const marksOf = (act: Act, language: Language) => new Map((act.code[language] ?? "").split("\n").flatMap((line, i) => { const key = noteAt.exec(line)?.[1]; return key ? [[i + 1, key] as const] : []; }));

/* ---------- Filling in the words ---------- */
type Heap = Trace["steps"][number]["heap"];
function worth(text: string, vars: ReadonlyMap<string, Value>, heap: Heap): Value {
  const parts = text.match(/[A-Za-z_]\w*|\d+|[[\]()+-]/g) ?? [];
  const one = (): Value => {
    const word = parts.shift();
    if (word === undefined) return undefined;
    if (/^\d/.test(word)) return Number(word);
    if (word === "len") { parts.shift(); const thing = sum(); parts.shift(); const list = typeof thing === "object" && thing && "ref" in thing ? heap.get(thing.ref) : undefined; return typeof thing === "string" ? thing.length : list?.kind === "list" ? list.items.length : undefined; }
    let value = vars.get(word);
    while (parts[0] === "[") { parts.shift(); const at = sum(); parts.shift(); const thing: ReturnType<Heap["get"]> = typeof value === "object" && value && "ref" in value ? heap.get(value.ref) : undefined; value = typeof at !== "number" ? undefined : typeof value === "string" ? value[at] : thing?.kind === "list" ? thing.items[at] : undefined; }
    return value;
  };
  const sum = (): Value => { let value = one(); while (parts[0] === "+" || parts[0] === "-") { const sign = parts.shift(), by = one(); value = typeof value === "number" && typeof by === "number" ? (sign === "+" ? value + by : value - by) : undefined; } return value; };
  return sum();
}
const spoken = (value: Value) => (typeof value === "number" ? (value === -Infinity || value <= -2147483648 ? "nothing yet" : String(value).replace("-", "−")) : typeof value === "string" ? value : value === null || value === undefined ? "nothing" : String(value));
const fill = (words: string, vars: ReadonlyMap<string, Value>, heap: Heap) => words.replace(/\{([^}]+)\}/g, (_, inside: string) => spoken(worth(inside, vars, heap)));

/* ---------- Running one ---------- */
export type Beat = { at: number; line: number; says: string; looks: number; moves: number; yes?: boolean; calls: readonly string[] };
export type Show = { trace: Trace; beats: readonly Beat[]; code: string; picture: (beat: number) => Picture };
export const argsOf = (act: Act, values: Values): readonly unknown[] => act.args?.(values) ?? act.fields.map((field) => values[field.id]);
/** Runs it, and keeps the moments worth stopping at. */
export function show(act: Act, language: Language, values: Values): Show {
  const code = codeOf(act, language), marks = marksOf(act, language), trace = run(language, code, { name: act.call[language] ?? act.call.javascript, args: argsOf(act, values) });
  const beats = trace.steps.flatMap((step, at): Beat[] => {
    const note: Note | undefined = act.notes[marks.get(step.line) ?? ""];
    if (!note || (typeof note !== "string" && step.kind !== "ask")) return [];
    const words = typeof note === "string" ? note : step.yes ? note.yes : note.no;
    if (!words || (typeof note === "string" && step.kind === "ask" && step.line !== marks.size && act.notes[marks.get(step.line)!] !== note)) return [];
    return [{ at, line: step.line, says: fill(words, new Map(step.vars), step.heap), looks: step.looks, moves: step.moves, ...(step.yes !== undefined && { yes: step.yes }), calls: step.calls }];
  });
  const look: Look = { ...(act.tall && { tall: act.tall }), ...(act.mark && { mark: act.mark }), hide: act.hide };
  const draw = drawer(trace, code, look), last = beats.at(-1), end = trace.steps.length - 1;
  // Looks made after the last thing said still happened.
  const all = last && last.at < end ? [...beats.slice(0, -1), { ...last, looks: trace.looks, moves: trace.moves }] : beats;
  return { trace, beats: all, code, picture: (beat) => draw(all[Math.max(0, Math.min(beat, all.length - 1))]?.at ?? 0) };
}
/** How much work it is with more and more to do, counted by really doing it. */
export function growth(job: Job, act: Act, sizes: readonly number[] = [4, 8, 16, 32, 64]): readonly (readonly [number, number])[] {
  return sizes.map((size) => { const { looks, moves } = run("javascript", codeOf(act, "javascript"), { name: act.call.javascript, args: argsOf(act, job.more(size)) }, { quiet: true, limit: 2_000_000 }); return [size, looks + moves] as const; });
}

/* ---------- What people type ---------- */
/** Numbers from anything somebody might type. Anything that isn't one is left out. */
export const numbersIn = (text: string) => (text.match(/-?\d+/g) ?? []).map(Number).filter((one) => Math.abs(one) <= 999);
export function tidy(field: Field, value: Given): Given {
  if (field.kind === "numbers") { const list = (Array.isArray(value) ? value : []).slice(0, field.most ?? 12); return field.sorted ? [...list].sort((a, b) => a - b) : list; }
  if (field.kind === "number") return Math.max(field.min, Math.min(field.max, Math.round(Number(value)) || 0));
  return String(value).toLowerCase().replace(/[^a-z]/g, "").slice(0, field.most ?? 14);
}
/** What both of them can take: in order if either needs it, and never too many for the smaller. */
export function fieldsFor(acts: readonly Act[]): readonly Field[] {
  return acts[0].fields.map((field) => acts.slice(1).reduce<Field>((kept, act) => { const other = act.fields.find((one) => one.id === field.id); return kept.kind === "numbers" && other?.kind === "numbers" ? { ...kept, ...((kept.sorted || other.sorted) && { sorted: true as const }), most: Math.min(kept.most ?? 12, other.most ?? 12) } : kept; }, field));
}
export const tidyAll = (fields: readonly Field[], values: Values): Values => Object.fromEntries(fields.map((field) => [field.id, tidy(field, values[field.id] ?? (field.kind === "numbers" ? [] : field.kind === "number" ? field.min : ""))]));
