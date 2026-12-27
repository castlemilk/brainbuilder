import type { CodingDifficulty, CodingProblem } from "../coding";

/** A case the page checks for itself: what goes in, and what should come out. */
export type HereCase = { label: string; args: readonly unknown[]; expected: unknown };
/**
 * Problems the page can check on its own, with no server. They have more cases than the two examples, and most have a
 * big one, made when it's needed, that a slow way can't finish in a fair number of steps.
 */
export type HereChecks = { cases: readonly HereCase[]; big?: { says: string; args: () => unknown[] }; /** Changing what you’re given is the point, as it is with a chain. */ changes?: true; /** The approach it wants, by its name in the interview course. */ approach?: string };

export type Written = {
  id: string; title: string; category: string; difficulty: CodingDifficulty; fn: string; takes: readonly string[];
  /** What it asks, in a sentence or two, and never how. */
  ask: string; exactly: string; limits: readonly string[];
  examples: readonly (readonly [label: string, args: readonly unknown[], out: unknown, why: string])[];
  cases: readonly (readonly [label: string, args: readonly unknown[], out: unknown])[];
  big?: HereChecks["big"]; changes?: true; approach?: string;
  practises: readonly [string, string, ...string[]]; summary: string;
  hints: readonly [string, string, string]; why: string; steps: readonly string[]; time: string; room: string;
  /** Lessons that teach it, the main one first. */
  lessons: readonly string[];
  javascript: string; python: string;
};
const snake = (name: string) => name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
export function make(one: Written): CodingProblem {
  const all = [...one.examples.map(([label, args, expected]) => ({ label, args, expected })), ...one.cases.map(([label, args, expected]) => ({ label, args, expected }))];
  return {
    id: one.id, title: one.title, category: one.category, difficulty: one.difficulty, summary: one.summary, ask: one.ask, prompt: one.exactly, objectives: [...one.practises], constraints: [...one.limits],
    examples: one.examples.map(([, args, output, explanation]) => ({ input: [...args], output, explanation })), hints: [...one.hints], explanation: one.why, walkthrough: [...one.steps], complexity: { time: one.time, space: one.room },
    lessonIds: [...one.lessons], functionName: one.fn,
    starterCode: { javascript: `function ${one.fn}(${one.takes.join(", ")}) {\n  // Hand the answer back with return.\n}\n`, python: `def ${one.fn}(${one.takes.map(snake).join(", ")}):\n    # Hand the answer back with return.\n    pass\n` },
    solutions: { javascript: `${one.javascript.trim()}\n`, python: `${one.python.trim()}\n` },
    testCount: all.length, hiddenTestCount: 0, tests: all.slice(0, one.examples.length).map((test, i) => ({ id: `${one.id}-${i + 1}`, label: test.label, args: [...test.args], expected: test.expected, hidden: false })),
    here: { cases: all, ...(one.big && { big: one.big }), ...(one.changes && { changes: true as const }), ...(one.approach && { approach: one.approach }) },
  };
}
/** The same numbers every time, so a big case is never luck. */
export function numbers(count: number, from: number, to: number, seed = 7): number[] {
  let at = seed;
  return Array.from({ length: count }, () => { at = (at * 48271) % 2147483647; return from + (at % (to - from + 1)); });
}
export const letters = (count: number, among: string, seed = 7) => numbers(count, 0, among.length - 1, seed).map((at) => among[at]).join("");
export type Chain = { value: number; next: Chain } | null;
export type Tree = { value: number; left: Tree; right: Tree } | null;
export const chain = (values: readonly number[]): Chain => values.reduceRight<Chain>((next, value) => ({ value, next }), null);
/** A tree from its rows, top first, with null where there's nobody. */
export function tree(rows: readonly (number | null)[]): Tree {
  if (rows[0] == null) return null;
  const root = { value: rows[0], left: null as Tree, right: null as Tree }, waiting = [root];
  for (let i = 1; i < rows.length; i += 2) { const here = waiting.shift()!; for (const side of ["left", "right"] as const) { const value = rows[side === "left" ? i : i + 1]; if (value != null) { const fresh = { value, left: null as Tree, right: null as Tree }; here[side] = fresh; waiting.push(fresh); } } }
  return root;
}
