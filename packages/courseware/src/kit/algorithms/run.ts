import type { Cell, CellsFrame, Count, Figure, Mark, NetFrame, NetLink, Pointer, RowFrame, Span } from "../types";

/** A proper minus sign, which reads better at size. */
const shown = (value: string | number) => (typeof value === "number" ? String(value).replace("-", "−") : value);
/** Pictures for the algorithms lessons. Each one is made by running the real thing and drawing what it did. */
type More = { pointers?: readonly Pointer[]; span?: Span; count?: Count; under?: (index: number) => string | undefined };
export const cells = (values: readonly (string | number)[], mark: (index: number) => Mark = () => "plain", under?: (index: number) => string | undefined): Cell[] => values.map((value, i) => ({ text: shown(value), mark: mark(i), ...(under && { under: under(i) }) }));
export const line = (values: readonly (string | number)[], mark?: (index: number) => Mark, { under, ...more }: More = {}): CellsFrame => ({ ...more, cells: cells(values, mark, under) });
export const named = (name: string, values: readonly (string | number)[], mark?: (index: number) => Mark, { under, pointers, span }: More = {}): RowFrame & { name: string } => ({ name, cells: cells(values, mark, under), ...(pointers && { pointers }), ...(span && { span }) });
/** Things that stay themselves while they move about. */
export const things = (values: readonly { id: string; text: string | number }[], mark: (id: string, index: number) => Mark = () => "plain", under?: (index: number) => string): Cell[] => values.map(({ id, text }, i) => ({ id, text: shown(text), mark: mark(id, i), ...(under && { under: under(i) }) }));
export const places = (values: readonly (string | number)[]) => values.map((text, i) => ({ id: `t${i}`, text }));
export const total = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0);
export const n = (value: number) => value.toLocaleString("en-GB", { maximumFractionDigits: 1 });
export const js = (label: string, code: string, ...lines: readonly (readonly number[])[]): Figure => ({ kind: "code", label, language: "javascript", code, frames: lines.map((one) => ({ lines: one })) });
/** Code and the thing it's working on, moving together. */
export const beside = (label: string, code: Figure, drawing: Figure): Figure => ({ kind: "pair", label, figures: [code, drawing], frames: code.frames.map(() => ({})) });

/** Two fingers closing in on a pair with a wanted total, in a sorted list. */
export function pairSteps(list: readonly number[], wanted: number) {
  const steps: { left: number; right: number; sum: number }[] = [];
  let left = 0, right = list.length - 1;
  while (left < right) {
    const sum = list[left] + list[right];
    steps.push({ left, right, sum });
    if (sum === wanted) break;
    if (sum < wanted) left += 1; else right -= 1;
  }
  return steps;
}
/** Every state of a merge: how many are used from each side, and what's come out. */
export function mergeSteps(a: readonly number[], b: readonly number[]) {
  const steps: { i: number; j: number; out: number[]; from?: "a" | "b" }[] = [{ i: 0, j: 0, out: [] }];
  let i = 0, j = 0;
  const out: number[] = [];
  while (i < a.length || j < b.length) {
    const from = j >= b.length || (i < a.length && a[i] <= b[j]) ? "a" : "b";
    out.push(from === "a" ? a[i++] : b[j++]);
    steps.push({ i, j, out: [...out], from });
  }
  return steps;
}
/** The longest stretch with no repeats ending at each place. */
export function distinctSteps(text: string) {
  const last = new Map<string, number>();
  let left = 0, best = 0;
  return [...text].map((letter, right) => {
    const seen = last.get(letter), before = left;
    if (seen !== undefined) left = Math.max(left, seen + 1);
    last.set(letter, right);
    best = Math.max(best, right - left + 1);
    return { left, right, letter, seen, before, best, last: new Map(last) };
  });
}
/** Everything multiplied except the one at each place, with what was carried at each step. */
export function exclusiveProducts(values: readonly number[]) {
  const plain = (value: number) => (value === 0 ? 0 : value); // no -0 on the page
  const out: number[] = [], forward: { carried: number; out: number[] }[] = [], back: { carried: number; out: number[] }[] = [];
  let carried = 1;
  for (const value of values) { out.push(carried); carried = plain(carried * value); forward.push({ carried, out: [...out] }); }
  carried = 1;
  for (let i = values.length - 1; i >= 0; i -= 1) { out[i] = plain(out[i] * carried); carried = plain(carried * values[i]); back.push({ carried, out: [...out] }); }
  return { forward, back, out };
}

/** A chain laid out in a line. `links` are the ones that aren't simply from each to the next. */
export type ChainLook = { mark?: (id: string, index: number) => Mark | undefined; links?: readonly NetLink[]; pointers?: Record<string, string | undefined>; count?: Count; note?: (id: string) => string | undefined; move?: Record<string, readonly [number, number]>; kept?: NetFrame["kept"]; text?: Record<string, string>; y?: number };
export const straight = (ids: readonly string[]): NetLink[] => ids.slice(1).map((to, i) => ({ from: ids[i], to }));
export function chain(ids: readonly string[], { mark, links = straight(ids), pointers = {}, count, note, move = {}, kept, text = {}, y = 50 }: ChainLook = {}): NetFrame {
  const x = (i: number) => (ids.length === 1 ? 50 : 8 + (84 * i) / (ids.length - 1));
  return {
    nodes: ids.map((id, i) => ({ id, text: text[id] ?? id, x: move[id]?.[0] ?? x(i), y: move[id]?.[1] ?? y, mark: mark?.(id, i) ?? "plain", ...(note?.(id) !== undefined && { note: note(id) }) })),
    links, ...(count && { count }), ...(kept && { kept }),
    pointers: Object.entries(pointers).flatMap(([label, at]) => (at === undefined ? [] : [{ label, at }])),
  };
}
/** Two walkers on a chain with a tail and a loop: where each is after every step, and where they meet. */
export function chase(tail: number, loop: number) {
  const place = (step: number) => (step < tail ? step : tail + ((step - tail) % loop));
  const steps: { slow: number; fast: number }[] = [{ slow: 0, fast: 0 }];
  do steps.push({ slow: place(steps.length), fast: place(steps.length * 2) }); while (steps.at(-1)!.slow !== steps.at(-1)!.fast);
  const meet = steps.at(-1)!.slow, walk: { front: number; back: number }[] = [{ front: 0, back: meet }];
  while (walk.at(-1)!.front !== walk.at(-1)!.back) walk.push({ front: place(walk.length), back: place(steps.length - 1 + walk.length) });
  return { steps, meet, walk, entrance: tail };
}
