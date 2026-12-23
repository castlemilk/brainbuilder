/* eslint-disable @typescript-eslint/no-explicit-any -- a syntax tree is as loose as the language it came from */
import { Fn, written } from "../record";
import { any, bool, char, compare, deepSame, fit, float, int, listOf, long, nothing, Reader, tokens, words, type Node, type Ty } from "./reader";
import { asSort, builder, digit, Keyed, letter, letters, lists, ordered, pair, sortOf, sorts, Unique, type Kit, type Order } from "./shelf";

const plain: Record<string, Ty> = { int, long, short: int, byte: int, double: float, float, boolean: bool, char, void: nothing, var: any };
const boxed: Record<string, Ty> = { Integer: { ...int, sort: "boxed" }, Long: { ...long, sort: "boxed" }, Short: int, Double: float, Float: float, Boolean: bool, Character: char, String: words, CharSequence: words, Object: any, Number: any };
const shelves: Record<string, [string, string?]> = { List: ["list", "list"], ArrayList: ["list", "list"], LinkedList: ["list", "deque"], Collection: ["list", "list"], Iterable: ["list", "list"], Deque: ["list", "deque"], ArrayDeque: ["list", "deque"], Queue: ["list", "deque"], Stack: ["list", "stack"], Vector: ["list", "list"], PriorityQueue: ["list", "heap"], Map: ["map"], HashMap: ["map"], LinkedHashMap: ["map"], TreeMap: ["map", "sorted"], NavigableMap: ["map", "sorted"], SortedMap: ["map", "sorted"], Set: ["set"], HashSet: ["set"], LinkedHashSet: ["set"], TreeSet: ["set", "sorted"], NavigableSet: ["set", "sorted"], SortedSet: ["set", "sorted"], StringBuilder: ["builder"], StringBuffer: ["builder"], Optional: ["optional"] };
const modifiers = new Set(["public", "private", "protected", "static", "final", "abstract", "synchronized", "strictfp", "native", "default"]);
const nil = (ty: Ty | undefined): unknown => (ty?.n === "int" && ty.sort !== "boxed" ? 0 : ty?.n === "float" ? 0 : ty?.n === "bool" ? false : ty?.n === "char" ? "\0" : null);

export class JavaReader extends Reader {
  protected readonly how = { wraps: true };
  private inClass?: { name: string; record?: true };
  constructor(code: string, known?: Map<string, Ty>) { super(code, tokens(code), known); }

  read(): Node {
    const body: Node[] = [];
    while (this.now.t !== "end") {
      if (this.eat(";")) continue;
      if (this.is("import", "package")) { while (!this.is(";") && (this.now.t as string) !== "end") this.take(); this.need(";"); continue; }
      body.push(this.isType() ? this.type() : this.member({ name: "" }));
    }
    return { type: "Program", start: 0, end: this.code.length, loc: { start: { line: 1, column: 0 } }, body };
  }
  private isType() { let i = 0; while (modifiers.has(this.ahead(i).v) || this.ahead(i).v === "@Override") i += 1; return ["class", "record", "interface", "enum"].includes(this.ahead(i).v) && this.ahead(i + 1).t === "name"; }
  private mods() { const found = new Set<string>(); while (modifiers.has(this.now.v) || this.now.v.startsWith("@")) found.add(this.take().v); return found; }

  /* ---------- Kinds ---------- */
  private kind(): Ty {
    if (this.now.t !== "name") this.wrong("There should be a type here, such as int or String.");
    let name = this.take().v, ty: Ty;
    while (this.is(".") && this.ahead().t === "name" && /^[A-Z]/.test(name)) { this.take(); name = this.take().v; }
    let of: Ty[] = [];
    if (this.is("<")) { this.take(); while (!this.is(">")) { if (this.eat("?")) { if (this.eat("extends") || this.eat("super")) of.push(this.kind()); else of.push(any); } else of.push(this.kind()); if (!this.eat(",")) break; } if (!this.eat(">")) this.wrong("This needs a > to close it."); }
    if (plain[name]) ty = plain[name]; else if (boxed[name]) ty = boxed[name];
    else if (shelves[name]) { const [n, sort] = shelves[name]; ty = { n, of: of.length ? of : n === "map" ? [any, any] : [any], ...(sort && { sort }) }; if (n === "builder") ty = { n: "builder" }; }
    else if (name === "Entry") ty = { n: "pair", of };
    else if (/^(Function|BiFunction|UnaryOperator|BinaryOperator|Predicate|BiPredicate|Supplier|Consumer|BiConsumer|Runnable|Comparator|IntUnaryOperator|IntBinaryOperator|IntPredicate|IntFunction|Callable)$/.test(name)) ty = { n: "fn", name, back: /Predicate/.test(name) ? bool : /^Int(Un|Bin)|Comparator/.test(name) ? int : /Operator$/.test(name) ? of[0] : of.at(-1), params: name === "Comparator" || name === "BinaryOperator" ? [of[0] ?? any, of[0] ?? any] : /^Int/.test(name) ? [int, int] : of };
    else { if (!/^[A-Z]/.test(name)) this.wrong(); ty = { n: "class", name }; }
    while (this.is("[") && this.ahead().v === "]") { this.take(); this.take(); ty = listOf(ty, "array"); }
    if (this.is("...")) { this.take(); ty = listOf(ty, "array"); }
    return ty;
  }
  /** A type with a name after it, which is how everything new starts. */
  private isNew() { const at = this.at; const out = this.attempt(() => { this.mods(); this.kind(); return this.now.t === "name" && ["=", ";", ":", ",", ")", "["].includes(this.ahead().v) && !this.is("instanceof") ? true : undefined; }); this.at = at; return Boolean(out); }

