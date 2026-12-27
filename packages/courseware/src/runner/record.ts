/**
 * What a program did, step by step. Both languages run in a small interpreter written here, not in the browser's own
 * engine, so somebody's code can't reach the page it's on, can't run for ever, and can be watched line by line.
 */
export type Ref = { ref: number };
export type Value = string | number | boolean | null | undefined | Ref | { fn: string };
export type Thing =
  | { kind: "list"; items: readonly Value[]; more?: number; fixed?: boolean }
  | { kind: "set"; items: readonly Value[]; more?: number }
  | { kind: "map"; entries: readonly (readonly [Value, Value])[]; more?: number }
  | { kind: "object"; name?: string; fields: readonly (readonly [string, Value])[] };
/** `at` is a place in a list or a string, or a key in a map. */
export type Touch = { ref?: number; name?: string; at: Value };
export type Step = {
  /** Counted from 1. */
  line: number;
  /** Said in plain words, with code in backticks. */
  says: string;
  kind: "start" | "set" | "ask" | "each" | "do" | "back" | "stop";
  /** The answer, when the step was a question. */
  yes?: boolean;
  vars: readonly (readonly [string, Value])[];
  heap: ReadonlyMap<number, Thing>;
  looked: readonly Touch[];
  changed: readonly Touch[];
  /** Calls that are waiting, outermost first, this one last. */
  calls: readonly string[];
  /** Looks and moves so far. */
  looks: number;
  moves: number;
};
export type Trouble = { line?: number; says: string; kind: "spelling" | "running" | "long" | "missing" };
export type Trace = { steps: readonly Step[]; result?: unknown; trouble?: Trouble; printed: readonly string[]; looks: number; moves: number; /** Everything it did, looks and moves included. For comparing two ways of doing the same thing. */ work: number; /** The steps past this many weren't kept. */ cut?: boolean };
export type Call = { name: string; args: readonly unknown[] };
export type RunOptions = { /** How many steps to keep. */ keep?: number; /** How much work before it's stopped. */ limit?: number; /** Count, but don't keep the steps. */ quiet?: boolean };

export class Stop extends Error {
  constructor(readonly trouble: Trouble) { super(trouble.says); }
}
const biggest = 40;
/** What sort of list something is, when it isn't a plain one: a stack, a heap, text being built up, or something that might not be there. */
export const sorts = new WeakMap<object, { sort: string; order?: (a: unknown, b: unknown) => number }>();
/** What somebody would say a value is: what's in it if it might not be there, and the text so far if it's being built up. */
const seenAs = (value: unknown): unknown => { const sort = typeof value === "object" && value !== null ? sorts.get(value)?.sort : undefined; return sort === "optional" ? ((value as unknown[]).length ? (value as unknown[])[0] : null) : value; };
/** Something a program made with a class of its own, or a plain `{}`. */
export const kinds = new WeakMap<object, string>();
export class Fn {
  constructor(readonly name: string, readonly call: (args: unknown[], self?: unknown) => unknown, readonly node?: unknown) {}
}

export class Recorder {
  readonly steps: Step[] = [];
  readonly printed: string[] = [];
  looks = 0;
  moves = 0;
  cut = false;
  private work = 0;
  /** Looks inside things like `includes` don't tick, so they're counted here too. */
  get done() { return this.work + this.looks + this.moves; }
  private ids = new WeakMap<object, number>();
  private things = new WeakMap<object, Thing>();
  private nextId = 1;
  private looked: Touch[] = [];
  private changed: Touch[] = [];
  readonly calls: string[] = [];
  constructor(private readonly options: RunOptions = {}) {}

