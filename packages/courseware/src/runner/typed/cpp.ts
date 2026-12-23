/* eslint-disable @typescript-eslint/no-explicit-any -- a syntax tree is as loose as the language it came from */
import { Fn, kinds, written } from "../record";
import { any, bool, char, compare, deepSame, fit, float, int, listOf, long, nothing, pointed, Reader, tokens, words, type Node, type Token, type Ty } from "./reader";
import { asSort, copy, digit, Keyed, letter, linked, lists, ordered, pair, sortOf, Spot, Unique, type Kit, type Order } from "./shelf";

const plain: Record<string, Ty> = { int, short: int, unsigned: long, signed: int, long, size_t: long, int8_t: int, int32_t: int, uint32_t: long, int64_t: long, uint64_t: long, float, double: float, bool, char, void: nothing, auto: any, string: words, string_view: words };
const shelves: Record<string, [string, string?]> = { vector: ["list", "vector"], array: ["list", "array"], deque: ["list", "deque"], stack: ["list", "stack"], queue: ["list", "queue"], priority_queue: ["list", "heap"], list: ["list", "deque"], map: ["map", "sorted"], unordered_map: ["map"], set: ["set", "sorted"], unordered_set: ["set"], pair: ["pair"], tuple: ["pair"], optional: ["optional"], function: ["fn"], greater: ["fn"], less: ["fn"], unique_ptr: ["pointer"], shared_ptr: ["pointer"], initializer_list: ["list", "vector"] };
const helpers = new Set(["static", "inline", "constexpr", "const", "explicit", "virtual", "mutable", "friend", "extern", "register"]);
const isValue = (ty: Ty | undefined) => !!ty && !ty.ref && ["list", "map", "set", "pair", "class", "any", "optional"].includes(ty.n);
const isPlace = (node: Node): boolean => node.type === "Identifier" || node.type === "MemberExpression" || node.type === "Deref" || (node.type === "ParenthesizedExpression" && isPlace(node.expression)) || (node.type === "CallExpression" && node.callee.type === "MemberExpression" && /^(back|front|at|top)$/.test(node.callee.property.name));
/** What's in something before anybody's put anything there. */
export const cppNil = (ty: Ty | undefined, kit: Kit): unknown => nil(ty, kit);
const nil = (ty: Ty | undefined, kit: Kit): unknown => {
  switch (ty?.n) {
    case "int": case "float": return 0; case "bool": return false; case "char": return "\0"; case "text": return "";
    case "list": { const size = ty.size?.value as number | undefined; return asSort(size ? Array.from({ length: size }, () => nil(ty.of?.[0], kit)) : [], ty.sort ?? "vector", ty.sort === "heap" ? upside(ty, kit) : undefined); }
    case "map": return new Keyed([], ty.sort === "sorted" ? compare : undefined); case "set": return new Unique([], ty.sort === "sorted" ? compare : undefined);
    case "pair": return pair(...(ty.of ?? []).map((one) => nil(one, kit))); case "class": return kit.build(ty.name!, []);
    default: return null;
  }
};
/** A priority queue keeps the biggest on top, unless it's told otherwise. */
const upside = (ty: Ty, kit: Kit, fn?: unknown): Order => { const by = ty.of?.[2]; if (fn instanceof Fn) { const order = ordered(kit, fn); return (a, b) => order(b, a); } return by?.name === "greater" ? compare : by?.n === "class" ? (a, b) => { const less = kit.build(by.name!, []); return kit.call((kit as any).reach(less, "operator()"), [b, a]) ? -1 : kit.call((kit as any).reach(less, "operator()"), [a, b]) ? 1 : 0; } : (a, b) => (kit as any).less(b, a); };
const setIn = (text: string, at: number, one: string) => text.slice(0, at) + one + text.slice(at + 1);

export class CppReader extends Reader {
  protected readonly how = { wraps: true, deep: true };
  private classes = new Set<string>();
  private names = new Map<string, Ty>();
  private inClass?: string;
  private back?: Ty;
  constructor(code: string, known?: Map<string, Ty>) { super(code, tokens(code), known); for (const key of this.known.keys()) if (key.startsWith("class ")) this.classes.add(key.slice(6)); }

  read(): Node {
    const body: Node[] = [];
    while (this.now.t !== "end") {
      if (this.eat(";")) continue;
      if (this.is("using")) { this.take(); if (this.is("namespace")) { while (!this.is(";")) this.take(); } else { const id = this.name(); if (this.eat("=")) this.names.set(id.v, this.kind()); else while (!this.is(";")) this.take(); } this.need(";"); continue; }
      if (this.is("typedef")) { this.take(); const ty = this.kind(); this.names.set(this.name().v, ty); this.need(";"); continue; }
      if (this.is("template")) { this.take(); while (!this.eat(">")) this.take(); continue; }
      if (this.is("struct", "class") && this.ahead().t === "name" && ["{", ":"].includes(this.ahead(2).v)) { body.push(this.type()); continue; }
      body.push(this.member(""));
    }
    return { type: "Program", start: 0, end: this.code.length, loc: { start: { line: 1, column: 0 } }, body };
  }

  /* ---------- Kinds ---------- */
  private isKind(one: Token = this.now, i = 0): boolean { if (one.t !== "name") return false; if (one.v === "std" && this.ahead(i + 1).v === "::") return this.isKind(this.ahead(i + 2), i + 2); return one.v in plain || (one.v in shelves && (this.ahead(i + 1).v === "<" || one.v === "greater" || one.v === "less")) || this.classes.has(one.v) || this.names.has(one.v) || helpers.has(one.v) || one.v === "struct"; }
  private kind(): Ty {
    while (helpers.has(this.now.v) || this.is("struct")) this.take();
    if (this.is("std")) { this.take(); this.need("::"); }
    if (this.now.t !== "name") this.wrong("There should be a type here, such as int or string.");
    const name = this.take().v; let ty: Ty;
    if (name in plain) { ty = plain[name]; if (/^(long|unsigned|short|signed)$/.test(name)) while (this.is("long", "int", "unsigned", "char", "short")) { this.take(); } if (name === "long" && this.is("double")) { this.take(); ty = float; } }
    else if (name in shelves) {
      const [n, sort] = shelves[name], of: Ty[] = []; let size: Node | undefined;
      if (this.eat("<")) { while (!this.is(">")) { if (name === "function") { const back = this.kind(); this.need("("); const params: Ty[] = []; while (!this.is(")")) { params.push(this.kind()); if (this.now.t === "name") this.take(); if (!this.eat(",")) break; } this.need(")"); of.push(back); ty = { n: "fn", back, params }; } else if ((this.now.t as string) === "number") size = this.number(this.take()); else if (this.is("decltype")) { this.take(); this.need("("); this.name(); this.need(")"); of.push({ n: "fn", name: "given" }); } else of.push(this.kind()); if (!this.eat(",")) break; } if (!this.eat(">")) this.wrong("This needs a > to close it."); }
      ty = name === "function" ? { n: "fn", back: of[0], params: ty!?.params } : { n, ...(of.length && { of }), ...(sort && { sort }), ...(size && { size }), ...(n === "fn" && { name, back: bool }) };
      if (n === "pointer") ty = { n: "pointer", of };
    } else if (this.names.has(name)) ty = this.names.get(name)!;
    else { if (!this.classes.has(name) && !/^[A-Z]/.test(name)) this.wrong(`This page doesn't know what ${name} is.`); ty = { n: "class", name }; }
    while (helpers.has(this.now.v)) this.take();
    while (this.is("*")) { this.take(); ty = { n: "pointer", of: [ty], name: ty.name }; while (this.is("const")) this.take(); }
    if (this.is("&", "&&")) { this.take(); ty = { ...ty, ref: true }; }
    return ty;
  }
  /** A type with a name after it, which is how everything new starts. */
  private isNew() { if (!this.isKind()) return false; const at = this.at, out = this.attempt(() => { this.kind(); return (this.now.t === "name" && ["=", ";", ":", ",", ")", "[", "(", "{"].includes(this.ahead().v)) || (this.is("[") && this.ahead().t === "name") ? true : undefined; }); this.at = at; return Boolean(out); }

