/* eslint-disable @typescript-eslint/no-explicit-any -- a syntax tree is as loose as the language it came from */
/**
 * Reading Java, C++ and Go. Each is turned into the same kind of tree JavaScript makes, with the bits JavaScript doesn't
 * have worked out here: whole-number division, letters that count as numbers, and values that are copied. One runner
 * then steps through all of them.
 */
export type Node = { type: string; start: number; end: number; loc: { start: { line: number; column: number } }; /** What kind of value it makes, when that's known. */ ty?: Ty; [part: string]: any };
/** A kind of value. `n` is one of int, float, char, bool, text, list, map, set, pair, fn, class, pointer, void or any. */
export type Ty = { n: string; of?: readonly Ty[]; /** The exact sort of it, such as a queue. */ sort?: string; name?: string; /** Holds more than an ordinary int. */ wide?: boolean; ref?: boolean; back?: Ty; params?: readonly Ty[]; size?: Node; ordered?: boolean };
export type Token = { t: "name" | "number" | "text" | "letter" | "sign" | "end"; v: string; start: number; end: number; line: number; column: number; /** Straight after the one before, with no space. */ tight: boolean };

export class Misspelt extends Error { constructor(message: string, readonly loc: { line: number }) { super(message); } }
export const int: Ty = { n: "int" }, long: Ty = { n: "int", wide: true }, float: Ty = { n: "float" }, bool: Ty = { n: "bool" }, char: Ty = { n: "char" }, words: Ty = { n: "text" }, any: Ty = { n: "any" }, nothing: Ty = { n: "void" };
export const listOf = (one: Ty, sort?: string): Ty => ({ n: "list", of: [one], ...(sort && { sort }) });