  tick(line?: number) {
    this.work += 1;
    if (this.work > (this.options.limit ?? 400_000)) throw new Stop({ kind: "long", line, says: "This went on for a very long time, so it was stopped. Is there a loop that never ends?" });
  }
  id(object: object) {
    let id = this.ids.get(object);
    if (!id) this.ids.set(object, (id = this.nextId++));
    return id;
  }
  look(object: object | string, at: Value, times = 1, name?: string) {
    this.looks += times;
    if (!this.options.quiet && this.looked.length < 60) this.looked.push(typeof object === "string" ? { name, at } : { ref: this.id(object), at });
  }
  move(object: object, at: Value, times = 1) {
    this.moves += times;
    this.things.delete(object);
    if (!this.options.quiet && this.changed.length < 60) this.changed.push({ ref: this.id(object), at });
  }
  /** Its insides changed in a way nobody counts. */
  touch(object: object) { this.things.delete(object); }

  value(given: unknown): Value {
    const value = seenAs(given);
    if (value === null || value === undefined || typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
    if (typeof value === "bigint") return `${value}`;
    if (typeof value === "object" && !(value instanceof Fn) && !(value instanceof RegExp)) return { ref: this.id(value) };
    return { fn: value instanceof Fn ? value.name : String(value) };
  }
  private thing(object: object): Thing {
    const kept = this.things.get(object);
    if (kept) return kept;
    const cut = <T>(all: readonly T[]) => (all.length > biggest ? all.slice(0, biggest) : all);
    const more = (size: number) => (size > biggest ? { more: size - biggest } : {});
    const thing: Thing = Array.isArray(object) ? { kind: "list", items: cut(object).map((one) => this.value(one)), ...more(object.length), ...(kinds.get(object) === "tuple" && { fixed: true }) }
      : object instanceof Set ? { kind: "set", items: cut([...object]).map((one) => this.value(one)), ...more(object.size) }
      : object instanceof Map ? { kind: "map", entries: cut([...object]).map(([key, value]) => [this.value(key), this.value(value)] as const), ...more(object.size) }
      : { kind: "object", ...(kinds.get(object) && { name: kinds.get(object) }), fields: Object.entries(object).map(([key, value]) => [key, this.value(value)] as const) };
    this.things.set(object, thing);
    return thing;
  }
  private heap(roots: readonly unknown[]) {
    const heap = new Map<number, Thing>(), waiting: object[] = [];
    const add = (given: unknown) => { const value = seenAs(given); if (typeof value === "object" && value !== null && !(value instanceof Fn) && !(value instanceof RegExp) && !heap.has(this.id(value)) && heap.size < 400) { heap.set(this.id(value), this.thing(value)); waiting.push(value); } };
    roots.forEach(add);
    while (waiting.length) {
      const object = waiting.shift()!;
      if (Array.isArray(object)) object.slice(0, biggest).forEach(add);
      else if (object instanceof Set) [...object].slice(0, biggest).forEach(add);
      else if (object instanceof Map) [...object].slice(0, biggest).forEach(([key, value]) => { add(key); add(value); });
      else Object.values(object).forEach(add);
    }
    return heap;
  }
  /** Keep where everything is. `says` waits to be asked, because most of a long run is never read. */
  step(line: number, kind: Step["kind"], says: () => string, vars: () => readonly (readonly [string, unknown])[], yes?: boolean) {
    const { looked, changed } = this;
    this.looked = []; this.changed = [];
    if (this.options.quiet) return;
    if (this.steps.length >= (this.options.keep ?? 1500)) { this.cut = true; return; }
    const now = vars().filter(([, value]) => !(value instanceof Fn));
    this.steps.push({ line, kind, says: says(), ...(yes !== undefined && { yes }), vars: now.map(([name, value]) => [name, this.value(value)] as const), heap: this.heap(now.map(([, value]) => value)), looked, changed, calls: [...this.calls], looks: this.looks, moves: this.moves });
  }
  trace(result: unknown, trouble?: Trouble): Trace {
    return { steps: this.steps, ...(trouble ? { trouble } : { result }), printed: this.printed, looks: this.looks, moves: this.moves, work: this.done, ...(this.cut && { cut: true }) };
  }
}

/** A value as somebody would write it down, kept short. `words` are how a language spells yes, no and nothing. */
export type Spelling = { yes: string; no: string; nothing: string; missing: string };
export const spellJs: Spelling = { yes: "true", no: "false", nothing: "null", missing: "undefined" };
export const spellPython: Spelling = { yes: "True", no: "False", nothing: "None", missing: "None" };
export function written(given: unknown, spell: Spelling = spellJs, room = 8, deep = 0): string {
  const value = typeof given === "object" && given !== null && sorts.get(given)?.sort === "builder" ? (given as unknown[]).join("") : seenAs(given);
  if (value === true) return spell.yes;
  if (value === false) return spell.no;
  if (value === null) return spell.nothing;
  if (value === undefined) return spell.missing;
  if (typeof value === "number") return value === Infinity ? "infinity" : value === -Infinity ? "−infinity" : Object.is(value, -0) ? "0" : String(Number.isInteger(value) ? value : Math.round(value * 1000) / 1000).replace("-", "−");
  if (typeof value === "string") return `"${value.length > 40 ? `${value.slice(0, 38)}…` : value}"`;
  if (value instanceof Fn) return `the function ${value.name || "you passed"}`;
  if (value instanceof RegExp || typeof value !== "object") return String(value);
  if (deep > 2) return "…";
  const some = (all: readonly string[], size: number) => [...all, ...(size > room ? ["…"] : [])].join(", ");
  if (Array.isArray(value)) { const inside = some(value.slice(0, room).map((one) => written(one, spell, room, deep + 1)), value.length); return kinds.get(value) === "tuple" ? `(${inside})` : `[${inside}]`; }
  if (value instanceof Set) return value.size ? `{${some([...value].slice(0, room).map((one) => written(one, spell, room, deep + 1)), value.size)}}` : "empty";
  if (value instanceof Map) return value.size ? `{${some([...value].slice(0, room).map(([key, one]) => `${written(key, spell, room, deep + 1)}: ${written(one, spell, room, deep + 1)}`), value.size)}}` : "empty";
  const fields = Object.entries(value);
  return `${kinds.get(value) ?? ""}{${some(fields.slice(0, room).map(([key, one]) => `${key}: ${written(one, spell, room, deep + 1)}`), fields.length)}}`;
}
/** Everything that goes in is copied, so a program can't change what it was given for next time. */
export function bring<T>(value: T): T {
  if (Array.isArray(value)) return value.map(bring) as T;
  if (value instanceof Map) return new Map([...value].map(([key, one]) => [bring(key), bring(one)])) as T;
  if (value instanceof Set) return new Set([...value].map(bring)) as T;
  if (typeof value === "object" && value !== null) return Object.assign(Object.create(null) as object, Object.fromEntries(Object.entries(value).map(([key, one]) => [key, bring(one)]))) as T;
  return value;
}
/** What comes out, as plain data. */
export function give(value: unknown, seen: readonly unknown[] = []): unknown {
  if (typeof value !== "object" || value === null) return value instanceof Fn ? undefined : value;
  if (seen.includes(value)) return "(goes round in a circle)";
  const inside = [...seen, value];
  if (Array.isArray(value)) return Array.from(value, (one) => give(one, inside));
  if (value instanceof Set) return [...value].map((one) => give(one, inside));
  if (value instanceof Map) return Object.fromEntries([...value].map(([key, one]) => [String(key), give(one, inside)]));
  if (value instanceof Fn || value instanceof RegExp) return undefined;
  return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, give(one, inside)]));
}
/** The same answer, whatever it's made of. Decimals only have to be very close. */
export function same(a: unknown, b: unknown): boolean {
  if (typeof a === "number" && typeof b === "number") return a === b || Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((one, i) => same(one, b[i]));
  if (typeof a === "object" && typeof b === "object" && a && b && !Array.isArray(a) && !Array.isArray(b)) {
    const keys = Object.keys(a), others = Object.keys(b);
    return keys.length === others.length && keys.every((key) => key in b && same((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
  }
  return a === b || (a === undefined && b === null) || (a === null && b === undefined);
}
