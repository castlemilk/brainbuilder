/* eslint-disable @typescript-eslint/no-explicit-any -- a syntax tree is as loose as the language it came from */
import { Fn, written } from "../record";
import { any, bool, char, compare, deepSame, fit, float, listOf, pointed, Reader, tokens, words, type Node, type Token, type Ty } from "./reader";
import { asSort, copy, digit, Keyed, letter, letters, lists, ordered, pair, sortOf, type Kit, type Order } from "./shelf";

const whole: Ty = { n: "int", wide: true };
const plain: Record<string, Ty> = { int: whole, int8: whole, int16: whole, int32: whole, int64: whole, uint: whole, uint8: whole, uint16: whole, uint32: whole, uint64: whole, uintptr: whole, float64: float, float32: float, bool, string: words, byte: char, rune: char, any, error: any };
export const packages = ["sort", "slices", "strings", "strconv", "math", "fmt", "unicode", "maps", "heap", "bits", "errors"];
const isValue = (ty: Ty | undefined) => ty?.n === "class" || (ty?.n === "list" && ty.sort === "array");
const isPlace = (node: Node): boolean => node.type === "Identifier" || node.type === "MemberExpression" || node.type === "Deref" || (node.type === "ParenthesizedExpression" && isPlace(node.expression));
/** Which of somebody's own types a list is. */
export const tags = new WeakMap<object, string>();
const tagged = (list: unknown[], ty: Ty) => { if (ty.name) tags.set(list, ty.name); return list; };
export const goNil = (ty: Ty | undefined, kit: Kit): unknown => nil(ty, kit);
const nil = (ty: Ty | undefined, kit: Kit): unknown => {
  switch (ty?.n) {
    case "int": case "float": return 0; case "bool": return false; case "char": return "\0"; case "text": return "";
    case "list": return tagged(ty.size ? Array.from({ length: Number(ty.size.value) }, () => nil(ty.of?.[0], kit)) : [], ty);
    case "class": return ty.name === "strings.Builder" ? asSort([], "builder") : kit.build(ty.name!, []);
    default: return null;
  }
};

export class GoReader extends Reader {
  protected readonly how = { deep: true };
  private classes = new Map<string, Ty>();
  /** A `{` after a condition starts the body, not a value. */
  private bare = false;
  private back?: readonly Ty[];
  constructor(code: string, known?: Map<string, Ty>) { super(code, tokens(code, { lines: true, ticks: true }), known); for (const [key, ty] of this.known) if (key.startsWith("type ")) this.classes.set(key.slice(5), ty); }

  read(): Node {
    const body: Node[] = [], methods: { to: string; node: Node }[] = [];
    while (this.now.t !== "end") {
      if (this.eat(";")) continue;
      if (this.is("package")) { this.take(); this.take(); continue; }
      if (this.is("import")) { this.take(); if (this.eat("(")) while (!this.eat(")")) this.take(); else this.take(); continue; }
      if (this.is("func")) { const { node, to } = this.method(); if (to) methods.push({ to, node }); else body.push(node); continue; }
      if (this.is("type")) { body.push(...this.types()); continue; }
      if (this.is("var", "const")) { body.push(this.variables()); continue; }
      this.wrong("Only func, type, var and const can go out here.");
    }
    for (const { to, node } of methods) { const home = body.find((one) => one.type === "ClassDeclaration" && one.id.name === to); if (!home) throw Object.assign(new Error(`There's no type called ${to} here.`), { loc: node.loc.start }); home.body.body.push(node); }
    // Types come first, so a function can use one that's written below it.
    body.sort((a, b) => Number(b.type === "ClassDeclaration") - Number(a.type === "ClassDeclaration"));
    return { type: "Program", start: 0, end: this.code.length, loc: { start: { line: 1, column: 0 } }, body };
  }

  /* ---------- Kinds ---------- */
  private isKind(): boolean { return this.is("[", "*", "map", "func", "struct", "interface", "chan") || (this.now.t === "name" && (this.now.v in plain || this.classes.has(this.now.v) || (this.now.v === "strings" && this.ahead(2).v === "Builder"))); }
  private kind(): Ty {
    if (this.eat("*")) { const of = this.kind(); return { n: "pointer", of: [of], name: of.name }; }
    if (this.eat("(")) { const ty = this.kind(); this.need(")"); return ty; }
    if (this.is("[")) {
      this.take(); if (this.eat("]")) return listOf(this.kind());
      const dots = this.eat("..."), size = dots ? undefined : this.expression(); this.need("]"); const of = this.kind(); return { ...listOf(of, "array"), ...(size && { size }) };
    }
    if (this.eat("map")) { this.need("["); const key = this.kind(); this.need("]"); return { n: "map", of: [key, this.kind()] }; }
    if (this.eat("func")) { const { params, back } = this.shape(); return { n: "fn", params: params.map((one) => one.ty), back: back.length > 1 ? { n: "pair", of: back } : back[0] }; }
    if (this.eat("interface")) { this.need("{"); while (!this.eat("}")) this.take(); return any; }
    if (this.is("struct")) this.wrong("Give this struct a name with type, so this page can draw it.");
    if (this.is("chan")) this.wrong("This page can't step through channels.");
    const one = this.name();
    if (one.v === "strings" && this.is(".")) { this.take(); this.name(); return { n: "class", name: "strings.Builder" }; }
    return plain[one.v] ?? this.classes.get(one.v) ?? { n: "class", name: one.v };
  }
  private shape(): { params: { id: Token; ty: Ty }[]; back: Ty[]; names: Token[] } {
    const list = (): { id?: Token; ty: Ty; rest?: true }[] => {
      this.need("("); const found: { id?: Token; ty?: Ty; rest?: true }[] = []; let named = false;
      while (!this.is(")")) { if (this.now.t === "name" && !(this.now.v in plain && [",", ")"].includes(this.ahead().v)) && ![",", ")", "."].includes(this.ahead().v)) { const id = this.take(), rest = this.eat("..."); found.push({ id, ty: rest ? listOf(this.kind()) : this.kind(), ...(rest && { rest }) }); named = true; } else if (this.now.t === "name" && [",", ")"].includes(this.ahead().v)) found.push({ id: this.take() }); else found.push({ ty: this.kind() }); if (!this.eat(",")) break; }
      this.need(")");
      if (named) for (let i = found.length - 1; i >= 0; i -= 1) found[i].ty ??= found[i + 1].ty; else for (const one of found) if (!one.ty) { one.ty = plain[one.id!.v] ?? this.classes.get(one.id!.v) ?? { n: "class", name: one.id!.v }; delete one.id; }
      return found as any;
    };
    const params = list().map((one, i) => ({ id: one.id ?? { ...this.now, v: `_${i}` }, ty: one.ty, ...(one.rest && { rest: true }) }));
    if (this.is("(")) { const back = list(); return { params, back: back.map((one) => one.ty), names: back.flatMap((one) => one.id ?? []) }; }
    return { params, back: this.isKind() || (this.now.t === "name" && !this.is("{")) ? [this.kind()] : [], names: [] };
  }