  /* ---------- Classes ---------- */
  private type(): Node {
    const from = this.take(), id = this.name(), name = id.v, parts: Node[] = []; this.classes.add(name); this.known.set(`class ${name}`, any);
    let above: Node | undefined; if (this.eat(":")) { this.eat("public"); const up = this.name(); above = this.make("Identifier", up, { name: up.v }); }
    const outer = this.inClass; this.inClass = name; this.need("{");
    this.enter(() => { while (!this.is("}")) { if (this.now.t === "end") this.wrong("This never ends. It needs a };"); if (this.eat(";")) continue; if (this.is("public", "private", "protected") && this.ahead().v === ":") { this.take(); this.take(); continue; } if (this.is("struct", "class") && this.ahead(2).v === "{") { parts.push(this.type()); continue; } const one = this.member(name); parts.push(...(one.type === "Fields" ? one.all : [one])); } this.take(); });
    this.inClass = outer; this.need(";");
    const members = parts.filter((one) => one.type !== "ClassDeclaration"), builders = members.filter((one) => one.kind === "constructor");
    if (builders.length > 1) { builders[0].value = this.make("Pick", from, { all: builders.map((one) => one.value) }); builders.slice(1).forEach((one) => members.splice(members.indexOf(one), 1)); }
    return this.make("ClassDeclaration", from, { id: this.make("Identifier", id, { name }), superClass: above ?? null, body: this.make("ClassBody", from, { body: members }), inner: parts.filter((one) => one.type === "ClassDeclaration") });
  }
  private member(name: string): Node {
    const from = this.now;
    if (name && this.is("~")) { this.take(); this.name(); this.need("("); this.need(")"); if (this.is("{")) this.block(); return this.make("Fields", from, { all: [] }); }
    while (helpers.has(this.now.v) && this.now.v !== "const") this.take();
    if (name && this.now.v === name && this.ahead().v === "(") { const id = this.take(), value = this.fn(id, nothing, true); return this.make("MethodDefinition", from, { kind: "constructor", key: this.make("Identifier", id, { name: "constructor" }), value }); }
    if (!this.isKind()) this.wrong(this.now.t === "name" ? `This page doesn't know what ${this.now.v} is.` : undefined);
    const base = this.kind();
    if (this.is("operator")) { this.take(); let sign = this.take().v; if (sign === "(") { this.need(")"); sign = "()"; } const id = { ...from, v: `operator${sign}` }; this.known.set(`${name}.${id.v}()`, base); const value = this.fn(id, base); return this.make("MethodDefinition", from, { kind: "method", key: this.make("Identifier", id, { name: id.v }), value }); }
    const id = this.name();
    if (this.is("(") && (this.ahead().v === ")" || this.isKind(this.ahead(), 1))) {
      this.known.set(`${name}.${id.v}()`, base);
      const value = this.fn(id, base);
      if (value.body.type === "Later") return this.make("Fields", from, { all: [] });
      return name ? this.make("MethodDefinition", from, { kind: "method", key: this.make("Identifier", id, { name: id.v }), value }) : { ...value, type: "FunctionDeclaration" };
    }
    const all: Node[] = []; let at = id, ty = base;
    for (;;) {
      ty = this.sized(base); this.known.set(`${name}.${at.v}`, ty); this.hold(at.v, ty);
      const value = this.filled(ty, at);
      all.push(this.make("PropertyDefinition", at, { ty, key: this.make("Identifier", at, { name: at.v }), value, static: false, computed: false }));
      if (!this.eat(",")) break; if (this.eat("*")) { /* the same pointer again */ } at = this.name();
    }
    this.need(";");
    if (!name) return this.make("VariableDeclaration", from, { kind: "let", declarations: all.map((one) => ({ ...one, type: "VariableDeclarator", id: one.key, init: one.value })) });
    return this.make("Fields", from, { all });
  }
  private sized(base: Ty): Ty { const sizes: Node[] = []; while (this.is("[")) { this.take(); sizes.push(this.is("]") ? this.make("Literal", this.now, { value: 0, ty: int }) : this.expression()); this.need("]"); } return sizes.reduceRight<Ty>((ty, size) => ({ ...listOf(ty, "array"), size }), base); }
  private fn(id: Token, back: Ty, builds = false): Node {
    this.need("(");
    return this.enter(() => {
      const params = this.params(); while (this.is("const", "override", "noexcept")) this.take();
      const outer = this.back; this.back = back; const first: Node[] = [];
      if (builds && this.eat(":")) do { const field = this.name(), ty = this.known.get(`${this.inClass}.${field.v}`), curly = this.is("{"); this.take(); const value = this.is(")", "}") ? undefined : this.expression(); this.need(curly ? "}" : ")"); const self = this.make("MemberExpression", field, { object: this.make("ThisExpression", field), property: this.make("Identifier", field, { name: field.v }), computed: false, ty }); first.push(this.make("Assign", field, { to: self, value: value ? this.handed(ty, value) : this.native(field, [], ty, (_, kit) => nil(ty, kit)) })); } while (this.eat(","));
      const body = this.eat(";") ? this.make("Later", id) : this.block(); if (first.length && body.type === "BlockStatement") body.body.unshift(...first);
      this.back = outer;
      return this.make("FunctionExpression", { start: id.start, line: id.line, column: id.column }, { id: this.make("Identifier", id, { name: id.v }), params, body });
    });
  }
  private params(): Node[] {
    const params: Node[] = [];
    while (!this.is(")")) {
      const ty = this.kind(), one = this.now.t === "name" ? this.take() : { ...this.now, v: `_${params.length}` }, whole = this.sized(ty), shared = whole !== ty || ty.ref; this.hold(one.v, whole);
      const left = this.make("Identifier", one, { name: one.v, ty: whole, ...(ty.ref && { shares: true }), ...(!shared && isValue(ty) && { copies: copy }) });
      params.push(this.eat("=") ? this.make("AssignmentPattern", one, { left, right: this.given(ty) }) : left); if (!this.eat(",")) break;
    }
    this.need(")"); return params;
  }

