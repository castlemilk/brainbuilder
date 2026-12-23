/* eslint-disable @typescript-eslint/no-explicit-any -- these hold whatever somebody's program puts in them */
import { bring, Fn, kinds, type Recorder } from "../record";
import { compare, pointed } from "./reader";

/** What the parts of a language get to use: counting looks and moves, and calling somebody's function. */
export type Kit = { recorder: Recorder; call: (fn: unknown, given: unknown[]) => any; fail: (says: string) => never; build: (name: string, given: unknown[], names?: readonly string[]) => object; tick: () => void;
  /** Whether something was made from this class, or one that builds on it. */ isA: (one: unknown, name: string) => boolean; /** Makes one from the language's own shelf or somebody's class. */ fresh: (name: string, given: unknown[]) => unknown;
  /** Calls a method by name. */ method: (one: unknown, name: string, given: unknown[]) => any; /** Reads a field or a method by name. */ reach: (one: unknown, name: string) => any; /** A method that belongs to a named type, called on something. */ methodOf: (type: string, name: string, self: unknown, given: unknown[]) => any; less: Order };
export type Order = (a: any, b: any) => number;

const inside = (key: unknown): string | undefined => (typeof key === "object" && key !== null && !pointed.has(key) && !(key instanceof Fn) ? JSON.stringify(key, (_, one) => (one instanceof Map || one instanceof Set ? [...one] : one)) : undefined);
/** A map whose keys can be lists or pairs, and which can keep itself in order. */
export class Keyed extends Map<any, any> {
  private readonly real = new Map<string, unknown>();
  constructor(from: Iterable<readonly [unknown, unknown]> = [], readonly order?: Order) { super(); for (const [key, value] of from) this.set(key, value); }
  private key(key: unknown) { const text = inside(key); return text === undefined ? key : this.real.has(text) ? this.real.get(text) : key; }
  get(key: unknown) { return super.get(this.key(key)); }
  has(key: unknown) { return super.has(this.key(key)); }
  set(key: unknown, value: unknown) { const text = this.real && inside(key); if (text !== undefined && this.real && !this.real.has(text)) this.real.set(text, key); return super.set(this.real ? this.key(key) : key, value); }
  delete(key: unknown) { const one = this.key(key), text = inside(key); if (text !== undefined) this.real.delete(text); return super.delete(one); }
  clear() { this.real?.clear(); super.clear(); }
  *entries(): any { const all = [...super.entries()]; if (this.order) all.sort((a, b) => this.order!(a[0], b[0])); yield* all; }
  [Symbol.iterator](): any { return this.entries(); }
  *keys(): any { for (const [key] of this.entries()) yield key; }
  *values(): any { for (const [, value] of this.entries()) yield value; }
}
export class Unique extends Set<any> {
  private readonly real = new Map<string, unknown>();
  constructor(from: Iterable<unknown> = [], readonly order?: Order) { super(); for (const one of from) this.add(one); }
  private key(key: unknown) { const text = inside(key); return text === undefined ? key : this.real.has(text) ? this.real.get(text) : key; }
  has(one: unknown) { return super.has(this.key(one)); }
  add(one: unknown) { const text = this.real && inside(one); if (text !== undefined && !this.real.has(text)) this.real.set(text, one); return super.add(this.real ? this.key(one) : one); }
  delete(one: unknown) { const key = this.key(one), text = inside(one); if (text !== undefined) this.real.delete(text); return super.delete(key); }
  clear() { this.real?.clear(); super.clear(); }
  *values(): any { const all = [...super.values()]; if (this.order) all.sort(this.order); yield* all; }
  keys(): any { return this.values(); }
  [Symbol.iterator](): any { return this.values(); }
}

/** What sort of list something is, when it isn't a plain one. */
export const sorts = new WeakMap<object, { sort: string; order?: Order }>();
export const sortOf = (list: unknown) => (typeof list === "object" && list !== null ? sorts.get(list)?.sort : undefined);
export const asSort = <T extends object>(list: T, sort: string, order?: Order): T => { sorts.set(list, { sort, ...(order && { order }) }); return list; };
export const pair = (...parts: unknown[]) => { kinds.set(parts, "tuple"); return parts; };

/** A copy that shares nothing with the first, for languages that hand over values and not the thing itself. */
export function copy(value: any): any {
  if (typeof value !== "object" || value === null || value instanceof Fn || pointed.has(value)) return value;
  if (Array.isArray(value)) { const out = value.map(copy); if (kinds.has(value)) kinds.set(out, kinds.get(value)!); const sort = sorts.get(value); if (sort) sorts.set(out, sort); return out; }
  if (value instanceof Keyed) return new Keyed([...value].map(([key, one]) => [key, copy(one)] as const), value.order);
  if (value instanceof Unique) return new Unique([...value], value.order);
  if (value instanceof RegExp) return value;
  const out = Object.assign(Object.create(null) as object, Object.fromEntries(Object.entries(value).map(([key, one]) => [key, copy(one)])));
  if (kinds.has(value)) kinds.set(out, kinds.get(value)!); if (shapes.has(value)) shapes.set(out, shapes.get(value)!); return out;
}
/** Which class something was made from. */
export const shapes = new WeakMap<object, any>();
/** A pair that's one entry of a map, still attached to it. */
export const linked = new WeakMap<object, { map: Keyed; key: unknown }>();
export const link = (map: Keyed, key: unknown) => { const one = pair(key, map.get(key)); linked.set(one, { map, key }); return one; };
export const brought = (value: unknown): unknown => { const one = bring(value); return one instanceof Map ? new Keyed(one) : one instanceof Set ? new Unique(one) : one; };