  /* ---------- Outside ---------- */
  private types(): Node[] {
    this.take(); const one = (): Node => {
      const from = this.now, id = this.name(); this.eat("="); const members: Node[] = [];
      if (this.is("struct")) {
        this.take(); this.need("{"); const ty: Ty = { n: "class", name: id.v }; this.classes.set(id.v, ty); this.known.set(`type ${id.v}`, ty);
        while (!this.eat("}")) { if (this.eat(";")) continue; const names = [this.name()]; while (this.eat(",")) names.push(this.name()); const kind = this.kind(); for (const field of names) { this.known.set(`${id.v}.${field.v}`, kind); members.push(this.make("PropertyDefinition", field, { ty: kind, key: this.make("Identifier", field, { name: field.v }), value: this.native(field, [], kind, (_, kit) => nil(kind, kit)), static: false, computed: false })); } if (this.now.t === "text") this.take(); }
      } else { const kind = { ...this.kind(), name: id.v }; this.classes.set(id.v, kind); this.known.set(`type ${id.v}`, kind); }
      return this.make("ClassDeclaration", from, { id: this.make("Identifier", id, { name: id.v }), superClass: null, body: this.make("ClassBody", from, { body: members }) });
    };
    if (!this.eat("(")) return [one()]; const all: Node[] = []; while (!this.eat(")")) { if (this.eat(";")) continue; all.push(one()); } return all;
  }
  private method(): { node: Node; to?: string } {
    const from = this.take(); let self: { id: string; ty: Ty } | undefined;
    if (this.is("(")) { this.take(); const id = this.name(); self = { id: id.v, ty: this.kind() }; this.need(")"); }
    const id = this.name(); if (this.is("[")) this.wrong("This page can't step through type parameters yet.");
    const to = self?.ty.name, value = this.fn(id, `${to ?? ""}.${id.v}()`, self);
    return to ? { to, node: this.make("MethodDefinition", from, { kind: "method", key: this.make("Identifier", id, { name: id.v }), value }) } : { node: { ...value, start: from.start, loc: { start: { line: from.line, column: from.column } }, type: "FunctionDeclaration" } };
  }
  private fn(id: Token, key?: string, self?: { id: string; ty: Ty }, arrow = false): Node {
    return this.enter(() => {
      const { params, back, names } = this.shape(), all: Ty | undefined = back.length > 1 ? { n: "pair", of: back } : back[0]; if (key) this.known.set(key, all ?? { n: "void" });
      if (self) this.hold(self.id, self.ty); for (const one of params) this.hold(one.id.v, one.ty); for (const [i, one] of names.entries()) this.hold(one.v, back[i]);
      const outer = this.back; this.back = back; const wasBare = this.bare; this.bare = false; const body = this.block(); this.back = outer; this.bare = wasBare;
      if (names.length) body.body.unshift(this.make("VariableDeclaration", id, { kind: "let", hush: true, declarations: names.map((one, i) => this.make("VariableDeclarator", one, { id: this.make("Identifier", one, { name: one.v, ty: back[i] }), init: this.native(one, [], back[i], (_, kit) => nil(back[i], kit)) })) })), body.body.forEach((one: Node) => filled(one, names, this));
      const list = params.map((one) => { const at = this.make("Identifier", one.id, { name: one.id.v, ty: one.ty, ...(isValue(one.ty) && { copies: copy }) }); return (one as any).rest ? this.make("RestElement", one.id, { argument: at }) : at; });
      return this.make(arrow ? "ArrowFunctionExpression" : "FunctionExpression", { start: id.start, line: id.line, column: id.column }, { id: arrow ? undefined : this.make("Identifier", id, { name: id.v }), params: list, body, ...(self && { self: self.id }), ty: { n: "fn", back: all } });
    });
  }

