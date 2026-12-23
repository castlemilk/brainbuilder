/* eslint-disable @typescript-eslint/no-explicit-any -- these hold whatever somebody's program puts in them */
import { Fn, give, kinds, spellJs, type Spelling } from "../record";
import { CppReader, cppMember, cppShelf } from "./cpp";
import { GoReader, goMember, goShelf, tags } from "./go";
import { JavaReader, javaFresh, javaMethod, javaShelf } from "./java";
import { compare, pointed, type Node, type Ty } from "./reader";
import { asSort, Keyed, pair, sortOf, Unique, type Kit } from "./shelf";

/** What makes a typed language itself: how it's read, what it comes with, and the few places it does things its own way. */
export type Tongue = {
  spell: Spelling;
  read: (code: string) => Node;
  shelf: (kit: Kit) => Record<string, unknown>;
  /** The methods its lists, maps and text have. */
  member: (object: any, name: string, kit: Kit) => { value: unknown } | undefined;
  fresh: (name: string, given: unknown[], kit: Kit) => unknown;
  compare: (a: unknown, b: unknown) => number;
  /** A method can use its own fields without saying whose they are. */
  implicit?: boolean;
  /** Lists have a `length` to read. */
  lengths?: boolean;
  /** What to do about a name nobody's made yet. */
  make1: string;
  /** Whether a value could go where this kind's wanted. It tells apart functions that share a name. */
  suits: (ty: Ty | undefined, value: unknown) => boolean;
  /** A new list takes on what the old one was. */
  alike: (from: object, to: object) => void;
  bring: (ty: Ty | undefined, value: unknown, kit: Kit, fields: (type: string) => [string, Ty | undefined][]) => unknown;
  give: (value: unknown) => unknown;
};