  /* ---------- Classes ---------- */
  private type(): Node {
    const from = this.now; this.mods();
    const what = this.take().v, id = this.name(), name = id.v, parts: Node[] = [], fields: { name: string; ty: Ty }[] = [];
    if (what === "enum") this.wrong("This page can't step through an enum yet.");
    if (this.is("<")) { while (!this.eat(">")) this.take(); }
    if (what === "record") {
      this.need("("); while (!this.is(")")) { const ty = this.kind(); fields.push({ name: this.name().v, ty }); if (!this.eat(",")) break; } this.need(")");
      for (const field of fields) { this.known.set(`${name}.${field.name}`, field.ty); this.known.set(`${name}.${field.name}()`, field.ty); }
    }
    let above: Node | undefined;
    if (this.eat("extends")) { const up = this.name(); above = this.make("Identifier", up, { name: up.v }); if (this.is("<")) while (!this.eat(">")) this.take(); }
    if (this.eat("implements")) { do this.kind(); while (this.eat(",")); }
    const outer = this.inClass; this.inClass = { name, ...(what === "record" && { record: true as const }) };
    this.need("{");
    this.enter(() => {
      for (const field of fields) this.hold(field.name, field.ty);
      while (!this.is("}")) { if (this.now.t === "end") this.wrong("This class never ends. It needs a }"); if (this.eat(";")) continue; if (this.isType()) { parts.push(this.type()); continue; } const one = this.member({ name }); parts.push(...(one.type === "Fields" ? one.all : [one])); }
      this.take();
    });
    this.inClass = outer;
    if (what === "record") {
      const self = (field: string): Node => this.make("MemberExpression", from, { object: this.make("ThisExpression", from), property: this.make("Identifier", from, { name: field }), computed: false });
      const method = (key: string, value: Node, kind = "method") => this.make("MethodDefinition", from, { kind, key: this.make("Identifier", from, { name: key }), value, hush: true });
      if (!parts.some((one) => one.kind === "constructor")) parts.push(method("constructor", this.make("FunctionExpression", from, { hush: true, params: fields.map((field) => this.make("Identifier", from, { name: field.name })), body: this.make("BlockStatement", from, { body: fields.map((field) => this.make("Assign", from, { to: self(field.name), from: field.name })) }) }), "constructor"));
      for (const field of fields) parts.push(this.make("PropertyDefinition", from, { ty: field.ty, key: this.make("Identifier", from, { name: field.name }), value: this.native(from, [], field.ty, () => nil(field.ty)), static: false, computed: false }));
      for (const field of fields) if (!parts.some((one) => one.type === "MethodDefinition" && one.key.name === field.name)) parts.push(method(field.name, this.make("FunctionExpression", from, { hush: true, params: [], body: self(field.name) })));
    }
    // The same name twice is fine when they take different things. How many tells them apart.
    const seen = new Map<string, Node[]>();
    for (const one of parts) if (one.type === "MethodDefinition") seen.set(`${one.kind} ${one.key.name}`, [...(seen.get(`${one.kind} ${one.key.name}`) ?? []), one]);
    const members = parts.filter((one) => one.type !== "ClassDeclaration");
    for (const [key, all] of seen) if (all.length > 1) { if (key.startsWith("constructor")) { const [first] = all; first.value = this.make("Pick", from, { all: all.map((one) => one.value) }); all.slice(1).forEach((one) => members.splice(members.indexOf(one), 1)); } else { all[0].value = this.make("Pick", from, { all: all.map((one) => one.value) }); all.slice(1).forEach((one) => members.splice(members.indexOf(one), 1)); } }
    const made = this.make("ClassDeclaration", from, { id: this.make("Identifier", id, { name }), superClass: above ?? null, body: this.make("ClassBody", from, { body: members }), inner: parts.filter((one) => one.type === "ClassDeclaration") });
    return made;
  }
  private member({ name }: { name: string }): Node {
    const from = this.now, mods = this.mods();
    if (this.is("{")) this.wrong("This page can't step through a block on its own in a class.");
    if (this.is("<")) while (!this.eat(">")) this.take();
    if (this.now.v === name && (this.ahead().v === "(" || (this.inClass?.record && this.ahead().v === "{"))) {
      const id = this.take(), value = this.is("(") ? this.fn(id, nothing) : this.wrong("This page can't step through that short way of writing a constructor.");
      return this.make("MethodDefinition", from, { kind: "constructor", key: this.make("Identifier", id, { name: "constructor" }), value });
    }
    const ty = this.kind(), id = this.name();
    if (this.is("(")) {
      this.known.set(`${name}.${id.v}()`, ty);
      const value = this.fn(id, ty);
      return name ? this.make("MethodDefinition", from, { kind: "method", static: mods.has("static"), key: this.make("Identifier", id, { name: id.v }), value, both: true }) : { ...value, type: "FunctionDeclaration" };
    }
    const all: Node[] = []; let at = id;
    for (;;) {
      this.known.set(`${name}.${at.v}`, ty); this.hold(at.v, ty);
      const value = this.eat("=") ? this.given(ty) : this.native(at, [], ty, () => nil(ty));
      all.push(this.make("PropertyDefinition", at, { ty, key: this.make("Identifier", at, { name: at.v }), value, static: mods.has("static") && mods.has("final"), computed: false }));
      if (!this.eat(",")) break; at = this.name();
    }
    this.need(";");
    if (!name) return this.make("VariableDeclaration", from, { kind: "let", declarations: all.map((one) => ({ ...one, type: "VariableDeclarator", id: one.key, init: one.value })) });
    return this.make("Fields", from, { all });
  }
  private fn(id: { v: string; start: number; end: number; line: number; column: number }, back: Ty): Node {
    this.need("(");
    return this.enter(() => {
      const params: Node[] = [];
      while (!this.is(")")) { this.mods(); const ty = this.kind(), one = this.name(); this.hold(one.v, ty); params.push(this.make("Identifier", one, { name: one.v, ty })); if (!this.eat(",")) break; }
      this.need(")");
      if (this.eat("throws")) do this.kind(); while (this.eat(","));
      const outer = this.back; this.back = back;
      const body = this.is("{") ? this.block() : (this.need(";"), this.make("BlockStatement", id as any, { body: [] })); this.back = outer;
      return this.make("FunctionExpression", { start: id.start, line: id.line, column: id.column }, { id: this.make("Identifier", id as any, { name: id.v }), params, body });
    });
  }
  private back?: Ty;

  /* ---------- Statements ---------- */
  private block(): Node { const from = this.need("{"); return this.enter(() => { const body: Node[] = []; while (!this.is("}")) { if (this.now.t === "end") this.wrong("Something never ends here. It needs a }"); body.push(this.statement()); } this.take(); return this.make("BlockStatement", from, { body }); }); }
  private asked() { this.need("("); const test = this.expression(); this.need(")"); return test; }
  private statement(): Node {
    const from = this.now;
    if (this.is("{")) return this.block();
    if (this.eat(";")) return this.make("EmptyStatement", from);
    if (this.isType()) return this.type();
    if (this.now.t === "name") switch (this.now.v) {
      case "if": { this.take(); const test = this.asked(), consequent = this.statement(), alternate = this.eat("else") ? this.statement() : null; return this.make("IfStatement", from, { test, consequent, alternate }); }
      case "while": { this.take(); const test = this.asked(); return this.make("WhileStatement", from, { test, body: this.statement() }); }
      case "do": { this.take(); const body = this.statement(); if (!this.eat("while")) this.wrong("do needs a while after it."); const test = this.asked(); this.need(";"); return this.make("DoWhileStatement", from, { test, body }); }
      case "for": return this.enter(() => {
        this.take(); this.need("(");
        if (this.isNew()) {
          const at = this.at; this.mods(); const ty = this.kind(), id = this.name();
          if (this.eat(":")) { const right = this.expression(), one = ty === any ? right.ty?.of?.[0] : ty; this.hold(id.v, one); this.need(")"); const target = this.make("Identifier", id, { name: id.v, ty: one }); return this.make("ForOfStatement", from, { left: this.make("VariableDeclaration", id, { kind: "let", declarations: [{ type: "VariableDeclarator", id: target }] }), right, body: this.statement() }); }
          this.at = at;
        }
        const init = this.is(";") ? null : this.isNew() ? this.fresh() : this.several(); this.need(";");
        const test = this.is(";") ? null : this.expression(); this.need(";");
        const update = this.is(")") ? null : this.several(); this.need(")");
        return this.make("ForStatement", from, { init, test, update, body: this.statement() });
      });
      case "return": { this.take(); const argument = this.is(";") ? null : this.fitted(this.back, this.is("{") ? this.given(this.back) : this.expression()); this.need(";"); return this.make("ReturnStatement", from, { argument }); }
      case "break": case "continue": { this.take(); const label = this.now.t === "name" ? this.take() : null; this.need(";"); return this.make(from.v === "break" ? "BreakStatement" : "ContinueStatement", from, { label: label && this.make("Identifier", label, { name: label.v }) }); }
      case "throw": { this.take(); const argument = this.expression(); this.need(";"); return this.make("ThrowStatement", from, { argument }); }
      case "try": { this.take(); const block = this.block(); let handler: Node | null = null; if (this.is("catch")) { const at = this.take(); handler = this.enter(() => { this.need("("); this.mods(); this.kind(); while (this.eat("|")) this.kind(); const id = this.name(); this.need(")"); return this.make("CatchClause", at, { param: this.make("Identifier", id, { name: id.v }), body: this.block() }); }); } return this.make("TryStatement", from, { block, handler, finalizer: this.eat("finally") ? this.block() : null }); }
      case "switch": if (this.ahead().v === "(") return this.choose();
        break;
      case "yield": this.wrong("This page can't step through yield yet.");
    }
    if (this.now.t === "name" && this.ahead().v === ":" ) { const label = this.take(); this.take(); return this.make("LabeledStatement", from, { label: this.make("Identifier", label, { name: label.v }), body: this.statement() }); }
    const made = this.isNew() ? this.fresh() : this.make("ExpressionStatement", from, { expression: this.expression() });
    this.need(";"); return made;
  }
  private choose(): Node {
    const from = this.take(), discriminant = this.asked(), cases: Node[] = []; this.need("{");
    return this.enter(() => {
      while (!this.eat("}")) {
        const at = this.now, tests: (Node | null)[] = [];
        if (this.eat("default")) tests.push(null); else { if (!this.eat("case")) this.wrong(); do tests.push(this.expression()); while (this.eat(",")); }
        const body: Node[] = [];
        if (this.eat("->")) { body.push(this.is("{") ? this.block() : this.statement()); body.push(this.make("BreakStatement", at, { label: null, hush: true })); }
        else { this.need(":"); while (!this.is("case", "default", "}")) body.push(this.statement()); }
        tests.forEach((test, i) => cases.push(this.make("SwitchCase", at, { test, consequent: i === tests.length - 1 ? body : [] })));
      }
      return this.make("SwitchStatement", from, { discriminant, cases });
    });
  }
  private several(): Node { const all = [this.expression()]; while (this.eat(",")) all.push(this.expression()); return all.length === 1 ? all[0] : this.make("SequenceExpression", all[0], { expressions: all }); }
  private fresh(): Node {
    const from = this.now; this.mods(); const base = this.kind(), declarations: Node[] = [];
    do {
      const id = this.name(); let ty = base; while (this.is("[")) { this.take(); this.need("]"); ty = listOf(ty, "array"); }
      let init: Node | null = null;
      if (this.eat("=")) { init = this.given(ty); if (ty === any) ty = init.ty ?? any; }
      this.hold(id.v, ty);
      declarations.push(this.make("VariableDeclarator", id, { id: this.make("Identifier", id, { name: id.v, ty }), init }));
    } while (this.eat(","));
    return this.make("VariableDeclaration", from, { kind: "let", declarations });
  }
  /** What's after an equals sign, where `{1, 2}` is a list. */
  private given(ty: Ty | undefined): Node {
    if (!this.is("{")) return this.fitted(ty === any ? undefined : ty, this.hinted(ty, () => this.expression()));
    const from = this.take(), all: Node[] = [];
    while (!this.is("}")) { all.push(this.given(ty?.of?.[0])); if (!this.eat(",")) break; } this.need("}");
    return this.make("ArrayExpression", from, { elements: all, ty });
  }
  private hint?: Ty;
  private hinted<T>(ty: Ty | undefined, run: () => T): T { const before = this.hint; this.hint = ty; try { return run(); } finally { this.hint = before; } }