  /* ---------- Statements ---------- */
  private block(): Node { const from = this.need("{"); return this.enter(() => { const body = this.lines("}"); this.take(); return this.make("BlockStatement", from, { body }); }); }
  private lines(...ends: string[]): Node[] { const body: Node[] = []; while (!this.is(...ends)) { if (this.now.t === "end") this.wrong("Something never ends here. It needs a }"); if (this.eat(";")) continue; body.push(this.statement()); if (!this.is(...ends) && !this.eat(";")) this.wrong(); } return body; }
  private bared<T>(run: () => T): T { const before = this.bare; this.bare = true; try { return run(); } finally { this.bare = before; } }
  private statement(): Node {
    const from = this.now;
    if (this.is("{")) return this.block();
    if (this.now.t === "name") switch (this.now.v) {
      case "var": case "const": return this.variables();
      case "type": { const [one] = this.types(); return one; }
      case "if": return this.enter(() => {
        this.take(); let before: Node | undefined, test = this.bared(() => this.simple()); if (this.eat(";")) { before = test; test = this.bared(() => this.simple()); } if (test.type !== "ExpressionStatement") this.wrong("This needs a question here, such as x == 1.");
        const consequent = this.block(), alternate = this.eat("else") ? this.statement() : null, made = this.make("IfStatement", from, { test: test.expression, consequent, alternate });
        return before ? this.make("BlockStatement", from, { body: [before, made] }) : made;
      });
      case "for": return this.enter(() => this.loop());
      case "return": {
        this.take(); const all: Node[] = []; if (!this.is(";", "}")) do all.push(this.expression()); while (this.eat(","));
        if (!all.length) return this.make("ReturnStatement", from, { argument: null });
        const given = all.length > 1 ? all.map((one, i) => this.handed(this.back?.[i], one)) : all, argument = given.length === 1 ? this.handed(this.back?.length === 1 ? this.back[0] : undefined, given[0]) : this.make("Native", given[0], { args: given, ty: { n: "pair", of: this.back }, run: (parts: unknown[]) => pair(...parts) });
        return this.make("ReturnStatement", from, { argument });
      }
      case "break": case "continue": { this.take(); const label = this.now.t === "name" ? this.take() : null; return this.make(from.v === "break" ? "BreakStatement" : "ContinueStatement", from, { label: label && this.make("Identifier", label, { name: label.v }) }); }
      case "switch": return this.enter(() => this.choose());
      case "defer": case "go": case "select": case "goto": case "fallthrough": this.wrong(`This page can't step through ${this.now.v} yet.`);
    }
    if (this.now.t === "name" && this.ahead().v === ":" && !this.bare) { const label = this.take(); this.take(); this.eat(";"); return this.make("LabeledStatement", from, { label: this.make("Identifier", label, { name: label.v }), body: this.statement() }); }
    return this.simple();
  }
  private loop(): Node {
    const from = this.take();
    if (this.is("{")) return this.make("WhileStatement", from, { test: this.make("Literal", from, { value: true, raw: "true" }), body: this.block(), always: true });
    const start = this.is(";") ? null : this.bared(() => this.simple(true));
    if (start?.type === "Range") {
      const { names, over, fresh } = start as any as { names: (Token | Node | null)[]; over: Node; fresh: boolean }, ty = over.ty, count = ty?.n === "int", element = ty?.n === "text" ? char : ty?.n === "map" ? ty.of?.[1] : ty?.of?.[0], index = ty?.n === "map" ? ty.of?.[0] : whole;
      const target = (one: Token | Node | null, kind: Ty | undefined): Node | null => { if (!one) return null; if (!fresh) return one as Node; const id = one as Token; if (id.v === "_") return null; this.hold(id.v, kind ?? any); return this.make("Identifier", id, { name: id.v, ty: kind }); };
      const a = target(names[0] ?? null, index), b = target(names[1] ?? null, element), pattern = !names.length ? this.make("ArrayPattern", from, { elements: [] }) : count ? a ?? this.make("ArrayPattern", from, { elements: [] }) : this.make("ArrayPattern", from, { elements: [a, b] });
      const right = this.make("Native", over, { args: [over], ty, end: over.end, run: ([all]: any[]) => new Round(all, count ? "count" : "pairs", isValue(element)) });
      return this.make("ForOfStatement", from, { left: fresh ? this.make("VariableDeclaration", from, { kind: "let", declarations: [{ type: "VariableDeclarator", id: pattern }] }) : pattern, right, reads: over, body: this.block() });
    }
    if (this.is("{")) { if (start?.type !== "ExpressionStatement") this.wrong(); return this.make("WhileStatement", from, { test: start!.expression, body: this.block() }); }
    this.need(";"); const test = this.is(";") ? null : this.bared(() => this.expression()); this.need(";"); const update = this.is("{") ? null : this.bared(() => this.simple());
    return this.make("ForStatement", from, { init: start?.type === "ExpressionStatement" ? start.expression : start, test, update: update?.type === "ExpressionStatement" ? update.expression : update, body: this.block() });
  }
  private choose(): Node {
    const from = this.take(); let before: Node | undefined, on: Node | undefined;
    if (!this.is("{")) { let one = this.is(";") ? undefined : this.bared(() => this.simple()); if (this.eat(";")) { before = one; one = this.is("{") ? undefined : this.bared(() => this.simple()); } if (one && one.type !== "ExpressionStatement") this.wrong("This page can't step through a type switch yet."); on = one?.expression; }
    this.need("{"); const cases: Node[] = [];
    while (!this.eat("}")) { if (this.eat(";")) continue; const at = this.now, tests: (Node | null)[] = []; if (this.eat("default")) tests.push(null); else { if (!this.eat("case")) this.wrong(); do tests.push(this.expression()); while (this.eat(",")); } this.need(":"); const consequent = this.enter(() => this.lines("case", "default", "}")); consequent.push(this.make("BreakStatement", at, { label: null, hush: true })); tests.forEach((test, i) => cases.push(this.make("SwitchCase", at, { test, consequent: i === tests.length - 1 ? consequent : [] }))); }
    const made = this.make("SwitchStatement", from, { discriminant: on ?? this.make("Literal", from, { value: true }), cases, ...(!on && { asks: true }) });
    return before ? this.make("BlockStatement", from, { body: [before, made] }) : made;
  }
  private variables(): Node {
    const from = this.take(), fixed = from.v === "const", declarations: Node[] = []; let round = 0, again: { ty?: Ty; at: number } | undefined;
    const one = () => {
      const ids = [this.name()]; while (this.eat(",")) ids.push(this.name());
      let ty = this.is("=", ";", ")") ? undefined : this.kind(); const start = this.at + 1; let values: Node[] = [];
      this.hold("iota", undefined);
      if (this.eat("=")) { again = { ty, at: start }; values = [this.expression()]; while (this.eat(",")) values.push(this.expression()); } else if (fixed && again) { const here = this.at; this.at = again.at; values = [this.expression()]; this.at = here; ty = again.ty; }
      const count = round; round += 1; values = values.map((value) => counted(value, count, this));
      ids.forEach((id, i) => { const value = values[i], kind = ty ?? value?.ty; this.hold(id.v, kind ?? any); this.known.set(`.${id.v}`, kind ?? any); if (id.v !== "_") declarations.push(this.make("VariableDeclarator", id, { id: this.make("Identifier", id, { name: id.v, ty: kind }), init: value ? this.handed(kind, value) : this.native(id, [], kind, (_, kit) => nil(kind, kit), { empty: true }) })); });
    };
    if (this.eat("(")) while (!this.eat(")")) { if (this.eat(";")) continue; one(); } else one();
    return this.make("VariableDeclaration", from, { kind: "let", declarations });
  }
  /** One plain thing to do: `x := 1`, `a, b = b, a`, `i++`, or a call. */
  private simple(ranges = false): Node {
    const from = this.now;
    if (ranges && this.is("range")) { this.take(); return { ...this.make("Range", from, { names: [], over: this.expression(), fresh: true }) }; }
    if (this.now.t === "name" && [":=", ","].includes(this.ahead().v)) {
      const ids = this.attempt(() => { const all = [this.name()]; while (this.eat(",")) all.push(this.name()); return this.eat(":=") ? all : undefined; });
      if (ids) {
        if (ranges && this.is("range")) { this.take(); return this.make("Range", from, { names: ids, over: this.expression(), fresh: true }); }
        const values = [this.expression()]; while (this.eat(",")) values.push(this.expression());
        if (values.length === 1 && ids.length === 1) { const [value] = values, ty = value.ty; this.hold(ids[0].v, ty ?? any); return this.make("VariableDeclaration", from, { kind: "let", declarations: [this.make("VariableDeclarator", ids[0], { id: this.make("Identifier", ids[0], { name: ids[0].v, ty }), init: this.handed(ty, value) })] }); }
        const right = values.length === 1 ? this.both(values[0]) : this.make("ArrayExpression", values[0], { elements: values.map((one) => this.handed(one.ty, one)), ty: { n: "pair", of: values.map((one) => one.ty ?? any) } });
        ids.forEach((id, i) => this.hold(id.v, right.ty?.of?.[i] ?? any));
        return this.make("VariableDeclaration", from, { kind: "let", declarations: [this.make("VariableDeclarator", from, { id: this.make("ArrayPattern", from, { elements: ids.map((id, i) => (id.v === "_" ? null : this.make("Identifier", id, { name: id.v, ty: right.ty?.of?.[i] }))) }), init: right })] });
      }
    }
    const left = this.expression();
    if (this.is("++", "--")) return this.make("ExpressionStatement", from, { expression: this.bump(left, this.take().v, false, left) });
    if (this.is(",")) {
      const all = [left]; while (this.eat(",")) all.push(this.expression()); this.need("=");
      if (ranges && this.is("range")) { this.take(); return this.make("Range", from, { names: all.map((one) => (one.name === "_" ? null : one)), over: this.expression(), fresh: false }); }
      const values = [this.expression()]; while (this.eat(",")) values.push(this.expression());
      const right = values.length === 1 ? this.both(values[0]) : this.make("ArrayExpression", values[0], { elements: values.map((one, i) => this.handed(all[i]?.ty, one)) });
      return this.make("ExpressionStatement", from, { expression: this.make("AssignmentExpression", left, { operator: "=", left: this.make("ArrayPattern", left, { elements: all.map((one) => (one.name === "_" ? null : one)) }), right }) });
    }
    if (this.now.t === "sign" && /^([-+*/%&|^]|<<|>>|&\^)?=$/.test(this.now.v)) {
      const sign = this.take().v, right = this.expression();
      if (left.name === "_") return this.make("ExpressionStatement", from, { expression: right });
      if (sign === "=") { const inside = this.inPlace(left, right); if (inside) return this.make("ExpressionStatement", from, { expression: inside }); }
      if (left.type === "Deref" && sign === "=") return this.make("ExpressionStatement", from, { expression: this.native(left, [left.object, right], undefined, ([to, value], kit: Kit) => { if (Array.isArray(to)) { const all = [...value]; to.splice(0, to.length, ...all); kit.recorder.move(to, undefined); } else if (to && typeof to === "object") { Object.assign(to, copy(value)); kit.recorder.move(to, null); } else kit.fail("there's nothing here to change"); }) });
      return this.make("ExpressionStatement", from, { expression: this.assign(left, sign, sign === "=" ? this.handed(left.ty, right) : right) });
    }
    return this.make("ExpressionStatement", from, { expression: left });
  }
  /** `x = append(x, y)`, `x = x[1:]` and `x = x[:n]` change the list that's there, as long as nobody else is holding it. */
  private inPlace(left: Node, right: Node): Node | undefined {
    const text = (node: Node) => this.code.slice(node.start, node.end).replace(/\s/g, "");
    if (right.does !== "append" && right.does !== "slice") return undefined;
    if (text(right.args[0]) !== text(left)) return undefined;
    return this.make("Keep", left, { target: left, does: right.does, args: right.args.slice(1), spreads: right.spreads, from: right.from, to: right.to, value: right, ty: left.ty });
  }
  /** `value, ok :=` from a map, or two things from a function. */
  private both(value: Node): Node {
    if (value.type === "MemberExpression" && value.computed && value.object.ty?.n === "map") { const zero = value.object.ty.of?.[1]; return this.native(value, [value.object, value.property], { n: "pair", of: [zero ?? any, bool] }, ([map, key], kit: Kit) => { if (map) kit.recorder.look(map, kit.recorder.value(key)); return pair(map?.has(key) ? map.get(key) : nil(zero, kit), Boolean(map?.has(key))); }); }
    if (value.does === "assert") return this.native(value, [value.args[0]], { n: "pair", of: [value.ty ?? any, bool] }, ([one]) => pair(one, one !== null));
    return value;
  }
  private handed(ty: Ty | undefined, value: Node): Node { const to = ty?.n === "any" ? value.ty ?? any : ty, one = this.fitted(to, value); if (isPlace(value) && (value.ty?.n === "list" || value.ty?.n === "any" || !value.ty)) value.lends = true; return isValue(to) && isPlace(value) ? this.native(one, [one], one.ty, ([inner]) => copy(inner)) : one; }

