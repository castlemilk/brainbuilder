import { parse } from "acorn";
import { bring, Fn, give, kinds, Recorder, spellJs, Stop, written, type Call, type RunOptions, type Trace, type Trouble } from "./record";

/* eslint-disable @typescript-eslint/no-explicit-any -- a syntax tree is as loose as the language it came from */
type Node = { type: string; start: number; end: number; loc: { start: { line: number; column: number } }; [part: string]: any };
type Slot = { value: unknown; fixed?: boolean; ready: boolean };
class Scope {
  readonly slots = new Map<string, Slot>();
  constructor(readonly up?: Scope, readonly top = false) {}
  find(name: string): Slot | undefined { for (let scope: Scope | undefined = this; scope; scope = scope.up) { const slot = scope.slots.get(name); if (slot) return slot; } return undefined; }
}
/** One call of a function: what `this` is, and the last value of every bit of the line being run. */
type Frame = { self?: unknown; seen: Map<Node, unknown>; home?: Shape; made?: object };
/** A class. Its methods are looked up here, never through the browser's own objects. */
class Shape extends Fn {
  methods = new Map<string, Fn>(); getters = new Map<string, Fn>(); setters = new Map<string, Fn>(); statics = new Map<string, unknown>(); fields: { name: () => string; value?: Node; scope: Scope }[] = [];
  constructor(name: string, readonly above: Shape | undefined, readonly build: (made: object, args: unknown[]) => void, node: Node) { super(name, () => { throw new Error(`${name} needs new in front of it`); }, node); }
  method(name: string): Fn | undefined { return this.methods.get(name) ?? this.above?.method(name); }
  getter(name: string): Fn | undefined { return this.getters.get(name) ?? this.above?.getter(name); }
  setter(name: string): Fn | undefined { return this.setters.get(name) ?? this.above?.setter(name); }
}
/** Something the language comes with. Only what's listed can be reached. */
class Host extends Fn {
  constructor(name: string, readonly members: Record<string, unknown>, call?: (args: unknown[]) => unknown, readonly make?: (args: unknown[]) => object) { super(name, call ?? (() => { throw new Error(`${name} isn't something you can call`); })); }
}
class Thrown { constructor(readonly value: unknown, readonly line: number) {} }
class Jump { constructor(readonly kind: "break" | "continue" | "return", readonly label?: string, readonly value?: unknown) {} }
const shapes = new WeakMap<object, Shape>();
/** Following one of these is a look, like reading a place in a list. */
const links = new Set(["next", "left", "right"]);
const plain = (fields: Record<string, unknown> = {}) => Object.assign(Object.create(null) as Record<string, unknown>, fields);

/* ---------- What the language comes with ---------- */
const listMethods = new Set(["push", "pop", "shift", "unshift", "slice", "splice", "concat", "join", "indexOf", "lastIndexOf", "includes", "find", "findIndex", "findLast", "findLastIndex", "filter", "map", "forEach", "reduce", "reduceRight", "some", "every", "sort", "toSorted", "reverse", "toReversed", "fill", "flat", "flatMap", "at", "with", "keys", "values", "entries", "copyWithin"]);
const textMethods = new Set(["charAt", "charCodeAt", "codePointAt", "at", "slice", "substring", "substr", "indexOf", "lastIndexOf", "includes", "startsWith", "endsWith", "split", "toLowerCase", "toUpperCase", "trim", "trimStart", "trimEnd", "padStart", "padEnd", "repeat", "replace", "replaceAll", "match", "matchAll", "search", "localeCompare", "concat", "normalize", "toString", "valueOf"]);
const numberMethods = new Set(["toFixed", "toString", "toPrecision", "valueOf"]);
const mapMethods = new Set(["get", "set", "has", "delete", "clear", "keys", "values", "entries", "forEach"]);
const setMethods = new Set(["add", "has", "delete", "clear", "keys", "values", "entries", "forEach", "union", "intersection", "difference", "isSubsetOf", "isSupersetOf"]);
const patternMethods = new Set(["test", "exec"]);
const changesList = new Set(["push", "pop", "shift", "unshift", "splice", "sort", "reverse", "fill", "copyWithin"]);
const wholeList = new Set(["slice", "concat", "indexOf", "lastIndexOf", "includes", "join", "find", "findIndex", "findLast", "findLastIndex", "filter", "map", "forEach", "reduce", "reduceRight", "some", "every", "toSorted", "toReversed", "flat", "flatMap"]);

const isObject = (value: unknown): value is object => typeof value === "object" && value !== null;
const isPlain = (value: unknown): value is Record<string, unknown> => isObject(value) && !Array.isArray(value) && !(value instanceof Map) && !(value instanceof Set) && !(value instanceof Fn) && !(value instanceof RegExp) && !isWalker(value);
const isWalker = (value: unknown): value is Iterator<unknown> => isObject(value) && !(value instanceof Fn) && Object.getPrototypeOf(value) !== null && "next" in value && !Array.isArray(value);
/** An object as something you can add or print. */
const flat = (value: unknown): any => {
  if (!isObject(value)) return value;
  if (Array.isArray(value)) return value.map((one) => (one === null || one === undefined ? "" : String(flat(one)))).join(",");
  if (value instanceof RegExp) return String(value);
  if (value instanceof Fn) return `function ${value.name}`;
  return `[object ${value instanceof Map ? "Map" : value instanceof Set ? "Set" : "Object"}]`;
};
const text = (value: unknown) => (typeof value === "symbol" ? "a symbol" : String(flat(value)));
const kindOf = (value: unknown) => (value instanceof Fn ? "function" : typeof value);
const roomLimit = 1_000_000;
const guardSize = (size: number) => { if (size > roomLimit) throw new Stop({ kind: "long", says: "That made something with more than a million things in it, so it was stopped." }); return size; };