  /* ---------- Statements ---------- */
  private block(): Node { const from = this.need("{"); return this.enter(() => { const body: Node[] = []; while (!this.is("}")) { if (this.now.t === "end") this.wrong("Something never ends here. It needs a }"); body.push(this.statement()); } this.take(); return this.make("BlockStatement", from, { body }); }); }
  private statement(): Node {
    const from = this.now;
    if (this.is("{")) return this.block();
    if (this.eat(";")) return this.make("EmptyStatement", from);
    if (this.is("struct") && this.ahead(2).v === "{") return this.type();
    if (this.now.t === "name") switch (this.now.v) {
      case "using": this.take(); if (this.now.t === "name" && this.ahead().v === "=") { const id = this.take(); this.take(); this.names.set(id.v, this.kind()); this.need(";"); } else while (!this.eat(";")) this.take(); return this.make("EmptyStatement", from);
      case "if": return this.enter(() => {
        this.take(); this.eat("constexpr"); this.need("("); let before: Node | undefined;
        if (this.isNew()) { before = this.fresh(); if (!this.is(";")) { const [one] = before.declarations as Node[]; this.need(")"); const test = this.truth({ ...one.id }); const inner = this.make("IfStatement", from, { test, consequent: this.statement(), alternate: this.eat("else") ? this.statement() : null }); return this.make("BlockStatement", from, { body: [before, inner] }); } this.take(); }
        const test = this.truth(this.expression()); this.need(")"); const consequent = this.statement(), alternate = this.eat("else") ? this.statement() : null, made = this.make("IfStatement", from, { test, consequent, alternate });
        return before ? this.make("BlockStatement", from, { body: [before, made] }) : made;
      });
      case "while": { this.take(); this.need("("); const test = this.truth(this.several()); this.need(")"); return this.make("WhileStatement", from, { test, body: this.statement() }); }
      case "do": { this.take(); const body = this.statement(); if (!this.eat("while")) this.wrong("do needs a while after it."); this.need("("); const test = this.truth(this.expression()); this.need(")"); this.need(";"); return this.make("DoWhileStatement", from, { test, body }); }
      case "for": return this.enter(() => {
        this.take(); this.need("(");
        if (this.isNew()) {
          const at = this.at, ty = this.kind();
          const pattern = this.is("[") ? this.parts() : [this.name()];
          if (this.eat(":")) {
            const right = this.is("{") ? this.given(listOf(any, "vector")) : this.expression(), element = right.ty?.n === "text" ? char : right.ty?.n === "map" ? { n: "pair", of: right.ty.of } as Ty : right.ty?.of?.[0], one: Ty | undefined = ty.n === "any" ? element && { ...element, ref: ty.ref } : ty; this.need(")");
            const left = this.target(pattern, one, at !== this.at && this.list[this.at - 1] !== undefined && this.code.slice(from.start, right.start).includes("["));
            return this.make("ForOfStatement", from, { left: this.make("VariableDeclaration", pattern[0], { kind: "let", declarations: [{ type: "VariableDeclarator", id: left }] }), right, shares: Boolean(ty.ref), copies: !ty.ref && isValue(one ?? any) ? copy : undefined, body: this.statement() });
          }
          this.at = at;
        }
        const init = this.is(";") ? null : this.isNew() ? this.fresh() : this.several(); this.need(";");
        const test = this.is(";") ? null : this.truth(this.expression()); this.need(";");
        const update = this.is(")") ? null : this.several(); this.need(")");
        return this.make("ForStatement", from, { init, test, update, body: this.statement() });
      });
      case "return": { this.take(); const argument = this.is(";") ? null : this.handed(this.back, this.given(this.back)); this.need(";"); return this.make("ReturnStatement", from, { argument }); }
      case "break": case "continue": this.take(); this.need(";"); return this.make(from.v === "break" ? "BreakStatement" : "ContinueStatement", from, { label: null });
      case "throw": { this.take(); const argument = this.expression(); this.need(";"); return this.make("ThrowStatement", from, { argument }); }
      case "delete": { this.take(); if (this.eat("[")) this.need("]"); this.expression(); this.need(";"); return this.make("EmptyStatement", from); }
      case "switch": return this.choose();
      case "try": this.wrong("This page can't step through try yet.");
      case "goto": this.wrong("This page can't step through goto.");
    }
    if (this.is("cout", "cerr") || (this.is("std") && /^c(out|err)$/.test(this.ahead(2).v))) return this.print();
    if (this.isNew()) { const made = this.fresh(); this.need(";"); return made; }
    const expression = this.several(); this.need(";"); return this.make("ExpressionStatement", from, { expression });
  }
  private print(): Node { const from = this.now, all: Node[] = []; while (!this.is("<<")) this.take(); while (this.eat("<<")) { if (this.is("std") && this.ahead(2).v === "endl") this.at += 2; if (this.is("endl")) { const one = this.take(); all.push(this.make("Literal", one, { value: "\n", ty: words })); } else all.push(this.binary(9)); } this.need(";"); return this.make("ExpressionStatement", from, { expression: this.native(from, all, undefined, (parts, kit: Kit) => { const text = parts.map((one) => (typeof one === "object" ? written(one) : typeof one === "boolean" ? Number(one) : one)).join("").replace(/\n$/, ""); if (kit.recorder.printed.length < 200) kit.recorder.printed.push(text); }, { does: "print" }) }); }
  private choose(): Node {
    const from = this.take(); this.need("("); const discriminant = this.expression(), cases: Node[] = []; this.need(")"); this.need("{");
    return this.enter(() => { while (!this.eat("}")) { const at = this.now; let test: Node | null = null; if (!this.eat("default")) { if (!this.eat("case")) this.wrong(); test = this.expression(); } this.need(":"); const consequent: Node[] = []; while (!this.is("case", "default", "}")) consequent.push(this.statement()); cases.push(this.make("SwitchCase", at, { test, consequent })); } return this.make("SwitchStatement", from, { discriminant, cases }); });
  }
  private several(): Node { const all = [this.expression()]; while (this.eat(",")) all.push(this.expression()); return all.length === 1 ? all[0] : this.make("SequenceExpression", all[0], { expressions: all, ty: all.at(-1)!.ty }); }
  private parts(): Token[] { this.need("["); const all = [this.name()]; while (this.eat(",")) all.push(this.name()); this.need("]"); return all; }
  private target(names: readonly Token[], ty: Ty | undefined, taken: boolean): Node {
    if (!taken) { const [one] = names; this.hold(one.v, ty ?? any); return this.make("Identifier", one, { name: one.v, ty: ty ?? any, ...(ty?.ref && { shares: true }) }); }
    const fields = ty?.n === "class" ? [...this.known].flatMap(([key, one]) => (key.startsWith(`${ty.name}.`) && !key.endsWith("()") ? [one] : [])) : ty?.of;
    names.forEach((one, i) => this.hold(one.v, fields?.[i] ?? any));
    return this.make("ArrayPattern", names[0], { elements: names.map((one, i) => this.make("Identifier", one, { name: one.v, ty: fields?.[i], ...(ty?.ref && { shares: true }) })), shares: Boolean(ty?.ref) });
  }
  private fresh(): Node {
    const from = this.now, base = this.kind(), declarations: Node[] = [];
    if (this.is("[")) {
      const names = this.parts(); let init: Node; if (this.eat("=")) init = this.expression(); else { const curly = this.is("{"); this.take(); init = this.expression(); this.need(curly ? "}" : ")"); }
      const id = this.target(names, init.ty && { ...init.ty, ref: base.ref }, true);
      return this.make("VariableDeclaration", from, { kind: "let", declarations: [this.make("VariableDeclarator", from, { id, init: base.ref ? init : this.handed(init.ty ?? any, init) })] });
    }
    do {
      let one: Ty = base; while (this.is("*", "&")) { const sign = this.take().v; one = sign === "*" ? { n: "pointer", of: [one], name: one.name } : { ...one, ref: true }; }
      const id = this.name(); let ty = this.sized(one); if (ty.n === "fn") this.hold(id.v, ty);
      const init = this.filled(ty, id, true); if (ty.n === "any" && init?.ty) ty = { ...init.ty, ref: ty.ref };
      this.hold(id.v, ty);
      declarations.push(this.make("VariableDeclarator", id, { id: this.make("Identifier", id, { name: id.v, ty, ...(one.ref && { shares: true }) }), init, ...(one.ref && init && { shares: true }) }));
    } while (this.eat(","));
    return this.make("VariableDeclaration", from, { kind: "let", declarations });
  }
  /** What a new thing starts with: `= x`, `(n, 0)`, `{1, 2}`, or nothing much. */
  private filled(ty: Ty, id: Token, local = false): Node {
    if (this.eat("=")) { const value = this.given(ty); return ty.ref ? value : this.handed(ty, value); }
    if (this.is("(")) { const from = this.now, given = this.args(); return this.built(from, ty, given); }
    if (this.is("{")) return this.given(ty);
    if (ty.n === "list" && ty.size) { const sizes: Node[] = []; let one: Ty | undefined = ty; while (one?.size) { sizes.push(one.size); one = one.of?.[0]; } const last = one; return this.make("Native", id, { args: sizes, ty, run: (all: number[], kit: Kit) => { const fill = (i: number): unknown[] => Array.from({ length: lists(kit).room(all[i]) }, () => (i + 1 < all.length ? fill(i + 1) : nil(last, kit))); return fill(0); } }); }
    return this.native(id, [], ty, (_, kit) => { const one = nil(ty, kit); return one === null && local && ty.n === "pointer" ? undefined : one; }, { empty: true });
  }
  /** `vector<int> v(n, 0)` and friends. */
  private built(from: Token | Node, ty: Ty, given: readonly Node[]): Node {
    if (ty.n === "class") return this.make("NewExpression", from as any, { callee: this.make("Identifier", from as any, { name: ty.name }), arguments: given, ty, plain: true });
    if (["int", "float", "char", "bool", "pointer", "any"].includes(ty.n)) return this.native(from, [given[0]], ty, ([one]) => fit(ty, one, given[0].ty));
    return this.make("Native", from as any, { args: given, ty, run: (all: any[], kit: Kit) => {
      const [first, second] = all, on = lists(kit), range = first instanceof Spot && second instanceof Spot ? between(first, second) : undefined; if (range) kit.recorder.looks += range.length;
      switch (ty.n) {
        case "text": return range ? range.join("") : typeof first === "number" ? String(second).repeat(on.room(first)) : typeof second === "number" ? String(first).slice(second, all[2] === undefined ? undefined : second + all[2]) : String(first ?? "");
        case "list": { if (ty.sort === "heap") { const heap: unknown[] = asSort([], "heap", upside(ty, kit, all.find((one) => one instanceof Fn && !(one instanceof Spot)))); for (const one of range ?? []) on.push(heap, one); return heap; } if (range) return asSort(range.map(copy), ty.sort ?? "vector"); if (Array.isArray(first)) return asSort(copy(first), ty.sort ?? "vector"); return asSort(Array.from({ length: on.room(first ?? 0) }, () => (all.length > 1 ? copy(second) : nil(ty.of?.[0], kit))), ty.sort ?? "vector"); }
        case "map": return new Keyed(range as any ?? first ?? [], ty.sort === "sorted" ? (all.at(-1) instanceof Fn && !(all.at(-1) instanceof Spot) ? ordered(kit, all.at(-1)) : compare) : undefined);
        case "set": return new Unique(range ?? (first instanceof Fn ? [] : first) ?? [], ty.sort === "sorted" ? (all.at(-1) instanceof Fn && !(all.at(-1) instanceof Spot) ? ordered(kit, all.at(-1)) : compare) : undefined);
        case "pair": return pair(...all.map((one, i) => fit(ty.of?.[i], copy(one))));
        case "optional": return all.length ? asSort([first], "optional") : asSort([], "optional");
        case "fn": return first ?? new Fn(ty.name ?? "fn", ([a, b]) => (ty.name === "greater" ? compare(a, b) > 0 : compare(a, b) < 0));
        default: return kit.fail("this page can't make one of those yet");
      }
    } });
  }
  /** A value on its way somewhere. `{…}` becomes whatever's wanted there. */
  private given(ty: Ty | undefined): Node {
    if (!this.is("{")) return this.fitted(ty?.n === "any" ? undefined : ty, this.expression());
    const from = this.take(), all: Node[] = [], fields = ty?.n === "class" ? [...this.known].flatMap(([key, one]) => (key.startsWith(`${ty.name}.`) && !key.endsWith("()") ? [one] : [])) : undefined;
    while (!this.is("}")) { const inner = ty?.n === "map" ? { n: "pair", of: ty.of } as Ty : fields ? fields[all.length] : ty?.n === "pair" ? ty.of?.[all.length] : ty?.of?.[0]; all.push(this.handed(inner, this.given(inner))); if (!this.eat(",")) break; } this.need("}");
    if (ty?.n === "class") return this.make("NewExpression", from, { callee: this.make("Identifier", from, { name: ty.name }), arguments: all, ty, plain: true });
    if (!all.length && ty && ty.n !== "any") return this.native(from, [], ty, (_, kit) => nil({ ...ty, ref: undefined }, kit));
    if (ty && ["int", "float", "char", "bool", "text", "pointer"].includes(ty.n)) return all[0];
    return this.make("Native", from, { args: all, ty: ty ?? listOf(all[0]?.ty ?? any, "vector"), run: (parts: any[], kit: Kit) => (ty?.n === "map" ? new Keyed(parts as any, ty.sort === "sorted" ? compare : undefined) : ty?.n === "set" ? new Unique(parts, ty.sort === "sorted" ? compare : undefined) : ty?.n === "pair" ? pair(...parts) : ty?.n === "optional" ? asSort(parts, "optional") : ty?.sort === "heap" ? parts.reduce((heap: unknown[], one) => { lists(kit).push(heap, one); return heap; }, asSort([], "heap", upside(ty, kit))) : asSort(parts, ty?.sort ?? "braces")) });
  }
  /** Going somewhere that keeps its own copy. */
  private handed(ty: Ty | undefined, value: Node): Node { const to = ty?.n === "any" ? value.ty ?? any : ty, one = to?.n === "optional" && value.ty?.n !== "optional" ? this.native(value, [value], to, ([inner]) => (inner === null || sortOf(inner) === "optional" ? inner ?? asSort([], "optional") : asSort([copy(inner)], "optional"))) : this.fitted(to, value); return isValue(to) && isPlace(value) ? this.native(one, [one], one.ty, ([inner]) => copy(inner)) : one; }
  private truth(node: Node): Node { return node.ty?.n === "int" || node.ty?.n === "pointer" || node.ty?.n === "optional" || node.ty?.n === "float" ? this.native(node, [node], bool, ([one]) => (sortOf(one) === "optional" ? one.length > 0 : Boolean(one)), { same: true }) : node; }