  /* ---------- Working things out ---------- */
  protected level(sign: string): number { return ({ "||": 1, "&&": 2, "==": 3, "!=": 3, "<": 3, "<=": 3, ">": 3, ">=": 3, "+": 4, "-": 4, "|": 4, "^": 4, "*": 5, "/": 5, "%": 5, "<<": 5, ">>": 5, "&": 5, "&^": 5 } as Record<string, number>)[sign] ?? 0; }
  private expression(): Node { return this.binary(); }
  protected joined(sign: string, left: Node, right: Node): Node {
    if ((sign === "==" || sign === "!=") && (right.nil || left.nil)) { const made = super.joined(sign, left, right); return { ...made, sum: (a: any, b: any) => { const one = right.nil ? a : b, empty = one === null || one === undefined || (Array.isArray(one) && !one.length && !pointed.has(one)); return sign === "==" ? empty : !empty; } }; }
    return super.joined(sign, left, right);
  }
  protected unary(): Node {
    const from = this.now;
    if (this.is("!")) { this.take(); const argument = this.unary(); return this.make("UnaryExpression", from, { operator: "!", prefix: true, argument, ty: bool }); }
    if (this.is("-", "+", "^")) { const sign = this.take().v, argument = this.unary(); if (sign === "-" && argument.type === "Literal" && typeof argument.value === "number") return { ...argument, start: from.start, value: -argument.value }; return this.make("UnaryExpression", from, { operator: sign === "^" ? "~" : sign, prefix: true, argument, ty: argument.ty }); }
    if (this.is("*")) { this.take(); const inner = this.unary(); return this.make("Deref", from, { object: inner, ty: inner.ty?.of?.[0], end: inner.end }); }
    if (this.is("&")) { this.take(); const inner = this.unary(); return this.native(from, [inner], { n: "pointer", of: [inner.ty ?? any], name: inner.ty?.name }, ([one], kit: Kit) => { if (typeof one !== "object" || one === null) kit.fail("this page can only point at things like nodes and lists, not at a single number"); pointed.add(one); return one; }); }
    if (this.is("<-")) this.wrong("This page can't step through channels.");
    return this.after(this.first());
  }
  private first(): Node {
    const from = this.now;
    if (this.is("func")) { this.take(); return this.fn(from, undefined, undefined, true); }
    if (this.isKind() && !this.is("*")) {
      const ty = this.kind();
      if (this.is("{") && !(this.bare && from.t === "name" && from.v !== "map")) return this.literal(from, ty);
      if (this.eat("(")) { const one = this.expression(); this.eat(","); this.need(")"); return this.turned(from, ty, one); }
      if (this.is(")", ",", "]")) return this.make("Kind", from, { kind: ty });
      this.wrong();
    }
    this.take();
    if (from.t === "number") { const one = this.number(from); return { ...one, ty: one.ty?.n === "float" ? float : whole }; }
    if (from.t === "text") return this.make("Literal", from, { value: from.v, ty: words });
    if (from.t === "letter") return this.make("Literal", from, { value: from.v, ty: char });
    if (from.t === "sign" && from.v === "(") { const before = this.bare; this.bare = false; const expression = this.expression(); this.bare = before; this.need(")"); return this.make("ParenthesizedExpression", from, { expression, ty: expression.ty }); }
    if (from.t !== "name") { this.at -= 1; this.wrong(); }
    const held = this.heldBy(from.v);
    if (!held) switch (from.v) {
      case "true": case "false": return this.make("Literal", from, { value: from.v === "true", ty: bool });
      case "nil": return this.make("Literal", from, { value: null, nil: true });
      case "iota": return this.make("Iota", from, { ty: whole });
      case "make": { this.need("("); const ty = this.kind(), sizes: Node[] = []; while (this.eat(",")) sizes.push(this.expression()); this.need(")"); return this.make("Native", from, { args: sizes, ty, run: ([size]: number[], kit: Kit) => (ty.n === "map" ? new Keyed() : tagged(Array.from({ length: lists(kit).room(size ?? 0) }, () => nil(ty.of?.[0], kit)), ty)) }); }
      case "new": { this.need("("); const ty = this.kind(); this.need(")"); return this.native(from, [], { n: "pointer", of: [ty], name: ty.name }, (_, kit) => { const one = nil(ty, kit) as object; if (typeof one !== "object") kit.fail("this page can only point at things like nodes and lists, not at a single number"); pointed.add(one); return one; }); }
      case "append": { const { all, spreads } = this.args(), ty = all[0].ty; return this.make("Native", from, { args: [all[0], ...all.slice(1).map((one) => (spreads ? one : this.handed(ty?.of?.[0], one)))], ty, does: "append", spreads, run: ([list, ...more]: any[], kit: Kit) => { const out = [...(list ?? [])]; kit.recorder.looks += out.length; for (const one of spreads ? more[0] ?? [] : more) lists(kit).push(out, one); if (list && tags.has(list)) tags.set(out, tags.get(list)!); return out; } }); }
      case "len": case "cap": { const { all } = this.args(); return this.native(from, all, whole, ([one]) => (one === null ? 0 : one instanceof Map ? one.size : one.length), { reads: true }); }
      case "copy": { const { all } = this.args(); return this.native(from, all, whole, ([to, of], kit: Kit) => { const size = Math.min(to.length, of.length), part = [...of].slice(0, size); part.forEach((one, i) => { to[i] = one; }); kit.recorder.looks += size; kit.recorder.move(to, undefined, size); return size; }); }
      case "delete": { const { all } = this.args(); return this.native(from, all, undefined, ([map, key], kit: Kit) => { map?.delete(key); if (map) kit.recorder.move(map, kit.recorder.value(key)); }, { said: "delete" }); }
      case "min": case "max": { const { all } = this.args(), ty = all.find((one) => one.ty?.n === "float")?.ty ?? all[0].ty; return this.native(from, all, ty, (list) => list.reduce((a, b) => (compare(a, b) * (from.v === "min" ? 1 : -1) <= 0 ? a : b)), { calls: true }); }
      case "panic": { const { all } = this.args(); return this.native(from, all, undefined, ([one], kit: Kit) => kit.fail(`it gave up here: ${typeof one === "string" ? one : written(one)}`)); }
      case "print": case "println": { const { all } = this.args(); return this.native(from, all, undefined, (list, kit: Kit) => { if (kit.recorder.printed.length < 200) kit.recorder.printed.push(list.map(shownGo).join(" ")); }); }
    }
    const ty = held ?? this.known.get(`.${from.v}`) ?? (this.is("(") ? undefined : undefined);
    if (!held && packages.includes(from.v) && this.is(".")) return this.make("Identifier", from, { name: from.v, shelf: true });
    return this.make("Identifier", from, { name: from.v, ty: ty ?? (this.known.has(`.${from.v}()`) ? { n: "fn", back: this.known.get(`.${from.v}()`) } : undefined) });
  }
  private turned(from: Token, ty: Ty, one: Node): Node {
    const was = one.ty;
    return this.native(from, [one], ty, ([value]) => {
      if (ty.n === "text") return Array.isArray(value) ? value.map((each) => (typeof each === "number" ? String.fromCharCode(each) : each)).join("") : typeof value === "number" ? String.fromCharCode(value) : value;
      if (ty.n === "list") return tagged(typeof value === "string" ? [...value] : value ?? [], ty);
      return fit(ty, value, ty.n === "int" ? (was?.n === "char" ? char : float) : was);
    });
  }
  private literal(from: Token, ty: Ty): Node {
    this.need("{"); const before = this.bare; this.bare = false; const all: Node[] = [], keys: (Node | string | undefined)[] = [], pointer = ty.n === "pointer", home = pointer ? ty.of![0] : ty;
    while (!this.is("}")) {
      if (this.eat(";")) continue;
      if (home.n === "class") { let key: string | undefined; if (this.now.t === "name" && this.ahead().v === ":") { key = this.take().v; this.take(); } const fields = [...this.known].filter(([name]) => name.startsWith(`${home.name}.`) && !name.endsWith("()")), wanted = key ? this.known.get(`${home.name}.${key}`) : fields[all.length]?.[1]; keys.push(key); all.push(this.handed(wanted, this.inner(wanted))); }
      else { const first = this.inner(home.n === "map" ? home.of?.[0] : home.of?.[0]); if (this.eat(":")) { keys.push(first); all.push(this.handed(home.n === "map" ? home.of?.[1] : home.of?.[0], this.inner(home.n === "map" ? home.of?.[1] : home.of?.[0]))); } else { keys.push(undefined); all.push(this.handed(home.of?.[0], first)); } }
      if (!this.eat(",")) { this.eat(";"); break; }
    }
    this.need("}"); this.bare = before;
    if (home.n === "class") return this.make("Native", from, { args: all, ty, run: (given: unknown[], kit: Kit) => { const one = home.name === "strings.Builder" ? asSort([], "builder") : kit.build(home.name!, given, keys.every((key) => typeof key === "string") ? keys as string[] : undefined); if (pointer) pointed.add(one); return one; } });
    const spots = keys.map((key) => (typeof key === "object" ? key : undefined)), nodes = [...all, ...spots.flatMap((one) => one ?? [])];
    return this.make("Native", from, { args: nodes, ty, run: (given: any[], kit: Kit) => {
      const values = given.slice(0, all.length), rest = given.slice(all.length); let i = 0; const at = spots.map((one) => (one ? rest[i++] : undefined));
      if (home.n === "map") return new Keyed(values.map((value, j) => [at[j], value] as const));
      const size = home.size ? Number(home.size.value) : values.length, list: unknown[] = Array.from({ length: Math.max(size, ...at.map((one) => (one ?? -1) + 1)) }, () => nil(home.of?.[0], kit)); let next = 0; values.forEach((value, j) => { if (at[j] !== undefined) next = at[j]; list[next++] = value; }); return tagged(list, home);
    } });
  }
  /** Inside a list of lists the type can be left out. */
  private inner(ty: Ty | undefined): Node { return this.is("{") && ty ? this.literal(this.now, ty) : this.expression(); }
  private args(): { all: Node[]; spreads: boolean } { this.need("("); const before = this.bare; this.bare = false; const all: Node[] = []; let spreads = false; while (!this.is(")")) { if (this.eat(";")) continue; all.push(this.expression()); if (this.eat("...")) spreads = true; if (!this.eat(",")) break; } this.eat(";"); this.bare = before; this.need(")"); return { all, spreads }; }
  private after(start: Node): Node {
    let left = start;
    for (;;) {
      if (this.is("[")) {
        this.take(); const before = this.bare; this.bare = false; let from: Node | undefined, to: Node | undefined;
        if (!this.is(":")) from = this.expression();
        if (this.eat(":")) {
          if (!this.is("]", ":")) to = this.expression(); if (this.eat(":")) this.expression(); this.need("]"); this.bare = before; const of = left, ends = [from, to].filter(Boolean) as Node[];
          left = this.make("Native", of, { args: [of, ...ends], ty: of.ty?.sort === "array" ? listOf(of.ty.of?.[0] ?? any) : of.ty, does: of.ty?.n === "text" ? "cut" : "slice", from: Boolean(from), to: Boolean(to), run: ([list, ...more]: any[], kit: Kit) => { const a = from ? more[0] : 0, b = to ? more.at(-1) : (list ?? []).length; if (a < 0 || b > (list ?? []).length || a > b) kit.fail(`you can't cut from ${a} to ${b}. There ${(list ?? []).length === 1 ? "is 1 place" : `are ${(list ?? []).length} places`}`); kit.recorder.looks += b - a; const out = (list ?? []).slice(a, b); if (Array.isArray(out)) { cuts.add(out); if (tags.has(list)) tags.set(out, tags.get(list)!); } return out; } });
          continue;
        }
        this.need("]"); this.bare = before; const { ty } = left, inner = ty?.n === "text" ? char : ty?.n === "map" ? ty.of?.[1] : ty?.n === "pointer" ? ty.of?.[0]?.of?.[0] : ty?.of?.[0];
        left = this.make("MemberExpression", left, { object: left, property: this.fitted(ty?.n === "map" ? ty.of?.[0] : undefined, from!), computed: true, ty: inner, ...(ty?.n === "map" && { zero: (kit: Kit) => nil(inner, kit) }) }); continue;
      }
      if (this.is("(")) { const { all, spreads } = this.args(), callee = left, back = left.ty?.back ?? (left.type === "Identifier" ? this.known.get(`.${left.name}()`) : undefined), wanted = left.ty?.params; const given = callee.type === "MemberExpression" && callee.object.shelf ? all : all.map((one, i) => this.handed(wanted?.[i], one)); if (spreads) given.push(this.make("SpreadElement", given.at(-1)!, { argument: given.pop() })); left = this.make("CallExpression", callee, { callee, arguments: given, ty: back?.n === "void" ? undefined : back }); continue; }
      if (!this.is(".")) return left;
      this.take();
      if (this.eat("(")) { if (this.is("type")) this.wrong("This page can't step through a type switch yet."); const ty = this.kind(); this.need(")"); left = this.native(left, [left], ty, ([one]) => one, { does: "assert" }); continue; }
      const id = this.name(), home = left.ty?.n === "pointer" ? left.ty.of?.[0] : left.ty, callee = this.make("MemberExpression", left, { object: left, property: this.make("Identifier", id, { name: id.v }), computed: false });
      callee.ty = left.shelf ? { n: "fn", back: comes(`${left.name}.${id.v}`, this.is("(") ? this.peek() : undefined) } : this.known.get(`${home?.name}.${id.v}`) ?? (this.known.has(`${home?.name}.${id.v}()`) ? { n: "fn", back: this.known.get(`${home?.name}.${id.v}()`) } : home?.name === "strings.Builder" ? { n: "fn", back: id.v === "String" ? words : id.v === "Len" ? whole : undefined } : undefined);
      if (left.shelf && !this.is("(") && left.name === "math") callee.ty = /^(Max|Min)(Int|Uint)/.test(id.v) ? whole : float;
      if (left.shelf && this.is("(") && !callee.ty?.back) { const { all } = this.args(); left = this.make("CallExpression", left, { callee, arguments: all, ty: comes(`${left.name}.${id.v}`, all[0]?.ty) }); continue; }
      left = callee;
    }
  }
  /** What the first thing in the brackets is, without moving on. */
  private peek(): Ty | undefined { const at = this.at; const ty = this.attempt(() => this.args().all[0]?.ty); this.at = at; return ty; }
}
/** Cuts share what's in them with the list they came from. This page copies, so it stops anybody relying on it. */
export const cuts = new WeakSet<object>();
/** Going through something with `range`. */
export class Round {
  constructor(readonly all: any, readonly how: "count" | "pairs", readonly copies: boolean) {}
  *[Symbol.iterator](): Generator<unknown> {
    if (this.how === "count") { for (let i = 0; i < this.all; i += 1) yield i; return; }
    if (this.all === null) return;
    if (this.all instanceof Map) { for (const [key, value] of [...this.all]) if (this.all.has(key)) yield [key, value]; return; }
    const size = this.all.length; for (let i = 0; i < size; i += 1) yield [i, this.copies ? copy(this.all[i]) : this.all[i]];
  }
}
function counted(node: Node, count: number, reader: Reader): Node { void reader; if (node.type === "Iota") return { ...node, type: "Literal", value: count }; if (node.type === "BinaryExpression") return { ...node, left: counted(node.left, count, reader), right: counted(node.right, count, reader) }; if (node.type === "ParenthesizedExpression") return { ...node, expression: counted(node.expression, count, reader) }; return node; }
/** A bare `return` hands back whatever the named results hold. */
function filled(node: any, names: readonly Token[], reader: Reader) { void reader; const visit = (one: any): void => { if (!one || typeof one !== "object") return; if (Array.isArray(one)) { one.forEach(visit); return; } if (one.type === "ReturnStatement" && !one.argument) { const ids = names.map((name) => ({ type: "Identifier", name: name.v, start: one.start, end: one.end, loc: one.loc })); one.argument = ids.length === 1 ? ids[0] : { type: "Native", args: ids, run: (parts: unknown[]) => pair(...parts), start: one.start, end: one.end, loc: one.loc }; return; } for (const key of ["body", "consequent", "alternate", "block", "cases"]) visit(one[key]); }; visit(node); }
const shownGo = (one: unknown): string => (typeof one === "string" ? one : one === null ? "<nil>" : Array.isArray(one) ? `[${one.map(shownGo).join(" ")}]` : one instanceof Map ? `map[${[...one].sort((a, b) => compare(a[0], b[0])).map(([key, value]) => `${shownGo(key)}:${shownGo(value)}`).join(" ")}]` : typeof one === "object" ? `{${Object.values(one).map(shownGo).join(" ")}}` : String(one));
/** What comes back from something Go comes with. */
function comes(name: string, first?: Ty): Ty | undefined {
  if (/^math\./.test(name)) return float; if (/^unicode\.(Is|In)/.test(name) || /^strings\.(Contains|Has|EqualFold)/.test(name) || /^slices\.(Contains|IsSorted|Equal)/.test(name)) return bool; if (/^unicode\.To/.test(name)) return char;
  if (/^strings\.(Split|Fields)/.test(name)) return listOf(words); if (/^strings\.(Index|LastIndex|Count)/.test(name) || /^bits\./.test(name) || /^slices\.Index/.test(name) || /^sort\.Search/.test(name) || name === "heap.Len") return whole;
  if (/^strings\./.test(name) || /^fmt\.Sprint/.test(name) || name === "strconv.Itoa" || name === "strconv.Quote") return words; if (name === "strconv.Atoi") return { n: "pair", of: [whole, any] }; if (/^slices\.(Max|Min)$/.test(name)) return first?.of?.[0]; if (name === "slices.Clone" || name === "slices.Concat" || name === "slices.Sorted") return first; if (name === "maps.Keys") return listOf(first?.of?.[0] ?? any); if (name === "heap.Pop") return any;
  return undefined;
}