/* ---------- Lists, counted ---------- */
export const limit = 1_000_000;
export const lists = (kit: Kit) => {
  const { recorder, fail } = kit;
  const room = (size: number) => { if (size > limit) fail("that would make something with more than a million things in it"); if (!(size >= 0)) fail(`you can't have ${size} things in a list`); return size; };
  const some = (list: unknown[], what: string) => { if (!list.length) fail(`there's nothing left to ${what}`); };
  const within = (list: ArrayLike<unknown>, at: number) => (at < 0 || at >= list.length || !Number.isInteger(at) ? fail(list.length ? `there's no place ${String(at).replace("-", "−")}. The places go from 0 to ${list.length - 1}` : "there's nothing in this list, so it has no places") : at);
  const heapUp = (list: unknown[], order: Order) => { let i = list.length - 1; while (i > 0) { const up = (i - 1) >> 1; recorder.looks += 2; if (order(list[i], list[up]) >= 0) break; [list[i], list[up]] = [list[up], list[i]]; recorder.move(list, up); i = up; } };
  const heapDown = (list: unknown[], order: Order, from = 0) => { let i = from; for (;;) { let least = i; for (const down of [2 * i + 1, 2 * i + 2]) if (down < list.length) { recorder.looks += 1; if (order(list[down], list[least]) < 0) least = down; } if (least === i) return; [list[i], list[least]] = [list[least], list[i]]; recorder.move(list, i); i = least; } };
  const orderOf = (list: object) => sorts.get(list)?.order ?? compare;
  return {
    room, within, heapUp, heapDown, orderOf, some,
    push: (list: unknown[], one: unknown) => { room(list.length + 1); if (sortOf(list) === "heap") { list.push(one); recorder.move(list, list.length - 1); heapUp(list, orderOf(list)); } else { list.push(one); recorder.move(list, list.length - 1); } },
    unshift: (list: unknown[], one: unknown) => { room(list.length + 1); list.unshift(one); recorder.move(list, 0); },
    pop: (list: unknown[]) => { const one = list.pop(); recorder.move(list, list.length); return one; },
    shift: (list: unknown[]) => { if (sortOf(list) !== "heap") { const one = list.shift(); recorder.move(list, 0); return one; } const [first] = list, last = list.pop(); if (list.length) { list[0] = last; recorder.move(list, 0); heapDown(list, orderOf(list)); } else recorder.move(list, 0); return first; },
    first: (list: unknown[]) => { recorder.look(list, 0); return list[0]; },
    last: (list: unknown[]) => { recorder.look(list, list.length - 1); return list.at(-1); },
    sort: (list: unknown[], order: Order = compare, from = 0, to = list.length) => { let turns = 0; const sorted = list.slice(from, to).sort((a, b) => { recorder.looks += 2; if ((turns += 1) % 8 === 0) kit.tick(); return order(a, b); }); sorted.forEach((one, i) => { list[from + i] = one; }); recorder.move(list, undefined, sorted.length); },
    insert: (list: unknown[], at: number, all: readonly unknown[]) => { room(list.length + all.length); list.splice(at, 0, ...all); recorder.move(list, at, Math.max(1, list.length - at)); },
    remove: (list: unknown[], at: number, count = 1) => { const gone = list.splice(at, count); recorder.move(list, at, Math.max(1, list.length - at)); return gone[0]; },
  };
};
export type Lists = ReturnType<typeof lists>;
/** An order somebody wrote themselves. It can say which goes first, or whether one goes before the other. */
export const ordered = (kit: Kit, fn: unknown): Order => (a, b) => { const said = kit.call(fn, [a, b]); return typeof said === "boolean" ? (said ? -1 : kit.call(fn, [b, a]) ? 1 : 0) : Number(said); };

/** A place in a list, a map or a set that can be moved along. It's never drawn. */
export class Spot extends Fn {
  constructor(readonly inside: any, readonly keys: ArrayLike<unknown>, readonly at: number, readonly back = false, readonly write?: (at: number, value: unknown) => void) { super("a place", () => undefined); }
  shifted(by: number) { return new Spot(this.inside, this.keys, this.at + by, this.back, this.write); }
  get real() { return this.back ? this.keys.length - 1 - this.at : this.at; }
  get key(): unknown { const one = this.keys[this.real]; return this.inside instanceof Keyed && this.at < this.keys.length ? link(this.inside, one) : one; }
}
/** Text that's being built up a letter at a time. */
export const builder = (from = "") => asSort([...from] as unknown[], "builder");
export const letters = (value: unknown) => (sortOf(value) === "builder" ? (value as unknown[]).join("") : value);
export const digit = (one: string) => /^\p{Nd}$/u.test(one), letter = (one: string) => /^\p{L}$/u.test(one);