const twice = (read: new (code: string, known?: Map<string, Ty>) => { read(): Node }) => (code: string) => {
  // Once to find out what every class and function gives back, and once knowing it.
  const known = new Map<string, Ty>(); try { new read(code, known).read(); } catch { /* The second time round says what's wrong. */ } return new read(code, known).read();
};
const suits = (ty: Ty | undefined, value: any): boolean => { switch (ty?.n) { case "int": case "float": return typeof value === "number"; case "bool": return typeof value === "boolean"; case "char": return typeof value === "string" && value.length === 1; case "text": return typeof value === "string"; case "list": return Array.isArray(value); case "map": return value instanceof Map; case "set": return value instanceof Set; case "class": return value === null || (typeof value === "object" && kinds.get(value) === ty.name); default: return true; } };
/** Turns a problem's example into what the function says it takes. Nowhere in a chain is −1, because these can't put null in a list of whole numbers. */
const bringTo = (sort: (ty: Ty) => string | undefined, ordered: boolean) => function bring(ty: Ty | undefined, value: any, kit: Kit, fields: (type: string) => [string, Ty | undefined][]): unknown {
  const inner = (of: Ty | undefined, one: unknown) => bring(of, one, kit, fields), to = ty?.n === "pointer" ? ty.of?.[0] : ty;
  if (value === null || value === undefined) return to?.n === "int" && to.sort !== "boxed" ? -1 : to?.n === "optional" ? asSort([], "optional") : to?.n === "list" ? asSort([], sort(to) ?? "list") : null;
  switch (to?.n) {
    case "list": { const list = [...value].map((one) => inner(to.of?.[0], one)), kind = sort(to); if (kind) asSort(list, kind); if (to.name) tags.set(list, to.name); return list; }
    case "map": return new Keyed(Object.entries(value).map(([key, one]) => [to.of?.[0]?.n === "int" ? Number(key) : key, inner(to.of?.[1], one)] as const), to.sort === "sorted" ? compare : undefined);
    case "set": return new Unique([...value].map((one) => inner(to.of?.[0], one)), to.sort === "sorted" && ordered ? compare : undefined);
    case "pair": return pair(...[...value].map((one, i) => inner(to.of?.[i], one)));
    case "optional": return asSort([inner(to.of?.[0], value)], "optional");
    case "class": {
      const all = fields(to.name!), rest = all.at(-1)?.[1]?.n === "list";
      const made = kit.build(to.name!, all.map(([name, kind], i) => inner(kind, Array.isArray(value) ? (rest && i === all.length - 1 ? value.slice(i) : value[i]) : value[name])), all.map(([name]) => name));
      if (ty?.n === "pointer") pointed.add(made); return made;
    }
    default: return Array.isArray(value) ? asSort(value.map((one) => inner(undefined, one)), "list") : value;
  }
};
const giveBack = (value: unknown): unknown => {
  if (sortOf(value) === "optional") return (value as unknown[]).length ? giveBack((value as unknown[])[0]) : null;
  if (sortOf(value) === "builder") return (value as unknown[]).join("");
  if (Array.isArray(value)) return value.map(giveBack);
  if (value instanceof Set) return [...value].map(giveBack);
  if (value instanceof Map) return Object.fromEntries([...value].map(([key, one]) => [String(key), giveBack(one)]));
  if (typeof value !== "object" || value === null || value instanceof Fn) return give(value);
  const kind = kinds.get(value), plain = Object.fromEntries(Object.entries(value).map(([key, one]) => [key, giveBack(one)]));
  if (kind === "Links") return { ...plain, next: (plain.next as unknown[]).map((one) => (one === -1 ? null : one)), head: plain.head === -1 ? null : plain.head };
  return kind === "Run" ? Object.values(plain) : plain;
};
const alike = (from: object, to: object) => { if (tags.has(from)) tags.set(to, tags.get(from)!); const kind = sortOf(from); if (kind) asSort(to, kind); };
const shared = { compare, suits, alike, give: giveBack };
const thing = (object: any, name: string, kit: Kit): { value: unknown } | undefined => {
  if (typeof object !== "object" || object === null) return undefined;
  const fn = (run: (...given: any[]) => unknown) => ({ value: new Fn(name, (given) => run(...given)) });
  switch (name) { case "equals": return fn((one) => object === one || (kit.isA(object, kinds.get(object) ?? "") && isRecord(object) && compare(object, one) === 0)); case "getMessage": return fn(() => object.message ?? null); case "hashCode": return fn(() => kit.recorder.id(object)); case "toString": return fn(() => kinds.get(object) ?? "Object"); default: return undefined; }
};
const isRecord = (object: object) => Object.values(object).every((one) => typeof one !== "object" || one === null);

export const java: Tongue = {
  ...shared, implicit: true, lengths: true, spell: { ...spellJs, missing: "nothing yet" }, make1: "Put its type in front of it the first time", read: twice(JavaReader), shelf: javaShelf, fresh: javaFresh,
  member: (object, name, kit) => { const method = javaMethod(object, name, kit); return method ? { value: new Fn(name, (given) => method(given)) } : thing(object, name, kit); },
  bring: bringTo((ty) => (ty.sort === "array" ? undefined : ty.sort ?? "list"), true),
};
export const cpp: Tongue = {
  ...shared, implicit: true, spell: { yes: "true", no: "false", nothing: "nullptr", missing: "nothing yet" }, make1: "Put its type in front of it the first time", read: twice(CppReader), shelf: cppShelf, fresh: (name, _, kit) => kit.fail(`this page doesn't have ${name} yet`),
  member: (object, name, kit) => cppMember(object, name, kit) ?? (typeof object === "object" && object && pointed.has(object) && name === "get" ? { value: new Fn("get", () => object) } : undefined),
  bring: bringTo((ty) => ty.sort ?? "vector", true),
};
export const go: Tongue = {
  ...shared, spell: { yes: "true", no: "false", nothing: "nil", missing: "nothing yet" }, make1: "Use := the first time", read: twice(GoReader), shelf: goShelf, fresh: (name, _, kit) => kit.fail(`this page doesn't have ${name} yet`), member: goMember, bring: bringTo(() => undefined, true),
};