/* ---------- What Go comes with ---------- */
export function goMember(self: any, name: string, kit: Kit): { value: unknown } | undefined {
  const fn = (run: (...given: any[]) => unknown) => ({ value: new Fn(name, (given) => run(...given)) });
  if (sortOf(self) === "builder") { const on = lists(kit), add = (one: unknown) => { for (const each of typeof one === "string" ? one : [one]) on.push(self, each); return null; }; return /^Write(String|Byte|Rune)$/.test(name) ? fn(add) : name === "String" ? fn(() => letters(self)) : name === "Len" ? fn(() => self.length) : name === "Grow" ? fn(() => undefined) : name === "Reset" ? fn(() => { self.length = 0; }) : undefined; }
  const tag = typeof self === "object" && self !== null ? tags.get(self) : undefined;
  return tag ? { value: new Fn(name, (given) => (kit as any).methodOf(tag, name, self, given)) } : undefined;
}
export function goShelf(kit: Kit): Record<string, Record<string, unknown>> {
  const { recorder, fail, call } = kit, on = lists(kit), all = (of: Record<string, (...given: any[]) => unknown>) => Object.fromEntries(Object.entries(of).map(([name, run]) => [name, new Fn(name, (given) => run(...given))]));
  const sorted = (list: any[], order: Order = compare) => on.sort(list, order), print = (...list: unknown[]) => { if (recorder.printed.length < 200) recorder.printed.push(list.map(shownGo).join(" ")); };
  const format = (text: string, ...given: any[]) => { let i = 0; return String(text).replace(/%(-?\d*(?:\.(\d+))?)([vdsqtcfxT%])/g, (_, _wide, places, how) => (how === "%" ? "%" : how === "q" ? `"${given[i++]}"` : how === "f" ? Number(given[i++]).toFixed(places === undefined ? 6 : Number(places)) : how === "x" ? Number(given[i++]).toString(16) : shownGo(given[i++]))); };
  // Sorting with somebody's own Less(i, j), which only knows about places.
  const byPlace = (list: any[], less: unknown) => { for (let i = 1; i < list.length; i += 1) for (let j = i; j > 0 && call(less, [j, j - 1]); j -= 1) { [list[j], list[j - 1]] = [list[j - 1], list[j]]; recorder.move(list, j); kit.tick(); } };
  /** Like Go's own, a short list is slid into place and a long one isn't, so a big one doesn't take for ever. It says nothing about ties. */
  const byPlaceQuick = (list: any[], less: unknown) => {
    if (list.length <= 12) return byPlace(list, less);
    const swap = (i: number, j: number) => { [list[i], list[j]] = [list[j], list[i]]; recorder.move(list, i); kit.tick(); };
    const sink = (from: number, size: number) => { for (let at = from; ;) { let most = at; for (const down of [2 * at + 1, 2 * at + 2]) if (down < size && call(less, [most, down])) most = down; if (most === at) return; swap(at, most); at = most; } };
    for (let i = (list.length >> 1) - 1; i >= 0; i -= 1) sink(i, list.length);
    for (let size = list.length - 1; size > 0; size -= 1) { swap(0, size); sink(0, size); }
  };
  const ask = (heap: any, name: string, ...given: unknown[]) => (kit as any).method(heap, name, given);
  const up = (heap: any, from: number) => { let i = from; while (i > 0) { const over = (i - 1) >> 1; if (!ask(heap, "Less", i, over)) break; ask(heap, "Swap", i, over); i = over; } };
  const down = (heap: any, from: number, size: number) => { let i = from; for (;;) { let least = 2 * i + 1; if (least >= size) return; if (least + 1 < size && ask(heap, "Less", least + 1, least)) least += 1; if (!ask(heap, "Less", least, i)) return; ask(heap, "Swap", i, least); i = least; } };
  const search = (size: number, yes: (i: number) => boolean) => { let low = 0, high = size; while (low < high) { const mid = (low + high) >> 1; if (yes(mid)) high = mid; else low = mid + 1; } return low; };
  return {
    sort: all({ Ints: (list) => sorted(list), Strings: (list) => sorted(list), Float64s: (list) => sorted(list), Slice: byPlaceQuick, SliceStable: byPlace, Search: (size, yes) => search(size, (i) => call(yes, [i])), SearchInts: (list, one) => search(list.length, (i) => { recorder.look(list, i); return list[i] >= one; }), Sort: (list) => { const size = ask(list, "Len"); for (let i = 1; i < size; i += 1) for (let j = i; j > 0 && ask(list, "Less", j, j - 1); j -= 1) ask(list, "Swap", j, j - 1); } }),
    slices: all({ Sort: (list) => sorted(list), SortFunc: (list, by) => sorted(list, ordered(kit, by)), SortStableFunc: (list, by) => sorted(list, ordered(kit, by)), Reverse: (list) => { list.reverse(); recorder.move(list, undefined, list.length); }, Contains: (list, one) => { recorder.looks += list.length; return list.some((other: unknown) => deepSame(one, other)); }, Index: (list, one) => { recorder.looks += list.length; return list.findIndex((other: unknown) => deepSame(one, other)); }, Max: (list) => { on.some(list, "choose from"); recorder.looks += list.length; return list.reduce((a: any, b: any) => (compare(a, b) >= 0 ? a : b)); }, Min: (list) => { on.some(list, "choose from"); recorder.looks += list.length; return list.reduce((a: any, b: any) => (compare(a, b) <= 0 ? a : b)); }, Clone: (list) => { recorder.looks += list.length; return [...list]; }, Concat: (...all: unknown[][]) => all.flatMap((one) => { recorder.moves += one?.length ?? 0; return one ?? []; }), Equal: deepSame, IsSorted: (list) => list.every((one: unknown, i: number) => !i || compare(list[i - 1], one) <= 0), BinarySearch: (list, one) => { const at = search(list.length, (i) => { recorder.look(list, i); return compare(list[i], one) >= 0; }); return pair(at, at < list.length && deepSame(list[at], one)); }, Sorted: (list) => [...list].sort(compare) }),
    maps: all({ Keys: (map) => [...map.keys()], Values: (map) => [...map.values()] }),
    strings: all({ Split: (text, by) => text.split(by), Fields: (text) => text.split(/\s+/).filter(Boolean), Join: (list, by) => list.join(by), ToLower: (text) => text.toLowerCase(), ToUpper: (text) => text.toUpperCase(), Contains: (text, one) => text.includes(one), ContainsRune: (text, one) => text.includes(one), ContainsAny: (text, any) => [...any].some((one) => text.includes(one)), HasPrefix: (text, one) => text.startsWith(one), HasSuffix: (text, one) => text.endsWith(one), Index: (text, one) => text.indexOf(one), IndexByte: (text, one) => text.indexOf(one), IndexRune: (text, one) => text.indexOf(one), LastIndex: (text, one) => text.lastIndexOf(one), Repeat: (text, times) => { on.room(text.length * times); return text.repeat(times); }, TrimSpace: (text) => text.trim(), TrimPrefix: (text, one) => (text.startsWith(one) ? text.slice(one.length) : text), TrimSuffix: (text, one) => (one && text.endsWith(one) ? text.slice(0, -one.length) : text), ReplaceAll: (text, from, to) => text.replaceAll(from, to), Count: (text, one) => text.split(one).length - 1, EqualFold: (a, b) => a.toLowerCase() === b.toLowerCase(), Map: (by, text) => [...text].map((one) => call(by, [one])).filter((one) => one !== -1).join("") }),
    strconv: all({ Itoa: String, Atoi: (text) => (/^[-+]?\d+$/.test(text) ? pair(Number(text), null) : pair(0, { message: `"${text}" isn't a number` })), Quote: (text) => JSON.stringify(text), FormatInt: (one, base) => one.toString(base) }),
    math: { ...all({ Sqrt: Math.sqrt, Abs: Math.abs, Floor: Math.floor, Ceil: Math.ceil, Pow: Math.pow, Max: Math.max, Min: Math.min, Log: Math.log, Log2: Math.log2, Round: Math.round, Trunc: Math.trunc, Mod: (a, b) => a % b, Inf: (sign) => (sign < 0 ? -Infinity : Infinity), IsInf: (one) => Math.abs(one) === Infinity }), MaxInt: 9223372036854775807, MinInt: -9223372036854775808, MaxInt64: 9223372036854775807, MinInt64: -9223372036854775808, MaxInt32: 2147483647, MinInt32: -2147483648, Pi: Math.PI, MaxFloat64: Number.MAX_VALUE },
    unicode: all({ IsLetter: letter, IsDigit: digit, IsNumber: digit, IsSpace: (one) => /\s/.test(one), IsUpper: (one) => /\p{Lu}/u.test(one), IsLower: (one) => /\p{Ll}/u.test(one), ToLower: (one) => one.toLowerCase(), ToUpper: (one) => one.toUpperCase(), IsPunct: (one) => /\p{P}/u.test(one) }),
    bits: all({ OnesCount: (one) => [...one.toString(2)].filter((bit) => bit === "1").length, Len: (one) => (one ? one.toString(2).length : 0), TrailingZeros: (one) => (one ? /0*$/.exec(one.toString(2))![0].length : 64) }),
    heap: all({ Init: (heap) => { const size = ask(heap, "Len"); for (let i = (size >> 1) - 1; i >= 0; i -= 1) down(heap, i, size); }, Push: (heap, one) => { ask(heap, "Push", one); up(heap, ask(heap, "Len") - 1); }, Pop: (heap) => { const size = ask(heap, "Len") - 1; if (size < 0) fail("there's nothing left to take"); ask(heap, "Swap", 0, size); down(heap, 0, size); return ask(heap, "Pop"); }, Fix: (heap, i) => { const size = ask(heap, "Len"); down(heap, i, size); up(heap, i); } }),
    fmt: all({ Println: print, Print: print, Printf: (...given) => print(format(...(given as [string]))), Sprintf: format, Sprint: (...given) => given.map(shownGo).join("") }), errors: all({ New: (message) => ({ message }) }),
  };
}