  /* ---------- Working things out ---------- */
  private expression(): Node {
    const left = this.binary();
    if (this.is("?")) { this.take(); const consequent = this.expression(); this.need(":"); const alternate = this.expression(); return this.make("ConditionalExpression", left, { test: this.truth(left), consequent, alternate, ty: alternate.ty?.n === "float" || consequent.ty === undefined ? alternate.ty : consequent.ty }); }
    if (this.now.t === "sign" && /^([-+*/%&|^]|<<|>>)?=$/.test(this.now.v)) {
      const sign = this.take().v, right = sign === "=" ? this.handed(left.ty, this.given(left.ty)) : this.expression();
      if (left.type === "MemberExpression" && left.computed && left.object.ty?.n === "text") { const { object, property } = left; return this.make("AssignmentExpression", left, { operator: "=", ty: char, shown: left, left: object, right: this.native(right, [object, property, right], words, ([text, at, one], kit) => { lists(kit).within(text, at); return setIn(text, at, fit(char, sign === "=" ? one : one) as string); }) }); }
      return this.assign(left, sign, right);
    }
    return left;
  }
  protected joined(sign: string, left: Node, right: Node): Node {
    if (sign === "&&" || sign === "||") return super.joined(sign, this.truth(left), this.truth(right));
    const own = left.ty?.n === "class" ? this.known.get(`${left.ty.name}.operator${sign}()`) : undefined;
    if (own) return this.native(left, [left, right], own, ([a, b], kit) => kit.method(a, `operator${sign}`, [b]));
    return super.joined(sign, left, right);
  }
  protected unary(): Node {
    const from = this.now;
    if (this.is("++", "--")) { const sign = this.take().v; return this.bump(this.unary(), sign, true, from); }
    if (this.is("!") || this.is("not")) { this.take(); const argument = this.truth(this.unary()); return this.make("UnaryExpression", from, { operator: "!", prefix: true, argument, ty: bool }); }
    if (this.is("-", "+", "~")) { const sign = this.take().v, argument = this.unary(); if (sign === "-" && argument.type === "Literal" && typeof argument.value === "number") return { ...argument, start: from.start, value: -argument.value }; return this.make("UnaryExpression", from, { operator: sign, prefix: true, argument, ty: argument.ty?.n === "char" ? int : argument.ty }); }
    if (this.is("*")) { this.take(); const inner = this.unary(); return this.make("Deref", from, { object: inner, ty: inner.ty?.of?.[0], end: inner.end }); }
    if (this.is("&")) { this.take(); const inner = this.unary(); return this.native(from, [inner], { n: "pointer", of: [inner.ty ?? any], name: inner.ty?.name }, ([one], kit) => { if (typeof one !== "object" || one === null) kit.fail("this page can only point at things like nodes and lists, not at a single number"); pointed.add(one); return one; }); }
    if (this.is("(") && this.isKind(this.ahead(), 1)) { const cast = this.attempt(() => { this.take(); const ty = this.kind(); return this.eat(")") ? { ty } : undefined; }); if (cast) return this.cast(from, cast.ty, this.unary()); }
    return this.after(this.first());
  }
  private cast(from: Token, ty: Ty, inner: Node) { return this.native(from, [inner], ty.n === "any" ? inner.ty : ty, ([one]) => fit(ty, one, ty.n === "int" ? float : inner.ty)); }
  private first(): Node {
    if (this.is("std") && this.ahead().v === "::") this.at += 2;
    const from = this.now;
    if (this.is("[")) return this.lambda();
    if (this.is("{")) return this.given(undefined);
    if (this.isKind()) {
      const ty = this.kind();
      if (this.is("(")) { const given = this.args(); return given.length === 1 && ["int", "float", "char", "bool"].includes(ty.n) ? this.cast(from, ty, given[0]) : given.length || ty.n === "class" ? this.built(from, ty, given) : this.native(from, [], ty, (_, kit) => (ty.n === "fn" ? new Fn(ty.name ?? "fn", ([a, b]) => (ty.name === "greater" ? compare(a, b) > 0 : compare(a, b) < 0)) : nil(ty, kit))); }
      if (this.is("{")) return { ...this.given(ty), start: from.start };
      if (this.eat("::")) { const id = this.name(); return id.v === "npos" ? this.make("Literal", from, { value: -1, ty: long }) : this.wrong(); }
      this.wrong();
    }
    this.take();
    if (from.t === "number") return this.number(from);
    if (from.t === "text") return this.make("Literal", from, { value: from.v, ty: words });
    if (from.t === "letter") return this.make("Literal", from, { value: from.v, ty: char });
    if (from.t === "sign" && from.v === "(") { const expression = this.several(); this.need(")"); return this.make("ParenthesizedExpression", from, { expression, ty: expression.ty }); }
    if (from.t !== "name") { this.at -= 1; this.wrong(); }
    switch (from.v) {
      case "true": case "false": return this.make("Literal", from, { value: from.v === "true", ty: bool });
      case "nullptr": case "NULL": return this.make("Literal", from, { value: null }); case "nullopt": return this.native(from, [], { n: "optional" }, () => asSort([], "optional"));
      case "this": return this.make("ThisExpression", from, { ty: { n: "pointer", of: [{ n: "class", name: this.inClass }], name: this.inClass } });
      case "INT_MAX": return this.make("Literal", from, { value: 2147483647, ty: int }); case "INT_MIN": return this.make("Literal", from, { value: -2147483648, ty: int }); case "LLONG_MAX": case "LONG_MAX": return this.make("Literal", from, { value: 9223372036854775807, ty: long }); case "LLONG_MIN": case "LONG_MIN": return this.make("Literal", from, { value: -9223372036854775808, ty: long });
      case "new": { const ty = this.kind(), given = this.is("(") ? this.args() : this.is("{") ? this.given({ n: "list", of: [any], sort: "vector" }).args as Node[] : []; if (this.is("[")) this.wrong("Use a vector here. This page can't step through new with [ ]."); return this.native(from, [this.make("NewExpression", from, { callee: this.make("Identifier", from, { name: ty.name }), arguments: given, ty, plain: true })], { n: "pointer", of: [ty], name: ty.name }, ([one]) => { pointed.add(one); return one; }); }
      case "make_unique": case "make_shared": { this.need("<"); const ty = this.kind(); this.need(">"); const given = this.args(); return this.native(from, [this.make("NewExpression", from, { callee: this.make("Identifier", from, { name: ty.name }), arguments: given, ty, plain: true })], { n: "pointer", of: [ty], name: ty.name }, ([one]) => { pointed.add(one); return one; }); }
      case "static_cast": case "reinterpret_cast": case "const_cast": case "dynamic_cast": { this.need("<"); const ty = this.kind(); this.need(">"); this.need("("); const inner = this.expression(); this.need(")"); return this.cast(from, ty, inner); }
      case "sizeof": this.wrong("This page can't work out sizeof.");
      case "numeric_limits": { this.need("<"); const ty = this.kind(); this.need(">"); this.need("::"); const which = this.name().v; this.args(); const most = ty.n === "float" ? (which === "infinity" ? Infinity : Number.MAX_VALUE) : ty.wide ? 9223372036854775807 : 2147483647; return this.make("Literal", from, { value: which === "min" && ty.n !== "float" ? (ty.wide ? -9223372036854775808 : -2147483648) : which === "lowest" ? -most : most, ty }); }
      case "get": { if (!this.is("<")) break; this.take(); const at = Number(this.take().v); this.need(">"); const [one] = this.args(); return this.make("MemberExpression", from, { object: one, property: this.make("Literal", from, { value: at }), computed: true, ty: one.ty?.of?.[at] }); }
      case "swap": { const [a, b] = this.args(); return this.make("AssignmentExpression", from, { operator: "=", left: this.make("ArrayPattern", from, { elements: [a, b] }), right: this.make("ArrayExpression", from, { elements: [b, a] }) }); }
    }
    if (this.is("(")) {
      const wanted = this.known.get(`${this.inClass ?? ""}.${from.v}()`) ?? this.known.get(`.${from.v}()`), callee = this.make("Identifier", from, { name: from.v, ty: this.heldBy(from.v) }), given = this.args(), ty = wanted ?? this.heldBy(from.v)?.back ?? made(from.v, given);
      if (!wanted && /^(sort|stable_sort|reverse)$/.test(from.v) && given[0]?.type === "CallExpression" && given[0].callee.object?.ty?.n === "text") { const text = given[0].callee.object as Node, order = given[2]; return this.make("AssignmentExpression", from, { operator: "=", shown: text, left: text, right: this.native(from, [text, ...(order ? [order] : [])], words, ([one, by], kit) => { kit.recorder.looks += one.length; const all = [...one]; return (from.v === "reverse" ? all.reverse() : all.sort(by ? ordered(kit, by) : compare)).join(""); }) }); }
      return this.make("CallExpression", from, { callee, arguments: given, ty: ty === nothing ? undefined : ty });
    }
    return this.make("Identifier", from, { name: from.v, ty: this.heldBy(from.v) ?? this.known.get(`${this.inClass}.${from.v}`) });
  }
  private lambda(): Node {
    const from = this.need("["); while (!this.eat("]")) this.take();
    return this.enter(() => {
      const params = this.is("(") ? (this.take(), this.params()) : []; this.eat("mutable"); let back: Ty | undefined; if (this.eat("->")) back = this.kind();
      const outer = this.back; this.back = back; const body = this.block(); this.back = outer;
      return this.make("ArrowFunctionExpression", from, { params, body, ty: { n: "fn", back: back ?? returned(body) } });
    });
  }
  private args(): Node[] { this.need("("); const all: Node[] = []; while (!this.is(")")) { all.push(this.given(undefined)); if (!this.eat(",")) break; } this.need(")"); return all; }
  private argsFor(ty: Ty | undefined, all = true): Node[] { this.need("("); const given: Node[] = []; while (!this.is(")")) { given.push(this.is("{") ? this.given(ty) : all ? this.handed(ty?.n === "any" ? undefined : ty, this.expression()) : this.expression()); if (!this.eat(",")) break; } this.need(")"); return given; }
  private after(start: Node): Node {
    let left = start;
    for (;;) {
      if (this.is("[")) { this.take(); const property = this.given(left.ty?.n === "map" ? left.ty.of?.[0] : int); this.need("]"); const { ty } = left, inner = ty?.n === "text" ? char : ty?.n === "map" ? ty.of?.[1] : ty?.of?.[0]; left = this.make("MemberExpression", left, { object: left, property, computed: true, ty: inner, ...(ty?.n === "map" && { zero: (kit: Kit) => nil(inner, kit), plants: true }) }); continue; }
      if (this.is("++", "--")) { const sign = this.take().v; left = this.bump(left, sign, false, left); continue; }
      if (this.is("(")) { const back = left.ty?.back; left = this.make("CallExpression", left, { callee: left, arguments: this.args(), ty: back }); continue; }
      if (!this.is(".", "->")) return left;
      const arrow = this.take().v === "->", id = this.name(), of = left, inner = arrow ? (of.ty?.n === "pointer" ? of.ty.of?.[0] : of.ty?.of?.[0]) : of.ty;
      const property = this.make("Identifier", id, { name: id.v }), callee = this.make("MemberExpression", of, { object: of, property, computed: false });
      if (!this.is("(")) { callee.ty = id.v === "first" ? inner?.of?.[0] : id.v === "second" ? inner?.of?.[1] : this.known.get(`${inner?.name}.${id.v}`); left = callee; continue; }
      const element = inner?.n === "map" ? ({ n: "pair", of: inner.of } as Ty) : inner?.of?.[0];
      if (inner?.n === "text" && /^(push_back|pop_back|append|insert|erase|clear|resize)$/.test(id.v)) { const given = this.args(); left = this.make("AssignmentExpression", of, { operator: "=", ty: words, shown: of, left: of, right: this.native(of, [of, ...given], words, ([text, ...rest], kit) => grow(text, id.v, rest, kit)) }); continue; }
      const given = /^(push_back|push|push_front|insert|emplace_back|assign|resize)$/.test(id.v) && !(id.v === "insert" && inner?.n === "list") ? this.argsFor(id.v === "assign" || id.v === "resize" ? undefined : element) : /^emplace/.test(id.v) ? this.args() : /^(count|find|contains|erase|at)$/.test(id.v) && inner?.n !== "list" ? this.argsFor(inner?.of?.[0], false) : this.args();
      if (/^emplace(_back|_front)?$/.test(id.v) && (given.length > 1 || element?.n === "class") && element && (element.n === "pair" || element.n === "class")) { const one = this.built(id, element, given.splice(0)); given.push(one); property.name = id.v; }
      left = this.make("CallExpression", of, { callee, arguments: given, ty: gives(inner, id.v) ?? this.known.get(`${inner?.name}.${id.v}()`) });
    }
  }
}
const returned = (body: Node): Ty | undefined => { for (const one of (body.body ?? []) as Node[]) { if (one.type === "ReturnStatement") return one.argument?.ty; } return undefined; };
const between = (from: Spot, to: Spot) => Array.from({ length: Math.max(0, to.at - from.at) }, (_, i) => from.shifted(i).key);
function grow(text: string, how: string, [a, b]: any[], kit: Kit): string {
  kit.recorder.looks += 1;
  switch (how) { case "push_back": case "append": return lists(kit).room(text.length + 1) ? text + (typeof b === "string" ? b.repeat(a) : a) : text; case "pop_back": return text ? text.slice(0, -1) : kit.fail("there's nothing left to take off"); case "clear": return ""; case "resize": return text.slice(0, a).padEnd(a, b ?? "\0"); case "erase": return a instanceof Spot ? text.slice(0, a.at) + text.slice(b instanceof Spot ? b.at : a.at + 1) : text.slice(0, a) + (b === undefined ? "" : text.slice(a + b)); case "insert": return a instanceof Spot ? text.slice(0, a.at) + b + text.slice(a.at) : text.slice(0, a) + b + text.slice(a); default: return text; }
}
/** What comes back from something the language comes with. */
function gives(ty: Ty | undefined, name: string): Ty | undefined {
  if (!ty) return undefined;
  if (/^(size|length|count|find_first_of)$/.test(name)) return long; if (/^(empty|contains|has_value|starts_with|ends_with)$/.test(name)) return bool;
  if (/^(begin|end|rbegin|rend|cbegin|cend)$/.test(name)) return { n: "spot", of: [ty.n === "text" ? char : ty.n === "map" ? { n: "pair", of: ty.of } : ty.of?.[0] ?? any] };
  if (ty.n === "text") return /^(back|front|at)$/.test(name) ? char : /^r?find$/.test(name) ? long : name === "compare" ? int : words;
  if (/^(find|lower_bound|upper_bound|erase)$/.test(name)) return { n: "spot", of: [ty.n === "map" ? { n: "pair", of: ty.of } : ty.of?.[0] ?? any] };
  if (ty.n === "map") return name === "at" ? ty.of?.[1] : name === "insert" || name === "emplace" ? { n: "pair", of: [{ n: "spot", of: [{ n: "pair", of: ty.of }] }, bool] } : undefined;
  if (ty.n === "set" && (name === "insert" || name === "emplace")) return { n: "pair", of: [{ n: "spot", of: ty.of }, bool] };
  if (/^(back|front|at|top|value|value_or)$/.test(name)) return ty.of?.[0];
  return ty.n === "fn" ? ty.back : undefined;
}
function made(name: string, given: readonly Node[]): Ty | undefined {
  const first = given[0]?.ty;
  switch (name) {
    case "max": case "min": case "abs": return first?.n === "list" ? first.of?.[0] : given.find((one) => one.ty?.n === "float")?.ty ?? given.find((one) => one.ty?.wide)?.ty ?? first; case "sqrt": case "pow": case "floor": case "ceil": case "round": case "log": case "log2": return float; case "to_string": return words; case "stoi": case "popcount": case "__builtin_popcount": case "gcd": return int; case "stoll": return long;
    case "tolower": case "toupper": return int; case "isalnum": case "isalpha": case "isdigit": case "isspace": case "isupper": case "islower": return bool; case "make_pair": case "make_tuple": return { n: "pair", of: given.map((one) => one.ty ?? any) }; case "accumulate": return given[2]?.ty; case "move": return first;
    case "max_element": case "min_element": case "lower_bound": case "upper_bound": case "find": case "unique": case "remove": case "next": case "prev": case "find_if": return first; case "count": case "count_if": case "distance": return long; case "binary_search": case "any_of": case "all_of": case "is_sorted": return bool;
    default: return undefined;
  }
}