function comesWith(recorder: Recorder, call: (fn: unknown, args: unknown[]) => unknown) {
  const math = Object.fromEntries(["abs", "ceil", "floor", "round", "trunc", "sqrt", "cbrt", "sign", "min", "max", "pow", "log", "log2", "log10", "exp", "hypot", "sin", "cos", "tan", "atan2", "random"].map((name) => [name, new Fn(name, (args) => (Math as any)[name](...args.map(flat)))]));
  const each = (value: unknown): unknown[] => [...walk(value)];
  const list = (name: string, run: (...args: any[]) => unknown) => new Fn(name, (args) => run(...args));
  const error = (name: string) => new Host(name, {}, ([says]) => plain({ name, message: says === undefined ? "" : text(says) }), ([says]) => { const made = plain({ name, message: says === undefined ? "" : text(says) }); kinds.set(made, name); return made; });
  const entries = (value: unknown) => (isObject(value) ? Object.entries(value) : typeof value === "string" ? [...value].map((one, i) => [String(i), one]) : []);
  return {
    undefined, NaN, Infinity,
    Math: new Host("Math", { ...math, PI: Math.PI, E: Math.E }),
    JSON: new Host("JSON", { stringify: list("stringify", (value, _, space) => JSON.stringify(give(value), null, space)), parse: list("parse", (value) => bring(JSON.parse(text(value)))) }),
    Object: new Host("Object", {
      keys: list("keys", (value) => entries(value).map(([key]) => key)), values: list("values", (value) => entries(value).map(([, one]) => one)), entries: list("entries", (value) => entries(value).map((pair) => [...pair])),
      assign: list("assign", (target, ...more) => { for (const one of more) for (const [key, value] of entries(one)) target[key] = value; recorder.touch(target); return target; }),
      fromEntries: list("fromEntries", (value) => plain(Object.fromEntries(each(value).map((pair) => [text((pair as unknown[])[0]), (pair as unknown[])[1]])))),
      freeze: list("freeze", (value) => value), create: list("create", () => plain()), is: list("is", Object.is), hasOwn: list("hasOwn", (value, key) => isObject(value) && Object.hasOwn(value, text(key))),
    }),
    Array: new Host("Array", {
      isArray: list("isArray", (value) => Array.isArray(value)), of: list("of", (...all) => all),
      from: list("from", (value, fn) => { const all = isPlain(value) && typeof value.length === "number" ? Array.from({ length: guardSize(value.length) }) : each(value); guardSize(all.length); recorder.moves += all.length; return fn ? all.map((one, i) => call(fn, [one, i])) : all; }),
    }, (args) => (args.length === 1 && typeof args[0] === "number" ? new Array(guardSize(args[0])) : args), (args) => (args.length === 1 && typeof args[0] === "number" ? new Array(guardSize(args[0])) : args)),
    Number: new Host("Number", { isInteger: list("isInteger", Number.isInteger), isFinite: list("isFinite", Number.isFinite), isNaN: list("isNaN", Number.isNaN), isSafeInteger: list("isSafeInteger", Number.isSafeInteger), parseInt: list("parseInt", (value, base) => parseInt(text(value), base)), parseFloat: list("parseFloat", (value) => parseFloat(text(value))), MAX_SAFE_INTEGER: Number.MAX_SAFE_INTEGER, MIN_SAFE_INTEGER: Number.MIN_SAFE_INTEGER, POSITIVE_INFINITY: Infinity, NEGATIVE_INFINITY: -Infinity, MAX_VALUE: Number.MAX_VALUE, EPSILON: Number.EPSILON }, (args) => (args.length ? Number(flat(args[0])) : 0)),
    String: new Host("String", { fromCharCode: list("fromCharCode", (...codes) => String.fromCharCode(...codes)), fromCodePoint: list("fromCodePoint", (...codes) => String.fromCodePoint(...codes)) }, (args) => (args.length ? text(args[0]) : "")),
    Boolean: new Host("Boolean", {}, (args) => Boolean(args[0])),
    Map: new Host("Map", {}, undefined, ([from]) => new Map(from === undefined || from === null ? [] : each(from).map((pair) => [(pair as unknown[])[0], (pair as unknown[])[1]] as const))),
    Set: new Host("Set", {}, undefined, ([from]) => new Set(from === undefined || from === null ? [] : each(from))),
    parseInt: list("parseInt", (value, base) => parseInt(text(value), base)), parseFloat: list("parseFloat", (value) => parseFloat(text(value))), isNaN: list("isNaN", (value) => isNaN(flat(value))), isFinite: list("isFinite", (value) => isFinite(flat(value))),
    structuredClone: list("structuredClone", (value) => bring(value)),
    console: new Host("console", Object.fromEntries(["log", "info", "warn", "error", "debug", "table"].map((name) => [name, new Fn(name, (args) => { if (recorder.printed.length < 200) recorder.printed.push(args.map((one) => (typeof one === "string" ? one : written(one, spellJs, 40))).join(" ")); })]))),
    Error: error("Error"), TypeError: error("TypeError"), RangeError: error("RangeError"),
  } as Record<string, unknown>;
}
function* walk(value: unknown): Generator<unknown> {
  if (typeof value === "string" || Array.isArray(value) || value instanceof Map || value instanceof Set) { yield* value as Iterable<unknown>; return; }
  if (isWalker(value)) { for (let next = value.next(); !next.done; next = value.next()) yield next.value; return; }
  throw new Error(`you can't go through ${written(value)} one at a time`);
}

const cannot: Record<string, string> = { YieldExpression: "`yield`", AwaitExpression: "`await`", ImportDeclaration: "`import`", ImportExpression: "`import`", MetaProperty: "`import.meta`", WithStatement: "`with`", TaggedTemplateExpression: "tagged text" };
const signs: Record<string, (a: any, b: any) => unknown> = {
  "+": (a, b) => { const sum = flat(a) + flat(b); if (typeof sum === "string") guardSize(sum.length); return sum; }, "-": (a, b) => flat(a) - flat(b), "*": (a, b) => flat(a) * flat(b), "/": (a, b) => flat(a) / flat(b), "%": (a, b) => flat(a) % flat(b), "**": (a, b) => flat(a) ** flat(b),
  "<": (a, b) => flat(a) < flat(b), ">": (a, b) => flat(a) > flat(b), "<=": (a, b) => flat(a) <= flat(b), ">=": (a, b) => flat(a) >= flat(b), "===": (a, b) => a === b, "!==": (a, b) => a !== b,
  "==": (a, b) => (isObject(a) && isObject(b) ? a === b : flat(a) == flat(b)), "!=": (a, b) => (isObject(a) && isObject(b) ? a !== b : flat(a) != flat(b)), // eslint-disable-line eqeqeq
  "&": (a, b) => a & b, "|": (a, b) => a | b, "^": (a, b) => a ^ b, "<<": (a, b) => a << b, ">>": (a, b) => a >> b, ">>>": (a, b) => a >>> b,
};
const said: Record<string, string> = { "===": "=", "==": "=", "!==": "≠", "!=": "≠", "<=": "≤", ">=": "≥", "&&": "and", "||": "or", "*": "×", "/": "÷", "-": "−", "%": "%", "**": "to the power of" };
const quiet = new Set(["FunctionExpression", "ArrowFunctionExpression", "ClassExpression"]);

function spelling(problem: unknown): Trouble {
  const { message = "", loc } = problem as { message?: string; loc?: { line: number } };
  const why = message.replace(/ \(\d+:\d+\)$/, "");
  const says = /Unexpected token/.test(why) ? "Something here doesn't belong. Look for a missing bracket, comma or quote on this line or the one above."
    : /Unterminated (string|template)/.test(why) ? "This text never ends. It needs a closing quote."
    : /already been declared/.test(why) ? `${why.replace(/^Identifier /, "").replace(" has already been declared", "")} has already been made here. Use another name, or change the first one.` : `${why}.`;
  return { kind: "spelling", ...(loc && { line: loc.line }), says };
}