  /* ---------- Working things out ---------- */
  private expression(): Node {
    const lambda = this.lambda(); if (lambda) return lambda;
    const left = this.binary();
    if (this.is("?")) { this.take(); const consequent = this.expression(); this.need(":"); const alternate = this.expression(); return this.make("ConditionalExpression", left, { test: left, consequent, alternate, ty: consequent.ty?.n === "float" || !consequent.ty ? consequent.ty : alternate.ty?.n === "float" ? float : consequent.ty }); }
    if (this.now.t === "sign" && /^([-+*/%&|^]|<<|>>>?)?=$/.test(this.now.v)) { const sign = this.take().v, right = sign === "=" ? this.given(left.ty) : this.expression(); return this.assign(left, sign, right); }
    return left;
  }
  private lambda(): Node | undefined {
    const from = this.now, hint = this.hint?.n === "fn" ? this.hint : undefined;
    if (!((this.now.t === "name" && this.ahead().v === "->") || (this.is("(") && this.isLambda()))) return undefined;
    return this.enter(() => {
      const params: Node[] = [];
      const add = (one: { v: string; start: number; end: number; line: number; column: number }, ty?: Ty) => { this.hold(one.v, ty); params.push(this.make("Identifier", one as any, { name: one.v, ty })); };
      if (this.now.t === "name") add(this.take(), hint?.params?.[0]);
      else { this.take(); while (!this.is(")")) { if ((this.now.t as string) === "name" && [",", ")"].includes(this.ahead().v)) add(this.take(), hint?.params?.[params.length]); else { this.mods(); const ty = this.kind(); add(this.name(), ty); } if (!this.eat(",")) break; } this.need(")"); }
      this.need("->");
      const outer = this.back; this.back = undefined;
      const body = this.is("{") ? this.block() : this.hinted(undefined, () => this.expression()); this.back = outer;
      return this.make("ArrowFunctionExpression", from, { params, body, ty: { n: "fn", back: body.ty } });
    });
  }
  private isLambda() { let deep = 0; for (let i = 0; ; i += 1) { const one = this.ahead(i); if (one.t === "end") return false; if (one.v === "(" && one.t === "sign") deep += 1; if (one.v === ")" && one.t === "sign") { deep -= 1; if (!deep) return this.ahead(i + 1).v === "->"; } } }
  protected binary(least = 1): Node {
    let left = super.binary(least);
    if (this.is("instanceof") && least <= 7) { this.take(); const ty = this.kind(), id = this.now.t === "name" ? this.take() : undefined; if (id) this.wrong("This page can't step through instanceof with a name after it."); left = this.native(left, [left], bool, ([one], kit) => kit.isA(one, ty.name ?? ty.n)); return this.is("&&", "||") ? this.rest(left, least) : left; }
    return left;
  }
  private rest(left: Node, least: number): Node { for (;;) { const sign = this.sign(), level = sign ? this.level(sign.v) : 0; if (!sign || !level || level < least) return left; this.at += sign.size; left = this.joined(sign.v, left, this.binary(level + 1)); } }
  protected unary(): Node {
    const from = this.now;
    if (this.is("++", "--")) { const sign = this.take().v, target = this.unary(); return this.bump(target, sign, true, from); }
    if (this.is("!")) { this.take(); const argument = this.unary(); return this.make("UnaryExpression", from, { operator: "!", prefix: true, argument, ty: bool }); }
    if (this.is("-", "+", "~")) { const sign = this.take().v, argument = this.unary(); if (sign === "-" && argument.type === "Literal" && typeof argument.value === "number") return { ...argument, start: from.start, value: -argument.value }; return this.make("UnaryExpression", from, { operator: sign, prefix: true, argument, ty: argument.ty?.n === "char" ? int : argument.ty }); }
    if (this.is("(") && (this.ahead().v in plain || /^[A-Z]/.test(this.ahead().v))) {
      const cast = this.attempt(() => { this.take(); const ty = this.kind(); if (!this.eat(")")) return undefined; const next = this.now; return next.t === "name" || next.t === "number" || next.t === "text" || next.t === "letter" || (next.t === "sign" && ["(", "!", "~"].includes(next.v)) || (["-", "+"].includes(next.v) && ty.sort !== "boxed" && ["int", "float", "char"].includes(ty.n)) ? { ty } : undefined; });
      if (cast) { const inner = this.unary(); return this.native(from, [inner], cast.ty === any ? inner.ty : cast.ty, ([one]) => fit(cast.ty, one, inner.ty?.n === "text" ? words : cast.ty.n === "int" ? float : inner.ty)); }
    }
    return this.after(this.first());
  }
  private first(): Node {
    const from = this.take();
    if (from.t === "number") return this.number(from);
    if (from.t === "text") return this.make("Literal", from, { value: from.v, ty: words });
    if (from.t === "letter") return this.make("Literal", from, { value: from.v, ty: char });
    if (from.t === "sign" && from.v === "(") { const expression = this.expression(); this.need(")"); return this.make("ParenthesizedExpression", from, { expression, ty: expression.ty }); }
    if (from.t !== "name") { this.at -= 1; this.wrong(); }
    switch (from.v) {
      case "true": case "false": return this.make("Literal", from, { value: from.v === "true", ty: bool });
      case "null": return this.make("Literal", from, { value: null });
      case "this": if (this.is("(")) { const given = this.args(); return this.make("Again", from, { given }); } return this.make("ThisExpression", from, { ty: { n: "class", name: this.inClass?.name } });
      case "super": return this.is("(") ? this.make("CallExpression", from, { callee: this.make("Super", from), arguments: this.args() }) : this.make("Super", from);
      case "new": return this.made(from);
      case "switch": this.at -= 1; this.wrong("This page can't use a switch as a value yet.");
    }
    if (this.is("(")) { const ty = this.known.get(`${this.inClass?.name ?? ""}.${from.v}()`) ?? this.known.get(`.${from.v}()`), callee = this.make("Identifier", from, { name: from.v }), given = this.args(); return this.make("CallExpression", from, { callee, arguments: given, ty: ty === nothing ? undefined : ty }); }
    return this.make("Identifier", from, { name: from.v, ty: this.heldBy(from.v) ?? this.known.get(`${this.inClass?.name}.${from.v}`) });
  }
  private args(hint?: (i: number) => Ty | undefined): Node[] { this.need("("); const all: Node[] = []; while (!this.is(")")) { all.push(this.hinted(hint?.(all.length), () => this.expression())); if (!this.eat(",")) break; } this.need(")"); return all; }
  private made(from: { v: string; start: number; end: number; line: number; column: number }): Node {
    const at = this.now; let name = at.v; const baseAt = this.at;
    let ty: Ty;
    // `new int[n]` has the size where the type would have nothing.
    const base = this.attempt(() => { const one = this.name(); name = one.v; const of: Ty[] = []; if (this.is("<")) { this.take(); while (!this.is(">")) { of.push(this.kind()); if (!this.eat(",")) break; } this.need(">"); } return this.is("[") ? { of } : undefined; });
    if (base) {
      this.at = baseAt; const one = this.name(); if (this.is("<")) while (!this.eat(">")) this.take();
      ty = plain[one.v] ?? boxed[one.v] ?? (shelves[one.v] ? { n: shelves[one.v][0], of: [any], sort: shelves[one.v][1] } : { n: "class", name: one.v });
      const sizes: Node[] = []; let deep = 0;
      while (this.is("[")) { this.take(); if (!this.is("]")) sizes.push(this.expression()); this.need("]"); deep += 1; }
      let whole = ty; for (let i = 0; i < deep; i += 1) whole = listOf(whole, "array");
      if (this.is("{")) return { ...this.given(whole), start: from.start };
      const empty = nil(ty);
      return this.make("Native", from as any, { args: sizes, ty: whole, run: (all: number[], kit: Kit) => { const shelf = lists(kit), fill = (i: number): unknown[] => Array.from({ length: shelf.room(all[i]) }, () => (i + 1 < all.length ? fill(i + 1) : i + 1 < deep ? null : empty)); return fill(0); } });
    }
    ty = this.kind(); if (ty.of?.length === 1 && ty.of[0] === any && this.hint?.of) ty = { ...ty, of: this.hint.of }; else if (ty.n === "map" && ty.of?.[0] === any && this.hint?.of) ty = { ...ty, of: this.hint.of };
    const element = ty.of?.[0], given = this.args(() => (ty.n === "list" || ty.n === "map" || ty.n === "set" ? { n: "fn", params: [element ?? any, element ?? any], back: int } : undefined));
    if (this.is("{")) this.wrong("This page can't step through a class with no name.");
    if (ty.n === "class" && !/(Exception|Error)$/.test(name)) return this.make("NewExpression", from as any, { callee: this.make("Identifier", at, { name: ty.name }), arguments: given, ty });
    if (/(Exception|Error)$/.test(name)) return this.make("Native", from as any, { args: given, ty: any, run: ([says]: unknown[]) => Object.assign(Object.create(null), { name, message: says === undefined ? name : String(says) }) });
    return this.make("Native", from as any, { args: given, ty, run: (all: unknown[], kit: Kit) => create(name, ty, all, kit) });
  }
  private after(start: Node): Node {
    let left = start;
    for (;;) {
      if (this.is("[")) { this.take(); const property = this.expression(); this.need("]"); left = this.make("MemberExpression", left, { object: left, property, computed: true, ty: left.ty?.of?.[0] }); continue; }
      if (this.is("++", "--")) { const sign = this.take().v; left = this.bump(left, sign, false, left); continue; }
      if (this.is("::")) { this.take(); const name = this.take().v; const of = left; left = this.make("Native", left, { args: name === "new" ? [] : [of], ty: { n: "fn", back: name === "compare" || name === "compareTo" ? int : any }, run: ([one]: unknown[], kit: any) => (name === "new" ? new Fn("new", (given) => kit.fresh(of.name, given)) : new Fn(name, (given) => kit.method(one, name, given))) }); continue; }
      if (!this.is(".")) return left;
      this.take(); if (this.is("<")) while (!this.eat(">")) this.take();
      if (this.is("class")) this.wrong("This page can't step through that.");
      const id = this.name(), property = this.make("Identifier", id, { name: id.v }), callee = this.make("MemberExpression", left, { object: left, property, computed: false });
      if (!this.is("(")) { callee.ty = id.v === "length" ? int : left.type === "Identifier" && !left.ty ? constants[`${left.name}.${id.v}`] : this.known.get(`${left.ty?.name}.${id.v}`); left = callee; continue; }
      const of = left, element = of.ty?.n === "map" && !/^(entrySet|keySet|values)$/.test(id.v) ? undefined : of.ty?.of?.[0];
      const given = this.args(() => ({ n: "fn", params: /^(sort|comparingInt|comparing|max|min|removeIf|forEach|map|mapToInt|filter|anyMatch|allMatch|sorted)$/.test(id.v) ? [element ?? any, element ?? any] : /^(merge)$/.test(id.v) ? [of.ty?.of?.[1] ?? any, of.ty?.of?.[1] ?? any] : /^compute/.test(id.v) ? of.ty?.of ?? [] : of.type === "Identifier" && /^(Arrays|Collections)$/.test(of.name) ? [this.list0, this.list0] : [] }));
      const by = given[0]?.ty;
      if (id.v === "remove" && of.ty?.n === "list" && by?.n === "int" && by.sort !== "boxed" && of.ty.sort !== "deque" && of.ty.sort !== "heap") property.name = "removeAt";
      left = this.make("CallExpression", of, { callee, arguments: given, ty: gives(of, id.v, given) ?? this.known.get(`${of.ty?.name}.${id.v}()`) });
    }
  }
  private readonly list0: Ty = any;
}
const constants: Record<string, Ty> = { "Integer.MAX_VALUE": int, "Integer.MIN_VALUE": int, "Long.MAX_VALUE": long, "Long.MIN_VALUE": long, "Math.PI": float, "Double.POSITIVE_INFINITY": float };
/** What comes back from something the language comes with. */
function gives(of: Node, name: string, given: readonly Node[]): Ty | undefined {
  const ty = of.ty, where = !ty && of.type === "Identifier" ? of.name : "", element = ty?.of?.[0];
  if (where) {
    const first = given[0]?.ty;
    switch (where) {
      case "Math": return /^(max|min|abs)$/.test(name) ? (given.some((one) => one.ty?.n === "float") ? float : given.some((one) => one.ty?.wide) ? long : int) : /^(floorMod|floorDiv|addExact|multiplyExact)$/.test(name) ? int : name === "round" ? long : float;
      case "Integer": return /^(toString|toBinaryString)$/.test(name) ? words : int;
      case "Long": return name === "toString" ? words : name === "compare" ? int : long;
      case "Double": return name === "compare" ? int : float;
      case "Character": return /^is/.test(name) ? bool : name === "getNumericValue" || name === "compare" ? int : name === "toString" ? words : char;
      case "String": return words;
      case "Arrays": return name === "copyOf" || name === "copyOfRange" ? first : name === "asList" ? listOf(given.length === 1 && first?.sort === "array" ? first.of?.[0] ?? any : first ?? any, "list") : name === "stream" ? { ...first!, n: "list", sort: "stream" } : name === "equals" ? bool : name === "toString" ? words : name === "hashCode" ? int : undefined;
      case "List": return listOf(name === "copyOf" ? first?.of?.[0] ?? any : first ?? any, "list");
      case "Set": return { n: "set", of: [name === "copyOf" ? first?.of?.[0] ?? any : first ?? any] };
      case "Map": return name === "entry" ? { n: "pair", of: [first ?? any, given[1]?.ty ?? any] } : { n: "map", of: [first ?? any, given[1]?.ty ?? any] };
      case "Collections": return name === "max" || name === "min" ? first?.of?.[0] : /^(unmodifiable|reversed)/.test(name) ? first : undefined;
      case "Comparator": case "Map.Entry": return { n: "fn", back: int };
      case "Objects": return bool;
      default: return undefined;
    }
  }
  if (!ty) return undefined;
  if (/^(size|indexOf|lastIndexOf|length|compareTo|hashCode)$/.test(name)) return int;
  if (/^(isEmpty|contains|containsKey|containsValue|equals|startsWith|endsWith|equalsIgnoreCase|offer|isBlank|matches|anyMatch|allMatch|removeIf)$/.test(name)) return bool;
  if (ty.n === "text") return name === "charAt" ? char : name === "split" ? listOf(words, "array") : name === "toCharArray" ? listOf(char, "array") : name === "chars" ? listOf(int, "stream") : words;
  if (ty.n === "builder") return name === "charAt" ? char : name === "toString" || name === "substring" ? words : ty;
  if (ty.n === "list") {
    if (ty.sort === "stream") return /^(sum|count)$/.test(name) ? int : /^(toArray)$/.test(name) ? listOf(element ?? any, "array") : /^(toList|collect)$/.test(name) ? listOf(element ?? any, "list") : /^mapToInt$/.test(name) ? listOf(int, "stream") : /^(map|mapToObj)$/.test(name) ? listOf(given[0]?.ty?.back ?? any, "stream") : /^(max|min|findFirst)$/.test(name) ? { n: "optional", of: ty.of } : ty;
    return name === "stream" ? { ...ty, sort: "stream" } : /^(subList|reversed)$/.test(name) ? ty : name === "clone" ? ty : name === "toArray" ? listOf(element ?? any, "array") : name === "add" ? bool : element;
  }
  if (ty.n === "map") return name === "keySet" || name === "navigableKeySet" ? { n: "set", of: [element ?? any] } : name === "values" ? listOf(ty.of?.[1] ?? any, "list") : name === "entrySet" ? { n: "set", of: [{ n: "pair", of: ty.of }] } : /Key$/.test(name) ? element : /Entry$/.test(name) ? { n: "pair", of: ty.of } : ty.of?.[1];
  if (ty.n === "set") return name === "add" || name === "remove" ? bool : name === "stream" ? listOf(element ?? any, "stream") : element;
  if (ty.n === "pair") return name === "getKey" ? ty.of?.[0] : ty.of?.[1];
  if (ty.n === "optional") return /^(getAsInt|get|orElse)$/.test(name) ? element : bool;
  if (ty.n === "fn") return ty.back;
  return undefined;
}