/* ---------- What C++ comes with ---------- */
export function spotIn(self: any, at: number, back = false): Spot { const keys = self instanceof Map || self instanceof Set ? [...self.keys()] : self; return new Spot(self, keys, at, back); }
const endOf = (self: any) => (self instanceof Map || self instanceof Set ? self.size : self.length);
export function cppMember(self: any, name: string, kit: Kit): { value: unknown } | undefined {
  const { recorder, fail } = kit, on = lists(kit), fn = (run: (...given: any[]) => unknown) => ({ value: new Fn(name, (given) => run(...given)) }), key = (one: unknown) => recorder.value(one);
  if (self instanceof Spot) { if (self.at < 0 || self.at >= self.keys.length) return fail("this is past the end, so there's nothing there to read"); const one = self.key as any; return cppMember(one, name, kit) ?? (typeof one === "object" && one ? { value: (kit as any).reach(one, name) } : undefined); }
  const link = typeof self === "object" && self ? linked.get(self) : undefined;
  if (link) return name === "first" ? { value: link.key } : name === "second" ? { value: link.map.get(link.key) } : undefined;
  if (Array.isArray(self) && kinds.get(self) === "tuple") return name === "first" ? { value: self[0] } : name === "second" ? { value: self[1] } : undefined;
  if (typeof self === "string" || Array.isArray(self) || self instanceof Map || self instanceof Set) switch (name) {
    case "size": case "length": return fn(() => endOf(self)); case "empty": return fn(() => !endOf(self)); case "begin": case "cbegin": return fn(() => spotIn(self, 0)); case "end": case "cend": return fn(() => spotIn(self, endOf(self))); case "rbegin": return fn(() => spotIn(self, 0, true)); case "rend": return fn(() => spotIn(self, endOf(self), true)); case "reserve": case "shrink_to_fit": return fn(() => undefined);
  }
  if (typeof self === "string") switch (name) {
    case "substr": return fn((from, size) => { if (from < 0 || from > self.length) fail(`"${self}" can't be cut from ${from}`); const out = self.slice(from, size === undefined || size < 0 ? undefined : from + size); recorder.looks += out.length; return out; }); case "find": return fn((one, from) => self.indexOf(one, from)); case "rfind": return fn((one, from) => self.lastIndexOf(one, from)); case "back": return fn(() => (self ? self.at(-1) : fail("there's nothing in it"))); case "front": return fn(() => (self ? self[0] : fail("there's nothing in it"))); case "at": return fn((i) => { recorder.look(self, on.within(self, i)); return self[i]; });
    case "compare": return fn((...given) => (given.length > 1 ? compare(self.slice(given[0], given[0] + given[1]), given[2]) : compare(self, given[0]))); case "starts_with": return fn((one) => self.startsWith(one)); case "ends_with": return fn((one) => self.endsWith(one)); case "c_str": case "str": return fn(() => self);
  }
  if (self instanceof Map || self instanceof Set) {
    const all = self as any, near = (one: unknown, past: boolean) => { const keys = [...all.keys()]; recorder.looks += Math.ceil(Math.log2(keys.length + 1)); const i = keys.findIndex((other) => { const way = (all.order ?? compare)(other, one); return past ? way > 0 : way >= 0; }); return spotIn(self, i < 0 ? keys.length : i); };
    const remove = (one: any) => { const what = one instanceof Spot ? (one.keys[one.real]) : one, had = all.delete(what); recorder.move(self, key(what)); return one instanceof Spot ? spotIn(self, one.at) : Number(had); };
    switch (name) {
      case "count": return fn((one) => { recorder.look(self, key(one)); return Number(all.has(one)); }); case "contains": return fn((one) => { recorder.look(self, key(one)); return all.has(one); }); case "find": return fn((one) => { recorder.look(self, key(one)); return spotIn(self, all.has(one) ? [...all.keys()].findIndex((other) => deepSame(other, one)) : all.size); });
      case "erase": return fn(remove); case "clear": return fn(() => { all.clear(); recorder.move(self, null); }); case "lower_bound": return fn((one) => near(one, false)); case "upper_bound": return fn((one) => near(one, true));
      case "insert": case "emplace": case "try_emplace": return fn((...given) => { if (given[0] instanceof Spot) { for (const one of between(given[0], given[1])) { all.add(one); recorder.move(self, key(one)); } return undefined; } on.room(all.size + 1); if (self instanceof Set) { const [one] = given, had = all.has(one); recorder.look(self, key(one)); if (!had) { all.add(copy(one)); recorder.move(self, key(one)); } return pair(null, !had); } const [one, value] = given.length > 1 ? given : given[0], had = all.has(one); recorder.look(self, key(one)); if (!had) { all.set(one, copy(value)); recorder.move(self, key(one)); } return pair(null, !had); });
      case "at": return fn((one) => { recorder.look(self, key(one)); return all.has(one) ? all.get(one) : fail(`there's no ${written(one)} in here`); });
    }
    return undefined;
  }
  if (!Array.isArray(self)) return undefined;
  const list: unknown[] = self, sort = sortOf(list), full = () => on.some(list, "take");
  if (sort === "optional") return name === "has_value" ? fn(() => list.length > 0) : name === "value" ? fn(() => (list.length ? list[0] : fail("there's nothing in it"))) : name === "value_or" ? fn((other) => (list.length ? list[0] : other)) : undefined;
  switch (name) {
    case "push_back": case "emplace_back": return fn((one) => on.push(list, copy(one))); case "push": case "emplace": return fn((one) => on.push(list, copy(one))); case "push_front": case "emplace_front": return fn((one) => on.unshift(list, copy(one)));
    case "pop_back": return fn(() => { full(); on.pop(list); }); case "pop_front": return fn(() => { full(); on.shift(list); }); case "pop": return fn(() => { full(); if (sort === "stack") on.pop(list); else on.shift(list); });
    case "top": return fn(() => { full(); return sort === "stack" ? on.last(list) : on.first(list); }); case "front": return fn(() => { full(); return on.first(list); }); case "back": return fn(() => { full(); return on.last(list); });
    case "at": return fn((i) => { recorder.look(list, on.within(list, i)); return list[i]; }); case "clear": return fn(() => { list.length = 0; recorder.move(list, undefined); }); case "data": return fn(() => list);
    case "resize": return fn((size, one) => { on.room(size); const from = list.length; list.length = size; for (let i = from; i < size; i += 1) list[i] = one === undefined ? (typeof list[0] === "boolean" ? false : Array.isArray(list[0]) ? asSort([], "vector") : 0) : copy(one); recorder.move(list, undefined, Math.max(1, size - from)); }); case "assign": return fn((size, one) => { const all = size instanceof Spot ? between(size, one).map(copy) : Array.from({ length: on.room(size) }, () => copy(one)); list.splice(0, list.length, ...all); recorder.move(list, undefined, all.length); });
    case "insert": return fn((at, one, to) => { on.insert(list, at.at, one instanceof Spot ? between(one, to).map(copy) : [copy(one)]); return spotIn(list, at.at); }); case "erase": return fn((from, to) => { on.remove(list, from.at, to instanceof Spot ? to.at - from.at : 1); return spotIn(list, from.at); }); case "swap": return fn((other: unknown[]) => { const mine = [...list]; list.splice(0, list.length, ...other); other.splice(0, other.length, ...mine); recorder.move(list, undefined); recorder.move(other, undefined); });
  }
  return undefined;
}
export function cppShelf(kit: Kit): Record<string, unknown> {
  const { recorder, fail, call } = kit, on = lists(kit), fns: Record<string, (...given: any[]) => unknown> = {};
  const order = (by: unknown): Order => (by instanceof Fn ? ordered(kit, by) : (a, b) => (kit as any).less(a, b));
  const put = (at: Spot, i: number, one: unknown) => { at.inside[at.at + i] = one; };
  const best = (from: Spot, to: Spot, by: Order, sign: number) => { let at = from; for (let one = from; one.at < to.at; one = one.shifted(1)) { recorder.look(from.inside, one.at); if (by(one.key, at.key) * sign > 0) at = one; } return at; };
  const near = (from: Spot, to: Spot, yes: (one: unknown) => boolean) => { let low = from.at, high = to.at; while (low < high) { const mid = (low + high) >> 1; recorder.look(from.inside, mid); if (yes(from.keys[mid])) high = mid; else low = mid + 1; } return from.shifted(low - from.at); };
  Object.assign(fns, {
    max: (a, b, by) => (Array.isArray(a) ? a.reduce((x, y) => (compare(x, y) >= 0 ? x : y)) : (by ? order(by) : compare)(a, b) < 0 ? b : a), min: (a, b, by) => (Array.isArray(a) ? a.reduce((x, y) => (compare(x, y) <= 0 ? x : y)) : (by ? order(by) : compare)(b, a) < 0 ? b : a), abs: Math.abs, sqrt: Math.sqrt, pow: Math.pow, floor: Math.floor, ceil: Math.ceil, round: Math.round, log: Math.log, log2: Math.log2, llabs: Math.abs, gcd: (a, b) => { let [x, y] = [Math.abs(a), Math.abs(b)]; while (y) [x, y] = [y, x % y]; return x; }, popcount: (one) => [...(one >>> 0).toString(2)].filter((bit) => bit === "1").length, __builtin_popcount: (one) => [...(one >>> 0).toString(2)].filter((bit) => bit === "1").length,
    to_string: String, stoi: (one) => (/^\s*[-+]?\d/.test(one) ? parseInt(one, 10) : fail(`"${one}" isn't a number`)), stoll: (one) => parseInt(one, 10), isalnum: (one) => digit(one) || letter(one), isalpha: letter, isdigit: digit, isspace: (one) => /\s/.test(one), isupper: (one) => /[A-Z]/.test(one), islower: (one) => /[a-z]/.test(one), tolower: (one) => String(one).toLowerCase().charCodeAt(0), toupper: (one) => String(one).toUpperCase().charCodeAt(0),
    make_pair: (...parts) => pair(...parts.map(copy)), make_tuple: (...parts) => pair(...parts.map(copy)), move: (one) => one, next: (at: Spot, by = 1) => at.shifted(by), prev: (at: Spot, by = 1) => at.shifted(-by), distance: (a: Spot, b: Spot) => b.at - a.at, advance: () => fail("this page can't step through advance. Use next instead"),
    sort: (from: Spot, to: Spot, by) => { if (from.back) { const part = between(from, to).sort(order(by)); part.forEach((one, i) => { from.inside[from.keys.length - 1 - from.at - i] = one; }); recorder.move(from.inside, undefined, part.length); } else on.sort(from.inside, order(by), from.at, to.at); }, stable_sort: (from: Spot, to: Spot, by) => on.sort(from.inside, order(by), from.at, to.at), reverse: (from: Spot, to: Spot) => { const part = between(from, to).reverse(); part.forEach((one, i) => put(from, i, one)); recorder.move(from.inside, undefined, part.length); }, rotate: (from: Spot, mid: Spot, to: Spot) => { [...between(mid, to), ...between(from, mid)].forEach((one, i) => put(from, i, one)); recorder.move(from.inside, undefined, to.at - from.at); },
    fill: (from: Spot, to: Spot, one) => { for (let i = 0; i < to.at - from.at; i += 1) put(from, i, copy(one)); recorder.move(from.inside, undefined, to.at - from.at); }, iota: (from: Spot, to: Spot, start) => { for (let i = 0; i < to.at - from.at; i += 1) put(from, i, start + i); recorder.move(from.inside, undefined, to.at - from.at); }, copy: (from: Spot, to: Spot, into: Spot) => { between(from, to).forEach((one, i) => put(into, i, copy(one))); recorder.move(into.inside, undefined, to.at - from.at); },
    accumulate: (from: Spot, to: Spot, start, by) => { const part = between(from, to); recorder.looks += part.length; return part.reduce((sum: any, one: any) => (by ? call(by, [sum, one]) : sum + one), start); }, max_element: (from: Spot, to: Spot, by) => best(from, to, order(by), 1), min_element: (from: Spot, to: Spot, by) => best(from, to, order(by), -1),
    lower_bound: (from: Spot, to: Spot, one, by) => near(from, to, (other) => order(by)(other, one) >= 0), upper_bound: (from: Spot, to: Spot, one, by) => near(from, to, (other) => order(by)(other, one) > 0), binary_search: (from: Spot, to: Spot, one) => { const at = near(from, to, (other) => compare(other, one) >= 0); return at.at < to.at && deepSame(at.key, one); },
    find: (from: Spot, to: Spot, one) => { let at = from; while (at.at < to.at) { recorder.look(from.inside, at.at); if (deepSame(at.key, one)) break; at = at.shifted(1); } return at; }, find_if: (from: Spot, to: Spot, yes) => { let at = from; while (at.at < to.at && !call(yes, [at.key])) at = at.shifted(1); return at; }, count: (from: Spot, to: Spot, one) => between(from, to).filter((other) => deepSame(one, other)).length, count_if: (from: Spot, to: Spot, yes) => between(from, to).filter((one) => call(yes, [one])).length, any_of: (from: Spot, to: Spot, yes) => between(from, to).some((one) => call(yes, [one])), all_of: (from: Spot, to: Spot, yes) => between(from, to).every((one) => call(yes, [one])), is_sorted: (from: Spot, to: Spot) => between(from, to).every((one, i, all) => !i || compare(all[i - 1], one) <= 0),
    unique: (from: Spot, to: Spot) => { const kept = between(from, to).filter((one, i, all) => !i || !deepSame(one, all[i - 1])); recorder.looks += to.at - from.at; kept.forEach((one, i) => put(from, i, one)); recorder.move(from.inside, undefined, kept.length); return from.shifted(kept.length); },
  } satisfies typeof fns);
  return Object.fromEntries(Object.entries(fns).map(([name, run]) => [name, new Fn(name, (given) => run(...given))]));
}
