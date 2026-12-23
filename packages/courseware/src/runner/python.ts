import { parser } from "@lezer/python";
import { Fn, give, kinds, Recorder, spellPython, Stop, written, type Call, type RunOptions, type Trace } from "./record";

/* eslint-disable @typescript-eslint/no-explicit-any -- values here are whatever the learner's program makes */
type Node = { type: string; line: number; text: string; kids: Node[]; from: number; to: number };
type Given = { all: unknown[]; named: Record<string, unknown> };
type Frame = { seen: Map<Node, unknown>; yields?: unknown[]; home?: Kind; self?: unknown };
class Scope {
  readonly slots = new Map<string, unknown>(); readonly outside = new Map<string, Scope>();
  constructor(readonly up?: Scope, readonly own: ReadonlySet<string> = new Set(), readonly inner = false) {}
  home(name: string): Scope | undefined { for (let scope: Scope | undefined = this; scope; scope = scope.up) if (scope.slots.has(name)) return scope; return undefined; }
}
/** Takes named arguments as well as the usual ones. */
class Py extends Fn { constructor(name: string, readonly run: (given: Given) => unknown, readonly params?: number) { super(name, (args) => run({ all: args, named: {} })); } }
class Kind extends Py {
  parts = new Map<string, unknown>(); readings = new Set<string>();
  constructor(name: string, readonly above: Kind | undefined, build: (given: Given) => unknown) { super(name, build); }
  part(name: string): unknown { return this.parts.has(name) ? this.parts.get(name) : this.above?.part(name); }
  reads(name: string): boolean { return this.readings.has(name) || Boolean(this.above?.reads(name)); }
}
class Module { constructor(readonly name: string, readonly parts: Record<string, unknown>) {} }
class Range { constructor(readonly start: number, readonly stop: number, readonly step: number) {} get size() { return Math.max(0, Math.ceil((this.stop - this.start) / this.step)); } *[Symbol.iterator]() { for (let i = 0; i < this.size; i += 1) yield this.start + i * this.step; } }
class Problem extends Error { constructor(readonly kind: string, message: string, readonly value?: unknown) { super(message); } }
class Jump { constructor(readonly kind: "break" | "continue" | "return", readonly value?: unknown) {} }
const kindOf = new WeakMap<object, Kind>(), missing = new WeakMap<object, () => unknown>();
const fail = (kind: string, says: string): never => { throw new Problem(kind, says); };
const say = (value: unknown) => written(value, spellPython);
const isTuple = (value: unknown): value is unknown[] => Array.isArray(value) && kinds.get(value) === "tuple";
const tuple = (items: unknown[]) => { kinds.set(items, "tuple"); return items; };
const isObject = (value: unknown): value is object => typeof value === "object" && value !== null;
/** Following one of these is a look, like reading a place in a list. The other parts of a link come free. */
const links = new Set(["next", "left", "right"]), isLinked = (map: Map<unknown, unknown>) => map.has("next") || map.has("left");
const limit = 1_000_000;
const guard = (size: number) => { if (size > limit) throw new Stop({ kind: "long", says: "That made something with more than a million things in it, so it was stopped." }); return size; };

const nameOf = (value: unknown): string => value === null || value === undefined ? "None" : typeof value === "boolean" ? "a yes or no" : typeof value === "number" ? "a number" : typeof value === "string" ? "text" : isTuple(value) ? "a tuple" : Array.isArray(value) ? "a list" : value instanceof Map ? "a dict" : value instanceof Set ? "a set" : value instanceof Fn ? "a function" : kinds.get(value as object) ?? "that";
function truth(value: unknown): boolean {
  if (value === null || value === undefined || value === false || value === 0 || value === "") return false;
  if (Array.isArray(value)) return value.length > 0;
  if (value instanceof Map || value instanceof Set || value instanceof Range) return value.size > 0;
  const size = isObject(value) ? kindOf.get(value)?.part("__len__") : undefined;
  return size instanceof Fn ? truth(size.call([value])) : true;
}
function equal(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a == null && b == null) return true;
  if (typeof a === "boolean" && typeof b === "number") return Number(a) === b;
  if (typeof a === "number" && typeof b === "boolean") return a === Number(b);
  if (!isObject(a) || !isObject(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) return isTuple(a) === isTuple(b) && a.length === b.length && a.every((one, i) => equal(one, b[i]));
  if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((one) => b.has(one));
  if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([key, one]) => b.has(key) && equal(one, b.get(key)));
  const own = kindOf.get(a)?.part("__eq__");
  return own instanceof Fn ? truth(own.call([a, b])) : false;
}
function less(a: unknown, b: unknown): boolean {
  if (typeof a === "string" && typeof b === "string") return a < b;
  if ((typeof a === "number" || typeof a === "boolean") && (typeof b === "number" || typeof b === "boolean")) return Number(a) < Number(b);
  if (Array.isArray(a) && Array.isArray(b) && isTuple(a) === isTuple(b)) { for (let i = 0; i < a.length && i < b.length; i += 1) if (!equal(a[i], b[i])) return less(a[i], b[i]); return a.length < b.length; }
  if (a instanceof Set && b instanceof Set) return a.size < b.size && [...a].every((one) => b.has(one));
  const own = isObject(a) ? kindOf.get(a)?.part("__lt__") : undefined;
  if (own instanceof Fn) return truth(own.call([a, b]));
  return fail("TypeError", `you can't compare ${nameOf(a)} with ${nameOf(b)}`);
}
/** Two tuples that are the same have to find the same place in a dict. */
const known = new Map<string, unknown>();
function key(value: unknown): unknown {
  if (value === undefined) return null;
  if (typeof value === "boolean") return Number(value) === 1 ? true : value;
  if (!isObject(value) || value instanceof Fn) return value;
  if (isTuple(value) || kinds.get(value) === "frozenset") {
    const parts = [...(value as Iterable<unknown>)].map(key), name = `${isTuple(value) ? "t" : "f"}${parts.map((one) => (isObject(one) ? `#${ids.get(one) ?? (ids.set(one, ++idCount), idCount)}` : `${typeof one}:${String(one)}`)).join("|")}`;
    const kept = known.get(name); if (kept) return kept; if (known.size > 50_000) known.clear(); known.set(name, value); return value;
  }
  if (kindOf.has(value)) return value;
  return fail("TypeError", `${nameOf(value)} can change, so it can't be a key. Try a tuple`);
}
const ids = new WeakMap<object, number>(); let idCount = 0;
function printed(value: unknown, inside = false): string {
  if (value === null || value === undefined) return "None";
  if (typeof value === "boolean") return value ? "True" : "False";
  if (typeof value === "number") return value === Infinity ? "inf" : value === -Infinity ? "-inf" : Number.isNaN(value) ? "nan" : String(value);
  if (typeof value === "string") return inside ? `'${value.replace(/'/g, "\\'")}'` : value;
  if (value instanceof Range) return `range(${value.start}, ${value.stop})`;
  if (Array.isArray(value)) { const all = value.map((one) => printed(one, true)); return isTuple(value) ? `(${all.join(", ")}${all.length === 1 ? "," : ""})` : `[${all.join(", ")}]`; }
  if (value instanceof Set) return value.size ? `{${[...value].map((one) => printed(one, true)).join(", ")}}` : "set()";
  if (value instanceof Map) return `{${[...value].map(([name, one]) => `${printed(name, true)}: ${printed(one, true)}`).join(", ")}}`;
  if (value instanceof Problem) return value.value === undefined ? "" : printed(value.value);
  if (value instanceof Fn) return `<function ${value.name}>`;
  const own = kindOf.get(value as object), words = own?.part("__str__") ?? own?.part("__repr__");
  return words instanceof Fn ? String(words.call([value])) : `<${own?.name ?? "object"}>`;
}
function* walk(value: unknown): Generator<unknown> {
  if (value instanceof Map) { yield* value.keys(); return; }
  if (typeof value === "string" || Array.isArray(value) || value instanceof Set || value instanceof Range) { yield* value as Iterable<unknown>; return; }
  if (isObject(value) && "next" in value && typeof value.next === "function") { for (let next = (value as Iterator<unknown>).next(); !next.done; next = (value as Iterator<unknown>).next()) yield next.value; return; }
  const own = isObject(value) ? kindOf.get(value)?.part("__iter__") : undefined;
  if (own instanceof Fn) { yield* walk(own.call([value])); return; }
  fail("TypeError", `you can't go through ${nameOf(value)} one at a time`);
}
const all = (value: unknown): unknown[] => { const out: unknown[] = []; for (const one of walk(value)) { out.push(one); guard(out.length); } return out; };
const number = (value: unknown): number => (typeof value === "number" ? value : typeof value === "boolean" ? Number(value) : fail("TypeError", `this needs a number, and it was given ${nameOf(value)}`));
function sum(a: unknown, b: unknown): unknown {
  if (typeof a === "string" && typeof b === "string") { guard(a.length + b.length); return a + b; }
  if (Array.isArray(a) && Array.isArray(b) && isTuple(a) === isTuple(b)) { guard(a.length + b.length); return isTuple(a) ? tuple([...a, ...b]) : [...a, ...b]; }
  if (typeof a === "string" || typeof b === "string") return fail("TypeError", `you can't add ${nameOf(a)} and ${nameOf(b)}. Turn the number into text with str() first`);
  if (a === null || b === null || isObject(a) || isObject(b)) { const own = isObject(a) ? kindOf.get(a)?.part("__add__") : undefined; return own instanceof Fn ? own.call([a, b]) : fail("TypeError", `you can't add ${nameOf(a)} and ${nameOf(b)}`); }
  return number(a) + number(b);
}
const signs: Record<string, (a: any, b: any) => unknown> = {
  "+": sum,
  "-": (a, b) => (a instanceof Set && b instanceof Set ? new Set([...a].filter((one) => !b.has(one))) : number(a) - number(b)),
  "*": (a, b) => { const [list, times] = typeof a === "string" || Array.isArray(a) ? [a, b] : [b, a]; if (typeof list === "string") { guard(list.length * number(times)); return list.repeat(Math.max(0, number(times))); } if (Array.isArray(list)) { guard(list.length * number(times)); const out = Array.from({ length: Math.max(0, number(times)) }, () => list).flat(1); return isTuple(list) ? tuple(out) : out; } return number(a) * number(b); },
  "/": (a, b) => (number(b) === 0 ? fail("ZeroDivisionError", "you can't divide by nothing") : number(a) / number(b)),
  "//": (a, b) => (number(b) === 0 ? fail("ZeroDivisionError", "you can't divide by nothing") : Math.floor(number(a) / number(b))),
  "%": (a, b) => { if (typeof a === "string") return fail("TypeError", "this page can't fill in text with %. Try an f-string"); if (number(b) === 0) return fail("ZeroDivisionError", "you can't divide by nothing"); const rest = number(a) % number(b); return rest !== 0 && rest < 0 !== number(b) < 0 ? rest + number(b) : rest + 0; },
  "**": (a, b) => number(a) ** number(b),
  "&": (a, b) => (a instanceof Set ? new Set([...a].filter((one) => b.has(one))) : typeof a === "boolean" && typeof b === "boolean" ? a && b : number(a) & number(b)),
  "|": (a, b) => (a instanceof Set ? new Set([...a, ...b]) : a instanceof Map ? new Map([...a, ...b]) : typeof a === "boolean" && typeof b === "boolean" ? a || b : number(a) | number(b)),
  "^": (a, b) => (a instanceof Set ? new Set([...[...a].filter((one) => !b.has(one)), ...[...b].filter((one: unknown) => !a.has(one))]) : number(a) ^ number(b)),
  "<<": (a, b) => number(a) * 2 ** number(b), ">>": (a, b) => Math.floor(number(a) / 2 ** number(b)),
};
const read = { "*": "×", "/": "÷", "//": "÷", "-": "−", "%": "%", "==": "=", "!=": "≠", "<=": "≤", ">=": "≥", "**": "to the power of" } as Record<string, string>;