export function runJavaScript(code: string, { name, args }: Call, options: RunOptions = {}): Trace {
  const recorder = new Recorder(options);
  let tree: Node;
  try { tree = parse(code, { ecmaVersion: 2023, sourceType: "script", locations: true, preserveParens: true }) as unknown as Node; } catch (problem) { return recorder.trace(undefined, spelling(problem)); }
  const top = new Scope(undefined, true);
  let line = 1, deep = 0, brokeAt: number | undefined;
  const fail = (says: string): never => { throw new Error(says); };

  /* ---------- Calling ---------- */
  const call = (fn: unknown, given: unknown[], self?: unknown): unknown => (fn instanceof Fn ? fn.call(given, self) : fail(`${written(fn)} isn't a function, so it can't be called`));
  const native = (fn: unknown) => (...given: unknown[]) => call(fn, given);
  for (const [key, value] of Object.entries(comesWith(recorder, call))) top.slots.set(key, { value, fixed: true, ready: true });
  const vars = (scope: Scope) => () => {
    const found = new Map<string, unknown>(), layers: Scope[] = [];
    for (let one: Scope | undefined = scope; one && !one.up === false; one = one.up) layers.push(one);
    for (const layer of layers.reverse()) for (const [key, slot] of layer.slots) if (slot.ready) { found.delete(key); found.set(key, slot.value); }
    return [...found];
  };
  const says = (value: unknown) => written(value);
  const source = (node: Node) => code.slice(node.start, node.end).replace(/\s+/g, " ");
  const short = (node: Node, room = 44) => { const words = source(node); return words.length > room ? `${words.slice(0, room - 1)}…` : words; };
  /** The line with its values filled in: `list[mid] < wanted` reads 15 < 22. */
  const filled = (node: Node, seen: Frame["seen"]): string => {
    const value = seen.get(node), known = seen.has(node) && !isObject(value);
    switch (node.type) {
      case "ParenthesizedExpression": return `(${filled(node.expression, seen)})`;
      case "BinaryExpression": case "LogicalExpression": return `${filled(node.left, seen)} ${said[node.operator] ?? node.operator} ${filled(node.right, seen)}`;
      case "UnaryExpression": return node.operator === "!" ? `not ${filled(node.argument, seen)}` : node.operator === "-" ? `−${filled(node.argument, seen)}` : short(node);
      case "Literal": return says(value ?? node.value);
      case "Identifier": case "MemberExpression": case "CallExpression": case "UpdateExpression": case "ChainExpression": case "ConditionalExpression": case "TemplateLiteral": return known ? says(value) : short(node, 24);
      default: return short(node, 24);
    }
  };
  /** Worth spelling out only when there's a sum to see. */
  const working = (node: Node, value: unknown, seen: Frame["seen"]) => {
    const inner = node.type === "ParenthesizedExpression" ? node.expression : node;
    if (inner.type !== "BinaryExpression" || isObject(value)) return "";
    const sum = filled(inner, seen);
    return sum === says(value) || sum.length > 48 ? "" : `${sum} = `;
  };

  function makeFunction(node: Node, scope: Scope, frame: Frame, name = node.id?.name ?? ""): Fn {
    if (node.async) fail("this page can't step through `async` code");
    if (node.generator) fail("this page can't step through `yield` yet");
    const arrow = node.type === "ArrowFunctionExpression";
    return new Fn(name, (given, self) => {
      recorder.tick(line);
      if (deep > 700) throw new Stop({ kind: "long", line, says: `\`${name || "This"}\` keeps calling itself and never stops. What's the smallest case, and does it get there?` });
      const inside = new Scope(scope), from = line;
      const own: Frame = arrow ? { ...frame, seen: new Map() } : { self, seen: new Map(), home: frame.home, made: frame.made };
      deep += 1;
      node.params.forEach((param: Node, i: number) => {
        if (param.type === "RestElement") bind(param.argument, given.slice(i), inside, own, "let");
        else bind(param, given[i], inside, own, "let");
      });
      const named = Boolean(name) && node.body.type === "BlockStatement" && !callbacks.has(node);
      if (named) {
        const label = `${name}(${given.slice(0, node.params.length).map((one) => written(one, spellJs, 5)).join(", ")})`;
        recorder.calls.push(label.length > 60 ? `${label.slice(0, 58)}…` : label);
        recorder.step(node.loc.start.line, "start", () => { const all = node.params.map((param: Node, i: number) => (param.type === "Identifier" ? `\`${param.name}\` = ${written(given[i])}` : "")).filter(Boolean); return all.length ? `Start \`${name}\` with ${all.join(" and ")}.` : `Start \`${name}\`.`; }, vars(inside));
      }
      try {
        if (node.body.type !== "BlockStatement") return evaluate(node.body, inside, own);
        const done = block(node.body.body, inside, own);
        if (done?.kind === "return") return done.value;
        return undefined;
      } catch (problem) { brokeAt ??= line; throw problem; } finally { deep -= 1; line = from; if (named) recorder.calls.pop(); }
    }, node);
  }
  /** Functions handed to `map`, `sort` and friends. They'd fill the run with starts nobody wants. */
  const callbacks = new WeakSet<Node>();

  function makeClass(node: Node, scope: Scope, frame: Frame): Shape {
    const above = node.superClass ? evaluate(node.superClass, scope, frame) : undefined;
    if (above !== undefined && !(above instanceof Shape)) fail("a class can only build on another class you've written here");
    const inside = new Scope(scope), name = node.id?.name ?? "class";
    const builder = node.body.body.find((part: Node) => part.type === "MethodDefinition" && part.kind === "constructor");
    const shape: Shape = new Shape(name, above as Shape | undefined, (made, given) => {
      const fill = () => { for (const field of shape.fields) (made as Record<string, unknown>)[field.name()] = field.value ? evaluate(field.value, field.scope, { self: made, seen: new Map(), home: shape }) : undefined; };
      if (!shape.above) fill();
      if (!builder) { shape.above?.build(made, given); if (shape.above) fill(); return; }
      const run = makeFunction(builder.value, inside, { seen: new Map(), home: shape, made }, `new ${name}`);
      filling.set(made, fill);
      run.call(given, made);
    }, node);
    if (node.id) inside.slots.set(name, { value: shape, fixed: true, ready: true });
    for (const part of node.body.body as Node[]) {
      if (part.type === "StaticBlock") fail("this page can't step through a static block");
      const key = () => (part.computed ? text(evaluate(part.key, inside, frame)) : part.key.type === "PrivateIdentifier" ? `#${part.key.name}` : String(part.key.name ?? part.key.value));
      if (part.type === "PropertyDefinition") { if (part.static) shape.statics.set(key(), part.value ? evaluate(part.value, inside, frame) : undefined); else shape.fields.push({ name: key, value: part.value, scope: inside }); continue; }
      if (part.kind === "constructor") continue;
      const run = makeFunction(part.value, inside, { seen: new Map(), home: shape }, key());
      if (part.static) shape.statics.set(key(), run); else (part.kind === "get" ? shape.getters : part.kind === "set" ? shape.setters : shape.methods).set(key(), run);
    }
    return shape;
  }
  const filling = new WeakMap<object, () => void>();
  function make(what: unknown, given: unknown[]): unknown {
    if (what instanceof Shape) { const made = plain(); kinds.set(made, what.name); shapes.set(made, what); what.build(made, given); return made; }
    if (what instanceof Host && what.make) { const made = what.make(given); return made; }
    if (what instanceof Fn && !(what instanceof Host) && (what.node as Node | undefined)?.type !== "ArrowFunctionExpression") { const made = plain(); kinds.set(made, what.name); const out = what.call(given, made); return isObject(out) ? out : made; }
    return fail(`${written(what)} isn't something you can make with new`);
  }

  /* ---------- Reading and writing ---------- */
  const place = (key: unknown) => (typeof key === "number" ? key : typeof key === "string" && /^(0|[1-9]\d*)$/.test(key) ? Number(key) : undefined);
  function read(object: unknown, key: unknown, node: Node): unknown {
    if (object === null || object === undefined) return fail(`\`${short(node.object)}\` is ${written(object)}, so there's nothing in it to read`);
    const at = place(key), name = text(key);
    if (Array.isArray(object)) {
      if (name === "length") return object.length;
      if (at !== undefined) { recorder.look(object, at); return object[at]; }
      return listMethods.has(name) ? new Fn(name, (given) => onList(object, name, given)) : undefined;
    }
    if (typeof object === "string") {
      if (name === "length") return object.length;
      if (at !== undefined) { recorder.look(object, at, 1, node.object.type === "Identifier" ? node.object.name : undefined); return object[at]; }
      return textMethods.has(name) ? new Fn(name, (given) => onText(object, name, given)) : undefined;
    }
    if (typeof object === "number" || typeof object === "boolean") return numberMethods.has(name) ? new Fn(name, (given) => (object as any)[name](...given)) : undefined;
    if (object instanceof Map) return name === "size" ? object.size : mapMethods.has(name) ? new Fn(name, (given) => onMap(object, name, given)) : undefined;
    if (object instanceof Set) return name === "size" ? object.size : setMethods.has(name) ? new Fn(name, (given) => onSet(object, name, given)) : undefined;
    if (object instanceof RegExp) return patternMethods.has(name) ? new Fn(name, (given) => (object as any)[name](...given.map(text))) : ["source", "flags", "lastIndex"].includes(name) ? (object as any)[name] : undefined;
    if (object instanceof Host) return Object.hasOwn(object.members, name) ? object.members[name] : undefined;
    if (object instanceof Shape && object.statics.has(name)) return object.statics.get(name);
    if (object instanceof Fn) {
      if (name === "call") return new Fn(name, ([self, ...given]) => object.call(given, self));
      if (name === "apply") return new Fn(name, ([self, given]) => object.call([...walk(given ?? [])], self));
      if (name === "bind") return new Fn(object.name, (given, _self) => object.call(given), object.node);
      return name === "name" ? object.name : name === "length" ? ((object.node as Node | undefined)?.params?.length ?? 0) : undefined;
    }
    if (isWalker(object)) return name === "next" ? new Fn(name, () => { const next = object.next(); return plain({ value: next.value, done: Boolean(next.done) }); }) : undefined;
    const thing = object as Record<string, unknown>;
    if (Object.hasOwn(thing, name)) { if (links.has(name)) recorder.look(thing, name); return thing[name]; }
    const shape = shapes.get(thing), getter = shape?.getter(name);
    if (getter) return getter.call([], thing);
    const method = shape?.method(name);
    if (method) return method;
    if (name === "hasOwnProperty") return new Fn(name, ([one]) => Object.hasOwn(thing, text(one)));
    if (name === "toString") return new Fn(name, () => text(thing));
    return undefined;
  }
  function write(object: unknown, key: unknown, value: unknown, node: Node) {
    if (Array.isArray(object)) {
      const at = place(key);
      if (at !== undefined) { guardSize(at); object[at] = value; recorder.move(object, at); return; }
      if (key === "length" && typeof value === "number") { object.length = guardSize(value); recorder.touch(object); return; }
      return fail(`a list only has places like 0, 1 and 2, and ${written(key)} isn't one`);
    }
    if (isPlain(object)) {
      const name = text(key), setter = shapes.get(object)?.setter(name);
      if (setter) { setter.call([value], object); return; }
      object[name] = value; recorder.move(object, name, links.has(name) ? 1 : 0); return;
    }
    if (object instanceof Shape) { object.statics.set(text(key), value); return; }
    if (object === null || object === undefined) return fail(`\`${short(node.object)}\` is ${written(object)}, so there's nowhere to put that`);
    return fail(`you can't change what's inside ${written(object)}`);
  }
  const handed = (given: unknown[]) => given.map((one) => (one instanceof Fn ? native(one) : one));
  function onList(list: unknown[], name: string, given: unknown[]): unknown {
    const size = list.length;
    if (name === "push" || name === "unshift") { guardSize(size + given.length); if (name === "unshift") recorder.move(list, 0, size); }
    let out: any;
    if (name === "sort" || name === "toSorted") {
      const by = given[0], order = by === undefined ? undefined : (a: unknown, b: unknown) => { recorder.looks += 2; recorder.tick(line); return Number(flat(call(by, [a, b]))); };
      if (!order) recorder.looks += Math.ceil(size * Math.log2(size + 1));
      const sorted = [...list].sort(order ?? ((a, b) => (text(a) < text(b) ? -1 : text(a) > text(b) ? 1 : 0)));
      if (name === "toSorted") return sorted;
      list.splice(0, size, ...sorted); recorder.move(list, undefined, size); return list;
    }
    if (name === "join") out = list.map((one) => (one === null || one === undefined ? "" : text(one))).join(given[0] === undefined ? "," : text(given[0]));
    else if (name === "concat") out = list.concat(...given);
    else out = (list as any)[name](...handed(given));
    if (name === "push") given.forEach((_, i) => recorder.move(list, size + i));
    else if (name === "pop") recorder.move(list, size - 1, size ? 1 : 0);
    else if (name === "unshift") given.forEach((_, i) => recorder.move(list, i));
    else if (name === "shift") recorder.move(list, 0, size);
    else if (name === "splice") recorder.move(list, given[0] as number, Math.max(1, size - Number(given[0] ?? 0)));
    else if (changesList.has(name)) recorder.move(list, undefined, size);
    else if (name === "at") recorder.look(list, Number(given[0]) < 0 ? size + Number(given[0]) : Number(given[0]));
    else if (wholeList.has(name)) { const found = name === "indexOf" || name === "findIndex" ? out : name === "includes" ? list.indexOf(given[0]) : -1; recorder.looks += name === "slice" ? out.length : found >= 0 ? found + 1 : size; }
    if (Array.isArray(out)) guardSize(out.length);
    return out;
  }
  function onText(words: string, name: string, given: unknown[]): unknown {
    if (name === "repeat" || name === "padStart" || name === "padEnd") guardSize(Number(given[0]) * (name === "repeat" ? words.length : 1));
    const out = (words as any)[name](...given.map((one) => (one instanceof Fn ? (...all: unknown[]) => text(call(one, all)) : one instanceof RegExp || typeof one === "number" || one === undefined ? one : text(one))));
    if (name === "charAt" || name === "charCodeAt" || name === "codePointAt" || name === "at") recorder.look(words, Number(given[0] ?? 0)); else recorder.looks += words.length;
    return isObject(out) && Array.isArray(out) ? [...out] : out;
  }
  function onMap(map: Map<unknown, unknown>, name: string, given: unknown[]): unknown {
    if (name === "get" || name === "has") recorder.look(map, recorder.value(given[0]));
    const out = (map as any)[name](...handed(given));
    if (name === "set") { guardSize(map.size); recorder.move(map, recorder.value(given[0])); } else if (name === "delete" || name === "clear") recorder.move(map, recorder.value(given[0]));
    return out;
  }
  function onSet(set: Set<unknown>, name: string, given: unknown[]): unknown {
    if (name === "has") recorder.look(set, recorder.value(given[0]));
    const out = (set as any)[name](...handed(given));
    if (name === "add") { guardSize(set.size); recorder.move(set, recorder.value(given[0])); } else if (name === "delete" || name === "clear") recorder.move(set, recorder.value(given[0]));
    return out;
  }

  /** Puts a value where a name, a place or a pattern says. */
  function bind(target: Node, value: unknown, scope: Scope, frame: Frame, how?: "let" | "const" | "var") {
    switch (target.type) {
      case "Identifier": {
        frame.seen.set(target, value);
        if (how) { let home = scope; if (how === "var") while (home.up && !home.up.top && home.slots.get(target.name) === undefined && home.up.find(target.name)) home = home.up; home.slots.set(target.name, { value, ready: true, fixed: how === "const" }); return; }
        const slot = scope.find(target.name);
        if (!slot) return fail(`\`${target.name}\` hasn't been made yet. Put let in front of it the first time`);
        if (slot.fixed) return fail(`\`${target.name}\` was made with const, so it can't change. Use let instead`);
        slot.value = value; slot.ready = true; return;
      }
      case "MemberExpression": { const object = evaluate(target.object, scope, frame), key = keyOf(target, scope, frame); write(object, key, value, target); frame.seen.set(target, value); return; }
      case "AssignmentPattern": return bind(target.left, value === undefined ? evaluate(target.right, scope, frame) : value, scope, frame, how);
      case "ArrayPattern": { const all = target.elements.some((one: Node | null) => one?.type === "RestElement") || Array.isArray(value) ? [...walk(value)] : take(value, target.elements.length); target.elements.forEach((one: Node | null, i: number) => { if (one) bind(one.type === "RestElement" ? one.argument : one, one.type === "RestElement" ? all.slice(i) : all[i], scope, frame, how); }); return; }
      case "ObjectPattern": {
        if (value === null || value === undefined) return fail(`there's nothing in ${written(value)} to take apart`);
        const used: string[] = [];
        for (const part of target.properties as Node[]) {
          if (part.type === "RestElement") { bind(part.argument, plain(Object.fromEntries(Object.entries(value as object).filter(([key]) => !used.includes(key)))), scope, frame, how); continue; }
          const key = part.computed ? text(evaluate(part.key, scope, frame)) : String(part.key.name ?? part.key.value);
          used.push(key); bind(part.value, read(value, key, { ...part, object: part.key } as Node), scope, frame, how);
        }
        return;
      }
      case "ParenthesizedExpression": return bind(target.expression, value, scope, frame, how);
      default: return fail("that's not somewhere a value can go");
    }
  }
  const take = (value: unknown, size: number) => { const out: unknown[] = []; for (const one of walk(value)) { if (out.length >= size) break; out.push(one); } return out; };
  const keyOf = (node: Node, scope: Scope, frame: Frame): unknown => (node.computed ? evaluate(node.property, scope, frame) : node.property.type === "PrivateIdentifier" ? `#${node.property.name}` : node.property.name);

  /* ---------- Working something out ---------- */
  const evaluate = (node: Node, scope: Scope, frame: Frame): unknown => { const value = work(node, scope, frame); if (node.type !== "Literal") frame.seen.set(node, value); return value; };
  const spread = (nodes: readonly (Node | null)[], scope: Scope, frame: Frame) => nodes.flatMap((one) => { if (!one) return [undefined]; if (one.type === "SpreadElement") { const all = [...walk(evaluate(one.argument, scope, frame))]; recorder.looks += all.length; return all; } return [evaluate(one, scope, frame)]; });
  function work(node: Node, scope: Scope, frame: Frame): unknown {
    recorder.tick(line);
    switch (node.type) {
      case "Literal": return node.regex ? new RegExp(node.regex.pattern, node.regex.flags) : node.value;
      case "Identifier": { const slot = scope.find(node.name); if (!slot) return fail(`there's no \`${node.name}\` here. Check the spelling, and that it's made before this line`); if (!slot.ready) return fail(`\`${node.name}\` is used before the line that makes it`); return slot.value; }
      case "ParenthesizedExpression": return evaluate(node.expression, scope, frame);
      case "TemplateLiteral": return node.quasis.map((part: Node, i: number) => (part as any).value.cooked + (i < node.expressions.length ? text(evaluate(node.expressions[i], scope, frame)) : "")).join("");
      case "ArrayExpression": { const all = spread(node.elements, scope, frame); guardSize(all.length); return all; }
      case "ObjectExpression": {
        const made = plain();
        for (const part of node.properties as Node[]) {
          if (part.type === "SpreadElement") { Object.assign(made, plain(Object.fromEntries(Object.entries((evaluate(part.argument, scope, frame) as object | null) ?? {})))); continue; }
          if (part.kind !== "init") return fail("this page can't step through get and set inside { }");
          const key = part.computed ? text(evaluate(part.key, scope, frame)) : String(part.key.name ?? part.key.value);
          made[key] = quiet.has(part.value.type) ? makeNamed(part.value, key, scope, frame) : evaluate(part.value, scope, frame);
        }
        return made;
      }
      case "FunctionExpression": case "ArrowFunctionExpression": case "ClassExpression": return makeNamed(node, node.id?.name ?? "", scope, frame);
      case "ThisExpression": return frame.self;
      case "UnaryExpression": {
        if (node.operator === "typeof") return node.argument.type === "Identifier" && !scope.find(node.argument.name) ? "undefined" : kindOf(evaluate(node.argument, scope, frame));
        if (node.operator === "delete") { const target = node.argument; if (target.type !== "MemberExpression") return true; const object = evaluate(target.object, scope, frame), key = text(keyOf(target, scope, frame)); if (isObject(object)) { delete (object as any)[key]; recorder.move(object, key, 0); } return true; }
        const value = evaluate(node.argument, scope, frame);
        return node.operator === "!" ? !value : node.operator === "-" ? -flat(value) : node.operator === "+" ? +flat(value) : node.operator === "~" ? ~flat(value) : undefined;
      }
      case "BinaryExpression": {
        if (node.left.type === "PrivateIdentifier") return isObject(evaluate(node.right, scope, frame)) && Object.hasOwn(evaluate(node.right, scope, frame) as object, `#${node.left.name}`);
        const a = evaluate(node.left, scope, frame), b = evaluate(node.right, scope, frame);
        if (node.operator === "in") return isObject(b) ? Object.hasOwn(b, text(a)) : fail(`you can only look for a key in an object, and this is ${written(b)}`);
        if (node.operator === "instanceof") { if (b instanceof Shape) { for (let shape = isObject(a) ? shapes.get(a) : undefined; shape; shape = shape.above) if (shape === b) return true; return false; } return b instanceof Host && (b.name === "Array" ? Array.isArray(a) : b.name === "Map" ? a instanceof Map : b.name === "Set" ? a instanceof Set : isObject(a) && (b.name === "Object" || kinds.get(a) === b.name || (b.name === "Error" && "message" in a))); }
        return signs[node.operator](a, b);
      }
      case "LogicalExpression": { const a = evaluate(node.left, scope, frame); return node.operator === "&&" ? (a ? evaluate(node.right, scope, frame) : a) : node.operator === "||" ? (a ? a : evaluate(node.right, scope, frame)) : (a ?? evaluate(node.right, scope, frame)); }
      case "ConditionalExpression": return evaluate(evaluate(node.test, scope, frame) ? node.consequent : node.alternate, scope, frame);
      case "SequenceExpression": return node.expressions.map((one: Node) => evaluate(one, scope, frame)).at(-1);
      case "ChainExpression": return evaluate(node.expression, scope, frame);
      case "MemberExpression": {
        if (node.object.type === "Super") return frame.home?.above?.method(text(keyOf(node, scope, frame)));
        const object = evaluate(node.object, scope, frame);
        if ((node.optional || skips(node.object, frame)) && (object === null || object === undefined)) return undefined;
        return read(object, keyOf(node, scope, frame), node);
      }
      case "CallExpression": {
        const { callee } = node;
        if (callee.type === "Super") { const made = frame.self as object; frame.home?.above?.build(made, spread(node.arguments, scope, frame)); filling.get(made)?.(); return undefined; }
        let self: unknown, fn: unknown;
        if (callee.type === "MemberExpression") {
          self = callee.object.type === "Super" ? frame.self : evaluate(callee.object, scope, frame);
          if ((callee.optional || skips(callee.object, frame)) && (self === null || self === undefined)) return undefined;
          fn = callee.object.type === "Super" ? frame.home?.above?.method(text(keyOf(callee, scope, frame))) : read(self, keyOf(callee, scope, frame), callee);
        } else fn = evaluate(callee, scope, frame);
        if (node.optional && (fn === null || fn === undefined)) return undefined;
        for (const one of node.arguments as Node[]) if (quiet.has(one.type) && !(fn instanceof Fn && fn.node)) callbacks.add(one);
        const given = spread(node.arguments, scope, frame);
        if (!(fn instanceof Fn)) return fail(callee.type === "MemberExpression" ? `${Array.isArray(self) ? "a list" : typeof self === "string" ? "text" : `\`${short(callee.object, 24)}\``} doesn't have a \`${callee.computed ? "…" : callee.property.name}\` to call` : `\`${short(callee, 24)}\` isn't a function, so it can't be called`);
        return fn.call(given, self);
      }
      case "NewExpression": { const what = evaluate(node.callee, scope, frame); return make(what, spread(node.arguments, scope, frame)); }
      case "AssignmentExpression": {
        if (node.operator === "=") { const value = quiet.has(node.right.type) ? makeNamed(node.right, node.left.name ?? "", scope, frame) : evaluate(node.right, scope, frame); bind(node.left, value, scope, frame); return value; }
        const before = evaluate(node.left, scope, frame), sign = node.operator.slice(0, -1);
        if (["&&", "||", "??"].includes(sign)) { if (sign === "&&" ? !before : sign === "||" ? before : before !== null && before !== undefined) return before; const value = evaluate(node.right, scope, frame); bind(node.left, value, scope, frame); return value; }
        const by = evaluate(node.right, scope, frame), value = signs[sign](before, by);
        bind(node.left, value, scope, frame); return value;
      }
      case "UpdateExpression": { const before = Number(flat(evaluate(node.argument, scope, frame))), after = node.operator === "++" ? before + 1 : before - 1; bind(node.argument, after, scope, frame); return node.prefix ? after : before; }
      default: return fail(`this page can't step through ${cannot[node.type] ?? `\`${short(node, 20)}\``} yet`);
    }
  }
  const skips = (node: Node, frame: Frame): boolean => (node.type === "MemberExpression" || node.type === "CallExpression") && (node.optional || skips(node.type === "CallExpression" ? node.callee : node.object, frame)) && (frame.seen.get(node) === undefined);
  function makeNamed(node: Node, name: string, scope: Scope, frame: Frame) {
    if (node.type === "ClassExpression") return makeClass(node, scope, frame);
    const own = node.id ? new Scope(scope) : scope, fn = makeFunction(node, own, frame, node.id?.name ?? name);
    if (node.id) own.slots.set(node.id.name, { value: fn, ready: true });
    return fn;
  }

  /* ---------- Saying what happened ---------- */
  const isSwap = (node: Node) => node.type === "AssignmentExpression" && node.left.type === "ArrayPattern" && node.right.type === "ArrayExpression" && node.left.elements.length === 2 && node.left.elements.every((one: Node) => one?.type === "MemberExpression");
  function told(node: Node, value: unknown, frame: Frame): string {
    const { seen } = frame;
    if (node.type === "ParenthesizedExpression") return told(node.expression, value, frame);
    if (isSwap(node)) { const [a, b] = node.left.elements as Node[]; const at = (one: Node) => written(seen.get(one.property)); return source(a.object) === source(b.object) && a.computed && b.computed ? (seen.get(a.property) === seen.get(b.property) ? `Both are place ${at(a)}, so nothing moves.` : `Swap places ${at(a)} and ${at(b)} of \`${short(a.object, 20)}\`.`) : `Swap \`${short(a)}\` and \`${short(b)}\`.`; }
    if (node.type === "AssignmentExpression") {
      if (node.left.type === "ArrayPattern" || node.left.type === "ObjectPattern") return `${names(node.left).map((one) => `\`${one}\` is ${written(find(one, frame, node.left))}`).join(", ")}.`;
      return `${spot(node.left, seen)} is now ${node.operator === "=" ? working(node.right, value, seen) : isObject(value) || typeof value === "string" ? "" : steps.get(node) ?? ""}${written(value)}.`;
    }
    if (node.type === "UpdateExpression") return `${spot(node.argument, seen)} goes ${node.operator === "++" ? "up" : "down"} to ${written(seen.get(node.argument))}.`;
    if (node.type === "CallExpression" && node.callee.type === "MemberExpression" && !node.callee.computed) {
      const { object, property } = node.callee, where = `\`${short(object, 24)}\``, given = node.arguments.map((one: Node) => written(seen.has(one) ? seen.get(one) : one.value));
      switch (property.name) {
        case "push": return `Put ${given.join(" and ")} on the end of ${where}.`;
        case "pop": return `Take ${written(value)} off the end of ${where}.`;
        case "shift": return `Take ${written(value)} from the front of ${where}. Everybody behind it moves up.`;
        case "unshift": return `Put ${given.join(" and ")} at the front of ${where}. Everybody else moves back.`;
        case "set": return `Write down ${given[0]} → ${given[1]} in ${where}.`;
        case "add": return `Put ${given[0]} in ${where}.`;
        case "delete": return `Take ${given[0]} out of ${where}.`;
        case "sort": return `Put ${where} in order.`;
        case "reverse": return `Turn ${where} round.`;
        case "log": return "Print that.";
      }
    }
    return node.type === "CallExpression" && value === undefined ? `\`${short(node)}\` is finished.` : `\`${short(node)}\` gives ${written(value)}.`;
  }
  const steps = new Map<Node, string>();
  const spot = (node: Node, seen: Frame["seen"]) => (node.type === "MemberExpression" && node.computed && typeof seen.get(node.property) === "number" ? `Place ${written(seen.get(node.property))} of \`${short(node.object, 24)}\`` : `\`${short(node, 24)}\``);
  const names = (target: Node | null): string[] => (!target ? [] : target.type === "Identifier" ? [target.name] : target.type === "MemberExpression" ? [source(target)] : target.type === "ArrayPattern" ? target.elements.flatMap(names) : target.type === "ObjectPattern" ? target.properties.flatMap((one: Node) => names(one.type === "RestElement" ? one.argument : one.value)) : names(target.left ?? target.argument ?? null));
  function find(name: string, frame: Frame, target: Node): unknown { let out: unknown; const visit = (one: Node | null) => { if (!one) return; if (one.type === "Identifier" || one.type === "MemberExpression") { if (source(one) === name) out = frame.seen.get(one); } else if (one.type === "ArrayPattern") one.elements.forEach(visit); else if (one.type === "ObjectPattern") one.properties.forEach((part: Node) => visit(part.value ?? part.argument)); else visit(one.left ?? one.argument); }; visit(target); return out; }

  /* ---------- Doing something ---------- */
  function hoist(body: readonly Node[], scope: Scope, frame: Frame) {
    for (const node of body) {
      if (node.type === "FunctionDeclaration") scope.slots.set(node.id.name, { value: makeFunction(node, scope, frame), ready: true });
      else if (node.type === "ClassDeclaration") scope.slots.set(node.id.name, { value: undefined, ready: false });
      else if (node.type === "VariableDeclaration" && node.kind !== "var") for (const one of node.declarations as Node[]) for (const name of names(one.id)) scope.slots.set(name, { value: undefined, ready: false, fixed: false });
    }
    varNames(body).forEach((name) => { let home = scope; if (!home.slots.has(name) && !scope.find(name)) home.slots.set(name, { value: undefined, ready: true }); });
  }
  const varCache = new WeakMap<object, string[]>();
  function varNames(body: readonly Node[]): string[] {
    const kept = varCache.get(body); if (kept) return kept;
    const found: string[] = [];
    const visit = (node: unknown): void => { if (Array.isArray(node)) { node.forEach(visit); return; } if (!isObject(node) || !("type" in node)) return; const one = node as Node; if (/Function/.test(one.type) || /Class/.test(one.type)) return; if (one.type === "VariableDeclaration" && one.kind === "var") one.declarations.forEach((part: Node) => found.push(...names(part.id))); for (const key of ["body", "consequent", "alternate", "init", "block", "handler", "finalizer", "cases", "left"]) visit(one[key]); };
    visit(body); varCache.set(body, found); return found;
  }
  function block(body: readonly Node[], scope: Scope, frame: Frame): Jump | undefined {
    hoist(body, scope, frame);
    for (const node of body) { const jump = execute(node, scope, frame); if (jump) return jump; }
    return undefined;
  }
  const ask = (test: Node, scope: Scope, frame: Frame, at: number, before = "") => {
    line = at; frame.seen.clear();
    const yes = Boolean(evaluate(test, scope, frame));
    recorder.step(at, "ask", () => { const words = filled(test, frame.seen), raw = short(test, 60), same = words.replace(/[^\w]/g, "") === raw.replace(/[^\w]/g, "") || /^(not )?(true|false)$/.test(words); return `${before}\`${raw}\`? ${same ? "" : `${words.length > 60 ? "" : `${words}, so `}`}${same || words.length > 60 ? (yes ? "Yes." : "No.") : yes ? "yes." : "no."}`; }, vars(scope), yes);
    return yes;
  };
  const inLoop = (jump: Jump | undefined, label?: string): "out" | "on" | Jump => (!jump ? "on" : jump.kind === "return" ? jump : jump.label && jump.label !== label ? jump : jump.kind === "break" ? "out" : "on");
  function execute(node: Node, scope: Scope, frame: Frame, label?: string): Jump | undefined {
    recorder.tick(line);
    line = node.loc.start.line;
    const at = line;
    switch (node.type) {
      case "EmptyStatement": case "FunctionDeclaration": return undefined;
      case "ClassDeclaration": scope.slots.set(node.id.name, { value: makeClass(node, scope, frame), ready: true }); return undefined;
      case "VariableDeclaration": {
        frame.seen.clear();
        const say: (() => string)[] = [];
        for (const one of node.declarations as Node[]) {
          const makes = one.init && quiet.has(one.init.type), value = makes ? makeNamed(one.init, one.id.name ?? "", scope, frame) : one.init ? evaluate(one.init, scope, frame) : undefined;
          if (one.init || node.kind !== "var") bind(one.id, value, scope, frame, node.kind);
          if (makes) continue;
          say.push(() => (one.id.type === "Identifier" ? `\`${one.id.name}\` ${one.init ? `is ${working(one.init, value, frame.seen)}${isObject(value) && !Array.isArray(value) && !(value instanceof Map) && !(value instanceof Set) && !kinds.get(value) ? "made" : written(value)}` : "is made, with nothing in it"}` : names(one.id).map((name) => `\`${name}\` is ${written(find(name, frame, one.id))}`).join(", ")));
        }
        line = at;
        if (say.length && scope !== top) recorder.step(at, "set", () => `${say.map((one) => one()).join(", ")}.`, vars(scope));
        return undefined;
      }
      case "ExpressionStatement": {
        if (node.directive) return undefined;
        frame.seen.clear();
        if (node.expression.type === "SequenceExpression") { const said = node.expression.expressions.map((one: Node) => { const value = run(one, scope, frame); return told(one, value, frame); }); line = at; recorder.step(at, "do", () => said.join(" "), vars(scope)); return undefined; }
        const value = run(node.expression, scope, frame);
        line = at;
        if (scope !== top) recorder.step(at, node.expression.type === "CallExpression" ? "do" : "set", () => told(node.expression, value, frame), vars(scope));
        return undefined;
      }
      case "ReturnStatement": { frame.seen.clear(); const value = node.argument ? evaluate(node.argument, scope, frame) : undefined; line = at; recorder.step(at, "back", () => (node.argument ? `Hand back ${working(node.argument, value, frame.seen)}${written(value)}.` : "Finish here."), vars(scope)); return new Jump("return", undefined, value); }
      case "IfStatement": return ask(node.test, scope, frame, at) ? execute(node.consequent, scope, frame) : node.alternate ? execute(node.alternate, scope, frame) : undefined;
      case "BlockStatement": return block(node.body, new Scope(scope), frame);
      case "WhileStatement": while (ask(node.test, scope, frame, at)) { const next = inLoop(execute(node.body, scope, frame), label); if (next === "out") break; if (next !== "on") return next; } return undefined;
      case "DoWhileStatement": do { const next = inLoop(execute(node.body, scope, frame), label); if (next === "out") break; if (next !== "on") return next; } while (ask(node.test, scope, frame, node.test.loc.start.line)); return undefined;
      case "ForStatement": {
        let inside = new Scope(scope);
        const own = node.init?.type === "VariableDeclaration" && node.init.kind !== "var" ? (node.init.declarations as Node[]).flatMap((one) => names(one.id)) : [];
        frame.seen.clear();
        if (node.init) { if (node.init.type === "VariableDeclaration") for (const one of node.init.declarations as Node[]) bind(one.id, one.init ? evaluate(one.init, inside, frame) : undefined, inside, frame, node.init.kind); else evaluate(node.init, inside, frame); }
        const counts = own.length ? own : node.update ? [] : [];
        for (;;) {
          const now = counts.map((name) => `\`${name}\` is ${written(inside.find(name)?.value)}`).join(", ");
          if (node.test ? !ask(node.test, inside, frame, at, now ? `${now}. ` : "") : (recorder.tick(at), false)) break;
          const next = inLoop(execute(node.body, inside, frame), label);
          if (next === "out") break;
          if (next !== "on") return next;
          // A new one each time round, so a function made in the loop keeps the count it was made with.
          const fresh = new Scope(scope); for (const [name, slot] of inside.slots) fresh.slots.set(name, { ...slot }); inside = fresh;
          line = at; frame.seen.clear();
          if (node.update) evaluate(node.update, inside, frame);
        }
        return undefined;
      }
      case "ForOfStatement": case "ForInStatement": {
        frame.seen.clear();
        const over = evaluate(node.right, scope, frame), all = node.type === "ForOfStatement" ? walk(over) : (isObject(over) ? Object.keys(over) : typeof over === "string" ? Object.keys(over) : [])[Symbol.iterator]();
        let count = 0;
        for (const value of { [Symbol.iterator]: () => all }) {
          line = at; recorder.tick(at);
          const inside = new Scope(scope);
          if (node.type === "ForOfStatement" && (Array.isArray(over) || typeof over === "string")) recorder.look(over, count, 1, node.right.type === "Identifier" ? node.right.name : undefined);
          count += 1;
          const target = node.left.type === "VariableDeclaration" ? node.left.declarations[0].id : node.left;
          bind(target, value, inside, frame, node.left.type === "VariableDeclaration" ? node.left.kind : undefined);
          recorder.step(at, "each", () => `Next: ${names(target).map((name) => `\`${name}\` is ${written(find(name, frame, target))}`).join(", ")}.`, vars(inside));
          const next = inLoop(execute(node.body, inside, frame), label);
          if (next === "out") break;
          if (next !== "on") return next;
        }
        return undefined;
      }
      case "BreakStatement": recorder.step(at, "stop", () => "Leave the loop.", vars(scope)); return new Jump("break", node.label?.name);
      case "ContinueStatement": recorder.step(at, "stop", () => "Skip to the next one.", vars(scope)); return new Jump("continue", node.label?.name);
      case "LabeledStatement": { const jump = execute(node.body, scope, frame, node.label.name); return jump?.kind === "break" && jump.label === node.label.name ? undefined : jump; }
      case "SwitchStatement": {
        frame.seen.clear();
        const value = evaluate(node.discriminant, scope, frame), inside = new Scope(scope);
        recorder.step(at, "ask", () => `\`${short(node.discriminant)}\` is ${written(value)}.`, vars(scope));
        let from = node.cases.findIndex((one: Node) => one.test && evaluate(one.test, inside, frame) === value);
        if (from < 0) from = node.cases.findIndex((one: Node) => !one.test);
        if (from < 0) return undefined;
        const jump = block(node.cases.slice(from).flatMap((one: Node) => one.consequent), inside, frame);
        return jump?.kind === "break" && !jump.label ? undefined : jump;
      }
      case "ThrowStatement": { frame.seen.clear(); const value = evaluate(node.argument, scope, frame); recorder.step(at, "stop", () => `Give up: ${isPlain(value) && "message" in value ? text(value.message) : written(value)}.`, vars(scope)); throw new Thrown(value, at); }
      case "TryStatement": {
        const deepBefore = deep, callsBefore = recorder.calls.length;
        let jump: Jump | undefined;
        try { jump = execute(node.block, scope, frame); } catch (problem) {
          if (problem instanceof Stop || !node.handler) throw problem;
          deep = deepBefore; brokeAt = undefined; recorder.calls.length = callsBefore;
          const inside = new Scope(scope);
          if (node.handler.param) bind(node.handler.param, problem instanceof Thrown ? problem.value : plain({ name: "TypeError", message: (problem as Error).message }), inside, frame, "let");
          jump = block(node.handler.body.body, inside, frame);
        } finally { if (node.finalizer) { const last = execute(node.finalizer, scope, frame); if (last) jump = last; } }
        return jump;
      }
      default: return fail(`this page can't step through ${cannot[node.type] ?? `\`${short(node, 20)}\``} yet`);
    }
  }
  /** Runs one piece, keeping what a `+=` added for the words about it. */
  function run(node: Node, scope: Scope, frame: Frame) {
    const value = evaluate(node, scope, frame);
    if (node.type === "AssignmentExpression" && node.operator !== "=" && !isObject(value)) { const by = frame.seen.get(node.right); if (typeof value === "number" && typeof by === "number") { const sign = node.operator.slice(0, -1), before = sign === "+" ? value - by : sign === "-" ? value + by : undefined; steps.set(node, before === undefined ? "" : `${written(before)} ${said[sign] ?? sign} ${written(by)} = `); } }
    return value;
  }

  try {
    const frame: Frame = { seen: new Map() };
    block(tree.body, top, frame);
    const fn = top.slots.get(name)?.value;
    if (!(fn instanceof Fn)) return recorder.trace(undefined, { kind: "missing", says: `There's no function called \`${name}\` here. Keep that name, so it can be found.` });
    const result = fn instanceof Shape ? make(fn, args.map(bring)) : fn.call(args.map(bring));
    return recorder.trace(give(result));
  } catch (problem) {
    if (problem instanceof Stop) return recorder.trace(undefined, { line: brokeAt ?? line, ...problem.trouble });
    if (problem instanceof Thrown) return recorder.trace(undefined, { kind: "running", line: problem.line, says: `It gave up here: ${isPlain(problem.value) && "message" in problem.value ? text(problem.value.message) : written(problem.value)}` });
    if (problem instanceof RangeError && /call stack/i.test(problem.message)) return recorder.trace(undefined, { kind: "long", line: brokeAt ?? line, says: "This went too many calls deep. What's the smallest case, and does it get there?" });
    const words = (problem as Error).message;
    return recorder.trace(undefined, { kind: "running", line: brokeAt ?? line, says: `${words[0].toUpperCase()}${words.slice(1)}${/[.?!]$/.test(words) ? "" : "."}` });
  }
}