const signs = [">>>=", "<<=", ">>=", ">>>", "...", "&^=", "->*", "::", "->", "++", "--", "&&", "||", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", ":=", "<-", "&^", "<<"];
const escapes: Record<string, string> = { n: "\n", t: "\t", r: "\r", "0": "\0", "\\": "\\", "'": "'", '"': '"', a: "\x07", b: "\b" };
export function tokens(code: string, { lines = false, ticks = false }: { /** A new line can end a statement. */ lines?: boolean; /** Text can sit between backticks. */ ticks?: boolean } = {}): Token[] {
  const out: Token[] = [];
  let i = 0, line = 1, from = 0, last = -1;
  const add = (t: Token["t"], v: string, start: number, end: number) => { out.push({ t, v, start, end, line, column: start - from, tight: start === last }); last = end; };
  const wrong = (message: string): never => { throw new Misspelt(message, { line }); };
  const ends = () => { const one = out.at(-1); return !!one && (one.t === "text" || one.t === "letter" || one.t === "number" || (one.t === "name" && !/^(if|for|func|var|type|struct|map|range|else|switch|case|default|package|import|const|go|defer|interface|chan|select)$/.test(one.v)) || (one.t === "sign" && [")", "]", "}", "++", "--"].includes(one.v))); };
  while (i < code.length) {
    const c = code[i];
    if (c === "\n") { if (lines && ends()) add("sign", ";", i, i); line += 1; i += 1; from = i; continue; }
    if (/\s/.test(c)) { i += 1; continue; }
    if (c === "/" && code[i + 1] === "/") { while (i < code.length && code[i] !== "\n") i += 1; continue; }
    if (c === "/" && code[i + 1] === "*") { const stop = code.indexOf("*/", i + 2); if (stop < 0) wrong("This comment never ends. It needs */ after it."); for (; i < stop + 2; i += 1) if (code[i] === "\n") { line += 1; from = i + 1; } continue; }
    if (c === "#") { while (i < code.length && code[i] !== "\n") i += 1; continue; }
    if (/[A-Za-z_$@]/.test(c)) { let j = i + 1; while (j < code.length && /[\w$]/.test(code[j])) j += 1; add("name", code.slice(i, j), i, j); i = j; continue; }
    if (/\d/.test(c) || (c === "." && /\d/.test(code[i + 1] ?? ""))) { const found = /^(0[xX][\da-fA-F_']+|0[bB][01_']+|\d[\d_']*(\.\d*)?([eE][+-]?\d+)?|\.\d+([eE][+-]?\d+)?)[lLfFdDuU]*/.exec(code.slice(i, i + 60))!; add("number", found[0], i, i + found[0].length); i += found[0].length; continue; }
    if (c === '"' || c === "'" || (ticks && c === "`")) {
      let j = i + 1, value = "";
      while (j < code.length && code[j] !== c) { if (code[j] === "\n" && c !== "`") break; if (code[j] === "\\" && c !== "`") { value += escapes[code[j + 1]] ?? code[j + 1]; j += 2; } else { value += code[j]; j += 1; } }
      if (code[j] !== c) wrong("This text never ends. It needs a closing quote.");
      const at = line; add(c === "'" ? "letter" : "text", value, i, j + 1); if (c === "`") { line += value.split("\n").length - 1; out.at(-1)!.line = at; } i = j + 1; continue;
    }
    // `>>` stays as two, because it might close two lists at once.
    const sign = signs.find((one) => code.startsWith(one, i) && (!one.startsWith(">>") || one.endsWith("="))) ?? c;
    if (!"+-*/%=<>!&|^~?:;,.()[]{}".includes(c)) wrong(`Something here doesn't belong: ${c}`);
    add("sign", sign, i, i + sign.length); i += sign.length;
  }
  if (lines && ends()) add("sign", ";", i, i);
  add("end", "", i, i);
  return out;
}

const levels: Record<string, number> = { "||": 1, "&&": 2, "|": 3, "^": 4, "&": 5, "==": 6, "!=": 6, "<": 7, ">": 7, "<=": 7, ">=": 7, "<<": 8, ">>": 8, ">>>": 8, "+": 9, "-": 9, "*": 10, "/": 10, "%": 10 };
/** Things that were made with `new` or had their address taken. They're shared, and never copied or compared by what's inside. */
export const pointed = new WeakSet<object>();
/* ---------- Sums, the way these languages do them ---------- */
const code = (value: unknown): any => (typeof value === "string" && value.length === 1 ? value.charCodeAt(0) : value);
const tooBig = (value: number) => { if (Number.isFinite(value) && Math.abs(value) > Number.MAX_SAFE_INTEGER && Math.abs(value) < 9e18) throw new Error("that number's too big for this page to keep exactly"); return value; };
const narrow = (value: number) => (value > 2147483647 || value < -2147483648 ? value | 0 : value);
export const deepSame = (a: any, b: any): boolean => {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b || pointed.has(a) || pointed.has(b)) return false;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((one, i) => deepSame(one, b[i]));
  if (a instanceof Map) return b instanceof Map && a.size === b.size && [...a].every(([key, one]) => b.has(key) && deepSame(one, b.get(key)));
  if (a instanceof Set) return b instanceof Set && a.size === b.size && [...a].every((one) => b.has(one));
  const keys = Object.keys(a); return keys.length === Object.keys(b).length && keys.every((key) => deepSame(a[key], b[key]));
};
/** Smaller first, looking inside pairs and lists from the front. */
export const compare = (a: any, b: any): number => {
  if (Array.isArray(a) && Array.isArray(b)) { for (let i = 0; i < Math.min(a.length, b.length); i += 1) { const one = compare(a[i], b[i]); if (one) return one; } return a.length - b.length; }
  if (typeof a === "object" && a && typeof b === "object" && b) return compare(Object.values(a), Object.values(b));
  return a < b ? -1 : a > b ? 1 : 0;
};
type Sum = { run: (a: any, b: any) => unknown; ty: Ty };
export function sumFor(sign: string, a: Ty | undefined, b: Ty | undefined, { wraps = false, deep = false }: { /** An int that gets too big starts again from the bottom. */ wraps?: boolean; /** Lists are equal when what's in them is. */ deep?: boolean } = {}): Sum {
  const an = a?.n, bn = b?.n, letters = an === "char" || bn === "char", wide = a?.wide || b?.wide, fits = wraps && an === "int" && bn === "int" && !wide ? narrow : tooBig;
  const num = (value: any) => { if (value === null || value === undefined) throw new Error("there's nothing there to do sums with"); return code(value); };
  switch (sign) {
    case "+": if (an === "text" || bn === "text") return { run: (x, y) => `${x}${y}`, ty: words };
      if (an === "float" || bn === "float") return { run: (x, y) => num(x) + num(y), ty: float };
      return { run: (x, y) => (typeof x === "string" && typeof y === "string" && !(an === "char" && bn === "char") ? x + y : typeof x === "string" && x.length !== 1 || typeof y === "string" && y.length !== 1 ? `${x}${y}` : typeof x === "object" || typeof y === "object" ? x?.shifted ? x.shifted(y) : num(x) : fits(num(x) + num(y))), ty: an || bn ? { n: "int", ...(wide && { wide }) } : any };
    case "-": case "*": { const real = an === "float" || bn === "float"; return { run: (x, y) => (typeof x === "object" && x?.shifted ? (typeof y === "object" ? x.at - y.at : x.shifted(-y)) : (real ? (one: number) => one : wraps && fits === narrow && sign === "*" ? () => Math.imul(num(x), num(y)) : fits)(sign === "-" ? num(x) - num(y) : num(x) * num(y))), ty: real ? float : { n: "int", ...(wide && { wide }) } }; }
    case "/": case "%": { const real = an === "float" || bn === "float";
      if (real) return { run: (x, y) => (sign === "/" ? num(x) / num(y) : num(x) % num(y)), ty: float };
      return { run: (x, y) => { const p = num(x), q = num(y); if (!Number.isInteger(p) || !Number.isInteger(q)) return sign === "/" ? p / q : p % q; if (q === 0) throw new Error("you can't divide by zero"); return (sign === "/" ? Math.trunc(p / q) : p % q) + 0; }, ty: { n: "int", ...(wide && { wide }) } }; }
    case "==": case "!=": { const even = (x: any, y: any) => (x?.shifted && y?.shifted ? x.at === y.at : (x ?? null) === (y ?? null) || (letters && an !== bn && code(x) === code(y)) || (deep && deepSame(x, y))); return { run: sign === "==" ? even : (x, y) => !even(x, y), ty: bool }; }
    case "<": case ">": case "<=": case ">=": { const way = (x: any, y: any) => (typeof x === "object" || typeof y === "object" ? compare(x, y) : letters && an !== bn ? code(x) - code(y) : x < y ? -1 : x > y ? 1 : x === y ? 0 : NaN); return { run: sign === "<" ? (x, y) => way(x, y) < 0 : sign === ">" ? (x, y) => way(x, y) > 0 : sign === "<=" ? (x, y) => way(x, y) <= 0 : (x, y) => way(x, y) >= 0, ty: bool }; }
    case "<<": return { run: (x, y) => (wide || !wraps ? tooBig(num(x) * 2 ** num(y)) : num(x) << num(y)), ty: a?.n === "char" ? int : a ?? int };
    case ">>": return { run: (x, y) => Math.floor(num(x) / 2 ** num(y)), ty: a?.n === "char" ? int : a ?? int };
    case ">>>": return { run: (x, y) => num(x) >>> num(y), ty: int };
    case "&^": return { run: (x, y) => num(x) & ~num(y), ty: a ?? int };
    default: { const both = (x: any, y: any) => typeof x === "boolean" && typeof y === "boolean", big = (one: number) => Math.abs(one) > 2147483647; const act = (x: any, y: any): number => (big(x) || big(y) ? Number(BigInt.asIntN(64, sign === "&" ? BigInt(x) & BigInt(y) : sign === "|" ? BigInt(x) | BigInt(y) : BigInt(x) ^ BigInt(y))) : sign === "&" ? x & y : sign === "|" ? x | y : x ^ y); return { run: (x, y) => (both(x, y) ? Boolean(act(Number(x), Number(y))) : act(num(x), num(y))), ty: an === "bool" ? bool : a?.n === "char" ? int : a ?? int }; }
  }
}
/** Makes a value fit where it's going: a letter into an int, or a decimal into a whole number. */
export function fit(ty: Ty | undefined, value: any, from?: Ty): unknown {
  if (ty?.n === "char" && typeof value === "number") return String.fromCharCode(value);
  if (ty?.n === "int") { const one = from?.n === "text" ? value : code(value); return typeof one === "number" ? (Number.isFinite(one) ? Math.trunc(one) : one) : one; }
  if (ty?.n === "float" && from?.n === "char") return code(value);
  return value;
}
/** Whether putting one where the other's wanted changes it. */
export const mustFit = (to: Ty | undefined, from: Ty | undefined) => !!to && !!from && ((to.n === "char" && from.n === "int") || (to.n === "int" && (from.n === "char" || from.n === "float")) || (to.n === "float" && from.n === "char"));

/** What the three readers share: looking ahead, names and what they hold, and sums. */
export abstract class Reader {
  protected at = 0;
  protected scopes: Map<string, Ty>[] = [new Map()];
  constructor(protected readonly code: string, protected list: Token[], /** What a first read found out about classes and functions, for things used before they're written. */ protected readonly known = new Map<string, Ty>()) {}
  protected get now() { return this.list[this.at]; }
  protected ahead(by = 1) { return this.list[Math.min(this.at + by, this.list.length - 1)]; }
  protected is(...signs: string[]) { return this.now.t !== "text" && this.now.t !== "letter" && signs.includes(this.now.v); }
  protected take() { const one = this.now; if (one.t !== "end") this.at += 1; return one; }
  protected eat(sign: string) { if (!this.is(sign)) return false; this.at += 1; return true; }
  protected wrong(message?: string): never { const one = this.now.t === "end" ? this.list[Math.max(0, this.at - 1)] : this.now; throw new Misspelt(message ?? "Something here doesn't belong. Look for a missing bracket, comma or semicolon on this line or the one above.", { line: one.line }); }
  protected need(sign: string) { if (!this.eat(sign)) { const last = this.list[Math.max(0, this.at - 1)]; throw new Misspelt(sign === ";" ? "This line needs a semicolon at the end." : `Something's missing here. This needs a ${sign}`, { line: sign === ";" ? last.line : this.now.line }); } return this.list[this.at - 1]; }
  protected name() { if (this.now.t !== "name") this.wrong("There should be a name here."); return this.take(); }
  protected make(type: string, from: { start: number; line?: number; column?: number; loc?: Node["loc"] }, parts: Record<string, unknown> = {}): Node {
    const last = this.list[Math.max(0, this.at - 1)];
    return { type, start: from.start, end: type === "Identifier" && "end" in from ? (from as Token).end : Math.max(from.start, last.end), loc: from.loc ?? { start: { line: from.line!, column: from.column! } }, ...parts };
  }
  /** Something with its own way of being worked out, from the parts inside it. */
  protected native(from: Node | Token, args: readonly Node[], ty: Ty | undefined, run: (values: any[], kit: any) => unknown, more: Record<string, unknown> = {}): Node { return this.make("Native", from as Node, { args, run, ty, ...("end" in from && args.length === 1 && args[0] === from ? { end: from.end } : {}), ...more }); }
  protected enter<T>(run: () => T): T { this.scopes.push(new Map()); try { return run(); } finally { this.scopes.pop(); } }
  protected hold(name: string, ty: Ty | undefined) { if (ty) this.scopes.at(-1)!.set(name, ty); }
  protected heldBy(name: string): Ty | undefined { for (let i = this.scopes.length - 1; i >= 0; i -= 1) { const ty = this.scopes[i].get(name); if (ty) return ty; } return this.known.get(name); }
  /** Tries reading it one way, and goes back if that doesn't work out. */
  protected attempt<T>(read: () => T | undefined): T | undefined { const at = this.at, depth = this.scopes.length; try { const out = read(); if (out !== undefined) return out; } catch (problem) { if (!(problem instanceof Misspelt)) throw problem; } this.at = at; this.scopes.length = depth; return undefined; }

  /* ---------- Sums ---------- */
  protected abstract unary(): Node;
  protected readonly how: { wraps?: boolean; deep?: boolean } = {};
  protected level(sign: string): number { return levels[sign] ?? 0; }
  /** `>` and `>` side by side are a shift, unless they closed two lists. */
  protected sign(): { v: string; size: number } | undefined {
    const { now } = this; if (now.t !== "sign") return undefined;
    if (now.v === ">" && this.ahead().v === ">" && this.ahead().tight) return this.ahead(2).v === ">" && this.ahead(2).tight ? { v: ">>>", size: 3 } : { v: ">>", size: 2 };
    return { v: now.v, size: 1 };
  }
  protected binary(least = 1): Node {
    let left = this.unary();
    for (;;) {
      const sign = this.sign(), level = sign ? this.level(sign.v) : 0;
      if (!sign || !level || level < least) return left;
      this.at += sign.size;
      const right = this.binary(level + 1);
      left = this.joined(sign.v, left, right);
    }
  }
  protected joined(sign: string, left: Node, right: Node): Node {
    if (sign === "&&" || sign === "||") return this.make("LogicalExpression", left, { operator: sign, left, right, ty: bool });
    const { run, ty } = sumFor(sign, left.ty, right.ty, this.how);
    return this.make("BinaryExpression", left, { operator: sign === "==" ? "===" : sign === "!=" ? "!==" : sign, left, right, sum: run, ty });
  }
  /** `a += b`, and the plain `=`. */
  protected assign(target: Node, sign: string, value: Node): Node {
    if (sign === "=") return this.make("AssignmentExpression", target, { operator: "=", left: target, right: this.fitted(target.ty, value), ty: target.ty });
    const { run } = sumFor(sign.slice(0, -1), target.ty, value.ty, this.how), to = target.ty;
    return this.make("AssignmentExpression", target, { operator: sign, left: target, right: value, sum: (a: unknown, b: unknown) => fit(to, run(a, b), to?.n === "int" ? float : to), ty: to });
  }
  protected fitted(ty: Ty | undefined, value: Node): Node { return mustFit(ty, value.ty) ? this.native(value, [value], ty, ([one]) => fit(ty, one, value.ty)) : value; }
  protected bump(target: Node, sign: string, prefix: boolean, from: Node | Token): Node {
    const by = sign === "++" ? 1 : -1, letter = target.ty?.n === "char";
    return this.make("UpdateExpression", from as Node, { operator: sign, prefix, argument: target, ty: target.ty, turn: (one: any) => { if (one?.shifted) return one.shifted(by); if (one === null || one === undefined) throw new Error("there's nothing there to count up"); return letter ? String.fromCharCode(code(one) + by) : this.how.wraps && !target.ty?.wide && target.ty?.n === "int" ? narrow(one + by) : one + by; } });
  }
  protected number(one: Token): Node {
    const raw = one.v.replace(/[_']/g, ""), text = /^0[xX]/.test(raw) ? raw.replace(/[lLuU]+$/, "") : raw.replace(/[lLfFdDuU]+$/, ""), real = !/^0[xXbB]/.test(raw) && (/[.eE]/.test(text) || /[fFdD]$/.test(raw));
    const value = Number(text);
    return this.make("Literal", one, { value, ty: real ? float : /[lL]/.test(raw.slice(-2)) && !/^0[xX]/.test(raw) || value > 2147483647 ? long : int });
  }
}