/* ---------- Reading the code ---------- */
function tree(code: string): Node | { line: number; says: string } {
  const lines: number[] = [0]; for (let i = 0; i < code.length; i += 1) if (code[i] === "\n") lines.push(i + 1);
  const lineAt = (at: number) => { let line = 0; while (line + 1 < lines.length && lines[line + 1] <= at) line += 1; return line + 1; };
  let bad: number | undefined;
  const visit = (node: any): Node => { const kids: Node[] = []; for (let kid = node.firstChild; kid; kid = kid.nextSibling) if (kid.name !== "Comment") kids.push(visit(kid)); if (node.type.isError) bad ??= node.from; return { type: node.name, line: lineAt(node.from), text: code.slice(node.from, node.to), kids, from: node.from, to: node.to }; };
  // The parser lets `not` swallow the `and`s and `or`s after it, so those are put back in Python's own order here.
  const joins = (node: Node) => (node.type === "BinaryExpression" && ["and", "or"].includes(node.kids[1].type)) || (node.type === "UnaryExpression" && node.kids[0].type === "not");
  const pieces = (node: Node): Node[] => (joins(node) ? node.kids.flatMap(pieces) : [settle(node)]);
  const joined = (type: string, kids: Node[]): Node => ({ type, kids, line: kids[0].line, from: kids[0].from, to: kids.at(-1)!.to, text: code.slice(kids[0].from, kids.at(-1)!.to) });
  const settle = (node: Node): Node => {
    if (!joins(node)) return { ...node, kids: node.kids.map(settle) };
    const parts = pieces(node);
    const no = (): Node => (parts[0].type === "not" ? joined("UnaryExpression", [parts.shift()!, no()]) : parts.shift()!);
    const chain = (word: string, next: () => Node) => () => { let left = next(); while (parts[0]?.type === word) left = joined("BinaryExpression", [left, parts.shift()!, next()]); return left; };
    return chain("or", chain("and", no))();
  };
  const top = settle(visit(parser.parse(code).topNode));
  return bad === undefined ? top : { line: lineAt(Math.max(0, code.slice(0, bad).trimEnd().length - 1)), says: "Something here doesn't belong. Look for a missing bracket, colon or quote on this line, and check the spaces at the front." };
}
const escapes: Record<string, string> = { n: "\n", t: "\t", r: "\r", "\\": "\\", "'": "'", '"': '"', "0": "\0" };
const unescape = (text: string) => text.replace(/\\(?:x([0-9a-f]{2})|u([0-9a-f]{4})|(\n)|(.))/gi, (whole, hex, long, line, one) => (hex || long ? String.fromCharCode(parseInt(hex ?? long, 16)) : line ? "" : escapes[one] ?? whole));
function textOf(source: string) { const [, front, quote] = /^([a-z]*)("""|'''|"|')/i.exec(source) ?? ["", "", '"', '"']; const inside = source.slice(front.length + quote.length, -quote.length); return /r/i.test(front) ? inside : unescape(inside); }
const items = (node: Node) => { const out: Node[][] = [[]]; for (const kid of node.kids) if (kid.type === ",") out.push([]); else if (!"()[]{}".includes(kid.type)) out.at(-1)!.push(kid); return out.filter((one) => one.length); };
const isLoop = (node: Node) => node.kids.some((kid) => kid.type === "for");
const body = (node: Node) => node.kids.filter((kid) => kid.type !== ":");

export function runPython(code: string, { name, args }: Call, options: RunOptions = {}): Trace {
  const recorder = new Recorder(options), parsed = tree(code);
  if ("says" in parsed) return recorder.trace(undefined, { kind: "spelling", ...parsed });
  let line = 1, deep = 0, brokeAt: number | undefined;
  const top = new Scope(), call = (fn: unknown, given: unknown[], named: Record<string, unknown> = {}): unknown => (fn instanceof Py ? fn.run({ all: given, named }) : fn instanceof Fn ? fn.call(given) : (() => { const own = isObject(fn) ? kindOf.get(fn)?.part("__call__") : undefined; return own ? call(own, [fn, ...given], named) : fail("TypeError", `${say(fn)} isn't a function, so it can't be called`); })());
  const lib = comesWith(recorder, call);
  const vars = (scope: Scope) => () => { const layers: Scope[] = []; for (let one: Scope | undefined = scope; one && one !== top; one = one.up) layers.push(one); const found = new Map<string, unknown>(); for (const layer of layers.reverse()) for (const [key, value] of layer.slots) if (!(value instanceof Module)) { found.delete(key); found.set(key, value); } return [...found]; };
  const short = (node: Node, room = 44) => { const words = node.text.replace(/\s+/g, " "); return words.length > room ? `${words.slice(0, room - 1)}…` : words; };

  /* ---------- Saying what happened ---------- */
  function filled(node: Node, seen: Frame["seen"]): string {
    const value = seen.get(node), plain = seen.has(node) && !isObject(value);
    if (node.type === "ParenthesizedExpression") return `(${filled(node.kids[1], seen)})`;
    if (node.type === "BinaryExpression") { const [left, right] = [node.kids[0], node.kids.at(-1)!], sign = node.kids.slice(1, -1).map((one) => one.text).join(" "); return `${filled(left, seen)} ${read[sign] ?? sign} ${filled(right, seen)}`; }
    if (node.type === "UnaryExpression") return node.kids[0].type === "not" ? `not ${filled(node.kids[1], seen)}` : plain ? say(value) : short(node);
    if (["Number", "String", "Boolean", "None"].includes(node.type)) return node.type === "Number" ? node.text : plain ? say(value) : short(node);
    return plain ? say(value) : short(node, 24);
  }
  const working = (node: Node, value: unknown, seen: Frame["seen"]): string => { const inner = node.type === "ParenthesizedExpression" ? node.kids[1] : node; if (inner.type !== "BinaryExpression" || isObject(value)) return ""; const words = filled(inner, seen); return words === say(value) || words.length > 48 ? "" : `${words} = `; };
  const place = (node: Node, seen: Frame["seen"]) => { const inside = node.type === "MemberExpression" && node.kids[1].type === "[" ? node.kids[2] : undefined, at = inside && (seen.get(inside) ?? (inside.type === "Number" ? Number(inside.text) : undefined)); return typeof at === "number" ? `place ${written(at)} of \`${short(node.kids[0], 24)}\`` : `\`${short(node, 24)}\``; };
  const upper = (words: string) => `${words[0].toUpperCase()}${words.slice(1)}`;

  /* ---------- Functions and classes ---------- */
  function locals(node: Node): { own: Set<string>; out: Map<string, string> } {
    const own = new Set<string>(), out = new Map<string, string>();
    const target = (one: Node) => { if (one.type === "VariableName") own.add(one.text); else if (["TupleExpression", "ArrayExpression", "ParenthesizedExpression"].includes(one.type)) one.kids.forEach(target); };
    const visit = (one: Node) => {
      if (one.type === "FunctionDefinition" || one.type === "ClassDefinition") { own.add(one.kids.find((kid) => kid.type === "VariableName")!.text); return; }
      if (one.type === "LambdaExpression" || /Comprehension/.test(one.type)) return;
      if (one.type === "ScopeStatement") { one.kids.slice(1).forEach((kid) => kid.type === "VariableName" && out.set(kid.text, one.kids[0].type)); return; }
      if (one.type === "AssignStatement") { const last = one.kids.map((kid) => kid.type).lastIndexOf("AssignOp"); one.kids.slice(0, last).forEach(target); }
      if (one.type === "UpdateStatement" || one.type === "NamedExpression") target(one.kids[0]);
      if (one.type === "ForStatement") one.kids.slice(1, one.kids.findIndex((kid) => kid.type === "in")).forEach(target);
      if (one.type === "WithStatement" || one.type === "TryStatement" || one.type === "ImportStatement") one.kids.forEach((kid, i) => { if (one.kids[i - 1]?.type === "as" || (one.type === "ImportStatement" && kid.type === "VariableName" && one.kids[i + 1]?.type !== "as")) target(kid); });
      one.kids.forEach(visit);
    };
    visit(node); for (const key of out.keys()) own.delete(key);
    return { own, out };
  }
  const yields = (node: Node): boolean => node.kids.some((kid) => (kid.type === "YieldStatement" || kid.type === "YieldExpression" || kid.type === "yield") || (!["FunctionDefinition", "LambdaExpression", "ClassDefinition"].includes(kid.type) && yields(kid)));
  function makeFunction(node: Node, scope: Scope, home?: Kind): Py {
    const small = node.type === "LambdaExpression", title = small ? "" : node.kids.find((kid) => kid.type === "VariableName")!.text;
    const list = node.kids.find((kid) => kid.type === "ParamList"), inside = small ? node.kids.at(-1)! : node.kids.find((kid) => kid.type === "Body")!;
    const { own, out } = small ? { own: new Set<string>(), out: new Map<string, string>() } : locals(inside), makes = !small && yields(inside);
    const params = (list ? items(list) : []).filter((part) => part[0].type !== "/" && !(part.length === 1 && part[0].type === "*")).map((part) => { const star = part[0].type === "*" || part[0].type === "**" ? part[0].type : "", named = part.find((one) => one.type === "VariableName")!, at = part.findIndex((one) => one.type === "AssignOp"); return { name: named.text, star, ...(at >= 0 && { start: evaluate(part[at + 1], scope, { seen: new Map() }) }) }; });
    params.forEach((one) => own.add(one.name));
    const need = params.filter((one) => !one.star);
    return new Py(title, ({ all: given, named }) => {
      recorder.tick(line);
      if (deep > 600) throw new Stop({ kind: "long", line, says: `\`${title || "This"}\` keeps calling itself and never stops. What's the smallest case, and does it get there?` });
      const now = new Scope(scope, own), from = line, rest = { ...named };
      for (const [one, how] of out) { let where: Scope | undefined = how === "global" ? top : scope; while (where && how !== "global" && !where.own.has(one)) where = where.up; now.outside.set(one, where ?? top); }
      need.forEach((one, i) => { if (i < given.length) now.slots.set(one.name, given[i]); else if (one.name in rest) { now.slots.set(one.name, rest[one.name]); delete rest[one.name]; } else if ("start" in one) now.slots.set(one.name, one.start); else fail("TypeError", `\`${title || "this"}\` needs ${one.name}, and it wasn't given`); });
      const many = params.find((one) => one.star === "*"), words = params.find((one) => one.star === "**");
      if (many) now.slots.set(many.name, tuple(given.slice(need.length))); else if (given.length > need.length) fail("TypeError", `\`${title || "this"}\` takes ${need.length} and was given ${given.length}`);
      if (words) now.slots.set(words.name, new Map(Object.entries(rest)));
      const frame: Frame = { seen: new Map(), ...(makes && { yields: [] }), home, self: given[0] };
      deep += 1;
      const show = !small;
      if (show) {
        const shown = need.filter((one) => !(home && one === need[0])), label = `${title}(${shown.map((one) => written(now.slots.get(one.name), spellPython, 5)).join(", ")})`;
        recorder.calls.push(label.length > 60 ? `${label.slice(0, 58)}…` : label);
        recorder.step(node.line, "start", () => { const words = shown.map((one) => `\`${one.name}\` = ${say(now.slots.get(one.name))}`); return words.length ? `Start \`${title}\` with ${words.join(" and ")}.` : `Start \`${title}\`.`; }, vars(now));
      }
      try {
        if (small) return evaluate(inside, now, frame);
        const jump = block(body(inside), now, frame);
        return makes ? frame.yields![Symbol.iterator]() : jump?.kind === "return" ? jump.value : null;
      } catch (problem) { brokeAt ??= line; throw problem; } finally { deep -= 1; line = from; if (show) recorder.calls.pop(); }
    }, need.length);
  }
  function makeKind(node: Node, scope: Scope, frame: Frame): Kind {
    const title = node.kids.find((kid) => kid.type === "VariableName")!.text, bases = node.kids.find((kid) => kid.type === "ArgList"), base = bases && items(bases)[0]?.[0], above = base ? evaluate(base, scope, frame) : undefined;
    const kind: Kind = new Kind(title, above instanceof Kind ? above : undefined, (given) => { const made = Object.create(null) as object; kinds.set(made, title); kindOf.set(made, kind); const start = kind.part("__init__"); if (start) call(start, [made, ...given.all], given.named); else if (above instanceof Kind && problems.has(above.name)) (made as any).args = tuple(given.all); return made; });
    const inside = new Scope(scope);
    for (const part of body(node.kids.find((kid) => kid.type === "Body")!)) {
      const wraps = part.type === "DecoratedStatement" ? part.kids.filter((kid) => kid.type === "Decorator").map((kid) => kid.text.slice(1)) : [], fn = part.type === "DecoratedStatement" ? part.kids.at(-1)! : part;
      if (fn.type === "FunctionDefinition") { const made = makeFunction(fn, scope, kind); kind.parts.set(made.name, wraps.includes("staticmethod") ? new Py(made.name, ({ all: given, named }) => made.run({ all: given.slice(1), named })) : made); if (wraps.includes("property")) kind.readings.add(made.name); }
      else execute(fn, inside, frame);
    }
    for (const [key, value] of inside.slots) kind.parts.set(key, value);
    return kind;
  }

  /* ---------- Reading and writing ---------- */
  function slice(list: unknown[] | string, from: unknown, to: unknown, step: unknown) {
    const by = step == null ? 1 : number(step), size = list.length, fix = (at: unknown, or: number, low: number, high: number) => (at == null ? or : Math.min(high, Math.max(low, number(at) < 0 ? number(at) + size : number(at))));
    if (by === 0) return fail("ValueError", "a slice can't have steps of 0");
    const out: unknown[] = [], start = by > 0 ? fix(from, 0, 0, size) : fix(from, size - 1, -1, size - 1), end = by > 0 ? fix(to, size, 0, size) : fix(to, -1, -1, size - 1);
    for (let i = start; by > 0 ? i < end : i > end; i += by) out.push(list[i]);
    recorder.looks += out.length;
    return typeof list === "string" ? out.join("") : isTuple(list) ? tuple(out) : out;
  }
  const bounds = (node: Node, scope: Scope, frame: Frame) => { const parts: (Node | undefined)[] = [undefined]; for (const kid of node.kids.slice(2, -1)) if (kid.type === ":") parts.push(undefined); else parts[parts.length - 1] = kid; return parts.map((one) => (one ? evaluate(one, scope, frame) : undefined)); };
  const isSlice = (node: Node) => node.kids.slice(2, -1).some((kid) => kid.type === ":");
  const inside = (node: Node, scope: Scope, frame: Frame) => { const parts = node.kids.slice(2, -1); return parts.length > 1 ? tuple(parts.filter((one) => one.type !== ",").map((one) => evaluate(one, scope, frame))) : evaluate(parts[0], scope, frame); };
  const at = (list: { length: number }, index: unknown, what: string) => { const place = number(index), real = place < 0 ? place + list.length : place; return Number.isInteger(real) && real >= 0 && real < list.length ? real : fail("IndexError", `there's no place ${written(place)} in ${what}. It has ${list.length} ${list.length === 1 ? "thing" : "things"} in it`); };
  function get(object: unknown, index: unknown, node: Node): unknown {
    if (Array.isArray(object)) { const place = at(object, index, `\`${short(node.kids[0], 24)}\``); recorder.look(object, place); return object[place]; }
    if (typeof object === "string") { const place = at(object, index, `\`${short(node.kids[0], 24)}\``); recorder.look(object, place, 1, node.kids[0].type === "VariableName" ? node.kids[0].text : undefined); return object[place]; }
    if (object instanceof Map) { const find = key(index); recorder.look(object, recorder.value(find), isLinked(object) && !links.has(String(find)) ? 0 : 1); if (object.has(find)) return object.get(find); const fresh = missing.get(object); if (fresh) { const made = fresh(); if (kinds.get(object) !== "Counter") { object.set(find, made); recorder.move(object, recorder.value(find)); } return made; } return fail("KeyError", `${say(index)} isn't in \`${short(node.kids[0], 24)}\``); }
    if (object instanceof Range) return object.start + at({ length: object.size }, index, "that range") * object.step;
    const own = isObject(object) ? kindOf.get(object)?.part("__getitem__") : undefined;
    return own ? call(own, [object, index]) : fail("TypeError", `\`${short(node.kids[0], 24)}\` is ${nameOf(object)}, so there's nothing in it to read`);
  }
  function field(object: unknown, name: string, node: Node): unknown {
    if (object instanceof Module) return name in object.parts ? object.parts[name] : fail("AttributeError", `this page's ${object.name} doesn't have ${name}`);
    if (object instanceof Kind) return object.part(name) ?? fail("AttributeError", `\`${object.name}\` doesn't have \`${name}\``);
    if (object instanceof Above) { const part = object.kind.above?.part(name); return part instanceof Py ? new Py(name, ({ all: given, named }) => part.run({ all: [object.self, ...given], named })) : name === "__init__" ? new Py(name, () => null) : fail("AttributeError", `there's no \`${name}\` above this`); }
    if (isObject(object) && kindOf.has(object)) {
      if (Object.hasOwn(object, name)) { if (links.has(name)) recorder.look(object, name); return (object as any)[name]; }
      const kind = kindOf.get(object)!, part = kind.part(name);
      if (part instanceof Py) return kind.reads(name) ? part.run({ all: [object], named: {} }) : new Py(name, ({ all: given, named }) => part.run({ all: [object, ...given], named }));
      return part !== undefined ? part : fail("AttributeError", `\`${short(node.kids[0], 24)}\` doesn't have \`${name}\``);
    }
    const method = lib.method(object, name);
    return method ?? fail("AttributeError", `${nameOf(object)} doesn't have \`${name}\``);
  }
  function assign(target: Node, value: unknown, scope: Scope, frame: Frame): void {
    frame.seen.set(target, value);
    switch (target.type) {
      case "VariableName": { const where = scope.outside.get(target.text) ?? (scope.inner && !scope.own.has(target.text) ? scope.up! : scope); where.slots.delete(target.text) || true; where.slots.set(target.text, value); return; }
      case "MemberExpression": {
        const object = evaluate(target.kids[0], scope, frame);
        if (target.kids[1].type === ".") { if (!isObject(object) || !(kindOf.has(object) || object instanceof Kind)) return void fail("AttributeError", `you can't give ${nameOf(object)} a \`${target.kids[2].text}\``); if (object instanceof Kind) object.parts.set(target.kids[2].text, value); else { (object as any)[target.kids[2].text] = value; recorder.move(object, target.kids[2].text, links.has(target.kids[2].text) ? 1 : 0); } return; }
        if (isSlice(target)) { if (!Array.isArray(object)) return void fail("TypeError", `you can't change part of ${nameOf(object)}`); const [from, to, step] = bounds(target, scope, frame), fresh = all(value); if (step != null && step !== 1) { const places = slice([...object.keys()], from, to, step) as number[]; places.forEach((one, i) => { object[one] = fresh[i]; }); recorder.move(object, undefined, places.length); return; } const size = object.length, fix = (one: unknown, or: number) => (one == null ? or : Math.min(size, Math.max(0, number(one) < 0 ? number(one) + size : number(one)))), start = fix(from, 0), end = Math.max(start, fix(to, size)); object.splice(start, end - start, ...fresh); recorder.move(object, start, fresh.length); return; }
        const index = inside(target, scope, frame);
        if (isTuple(object)) return void fail("TypeError", "a tuple can't change once it's made. Use a list");
        if (Array.isArray(object)) { const place = at(object, index, `\`${short(target.kids[0], 24)}\``); object[place] = value; recorder.move(object, place); return; }
        if (object instanceof Map) { object.set(key(index), value); recorder.move(object, recorder.value(key(index)), isLinked(object) && !links.has(String(index)) ? 0 : 1); return; }
        const own = isObject(object) ? kindOf.get(object)?.part("__setitem__") : undefined;
        if (own) { call(own, [object, index, value]); return; }
        return void fail("TypeError", typeof object === "string" ? "text can't change once it's made. Build a new one" : `you can't put anything in ${nameOf(object)}`);
      }
      case "TupleExpression": case "ArrayExpression": return spreadTo(items(target), value, scope, frame);
      case "ParenthesizedExpression": return assign(target.kids[1], value, scope, frame);
      default: return void fail("SyntaxError", "that's not somewhere a value can go");
    }
  }
  function spreadTo(targets: Node[][], value: unknown, scope: Scope, frame: Frame) {
    const values = all(value), star = targets.findIndex((one) => one[0].type === "*");
    if (star < 0 ? values.length !== targets.length : values.length < targets.length - 1) return void fail("ValueError", `there are ${targets.length} names on the left and ${values.length} ${values.length === 1 ? "thing" : "things"} on the right`);
    const after = targets.length - star - 1;
    targets.forEach((one, i) => { if (star < 0 || i < star) assign(one[0], values[i], scope, frame); else if (i === star) assign(one[1], values.slice(star, values.length - after), scope, frame); else assign(one[0], values[values.length - (targets.length - i)], scope, frame); });
  }

  /* ---------- Working something out ---------- */
  const evaluate = (node: Node, scope: Scope, frame: Frame): unknown => { const value = work(node, scope, frame); frame.seen.set(node, value); return value; };
  const several = (nodes: Node[][], scope: Scope, frame: Frame) => nodes.flatMap((one) => (one[0].type === "*" ? all(evaluate(one[1], scope, frame)) : [evaluate(one[0], scope, frame)]));
  /** Everything after the first `for`, one after another. */
  function comprehend(parts: Node[], scope: Scope, frame: Frame, each: (scope: Scope) => void) {
    const first = parts.findIndex((one) => one.type === "for" || one.type === "if");
    if (first < 0) { each(scope); return; }
    if (parts[first].type === "if") { const next = parts.findIndex((one, i) => i > first && (one.type === "for" || one.type === "if")), tests = parts.slice(first + 1, next < 0 ? undefined : next); if (truth(evaluate(tests[0], scope, frame))) comprehend(next < 0 ? [] : parts.slice(next), scope, frame, each); return; }
    const on = parts.findIndex((one, i) => i > first && one.type === "in"), over = evaluate(parts[on + 1], scope, frame), targets = parts.slice(first + 1, on).filter((one) => one.type !== ",");
    for (const value of walk(over)) { recorder.tick(line); recorder.looks += 1; const inside = new Scope(scope, new Set(), false); if (targets.length > 1) spreadTo(targets.map((one) => [one]), value, inside, frame); else assign(targets[0], value, inside, frame); comprehend(parts.slice(on + 2), inside, frame, each); }
  }
  const compares = (node: Node) => node.type === "BinaryExpression" && ["CompareOp", "in", "is", "not"].includes(node.kids[1].type);
  function compare(sign: string, a: unknown, b: unknown): boolean {
    switch (sign) {
      case "==": return equal(a, b); case "!=": return !equal(a, b); case "<": return less(a, b); case ">": return less(b, a); case "<=": return less(a, b) || equal(a, b); case ">=": return less(b, a) || equal(a, b);
      case "is": return a === b || (a == null && b == null); case "is not": return !compare("is", a, b); case "not in": return !compare("in", a, b);
      default: {
        if (typeof b === "string") { recorder.looks += b.length; return b.includes(String(a)); }
        if (b instanceof Map || b instanceof Set) { const find = key(a); recorder.look(b, recorder.value(find)); return b.has(find); }
        if (Array.isArray(b)) { const found = b.findIndex((one) => equal(one, a)); recorder.looks += found < 0 ? b.length : found + 1; return found >= 0; }
        if (b instanceof Range) return typeof a === "number" && a >= Math.min(b.start, b.stop) && [...b].includes(a);
        const own = isObject(b) ? kindOf.get(b)?.part("__contains__") : undefined;
        return own ? truth(call(own, [b, a])) : all(b).some((one) => equal(one, a));
      }
    }
  }
  function work(node: Node, scope: Scope, frame: Frame): unknown {
    recorder.tick(line);
    const { kids } = node;
    switch (node.type) {
      case "Number": return /^0[xob]/i.test(node.text) ? Number(node.text) : parseFloat(node.text.replace(/_/g, ""));
      case "String": return textOf(node.text);
      case "ContinuedString": return kids.map((one) => evaluate(one, scope, frame)).join("");
      case "FormatString": {
        const quote = /^[a-z]*("""|'''|"|')/i.exec(node.text)!; let out = "", from = quote[0].length;
        for (const kid of kids) { const start = node.text.indexOf(kid.text, from), value = evaluate(kid.kids[1], scope, frame), how = kid.kids.find((one) => one.type === "FormatSpec")?.text.slice(1), debug = kid.kids.some((one) => one.type === "FormatSelfDoc"); out += unescape(node.text.slice(from, start)) + (debug ? `${kid.kids[1].text}=` : "") + (how ? format(value, how) : printed(value, kid.kids.some((one) => one.type === "FormatConversion" && one.text === "!r"))); from = start + kid.text.length; }
        return (out + unescape(node.text.slice(from, -quote[1].length))).replace(/\{\{/g, "{").replace(/\}\}/g, "}");
      }
      case "Boolean": return node.text === "True";
      case "None": return null;
      case "Ellipsis": return null;
      case "VariableName": {
        const where = scope.home(node.text) ?? (scope.outside.get(node.text)?.slots.has(node.text) ? scope.outside.get(node.text) : undefined);
        if (where) return where.slots.get(node.text);
        if (node.text in lib.names) return lib.names[node.text];
        for (let one: Scope | undefined = scope; one; one = one.up) if (one.own.has(node.text)) return fail("UnboundLocalError", `\`${node.text}\` is used before it has a value`);
        return fail("NameError", `there's no \`${node.text}\` here. Check the spelling, and that it's made before this line`);
      }
      case "ParenthesizedExpression": return isLoop(node) ? gather(kids.slice(1, -1), scope, frame)[Symbol.iterator]() : evaluate(kids[1], scope, frame);
      case "TupleExpression": return tuple(several(items(node), scope, frame));
      case "ArrayExpression": return several(items(node), scope, frame);
      case "SetExpression": return new Set(several(items(node), scope, frame).map(key));
      case "ArrayComprehensionExpression": return gather(kids.slice(1, -1), scope, frame);
      case "ComprehensionExpression": return gather(kids.slice(1, -1), scope, frame)[Symbol.iterator]();
      case "SetComprehensionExpression": return new Set(gather(kids.slice(1, -1), scope, frame).map(key));
      case "DictionaryComprehensionExpression": { const out = new Map<unknown, unknown>(); comprehend(kids.slice(4, -1), scope, frame, (inside) => { const find = key(evaluate(kids[1], inside, frame)); out.set(find, evaluate(kids[3], inside, frame)); recorder.moves += 1; }); return out; }
      case "DictionaryExpression": { const out = new Map<unknown, unknown>(); for (const part of items(node)) if (part[0].type === "**") for (const [one, value] of evaluate(part[1], scope, frame) as Map<unknown, unknown>) out.set(one, value); else out.set(key(evaluate(part[0], scope, frame)), evaluate(part[2], scope, frame)); return out; }
      case "LambdaExpression": return makeFunction(node, scope);
      case "ConditionalExpression": return evaluate(truth(evaluate(kids[2], scope, frame)) ? kids[0] : kids[4], scope, frame);
      case "NamedExpression": { const value = evaluate(kids[2], scope, frame); let home = scope; while (home.up && !home.own.has(kids[0].text)) home = home.up; assign(kids[0], value, home, frame); return value; }
      case "UnaryExpression": { const value = evaluate(kids[1], scope, frame); return kids[0].type === "not" ? !truth(value) : kids[0].text === "-" ? -number(value) + 0 : kids[0].text === "~" ? ~number(value) : number(value); }
      case "BinaryExpression": {
        const sign = kids.slice(1, -1).map((one) => one.text).join(" ");
        if (sign === "and") { const a = evaluate(kids[0], scope, frame); return truth(a) ? evaluate(kids[2], scope, frame) : a; }
        if (sign === "or") { const a = evaluate(kids[0], scope, frame); return truth(a) ? a : evaluate(kids[2], scope, frame); }
        if (compares(node)) { const a = evaluate(kids[0], scope, frame); if (compares(kids[0])) { if (!a) return false; return compare(sign, frame.seen.get(kids[0].kids.at(-1)!), evaluate(kids.at(-1)!, scope, frame)); } return compare(sign, a, evaluate(kids.at(-1)!, scope, frame)); }
        return (signs[sign] ?? (() => fail("SyntaxError", `this page can't do \`${sign}\` yet`)))(evaluate(kids[0], scope, frame), evaluate(kids.at(-1)!, scope, frame));
      }
      case "MemberExpression": {
        const object = evaluate(kids[0], scope, frame);
        if (kids[1].type === ".") return field(object, kids[2].text, node);
        if (isSlice(node)) { if (typeof object !== "string" && !Array.isArray(object)) return fail("TypeError", `you can't take a slice of ${nameOf(object)}`); const [from, to, step] = bounds(node, scope, frame); return slice(object, from, to, step); }
        return get(object, inside(node, scope, frame), node);
      }
      case "CallExpression": {
        if (kids[0].type === "VariableName" && kids[0].text === "super") return new Above(frame.home!, frame.self);
        const fn = evaluate(kids[0], scope, frame), list = kids[1], given: unknown[] = [], named: Record<string, unknown> = {};
        if (isLoop(list)) given.push(gather(list.kids.slice(1, -1), scope, frame)[Symbol.iterator]());
        else for (const part of items(list)) {
          if (part[0].type === "*") given.push(...all(evaluate(part[1], scope, frame)));
          else if (part[0].type === "**") Object.assign(named, Object.fromEntries(evaluate(part[1], scope, frame) as Map<string, unknown>));
          else if (part[1]?.type === "AssignOp") named[part[0].text] = evaluate(part[2], scope, frame);
          else given.push(evaluate(part[0], scope, frame));
        }
        return call(fn, given, named);
      }
      case "YieldExpression": { const value = kids[1] ? evaluate(kids[1], scope, frame) : null; frame.yields?.push(value); return null; }
      default: return fail("SyntaxError", `this page can't step through \`${short(node, 20)}\` yet`);
    }
  }
  function gather(parts: Node[], scope: Scope, frame: Frame) { const out: unknown[] = []; comprehend(parts.slice(1), scope, frame, (inside) => { out.push(evaluate(parts[0], inside, frame)); recorder.moves += 1; guard(out.length); }); return out; }
  const together = (nodes: Node[], scope: Scope, frame: Frame) => { const parts = items({ ...nodes[0], kids: nodes }); return nodes.some((one) => one.type === ",") ? tuple(several(parts, scope, frame)) : evaluate(nodes[0], scope, frame); };

  /* ---------- Doing something ---------- */
  function block(nodes: Node[], scope: Scope, frame: Frame): Jump | undefined { for (const node of nodes) { const jump = execute(node, scope, frame); if (jump) return jump; } return undefined; }
  const ask = (test: Node, scope: Scope, frame: Frame) => {
    line = test.line; const from = line; frame.seen.clear();
    const yes = truth(evaluate(test, scope, frame));
    recorder.step(from, "ask", () => { const words = filled(test, frame.seen), raw = short(test, 60), bare = (one: string) => one.replace(/[^\w]/g, ""), same = bare(words) === bare(raw) || /^(not )?(True|False)$/.test(words) || words.length > 60; return `\`${raw}\`? ${same ? (yes ? "Yes." : "No.") : `${words}, so ${yes ? "yes" : "no"}.`}`; }, vars(scope), yes);
    return yes;
  };
  function told(node: Node, value: unknown, frame: Frame): string {
    if (node.type === "CallExpression" && node.kids[0].type === "MemberExpression" && node.kids[0].kids[1].type === ".") {
      const [object, , method] = node.kids[0].kids, where = `\`${short(object, 24)}\``, given = items(node.kids[1]).map((one) => say(frame.seen.get(one.at(-1)!)));
      switch (method.text) {
        case "append": return `Put ${given[0]} on the end of ${where}.`;
        case "appendleft": return `Put ${given[0]} at the front of ${where}.`;
        case "pop": return given.length ? `Take ${say(value)} out of ${where}.` : `Take ${say(value)} off the end of ${where}.`;
        case "popleft": return `Take ${say(value)} from the front of ${where}.`;
        case "add": return `Put ${given[0]} in ${where}.`;
        case "remove": case "discard": return `Take ${given[0]} out of ${where}.`;
        case "insert": return `Put ${given[1]} in ${where} at place ${given[0]}. Everybody after it moves back.`;
        case "extend": return `Put ${given[0]} on the end of ${where}.`;
        case "sort": return `Put ${where} in order.`;
        case "reverse": return `Turn ${where} round.`;
        case "heappush": return `Put ${given[1]} in the heap ${given[0]}.`;
      }
    }
    return value === null || value === undefined ? `\`${short(node)}\` is finished.` : `\`${short(node)}\` gives ${say(value)}.`;
  }
  function execute(node: Node, scope: Scope, frame: Frame): Jump | undefined {
    recorder.tick(line);
    line = node.line;
    const from = line, { kids } = node, quiet = scope === top;
    const step = (kind: Parameters<Recorder["step"]>[1], says: () => string) => { line = from; if (!quiet) recorder.step(from, kind, says, vars(scope)); };
    switch (node.type) {
      case "PassStatement": case ";": case ":": case "ScopeStatement": return undefined;
      case "StatementGroup": return block(kids.filter((one) => one.type !== ";"), scope, frame);
      case "ImportStatement": {
        if (kids[0].type === "from") { const parts = kids[1].text === "typing" ? undefined : lib.modules[kids[1].text] ?? fail("ImportError", `this page doesn't have ${kids[1].text}`); items({ ...node, kids: kids.slice(kids.findIndex((one) => one.type === "import") + 1) }).forEach((one) => { const what = one[0].text; scope.slots.set(one.at(-1)!.text, parts ? parts[what] ?? fail("ImportError", `this page's ${kids[1].text} doesn't have ${what}`) : null); }); return undefined; }
        items({ ...node, kids: kids.slice(1) }).forEach((one) => { const parts = lib.modules[one[0].text] ?? fail("ImportError", `this page doesn't have ${one[0].text}`); scope.slots.set(one.at(-1)!.text, new Module(one[0].text, parts)); }); return undefined;
      }
      case "FunctionDefinition": { const made = makeFunction(node, scope); scope.slots.set(made.name, made); return undefined; }
      case "ClassDefinition": { const made = makeKind(node, scope, frame); scope.slots.set(made.name, made); return undefined; }
      case "DecoratedStatement": {
        const last = kids.at(-1)!; execute(last, scope, frame);
        const title = last.kids.find((one) => one.type === "VariableName")!.text;
        for (const wrap of kids.filter((one) => one.type === "Decorator").reverse()) { const parts = wrap.kids.slice(1), list = parts.find((one) => one.type === "ArgList"), named = parts.filter((one) => one.type === "VariableName" || one.type === "PropertyName").map((one) => one.text); let fn: unknown = lib.names[named[0]] ?? scope.home(named[0])?.slots.get(named[0]) ?? fail("NameError", `there's no \`${named[0]}\` here`); for (const one of named.slice(1)) fn = field(fn, one, last); if (list) fn = call(fn, several(items(list).filter((one) => one[1]?.type !== "AssignOp"), scope, frame)); scope.slots.set(title, call(fn, [scope.slots.get(title)])); }
        return undefined;
      }
      case "AssignStatement": {
        frame.seen.clear();
        const last = kids.map((one) => one.type).lastIndexOf("AssignOp");
        if (last < 0) return undefined;
        const right = kids.slice(last + 1), value = together(right, scope, frame), lefts: Node[][] = [[]];
        for (const kid of kids.slice(0, last)) if (kid.type === "AssignOp") lefts.push([]); else if (kid.type !== "TypeDef") lefts.at(-1)!.push(kid);
        for (const left of lefts) if (left.some((one) => one.type === ",")) spreadTo(items({ ...node, kids: left }), value, scope, frame); else assign(left[0], value, scope, frame);
        step("set", () => {
          const targets = items({ ...node, kids: lefts[0] }).map((one) => one.at(-1)!);
          if (right[0].type === "LambdaExpression") return `\`${lefts[0][0].text}\` is a function.`;
          if (targets.length === 2 && right.length === 3 && targets[0].type === "MemberExpression" && targets[0].text === right[2].text && targets[1].text === right[0].text && targets[0].kids[0].text === targets[1].kids[0].text) { const [a, b] = targets.map((one) => frame.seen.get(one.kids[2])); return a === b ? `Both are place ${say(a)}, so nothing moves.` : `Swap places ${say(a)} and ${say(b)} of \`${short(targets[0].kids[0], 20)}\`.`; }
          if (targets.length > 1) return `${targets.map((one) => `${place(one, frame.seen)} is ${say(frame.seen.get(one))}`).join(", ")}.`;
          const names = lefts.map((left) => place(left[0], frame.seen));
          return `${upper(names.join(" and "))} ${names.length > 1 ? "are" : "is"} now ${working(right[0], value, frame.seen)}${say(value)}.`;
        });
        return undefined;
      }
      case "UpdateStatement": {
        frame.seen.clear();
        const sign = kids[1].text.slice(0, -1), before = evaluate(kids[0], scope, frame), by = together(kids.slice(2), scope, frame);
        let value: unknown;
        if (sign === "+" && Array.isArray(before) && !isTuple(before)) { const more = all(by); more.forEach((one) => { before.push(one); recorder.move(before, before.length - 1); }); value = before; } else value = signs[sign](before, by);
        assign(kids[0], value, scope, frame);
        step("set", () => `${upper(place(kids[0], frame.seen))} is now ${typeof before === "number" && typeof value === "number" ? `${say(before)} ${read[sign] ?? sign} ${say(by)} = ` : ""}${say(value)}.`);
        return undefined;
      }
      case "ExpressionStatement": {
        if (kids[0].type === "String" || kids[0].type === "Ellipsis") return undefined;
        frame.seen.clear(); const value = evaluate(kids[0], scope, frame); step("do", () => told(kids[0], value, frame)); return undefined;
      }
      case "YieldStatement": { frame.seen.clear(); const value = kids[1]?.type === "from" ? undefined : kids[1] ? together(kids.slice(1), scope, frame) : null; if (kids[1]?.type === "from") frame.yields!.push(...all(evaluate(kids[2], scope, frame))); else frame.yields!.push(value); guard(frame.yields!.length); step("do", () => (value === undefined ? "Hand those over, one at a time." : `Hand over ${say(value)}.`)); return undefined; }
      case "ReturnStatement": { frame.seen.clear(); const value = kids[1] ? together(kids.slice(1), scope, frame) : null; step("back", () => (kids[1] ? `Hand back ${kids.length === 2 ? working(kids[1], value, frame.seen) : ""}${say(value)}.` : "Finish here.")); return new Jump("return", value); }
      case "IfStatement": { for (let i = 0; i < kids.length; i += 1) { if (kids[i].type === "if" || kids[i].type === "elif") { if (ask(kids[i + 1], scope, frame)) return block(body(kids[i + 2]), scope, frame); } else if (kids[i].type === "else") return block(body(kids[i + 1]), scope, frame); } return undefined; }
      case "WhileStatement": { let left = false; while (ask(kids[1], scope, frame)) { const jump = block(body(kids[2]), scope, frame); if (jump?.kind === "break") { left = true; break; } if (jump?.kind === "return") return jump; } const other = kids.findIndex((one) => one.type === "else"); return other > 0 && !left ? block(body(kids[other + 1]), scope, frame) : undefined; }
      case "ForStatement": {
        frame.seen.clear();
        const on = kids.findIndex((one) => one.type === "in"), targets = kids.slice(1, on).filter((one) => one.type !== ","), inner = kids.find((one) => one.type === "Body")!, over = together(kids.slice(on + 1, kids.indexOf(inner)), scope, frame);
        let count = 0, left = false;
        for (const value of walk(over)) {
          line = from; recorder.tick(from);
          if (Array.isArray(over) || typeof over === "string") recorder.look(over, count, 1, kids[on + 1].type === "VariableName" ? kids[on + 1].text : undefined);
          count += 1;
          if (targets.length > 1) spreadTo(targets.map((one) => [one]), value, scope, frame); else assign(targets[0], value, scope, frame);
          step("each", () => { const names = targets.flatMap((one) => (one.type === "TupleExpression" ? items(one).map((part) => part.at(-1)!) : [one])); return `Next: ${names.map((one) => `\`${one.text}\` is ${say(frame.seen.get(one))}`).join(", ")}.`; });
          const jump = block(body(inner), scope, frame);
          if (jump?.kind === "break") { left = true; break; }
          if (jump?.kind === "return") return jump;
        }
        const other = kids.findIndex((one) => one.type === "else");
        return other > 0 && !left ? block(body(kids[other + 1]), scope, frame) : undefined;
      }
      case "BreakStatement": step("stop", () => "Leave the loop."); return new Jump("break");
      case "ContinueStatement": step("stop", () => "Skip to the next one."); return new Jump("continue");
      case "DeleteStatement": {
        for (const [target] of items({ ...node, kids: kids.slice(1) })) {
          if (target.type === "VariableName") { scope.slots.delete(target.text); continue; }
          const object = evaluate(target.kids[0], scope, frame);
          if (Array.isArray(object)) { if (isSlice(target)) { const [low, high] = bounds(target, scope, frame), start = low == null ? 0 : number(low), end = high == null ? object.length : number(high); object.splice(start, (end < 0 ? end + object.length : end) - (start < 0 ? start + object.length : start)); recorder.move(object, start); } else { const spot = at(object, inside(target, scope, frame), `\`${short(target.kids[0], 24)}\``); object.splice(spot, 1); recorder.move(object, spot, object.length - spot + 1); } }
          else if (object instanceof Map) { const find = inside(target, scope, frame); if (!object.delete(key(find))) fail("KeyError", `${say(find)} isn't in there`); recorder.move(object, recorder.value(find)); }
          else fail("TypeError", `you can't take that out of ${nameOf(object)}`);
        }
        step("do", () => `Take \`${short({ ...node, text: node.text.slice(4) })}\` out.`); return undefined;
      }
      case "AssertStatement": { frame.seen.clear(); if (!truth(evaluate(kids[1], scope, frame))) fail("AssertionError", kids[3] ? printed(evaluate(kids[3], scope, frame)) : `\`${short(kids[1])}\` should be true here, and it isn't`); return undefined; }
      case "RaiseStatement": { const value = kids[1] ? evaluate(kids[1], scope, frame) : frame.self; const made = value instanceof Kind ? value.run({ all: [], named: {} }) : value; step("stop", () => `Give up: ${printed(made) || "an error"}.`); throw made instanceof Problem ? made : new Problem(isObject(made) ? kindOf.get(made)?.name ?? "Exception" : "Exception", printed(isObject(made) && "args" in made ? (made as any).args[0] : made), made); }
      case "TryStatement": {
        const depth = deep, waiting = recorder.calls.length; let jump: Jump | undefined, caught = true;
        try {
          jump = block(body(kids[2 - 1]), scope, frame);
          const other = kids.findIndex((one) => one.type === "else"); if (other > 0 && !jump) jump = block(body(kids[other + 1]), scope, frame);
        } catch (problem) {
          if (!(problem instanceof Problem)) throw problem;
          caught = false;
          for (let i = 0; i < kids.length && !caught; i += 1) {
            if (kids[i].type !== "except") continue;
            const inner = kids.findIndex((one, j) => j > i && one.type === "Body"), parts = kids.slice(i + 1, inner), wanted = parts[0] ? [evaluate(parts[0], scope, frame)].flat() as Kind[] : undefined;
            if (wanted && !wanted.some((one) => catches(one, problem))) continue;
            caught = true; brokeAt = undefined; deep = depth; recorder.calls.length = waiting;
            const as = parts.findIndex((one) => one.type === "as"); if (as >= 0) scope.slots.set(parts[as + 1].text, problem.value ?? problem);
            jump = block(body(kids[inner]), scope, { ...frame, self: problem });
          }
          if (!caught) throw problem;
        } finally { const last = kids.findIndex((one) => one.type === "finally"); if (last >= 0) { const end = block(body(kids[last + 1]), scope, frame); if (end) jump = end; } }
        return jump;
      }
      default: return fail("SyntaxError", `this page can't step through \`${short(node, 20)}\` yet`);
    }
  }
  const catches = (wanted: Kind, problem: Problem): boolean => { if (wanted.name === "Exception" || wanted.name === problem.kind || (wanted.name === "LookupError" && ["KeyError", "IndexError"].includes(problem.kind)) || (wanted.name === "ArithmeticError" && problem.kind === "ZeroDivisionError")) return true; for (let kind = isObject(problem.value) ? kindOf.get(problem.value) : undefined; kind; kind = kind.above) if (kind === wanted) return true; return false; };

  try {
    block(parsed.kids, top, { seen: new Map() });
    const fn = top.slots.get(name);
    if (!(fn instanceof Fn)) return recorder.trace(undefined, { kind: "missing", says: `There's no function called \`${name}\` here. Keep that name, so it can be found.` });
    const result = call(fn, args.map(takeIn));
    return recorder.trace(give(isObject(result) && "next" in result ? all(result) : result));
  } catch (problem) {
    if (problem instanceof Stop) return recorder.trace(undefined, { line: brokeAt ?? line, ...problem.trouble });
    if (problem instanceof RangeError && /call stack/i.test(problem.message)) return recorder.trace(undefined, { kind: "long", line: brokeAt ?? line, says: "This went too many calls deep. What's the smallest case, and does it get there?" });
    const words = (problem as Error).message || "It gave up here";
    return recorder.trace(undefined, { kind: "running", line: brokeAt ?? line, says: `${upper(words)}${/[.?!]$/.test(words) ? "" : "."}` });
  }
}
class Above { constructor(readonly kind: Kind, readonly self: unknown) {} }
/** Lists stay lists, and objects come in as dicts. */
const takeIn = (value: unknown): unknown => (Array.isArray(value) ? value.map(takeIn) : isObject(value) ? new Map(Object.entries(value).map(([name, one]) => [name, takeIn(one)])) : value);
function format(value: unknown, how: string): string {
  const [, fill = " ", side = typeof value === "number" ? ">" : "<", sign = "", zero, width = "0", comma, places, kind] = /^(?:(.)?([<>^]))?([+ ])?(0)?(\d+)?(,)?(?:\.(\d+))?([a-z%])?$/i.exec(how) ?? [];
  let text = typeof value === "number" ? (kind === "b" ? value.toString(2) : kind === "x" ? value.toString(16) : kind === "%" ? `${(value * 100).toFixed(places ? Number(places) : 6)}%` : places !== undefined || kind === "f" ? value.toFixed(Number(places ?? 6)) : printed(value)) : printed(value);
  if (comma) text = text.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (sign === "+" && Number(value) >= 0) text = `+${text}`;
  const room = Number(width) - text.length, pad = zero ? "0" : fill;
  return room <= 0 ? text : side === "<" && !zero ? text + pad.repeat(room) : side === "^" ? pad.repeat(Math.floor(room / 2)) + text + pad.repeat(Math.ceil(room / 2)) : pad.repeat(room) + text;
}
const problems = new Set(["Exception", "ValueError", "TypeError", "KeyError", "IndexError", "LookupError", "ZeroDivisionError", "ArithmeticError", "RuntimeError", "StopIteration", "NotImplementedError", "AttributeError", "AssertionError", "NameError", "RecursionError", "OverflowError"]);

/* ---------- What the language comes with ---------- */
function comesWith(recorder: Recorder, call: (fn: unknown, args: unknown[], named?: Record<string, unknown>) => unknown) {
  type Args = any[];
  const fn = (name: string, run: (args: Args, named: Record<string, any>) => unknown) => new Py(name, ({ all: given, named }) => run(given, named));
  const nothing = <T,>(value: T | undefined) => (value === undefined ? null : value);
  const listed = (value: unknown) => { const out = all(value); recorder.looks += out.length; return out; };
  const inOrder = (values: unknown[], by?: unknown, back?: unknown) => { const keyed = values.map((value) => ({ value, key: by == null ? value : call(by, [value]) })); const flip = truth(back) ? -1 : 1; keyed.sort((a, b) => { recorder.looks += 2; recorder.tick(); return less(a.key, b.key) ? -flip : less(b.key, a.key) ? flip : 0; }); return keyed.map((one) => one.value); };
  const best = (name: string, better: (a: unknown, b: unknown) => boolean) => fn(name, (args, named) => { const values = args.length === 1 ? listed(args[0]) : args; if (!values.length) return "default" in named ? named.default : fail("ValueError", `there's no ${name === "min" ? "smallest" : "biggest"} of nothing`); let found = values[0], score = named.key ? call(named.key, [found]) : found; for (const one of values.slice(1)) { const next = named.key ? call(named.key, [one]) : one; if (better(next, score)) { found = one; score = next; } } return found; });
  const it = (values: Iterable<unknown>) => values[Symbol.iterator]();
  function* zip(lists: unknown[]) { const ways = lists.map((one) => walk(one)); for (;;) { const next = ways.map((one) => one.next()); if (!ways.length || next.some((one) => one.done)) return; recorder.looks += ways.length; yield tuple(next.map((one) => one.value)); } }
  const whole = (text: unknown, base: unknown) => { if (typeof text === "number") return Math.trunc(text); if (typeof text === "boolean") return Number(text); const words = String(text).trim(), value = base == null ? (/^[+-]?\d+$/.test(words) ? Number(words) : NaN) : parseInt(words, number(base)); return Number.isNaN(value) ? fail("ValueError", `${say(text)} isn't a whole number`) : value; };
  const types: Record<string, (value: unknown) => boolean> = { int: (value) => typeof value === "number" && Number.isInteger(value), float: (value) => typeof value === "number", str: (value) => typeof value === "string", bool: (value) => typeof value === "boolean", list: (value) => Array.isArray(value) && !isTuple(value), tuple: isTuple, dict: (value) => value instanceof Map, set: (value) => value instanceof Set };
  const names: Record<string, unknown> = {
    len: fn("len", ([value]) => { if (typeof value === "string" || Array.isArray(value)) return value.length; if (value instanceof Map || value instanceof Set || value instanceof Range) return value.size; const own = isObject(value) ? kindOf.get(value)?.part("__len__") : undefined; return own ? call(own, [value]) : fail("TypeError", `${nameOf(value)} doesn't have a length`); }),
    range: fn("range", (args) => { const [a, b, c] = args.map(number); if (c === 0) fail("ValueError", "range can't go in steps of 0"); return args.length === 1 ? new Range(0, a, 1) : new Range(a, b, c ?? 1); }),
    enumerate: fn("enumerate", ([value, from], named) => { let i = number(from ?? named.start ?? 0) - 1; return (function* () { for (const one of walk(value)) { i += 1; recorder.look(isObject(value) ? value : String(value), i); yield tuple([i, one]); } })(); }),
    zip: fn("zip", (args) => zip(args)), map: fn("map", ([by, ...lists]) => (function* () { for (const one of zip(lists)) yield call(by, one); })()), filter: fn("filter", ([by, value]) => (function* () { for (const one of walk(value)) if (by == null ? truth(one) : truth(call(by, [one]))) yield one; })()),
    reversed: fn("reversed", ([value]) => it(listed(value).reverse())), sorted: fn("sorted", ([value], named) => { const out = inOrder(listed(value), named.key, named.reverse); recorder.moves += out.length; return out; }),
    min: best("min", less), max: best("max", (a, b) => less(b, a)), sum: fn("sum", ([value, from], named) => listed(value).reduce(sum, from ?? named.start ?? 0)), abs: fn("abs", ([value]) => Math.abs(number(value))),
    any: fn("any", ([value]) => { for (const one of walk(value)) if (truth(one)) return true; return false; }), all: fn("all", ([value]) => { for (const one of walk(value)) if (!truth(one)) return false; return true; }),
    list: fn("list", ([value]) => { const out = value === undefined ? [] : listed(value); recorder.moves += out.length; return out; }), tuple: fn("tuple", ([value]) => tuple(value === undefined ? [] : listed(value))), set: fn("set", ([value]) => new Set(value === undefined ? [] : listed(value).map(key))), frozenset: fn("frozenset", ([value]) => { const out = new Set(value === undefined ? [] : listed(value).map(key)); kinds.set(out, "frozenset"); return out; }),
    dict: fn("dict", ([value], named) => new Map<unknown, unknown>([...(value instanceof Map ? value : value === undefined ? [] : all(value).map((pair) => { const [one, two] = all(pair); return [key(one), two] as const; })), ...Object.entries(named)])),
    str: fn("str", ([value]) => (value === undefined ? "" : printed(value))), repr: fn("repr", ([value]) => printed(value, true)), int: fn("int", ([value, base], named) => (value === undefined ? 0 : whole(value, base ?? named.base))), bool: fn("bool", ([value]) => truth(value)),
    float: fn("float", ([value]) => { if (value === undefined) return 0; if (typeof value !== "string") return number(value); const words = value.trim().toLowerCase(), found = /^[+-]?inf(inity)?$/.test(words) ? (words[0] === "-" ? -Infinity : Infinity) : words === "nan" ? NaN : words === "" ? NaN : Number(words); return Number.isNaN(found) && words !== "nan" ? fail("ValueError", `${say(value)} isn't a number`) : found; }),
    ord: fn("ord", ([value]) => String(value).codePointAt(0)), chr: fn("chr", ([value]) => String.fromCodePoint(number(value))), round: fn("round", ([value, places]) => { const by = 10 ** number(places ?? 0), scaled = number(value) * by, low = Math.floor(scaled); return (scaled - low === 0.5 ? (low % 2 === 0 ? low : low + 1) : Math.round(scaled)) / by; }),
    divmod: fn("divmod", ([a, b]) => tuple([signs["//"](a, b), signs["%"](a, b)])), pow: fn("pow", ([a, b, by]) => { if (by == null) return number(a) ** number(b); let out = 1n, base = BigInt(number(a)) % BigInt(number(by)), left = BigInt(number(b)); while (left > 0n) { if (left & 1n) out = (out * base) % BigInt(number(by)); base = (base * base) % BigInt(number(by)); left >>= 1n; } return Number(out); }),
    print: fn("print", (args, named) => { if (recorder.printed.length < 200) recorder.printed.push(args.map((one) => printed(one)).join(named.sep === undefined ? " " : String(named.sep))); return null; }),
    iter: fn("iter", ([value]) => walk(value)), next: fn("next", ([value, ...or]) => { const next = (value as Iterator<unknown>).next(); return next.done ? (or.length ? or[0] : fail("StopIteration", "there's nothing left to take")) : next.value; }),
    isinstance: fn("isinstance", ([value, kind]) => [kind].flat().some((one) => (one instanceof Kind ? (() => { for (let own = isObject(value) ? kindOf.get(value) : undefined; own; own = own.above) if (own === one) return true; return false; })() : one instanceof Fn && Boolean(types[one.name]?.(value))))),
    type: fn("type", ([value]) => (isObject(value) ? kindOf.get(value) : undefined) ?? names[Object.keys(types).find((name) => types[name](value)) ?? ""] ?? null), hash: fn("hash", ([value]) => { key(value); return 0; }), id: fn("id", ([value]) => (isObject(value) ? recorder.id(value) : 0)), hasattr: fn("hasattr", ([value, name]) => isObject(value) && (Object.hasOwn(value, name) || kindOf.get(value)?.part(name) !== undefined)),
    object: new Kind("object", undefined, () => { const made = Object.create(null) as object; kindOf.set(made, names.object as Kind); return made; }),
    NotImplemented: null,
    ...Object.fromEntries([...problems].map((name) => { const kind: Kind = new Kind(name, undefined, ({ all: given }) => new Problem(name, given.length ? printed(given[0]) : "", given[0])); return [name, kind]; })),
  };
  /* A heap is a list, so it's drawn as one, and every look and swap is counted. */
  const swap = (heap: unknown[], a: number, b: number) => { [heap[a], heap[b]] = [heap[b], heap[a]]; recorder.move(heap, a); recorder.move(heap, b); };
  const before = (heap: unknown[], a: number, b: number) => { recorder.look(heap, a); recorder.look(heap, b); return less(heap[a], heap[b]); };
  const up = (heap: unknown[], at: number) => { while (at > 0 && before(heap, at, (at - 1) >> 1)) { swap(heap, at, (at - 1) >> 1); at = (at - 1) >> 1; } };
  const down = (heap: unknown[], at: number) => { for (;;) { let least = at; for (const kid of [2 * at + 1, 2 * at + 2]) if (kid < heap.length && before(heap, kid, least)) least = kid; if (least === at) return; swap(heap, at, least); at = least; } };
  const push = (heap: unknown[], value: unknown) => { heap.push(value); recorder.move(heap, heap.length - 1); up(heap, heap.length - 1); };
  const pop = (heap: unknown[]) => { if (!heap.length) fail("IndexError", "the heap is empty, so there's nothing to take"); swap(heap, 0, heap.length - 1); const out = heap.pop(); recorder.touch(heap); if (heap.length) down(heap, 0); return out; };
  const inf = Infinity, left = ([list, value, low = 0, high]: Args) => { let lo = low as number, hi = (high ?? list.length) as number; while (lo < hi) { const mid = (lo + hi) >> 1; recorder.look(list, mid); if (less(list[mid], value)) lo = mid + 1; else hi = mid; } return lo; }, right = ([list, value, low = 0, high]: Args) => { let lo = low as number, hi = (high ?? list.length) as number; while (lo < hi) { const mid = (lo + hi) >> 1; recorder.look(list, mid); if (less(value, list[mid])) hi = mid; else lo = mid + 1; } return lo; };
  const remember = fn("cache", ([run]) => { const kept = new Map<string, unknown>(); return new Py((run as Fn).name, ({ all: given, named }) => { const name = printed(given); if (kept.has(name)) { recorder.looks += 1; return kept.get(name); } const out = call(run, given, named); kept.set(name, out); recorder.moves += 1; return out; }); });
  function* choose(values: unknown[], size: number, from = 0, got: unknown[] = []): Generator<unknown> { if (got.length === size) { yield tuple([...got]); return; } for (let i = from; i < values.length; i += 1) yield* choose(values, size, i + 1, [...got, values[i]]); }
  function* arrange(values: unknown[], size: number, used: number[] = []): Generator<unknown> { if (used.length === size) { yield tuple(used.map((i) => values[i])); return; } for (let i = 0; i < values.length; i += 1) if (!used.includes(i)) yield* arrange(values, size, [...used, i]); }
  function* product(lists: unknown[][], got: unknown[] = []): Generator<unknown> { if (got.length === lists.length) { yield tuple([...got]); return; } for (const one of lists[got.length]) yield* product(lists, [...got, one]); }
  const count = (value: unknown) => { const out = new Map<unknown, unknown>(); kinds.set(out, "Counter"); missing.set(out, () => 0); if (value instanceof Map) for (const [one, many] of value) out.set(one, many); else if (value !== undefined) for (const one of walk(value)) { out.set(key(one), number(out.get(key(one)) ?? 0) + 1); recorder.looks += 1; recorder.moves += 1; } return out; };
  const modules: Record<string, Record<string, unknown>> = {
    math: { inf, pi: Math.PI, e: Math.E, nan: NaN, sqrt: fn("sqrt", ([value]) => Math.sqrt(number(value))), isqrt: fn("isqrt", ([value]) => Math.floor(Math.sqrt(number(value)))), floor: fn("floor", ([value]) => Math.floor(number(value))), ceil: fn("ceil", ([value]) => Math.ceil(number(value))), log2: fn("log2", ([value]) => Math.log2(number(value))), log: fn("log", ([value, base]) => Math.log(number(value)) / (base == null ? 1 : Math.log(number(base)))), log10: fn("log10", ([value]) => Math.log10(number(value))), pow: fn("pow", ([a, b]) => number(a) ** number(b)), gcd: fn("gcd", (args) => args.map(number).reduce((a, b) => { let [x, y] = [Math.abs(a), Math.abs(b)]; while (y) [x, y] = [y, x % y]; return x; }, 0)), factorial: fn("factorial", ([value]) => { let out = 1; for (let i = 2; i <= number(value); i += 1) out *= i; return out; }), comb: fn("comb", ([n, k]) => { let out = 1; for (let i = 1; i <= number(k); i += 1) out = (out * (number(n) - number(k) + i)) / i; return Math.round(out); }), prod: fn("prod", ([value]) => all(value).reduce((a, b) => number(a) * number(b), 1)), hypot: fn("hypot", (args) => Math.hypot(...args.map(number))), isinf: fn("isinf", ([value]) => Math.abs(number(value)) === Infinity) },
    heapq: { heappush: fn("heappush", ([heap, value]) => { push(heap, value); return null; }), heappop: fn("heappop", ([heap]) => pop(heap)), heapify: fn("heapify", ([heap]) => { for (let i = (heap.length >> 1) - 1; i >= 0; i -= 1) down(heap, i); return null; }), heappushpop: fn("heappushpop", ([heap, value]) => { push(heap, value); return pop(heap); }), heapreplace: fn("heapreplace", ([heap, value]) => { const out = pop(heap); push(heap, value); return out; }), nsmallest: fn("nsmallest", ([many, value], named) => inOrder(listed(value), named.key).slice(0, number(many))), nlargest: fn("nlargest", ([many, value], named) => inOrder(listed(value), named.key, true).slice(0, number(many))), merge: fn("merge", (lists) => it(inOrder(lists.flatMap(listed)))) },
    collections: {
      deque: fn("deque", ([value]) => { const out = value === undefined || value === null ? [] : listed(value); kinds.set(out, "deque"); return out; }), Counter: fn("Counter", ([value]) => count(value)),
      defaultdict: fn("defaultdict", ([make, from]) => { const out = (from instanceof Map ? new Map(from) : new Map<unknown, unknown>()); if (make != null) missing.set(out, () => call(make, [])); return out; }), OrderedDict: fn("OrderedDict", (args, named) => call(names.dict, args, named)),
    },
    functools: { lru_cache: fn("lru_cache", ([value]) => (value instanceof Py ? call(remember, [value]) : remember)), cache: remember, reduce: fn("reduce", ([by, value, from]) => { const values = listed(value); return (from === undefined ? values.slice(1) : values).reduce((a, b) => call(by, [a, b]), from === undefined ? values[0] : from); }), cmp_to_key: fn("cmp_to_key", ([by]) => { const kind = new Kind("ordered", undefined, () => null); kind.parts.set("__lt__", fn("__lt__", ([a, b]) => number(call(by, [a.it, b.it])) < 0)); return fn("key", ([value]) => { const made = Object.assign(Object.create(null) as object, { it: value }); kindOf.set(made, kind); return made; }); }) },
    itertools: { accumulate: fn("accumulate", ([value, by], named) => (function* () { let kept: unknown = named.initial; if (kept !== undefined) yield kept; for (const one of walk(value)) { kept = kept === undefined ? one : by ? call(by, [kept, one]) : sum(kept, one); yield kept; } })()), chain: fn("chain", (lists) => (function* () { for (const one of lists) yield* walk(one); })()), permutations: fn("permutations", ([value, size]) => { const values = all(value); return arrange(values, size ?? values.length); }), combinations: fn("combinations", ([value, size]) => choose(all(value), number(size))), product: fn("product", (lists, named) => product(Array.from({ length: named.repeat ?? 1 }, () => lists.map(all)).flat())), pairwise: fn("pairwise", ([value]) => { const values = all(value); return it(values.slice(1).map((one, i) => tuple([values[i], one]))); }) },
    bisect: { bisect_left: fn("bisect_left", left), bisect_right: fn("bisect_right", right), bisect: fn("bisect", right), insort: fn("insort", (args) => { const at = right(args); args[0].splice(at, 0, args[1]); recorder.move(args[0], at, args[0].length - at); return null; }) },
    copy: { copy: fn("copy", ([value]) => (Array.isArray(value) ? [...value] : value instanceof Map ? new Map(value) : value instanceof Set ? new Set(value) : value)), deepcopy: fn("deepcopy", ([value]) => { const deep = (one: unknown): unknown => (isTuple(one) ? tuple(one.map(deep)) : Array.isArray(one) ? one.map(deep) : one instanceof Map ? new Map([...one].map(([name, two]) => [name, deep(two)])) : one instanceof Set ? new Set(one) : one); return deep(value); }) },
    typing: {}, __future__: { annotations: null },
  };

  const listMethods: Record<string, (list: unknown[], args: Args, named: Record<string, any>) => unknown> = {
    append: (list, [value]) => { guard(list.length + 1); list.push(value); recorder.move(list, list.length - 1); }, extend: (list, [value]) => { for (const one of all(value)) { list.push(one); recorder.move(list, list.length - 1); } guard(list.length); },
    insert: (list, [at, value]) => { const place = Math.min(list.length, Math.max(0, at < 0 ? at + list.length : at)); recorder.move(list, place, list.length - place + 1); list.splice(place, 0, value); },
    pop: (list, [at]) => { if (!list.length) fail("IndexError", "it's empty, so there's nothing to take"); const place = at === undefined ? list.length - 1 : at < 0 ? at + list.length : at; if (place < 0 || place >= list.length) fail("IndexError", `there's no place ${say(at)} to take from`); recorder.move(list, place, list.length - place); return list.splice(place, 1)[0]; },
    remove: (list, [value]) => { const at = list.findIndex((one) => equal(one, value)); recorder.looks += at < 0 ? list.length : at + 1; if (at < 0) fail("ValueError", `${say(value)} isn't in there`); recorder.move(list, at, list.length - at); list.splice(at, 1); },
    index: (list, [value]) => { const at = list.findIndex((one) => equal(one, value)); recorder.looks += at < 0 ? list.length : at + 1; return at < 0 ? fail("ValueError", `${say(value)} isn't in there`) : at; }, count: (list, [value]) => { recorder.looks += list.length; return list.filter((one) => equal(one, value)).length; },
    sort: (list, _, named) => { const out = inOrder(list, named.key, named.reverse); list.splice(0, list.length, ...out); recorder.move(list, undefined, list.length); }, reverse: (list) => { list.reverse(); recorder.move(list, undefined, list.length); }, clear: (list) => { list.length = 0; recorder.touch(list); }, copy: (list) => { recorder.looks += list.length; return [...list]; },
  };
  const deque: typeof listMethods = { popleft: (list) => { if (!list.length) fail("IndexError", "it's empty, so there's nothing to take"); recorder.move(list, 0); return list.shift(); }, appendleft: (list, [value]) => { list.unshift(value); recorder.move(list, 0); }, rotate: (list, [by = 1]) => { const at = ((by % list.length) + list.length) % list.length; list.unshift(...list.splice(list.length - at)); recorder.move(list, undefined, list.length); } };
  const trim = (text: string, set: unknown, start: boolean, end: boolean) => { const inSet = (one: string) => (set == null ? /\s/.test(one) : String(set).includes(one)); let a = 0, b = text.length; if (start) while (a < b && inSet(text[a])) a += 1; if (end) while (b > a && inSet(text[b - 1])) b -= 1; return text.slice(a, b); };
  const test = (shape: RegExp) => (text: string) => shape.test(text);
  const textMethods: Record<string, (text: string, args: Args, named: Record<string, any>) => unknown> = {
    lower: (text) => text.toLowerCase(), upper: (text) => text.toUpperCase(), strip: (text, [set]) => trim(text, set, true, true), lstrip: (text, [set]) => trim(text, set, true, false), rstrip: (text, [set]) => trim(text, set, false, true),
    split: (text, [by, many]) => { if (by == null) return text.trim() ? text.trim().split(/\s+/) : []; const parts = text.split(by); return many === undefined || parts.length <= many + 1 ? parts : [...parts.slice(0, many), parts.slice(many).join(by)]; }, splitlines: (text) => text.split(/\r?\n/),
    join: (text, [value]) => { const parts = listed(value); const bad = parts.find((one) => typeof one !== "string"); return bad !== undefined ? fail("TypeError", `join needs text, and one of these is ${nameOf(bad)}`) : parts.join(text); }, replace: (text, [a, b]) => text.split(a).join(b), startswith: (text, [a, at]) => [a].flat().some((one) => text.startsWith(one, at ?? 0)), endswith: (text, [a]) => [a].flat().some((one) => text.endsWith(one)),
    find: (text, [a, at]) => text.indexOf(a, at ?? 0), rfind: (text, [a]) => text.lastIndexOf(a), index: (text, [a]) => (text.includes(a) ? text.indexOf(a) : fail("ValueError", `${say(a)} isn't in there`)), count: (text, [a]) => text.split(a).length - 1,
    isalnum: test(/^[\p{L}\p{N}]+$/u), isalpha: test(/^\p{L}+$/u), isdigit: test(/^\d+$/), isnumeric: test(/^\d+$/), isspace: test(/^\s+$/), islower: (text) => /\p{L}/u.test(text) && text === text.toLowerCase(), isupper: (text) => /\p{L}/u.test(text) && text === text.toUpperCase(),
    title: (text) => text.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()), capitalize: (text) => text.slice(0, 1).toUpperCase() + text.slice(1).toLowerCase(), swapcase: (text) => [...text].map((one) => (one === one.toLowerCase() ? one.toUpperCase() : one.toLowerCase())).join(""), casefold: (text) => text.toLowerCase(),
    zfill: (text, [size]) => text.padStart(size, "0"), ljust: (text, [size, by = " "]) => text.padEnd(size, by), rjust: (text, [size, by = " "]) => text.padStart(size, by), center: (text, [size, by = " "]) => text.padStart(Math.floor((size + text.length) / 2), by).padEnd(size, by), format: (text, args, named) => { let i = 0; return text.replace(/\{(\w*)(?::([^}]*))?\}/g, (_, name, how) => { const value = name === "" ? args[i++] : /^\d+$/.test(name) ? args[Number(name)] : named[name]; return how ? format(value, how) : printed(value); }); },
  };
  const mapMethods: Record<string, (map: Map<unknown, unknown>, args: Args, named: Record<string, any>) => unknown> = {
    get: (map, [find, or = null]) => { recorder.look(map, recorder.value(key(find))); return map.has(key(find)) ? map.get(key(find)) : or; }, setdefault: (map, [find, or = null]) => { recorder.look(map, recorder.value(key(find))); if (!map.has(key(find))) { map.set(key(find), or); recorder.move(map, recorder.value(key(find))); } return map.get(key(find)); },
    pop: (map, args) => { const find = key(args[0]); if (!map.has(find)) return args.length > 1 ? args[1] : fail("KeyError", `${say(args[0])} isn't in there`); const out = map.get(find); map.delete(find); recorder.move(map, recorder.value(find)); return out; }, popitem: (map, [last], named) => { if (!map.size) fail("KeyError", "it's empty, so there's nothing to take"); const from = truth(last ?? named.last ?? true) ? [...map.keys()].at(-1) : map.keys().next().value, out = tuple([from, map.get(from)]); map.delete(from); recorder.move(map, recorder.value(from)); return out; },
    keys: (map) => [...map.keys()], values: (map) => [...map.values()], items: (map) => [...map].map((pair) => tuple([...pair])), update: (map, [value], named) => { for (const [one, two] of [...(value instanceof Map ? value : value === undefined ? [] : all(value) as [unknown, unknown][]), ...Object.entries(named)]) { map.set(key(one), kinds.get(map) === "Counter" ? number(map.get(key(one)) ?? 0) + number(two) : two); recorder.move(map, recorder.value(key(one))); } }, clear: (map) => { map.clear(); recorder.touch(map); }, copy: (map) => new Map(map),
    move_to_end: (map, [find, last], named) => { const value = map.get(key(find)); if (!map.has(key(find))) fail("KeyError", `${say(find)} isn't in there`); map.delete(key(find)); if (truth(last ?? named.last ?? true)) map.set(key(find), value); else { const rest = [...map]; map.clear(); map.set(key(find), value); rest.forEach(([one, two]) => map.set(one, two)); } recorder.move(map, recorder.value(key(find))); }, most_common: (map, [many]) => [...map].sort((a, b) => number(b[1]) - number(a[1])).slice(0, many ?? map.size).map((pair) => tuple([...pair])),
  };
  const more = (args: Args) => new Set(args.flatMap((one) => all(one).map(key)));
  const setMethods: Record<string, (set: Set<unknown>, args: Args) => unknown> = {
    add: (set, [value]) => { set.add(key(value)); guard(set.size); recorder.move(set, recorder.value(key(value))); }, remove: (set, [value]) => { if (!set.delete(key(value))) fail("KeyError", `${say(value)} isn't in there`); recorder.move(set, recorder.value(key(value))); }, discard: (set, [value]) => { set.delete(key(value)); recorder.move(set, recorder.value(key(value))); },
    pop: (set) => { if (!set.size) fail("KeyError", "it's empty, so there's nothing to take"); const [one] = set; set.delete(one); recorder.move(set, recorder.value(one)); return one; }, clear: (set) => { set.clear(); recorder.touch(set); }, copy: (set) => new Set(set), update: (set, args) => { for (const one of more(args)) { set.add(one); recorder.move(set, recorder.value(one)); } },
    union: (set, args) => new Set([...set, ...more(args)]), intersection: (set, args) => { const other = more(args); return new Set([...set].filter((one) => other.has(one))); }, difference: (set, args) => { const other = more(args); return new Set([...set].filter((one) => !other.has(one))); }, symmetric_difference: (set, args) => signs["^"](set, more(args)), issubset: (set, args) => { const other = more(args); return [...set].every((one) => other.has(one)); }, issuperset: (set, args) => [...more(args)].every((one) => set.has(one)), isdisjoint: (set, args) => [...more(args)].every((one) => !set.has(one)),
  };
  function method(object: unknown, name: string): Py | undefined {
    const table: Record<string, (object: any, args: Args, named: Record<string, any>) => unknown> | undefined = typeof object === "string" ? textMethods : isTuple(object) ? { index: listMethods.index, count: listMethods.count } : Array.isArray(object) ? (kinds.get(object) === "deque" ? { ...listMethods, ...deque } : listMethods) : object instanceof Map ? mapMethods : object instanceof Set ? setMethods : object instanceof Problem ? { args: () => tuple([object.value]) } : undefined;
    return table && Object.hasOwn(table, name) ? fn(name, (args, named) => nothing(table[name](object, args, named))) : object === names.dict && name === "fromkeys" ? fn(name, ([value, or = null]) => new Map(all(value).map((one) => [key(one), or]))) : object instanceof Fn && object.name === "chain" && name === "from_iterable" ? fn(name, ([lists]) => (function* () { for (const one of walk(lists)) yield* walk(one); })()) : undefined;
  }
  return { names, modules, method };
}