/* ---------- What Java comes with ---------- */
function create(name: string, ty: Ty, [first, second]: readonly any[], kit: Kit): unknown {
  const order = first instanceof Fn ? ordered(kit, first) : second instanceof Fn ? ordered(kit, second) : undefined, from = first instanceof Fn || typeof first === "number" ? undefined : first;
  switch (ty.n) {
    case "text": return Array.isArray(from) ? from.join("") : String(from ?? "");
    case "builder": return builder(from === undefined ? "" : String(from));
    case "map": return new Keyed(from instanceof Map ? from : [], ty.sort === "sorted" ? order ?? compare : undefined);
    case "set": return new Unique(from ?? [], ty.sort === "sorted" ? order ?? compare : undefined);
    case "list": { const list: unknown[] = asSort([], ty.sort ?? "list", ty.sort === "heap" ? order ?? compare : undefined); for (const one of from ?? []) lists(kit).push(list, one); return list; }
    default: return kit.fail(`this page doesn't have ${name} yet`);
  }
}
/** `ArrayList::new` and friends. */
export const javaFresh = (name: string, given: unknown[], kit: Kit) => { const [n, sort] = shelves[name] ?? kit.fail(`this page doesn't have ${name} yet`); return create(name, { n, ...(sort && { sort }) }, given, kit); };
const isTrue = (value: unknown) => value === true;
/** The methods on lists, maps, sets and text. */
export function javaMethod(self: any, name: string, kit: Kit): ((given: any[]) => unknown) | undefined {
  const { recorder, fail, call } = kit, on = lists(kit), looked = (map: object, key: unknown) => recorder.look(map, recorder.value(key));
  const made = <T extends object>(all: T, sort: string) => asSort(all, sort);
  if (typeof self === "string") {
    const at = (i: number) => { if (i < 0 || i >= self.length || !Number.isInteger(i)) fail(`there's no letter at place ${i} of "${self}"`); return i; };
    switch (name) {
      case "length": return () => self.length;
      case "charAt": return ([i]) => { recorder.look(self, at(i)); return self[i]; };
      case "substring": case "subSequence": return ([from, to = self.length]) => { if (from < 0 || to > self.length || from > to) fail(`"${self}" can't be cut from ${from} to ${to}`); recorder.looks += to - from; return self.slice(from, to); };
      case "equals": return ([one]) => self === one; case "equalsIgnoreCase": return ([one]) => self.toLowerCase() === one?.toLowerCase();
      case "compareTo": return ([one]) => { for (let i = 0; i < Math.min(self.length, one.length); i += 1) if (self[i] !== one[i]) return self.charCodeAt(i) - one.charCodeAt(i); return self.length - one.length; };
      case "toCharArray": return () => { recorder.looks += self.length; return [...self]; };
      case "split": return ([by]) => { const parts = self.split(new RegExp(by)); while (parts.length > 1 && parts.at(-1) === "") parts.pop(); return by === "" ? parts.filter((one, i) => one || i) : parts; };
      case "contains": return ([one]) => self.includes(letters(one) as string); case "indexOf": return ([one, from]) => self.indexOf(typeof one === "number" ? String.fromCharCode(one) : one, from); case "lastIndexOf": return ([one]) => self.lastIndexOf(one);
      case "startsWith": return ([one, from]) => self.startsWith(one, from); case "endsWith": return ([one]) => self.endsWith(one);
      case "toLowerCase": return () => self.toLowerCase(); case "toUpperCase": return () => self.toUpperCase(); case "trim": case "strip": return () => self.trim();
      case "isEmpty": return () => !self; case "isBlank": return () => !self.trim(); case "repeat": return ([times]) => { on.room(self.length * times); return self.repeat(times); };
      case "replace": return ([from, to]) => self.replaceAll(from, to); case "replaceAll": return ([from, to]) => self.replace(new RegExp(from, "g"), to); case "matches": return ([by]) => new RegExp(`^(?:${by})$`).test(self);
      case "concat": return ([one]) => self + one; case "toString": case "intern": return () => self; case "hashCode": return () => [...self].reduce((sum, one) => (Math.imul(31, sum) + one.charCodeAt(0)) | 0, 0);
      case "chars": return () => made([...self].map((one) => one.charCodeAt(0)), "stream"); case "charValue": return () => self;
    }
    return undefined;
  }
  if (typeof self === "number" || typeof self === "boolean") return name === "equals" ? ([one]) => self === one : name === "compareTo" ? ([one]) => compare(self, one) : /^(int|long|double|boolean)Value$/.test(name) ? () => self : name === "toString" ? () => String(self) : name === "hashCode" ? () => Number(self) : undefined;
  if (self instanceof Fn) {
    const order = ordered(kit, self), then = (next: Order) => new Fn("then", ([a, b]) => order(a, b) || next(a, b));
    switch (name) {
      case "reversed": return () => new Fn("reversed", ([a, b]) => order(b, a)); case "thenComparing": return ([by]) => then((a, b) => { const one = (by as Fn).node && ((by as Fn).node as any).params?.length === 1 ? compare(call(by, [a]), call(by, [b])) : Number(call(by, [a, b])); return one; });
      case "thenComparingInt": return ([by]) => then((a, b) => compare(call(by, [a]), call(by, [b])));
      case "apply": case "applyAsInt": case "accept": case "test": case "get": case "run": case "call": case "compare": case "applyAsLong": case "applyAsDouble": return (given) => self.call(given);
    }
    return undefined;
  }
  if (self instanceof Map) {
    const map = self as Keyed, near = (key: unknown, want: (way: number) => boolean, last: boolean) => { const all = [...map.keys()].filter((one) => want((map.order ?? compare)(one, key))); recorder.looks += Math.ceil(Math.log2(map.size + 1)); return (last ? all.at(-1) : all[0]) ?? null; };
    const set = (key: unknown, value: unknown) => { on.room(map.size + 1); map.set(key, value); recorder.move(map, recorder.value(key)); };
    const entry = (key: unknown) => (key === null ? null : pair(key, map.get(key)));
    switch (name) {
      case "put": return ([key, value]) => { const before = map.get(key) ?? null; set(key, value); return before; };
      case "get": return ([key]) => { looked(map, key); return map.get(key) ?? null; }; case "getOrDefault": return ([key, other]) => { looked(map, key); return map.has(key) ? map.get(key) : other; };
      case "containsKey": return ([key]) => { looked(map, key); return map.has(key); }; case "containsValue": return ([value]) => { recorder.looks += map.size; return [...map.values()].some((one) => deepSame(one, value)); };
      case "remove": return ([key]) => { const before = map.get(key) ?? null; map.delete(key); recorder.move(map, recorder.value(key)); return before; };
      case "size": return () => map.size; case "isEmpty": return () => !map.size; case "clear": return () => { map.clear(); recorder.move(map, null); };
      case "keySet": case "navigableKeySet": return () => new Unique(map.keys()); case "values": return () => [...map.values()]; case "entrySet": return () => made([...map].map(([key, value]) => pair(key, value)), "list");
      case "putIfAbsent": return ([key, value]) => { looked(map, key); if (map.has(key)) return map.get(key); set(key, value); return null; };
      case "computeIfAbsent": return ([key, make]) => { looked(map, key); if (!map.has(key)) set(key, call(make, [key])); return map.get(key); };
      case "computeIfPresent": return ([key, make]) => { looked(map, key); if (map.has(key)) set(key, call(make, [key, map.get(key)])); return map.get(key) ?? null; };
      case "compute": return ([key, make]) => { looked(map, key); set(key, call(make, [key, map.get(key) ?? null])); return map.get(key); };
      case "merge": return ([key, value, make]) => { looked(map, key); set(key, map.has(key) ? call(make, [map.get(key), value]) : value); return map.get(key); };
      case "putAll": return ([other]) => { for (const [key, value] of other) set(key, value); }; case "forEach": return ([fn]) => { for (const [key, value] of map) call(fn, [key, value]); };
      case "firstKey": return () => [...map.keys()][0] ?? fail("there's nothing in it"); case "lastKey": return () => [...map.keys()].at(-1) ?? fail("there's nothing in it");
      case "floorKey": return ([key]) => near(key, (way) => way <= 0, true); case "lowerKey": return ([key]) => near(key, (way) => way < 0, true); case "ceilingKey": return ([key]) => near(key, (way) => way >= 0, false); case "higherKey": return ([key]) => near(key, (way) => way > 0, false);
      case "floorEntry": return ([key]) => entry(near(key, (way) => way <= 0, true)); case "ceilingEntry": return ([key]) => entry(near(key, (way) => way >= 0, false));
      case "firstEntry": return () => entry([...map.keys()][0] ?? null); case "lastEntry": return () => entry([...map.keys()].at(-1) ?? null);
      case "pollFirstEntry": return () => { const one = entry([...map.keys()][0] ?? null); if (one) { map.delete(one[0]); recorder.move(map, recorder.value(one[0])); } return one; };
      case "equals": return ([one]) => deepSame(map, one);
    }
    return undefined;
  }
  if (self instanceof Set) {
    const set = self as Unique, near = (key: unknown, want: (way: number) => boolean, last: boolean) => { const all = [...set].filter((one) => want((set.order ?? compare)(one, key))); recorder.looks += Math.ceil(Math.log2(set.size + 1)); return (last ? all.at(-1) : all[0]) ?? null; };
    const take = (one: unknown) => { if (one !== null) { set.delete(one); recorder.move(set, recorder.value(one)); } return one; };
    switch (name) {
      case "add": return ([one]) => { looked(set, one); if (set.has(one)) return false; on.room(set.size + 1); set.add(one); recorder.move(set, recorder.value(one)); return true; };
      case "contains": return ([one]) => { looked(set, one); return set.has(one); }; case "remove": return ([one]) => { const had = set.delete(one); recorder.move(set, recorder.value(one)); return had; };
      case "size": return () => set.size; case "isEmpty": return () => !set.size; case "clear": return () => { set.clear(); recorder.move(set, null); };
      case "addAll": return ([all]) => { for (const one of all) { set.add(one); recorder.move(set, recorder.value(one)); } return true; }; case "retainAll": return ([all]) => { for (const one of [...set]) if (!javaMethod(all, "contains", kit)!([one])) take(one); return true; }; case "removeAll": return ([all]) => { for (const one of all) take(one); return true; };
      case "forEach": return ([fn]) => { for (const one of set) call(fn, [one]); }; case "stream": return () => made([...set], "stream"); case "iterator": return () => fail("this page can't step through an iterator yet. Use for (… : …)");
      case "first": return () => [...set][0] ?? fail("there's nothing in it"); case "last": return () => [...set].at(-1) ?? fail("there's nothing in it"); case "pollFirst": return () => take([...set][0] ?? null); case "pollLast": return () => take([...set].at(-1) ?? null);
      case "floor": return ([key]) => near(key, (way) => way <= 0, true); case "lower": return ([key]) => near(key, (way) => way < 0, true); case "ceiling": return ([key]) => near(key, (way) => way >= 0, false); case "higher": return ([key]) => near(key, (way) => way > 0, false);
      case "equals": return ([one]) => deepSame(set, one);
    }
    return undefined;
  }
  if (!Array.isArray(self)) return undefined;
  const sort = sortOf(self), list: unknown[] = self;
  if (sort === "tuple" || (list.length === 2 && (name === "getKey" || name === "getValue"))) return name === "getKey" ? () => list[0] : name === "getValue" ? () => list[1] : undefined;
  if (sort === "optional") return name === "isPresent" ? () => list.length > 0 : name === "isEmpty" ? () => !list.length : name === "orElse" ? ([other]) => (list.length ? list[0] : other) : /^(get|getAsInt|getAsLong|orElseThrow)$/.test(name) ? () => (list.length ? list[0] : fail("there's nothing in it")) : undefined;
  if (sort === "stream") {
    recorder.looks += list.length;
    const next = (all: unknown[]) => made(all, "stream"), best = (order: Order, sign: number) => made(list.length ? [list.reduce((a, b) => (order(a, b) * sign >= 0 ? a : b))] : [], "optional");
    switch (name) {
      case "map": case "mapToObj": case "mapToInt": case "mapToLong": case "mapToDouble": return ([fn]) => next(list.map((one) => call(fn, [one]))); case "boxed": case "parallel": case "asLongStream": return () => self; case "filter": return ([fn]) => next(list.filter((one) => isTrue(call(fn, [one]))));
      case "sorted": return ([fn]) => { const all = [...list]; on.sort(all, fn ? ordered(kit, fn) : compare); return next(all); }; case "distinct": return () => next([...new Unique(list)]); case "limit": return ([size]) => next(list.slice(0, size)); case "skip": return ([size]) => next(list.slice(size));
      case "sum": return () => (list as number[]).reduce((sum, one) => sum + one, 0); case "count": return () => list.length; case "average": return () => made(list.length ? [(list as number[]).reduce((sum, one) => sum + one, 0) / list.length] : [], "optional"); case "max": return ([fn]) => best(fn ? ordered(kit, fn) : compare, 1); case "min": return ([fn]) => best(fn ? ordered(kit, fn) : compare, -1);
      case "toArray": return () => [...list]; case "toList": return () => made([...list], "list"); case "collect": return ([how]) => call(how, [[...list]]); case "anyMatch": return ([fn]) => list.some((one) => call(fn, [one])); case "allMatch": return ([fn]) => list.every((one) => call(fn, [one])); case "noneMatch": return ([fn]) => !list.some((one) => call(fn, [one]));
      case "forEach": return ([fn]) => { list.forEach((one) => call(fn, [one])); }; case "findFirst": return () => made(list.slice(0, 1), "optional"); case "reduce": return ([start, fn]) => list.reduce((sum, one) => call(fn, [sum, one]), start);
    }
    return undefined;
  }
  if (sort === "builder") {
    const at = (i: number) => on.within(list, i);
    switch (name) {
      case "append": return ([one]) => { for (const each of Array.isArray(one) ? one : String(one)) on.push(list, each); return self; }; case "insert": return ([where, one]) => { on.insert(list, where, [...String(one)]); return self; };
      case "reverse": return () => { list.reverse(); recorder.move(list, undefined, list.length); return self; }; case "toString": return () => list.join(""); case "length": return () => list.length; case "isEmpty": return () => !list.length;
      case "charAt": return ([i]) => { recorder.look(list, at(i)); return list[i]; }; case "setCharAt": return ([i, one]) => { list[at(i)] = one; recorder.move(list, i); }; case "deleteCharAt": return ([i]) => { on.remove(list, at(i)); return self; };
      case "delete": return ([from, to]) => { on.remove(list, from, to - from); return self; }; case "setLength": return ([size]) => { list.length = Math.min(list.length, size); recorder.move(list, size); }; case "substring": return ([from, to]) => list.slice(from, to).join(""); case "indexOf": return ([one]) => list.join("").indexOf(one);
    }
    return undefined;
  }
  const front = sort === "deque", empty = (what: string) => on.some(list, what), wanted = (one: unknown) => { const i = list.findIndex((other) => deepSame(one, other)); recorder.looks += i < 0 ? list.length : i + 1; return i; };
  switch (name) {
    case "size": return () => list.length; case "isEmpty": case "empty": return () => !list.length; case "clone": return () => { recorder.looks += list.length; const out = [...list]; return sort ? made(out, sort) : out; };
    case "get": case "elementAt": return ([i]) => { recorder.look(list, on.within(list, i)); return list[i]; }; case "set": return ([i, one]) => { const before = list[on.within(list, i)]; list[i] = one; recorder.move(list, i); return before; };
    case "add": return (given) => { if (given.length > 1) on.insert(list, given[0] === list.length ? given[0] : on.within(list, given[0]), [given[1]]); else on.push(list, given[0]); return true; };
    case "offer": case "addLast": case "offerLast": case "addElement": return ([one]) => { on.push(list, one); return true; }; case "addFirst": case "offerFirst": return ([one]) => { on.unshift(list, one); return true; };
    case "push": return ([one]) => { if (front) on.unshift(list, one); else on.push(list, one); return one; };
    case "pop": return () => { empty("pop"); return front ? on.shift(list) : on.pop(list); };
    case "poll": case "pollFirst": return () => (list.length ? on.shift(list) : null); case "pollLast": return () => (list.length ? on.pop(list) : null);
    case "remove": return (given) => { if (!given.length) { empty("remove"); return on.shift(list); } const i = wanted(given[0]); if (i < 0) return false; if (sort === "heap") { const all = list.filter((_, at) => at !== i); list.length = 0; for (const one of all) on.push(list, one); } else on.remove(list, i); return true; };
    case "removeAt": return ([i]) => on.remove(list, on.within(list, i)); case "removeFirst": return () => { empty("remove"); return on.shift(list); }; case "removeLast": return () => { empty("remove"); return on.pop(list); };
    case "peek": return () => (list.length ? (sort === "stack" ? on.last(list) : on.first(list)) : sort === "stack" ? fail("there's nothing left to look at") : null); case "peekFirst": return () => (list.length ? on.first(list) : null); case "peekLast": return () => (list.length ? on.last(list) : null);
    case "getFirst": case "firstElement": case "element": return () => { empty("get"); return on.first(list); }; case "getLast": case "lastElement": return () => { empty("get"); return on.last(list); };
    case "contains": return ([one]) => wanted(one) >= 0; case "indexOf": return ([one]) => wanted(one); case "lastIndexOf": return ([one]) => { recorder.looks += list.length; for (let i = list.length - 1; i >= 0; i -= 1) if (deepSame(one, list[i])) return i; return -1; };
    case "addAll": return (given) => { const all = [...given.at(-1)]; if (given.length > 1) on.insert(list, given[0], all); else all.forEach((one) => on.push(list, one)); return true; };
    case "clear": return () => { list.length = 0; recorder.move(list, undefined, 1); }; case "sort": return ([by]) => { on.sort(list, by ? ordered(kit, by) : compare); };
    case "forEach": return ([fn]) => { list.forEach((one) => call(fn, [one])); }; case "subList": return ([from, to]) => { if (from < 0 || to > list.length || from > to) fail(`you can't take places ${from} to ${to} of ${list.length} things`); recorder.looks += to - from; return made(list.slice(from, to), "list"); };
    case "stream": return () => made([...list], "stream"); case "toArray": return () => { recorder.looks += list.length; return [...list]; }; case "reversed": return () => made([...list].reverse(), "list"); case "equals": return ([one]) => (sort ? deepSame(list, one) : list === one); case "toString": return () => written(list);
    case "removeIf": return ([fn]) => { const kept = list.filter((one) => !call(fn, [one])), cut = kept.length < list.length; list.splice(0, list.length, ...kept); recorder.move(list, undefined, 1); return cut; }; case "hashCode": return () => list.reduce<number>((sum, one) => (Math.imul(31, sum) + Number(one)) | 0, 1);
    case "iterator": case "listIterator": return () => fail("this page can't step through an iterator yet. Use for (… : …)");
  }
  return undefined;
}
/** Everything you can reach by name: Math, Arrays, Collections and friends. */
export function javaShelf(kit: Kit): Record<string, Record<string, unknown>> {
  const { recorder, fail, call } = kit, on = lists(kit), fn = (name: string, run: (...given: any[]) => unknown) => new Fn(name, (given) => run(...given));
  const all = (of: Record<string, (...given: any[]) => unknown>) => Object.fromEntries(Object.entries(of).map(([name, run]) => [name, fn(name, run)]));
  const number = (one: unknown, real = false) => { const text = String(one).trim(); if (!(real ? /^[-+]?(\d+\.?\d*|\.\d+)$/ : /^[-+]?\d+$/).test(text)) fail(`"${one}" isn't a number`); return Number(text); };
  const by = (get: unknown) => fn("by", (a, b) => compare(call(get, [a]), call(get, [b]))), natural = fn("natural", (a, b) => compare(a, b)), back = fn("back", (a, b) => compare(b, a));
  const best = (list: unknown[], order: Order) => { on.some(list, "choose from"); recorder.looks += list.length; return list.reduce((a, b) => (order(b, a) < 0 ? b : a)); };
  const named = (one: any): string => (typeof one === "string" ? one : one === null ? "null" : sortOf(one) === "builder" ? one.join("") : Array.isArray(one) ? `[${one.map(named).join(", ")}]` : one instanceof Set ? `[${[...one].map(named).join(", ")}]` : one instanceof Map ? `{${[...one].map(([key, value]) => `${named(key)}=${named(value)}`).join(", ")}}` : typeof one === "object" ? written(one) : String(one));
  const print = (one: unknown = "") => { if (recorder.printed.length < 200) recorder.printed.push(named(one)); };
  const sortList = (list: unknown[], ...more: any[]) => { const order = more.find((one) => one instanceof Fn), [from, to] = typeof more[0] === "number" ? more : [0, list.length]; on.sort(list, order ? ordered(kit, order) : compare, from, to); };
  return {
    Math: { ...all(Object.fromEntries(["abs", "ceil", "floor", "sqrt", "cbrt", "max", "min", "pow", "log", "log10", "exp", "hypot", "sin", "cos", "tan", "atan2", "random", "round"].map((name) => [name, (...given: number[]) => (Math as any)[name](...given)]))), ...all({ signum: Math.sign, floorMod: (a, b) => ((a % b) + b) % b, floorDiv: (a, b) => Math.floor(a / b), addExact: (a, b) => a + b, multiplyExact: (a, b) => a * b }), PI: Math.PI, E: Math.E },
    Integer: { MAX_VALUE: 2147483647, MIN_VALUE: -2147483648, ...all({ parseInt: (one) => number(one), valueOf: (one: any) => (typeof one === "number" ? one : number(one)), compare, toString: (one: any) => String(one), max: Math.max, min: Math.min, sum: (a, b) => a + b, bitCount: (one) => [...(one >>> 0).toString(2)].filter((bit) => bit === "1").length, toBinaryString: (one) => (one >>> 0).toString(2), signum: Math.sign }) },
    Long: { MAX_VALUE: 9223372036854775807, MIN_VALUE: -9223372036854775808, ...all({ parseLong: (one) => number(one), valueOf: (one: any) => Number(one), compare, max: Math.max, min: Math.min, sum: (a, b) => a + b, toString: (one: any) => String(one) }) },
    Double: { MAX_VALUE: Number.MAX_VALUE, POSITIVE_INFINITY: Infinity, NEGATIVE_INFINITY: -Infinity, ...all({ parseDouble: (one) => number(one, true), compare, valueOf: Number }) }, Boolean: all({ parseBoolean: (one) => one === "true", compare }),
    Character: all({ isDigit: digit, isLetter: letter, isAlphabetic: letter, isLetterOrDigit: (one) => digit(one) || letter(one), isWhitespace: (one) => /\s/.test(one), isUpperCase: (one) => letter(one) && one === one.toUpperCase() && one !== one.toLowerCase(), isLowerCase: (one) => letter(one) && one === one.toLowerCase() && one !== one.toUpperCase(), toLowerCase: (one) => one.toLowerCase(), toUpperCase: (one) => one.toUpperCase(), getNumericValue: (one) => (digit(one) ? Number(one) : letter(one) ? one.toLowerCase().charCodeAt(0) - 87 : -1), compare: (a, b) => a.charCodeAt(0) - b.charCodeAt(0), valueOf: (one: any) => one, toString: (one: any) => one }),
    String: all({ valueOf: (one: any) => (Array.isArray(one) ? one.join("") : named(one)), join: (by, ...list) => (list.length === 1 && typeof list[0] === "object" ? [...list[0]] : list).join(by), copyValueOf: (one) => one.join("") }),
    Arrays: all({ fill: (list, ...more) => { const [from, to, one] = more.length > 1 ? more : [0, list.length, more[0]]; list.fill(one, from, to); recorder.move(list, undefined, to - from); }, sort: sortList, copyOf: (list, size) => { recorder.looks += list.length; return Array.from({ length: on.room(size) }, (_, i) => (i < list.length ? list[i] : typeof list[0] === "boolean" ? false : typeof list[0] === "number" ? 0 : null)); }, copyOfRange: (list, from, to) => { if (from > to || from < 0) fail(`you can't copy places ${from} to ${to}`); recorder.looks += to - from; return list.slice(from, to); }, asList: (...list) => asSort(list.length === 1 && Array.isArray(list[0]) && !sorts.has(list[0]) && typeof list[0][0] !== "number" ? list[0] : list, "list"), stream: (list, from = 0, to = list.length) => asSort(list.slice(from, to), "stream"), toString: named, deepToString: named, equals: deepSame, deepEquals: deepSame, hashCode: (list) => list.reduce((sum: number, one: unknown) => (Math.imul(31, sum) + Number(one)) | 0, 1) }),
    Collections: all({ sort: sortList, reverse: (list) => { list.reverse(); recorder.move(list, undefined, list.length); }, swap: (list, i, j) => { on.within(list, i); on.within(list, j); [list[i], list[j]] = [list[j], list[i]]; recorder.move(list, i); recorder.move(list, j); }, max: (list, order) => { const all = [...list]; return best(all, (a, b) => (order ? ordered(kit, order) : compare)(b, a)); }, min: (list, order) => best([...list], order ? ordered(kit, order) : compare), reverseOrder: (order) => (order ? fn("back", (a, b) => ordered(kit, order)(b, a)) : back), emptyList: () => asSort([], "list"), emptyMap: () => new Keyed(), emptySet: () => new Unique(), unmodifiableList: (one) => one, singletonList: (one) => asSort([one], "list"), nCopies: (size, one) => asSort(Array.from({ length: on.room(size) }, () => one), "list"), addAll: (list, ...more) => { more.forEach((one) => (list instanceof Set ? list.add(one) : on.push(list, one))); return true; }, frequency: (list, one) => [...list].filter((other) => deepSame(one, other)).length }),
    List: all({ of: (...list) => asSort(list.length === 1 && Array.isArray(list[0]) && !sorts.has(list[0]) && typeof list[0][0] === "object" ? list[0] : list, "list"), copyOf: (list) => { recorder.looks += [...list].length; return asSort([...list], "list"); } }), Set: all({ of: (...list) => new Unique(list), copyOf: (list) => new Unique(list) }),
    Map: { ...all({ of: (...list) => new Keyed(Array.from({ length: list.length / 2 }, (_, i) => [list[2 * i], list[2 * i + 1]] as const)), entry: (key, value) => pair(key, value), ofEntries: (...list) => new Keyed(list as any) }), Entry: all({ comparingByValue: (order) => fn("by", (a, b) => (order ? ordered(kit, order) : compare)(a[1], b[1])), comparingByKey: () => fn("by", (a, b) => compare(a[0], b[0])) }) },
    Comparator: all({ comparingInt: by, comparing: (get, order) => (order ? fn("by", (a, b) => ordered(kit, order)(call(get, [a]), call(get, [b]))) : by(get)), comparingLong: by, comparingDouble: by, naturalOrder: () => natural, reverseOrder: () => back }),
    Objects: all({ equals: deepSame, isNull: (one) => one === null, nonNull: (one) => one !== null, hash: (...list) => list.reduce((sum, one) => (Math.imul(31, sum) + Number(one)) | 0, 1) }),
    Collectors: all({ toList: () => fn("toList", (list) => asSort(list, "list")), toSet: () => fn("toSet", (list) => new Unique(list)), joining: (by = "") => fn("joining", (list) => list.join(by)) }), IntStream: all({ range: (from, to) => asSort(Array.from({ length: on.room(Math.max(0, to - from)) }, (_, i) => from + i), "stream"), rangeClosed: (from, to) => asSort(Array.from({ length: on.room(Math.max(0, to - from + 1)) }, (_, i) => from + i), "stream"), of: (...list) => asSort(list, "stream") }), Stream: all({ of: (...list) => asSort(list, "stream") }),
    System: { out: all({ println: print, print }), err: all({ println: print }), ...all({ arraycopy: (from, at, to, start, size) => { for (let i = 0; i < size; i += 1) on.within(from, at + i); const part = from.slice(at, at + size); part.forEach((one: unknown, i: number) => { to[on.within(to, start + i)] = one; }); recorder.looks += size; recorder.move(to, start, size); }, currentTimeMillis: () => 0, nanoTime: () => 0 }) },
  };
}
