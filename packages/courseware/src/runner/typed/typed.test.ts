import { codingProblems, loadEveryProblem } from "@brainbuilder/learning-model";
import { describe, expect, it } from "vitest";
import { answersIn, loadEveryAnswer, type TypedLanguage } from "../../answers";
import { drawer, run, same } from "../index";

await Promise.all([loadEveryProblem(), loadEveryAnswer()]);

const names = Object.fromEntries(codingProblems.map((problem) => [problem.id, problem.functionName]));
describe.each(["typescript", "java", "cpp", "go"] as const)("worked answers in %s", (language) => {
  const book = answersIn(language, names);
  it.each(codingProblems.map((problem) => [problem.id, problem] as const))("gets every example of %s right", (id, problem) => {
    for (const test of problem.tests) {
      const trace = run(language, book[id].answer, { name: problem.functionName, args: test.args });
      expect(trace.trouble).toBeUndefined();
      expect(same(trace.result, test.expected), `${JSON.stringify(trace.result)} for ${JSON.stringify(test.expected)}`).toBe(true);
      expect(trace.steps.length).toBeGreaterThan(1);
      for (const step of trace.steps) expect(step.says).not.toMatch(language === "typescript" ? /NaN|\[object|—/ : /undefined|NaN|\[object|—/);
      expect(() => drawer(trace, book[id].answer)(Math.floor(trace.steps.length / 2))).not.toThrow();
    }
  });
  it("starts everybody off with something that can be read", () => {
    for (const problem of codingProblems) {
      const { trouble } = run(language, book[problem.id].start, { name: problem.functionName, args: problem.tests[0].args });
      expect(["spelling", "missing"], `${problem.id}: ${trouble?.says}`).not.toContain(trouble?.kind);
      expect(book[problem.id].start).toContain("Write your answer here");
    }
  });
});

const go = (language: TypedLanguage, code: string, ...args: unknown[]) => run(language, code, { name: "f", args });
describe("doing things the way each language does", () => {
  it("throws away what's left over when whole numbers are divided", () => {
    expect(go("java", "int f(int a, int b) { return a / b; }", -7, 2).result).toBe(-3);
    expect(go("cpp", "int f(int a, int b) { return a % b; }", -7, 2).result).toBe(-1);
    expect(go("go", "func f(a, b int) float64 { return float64(a) / float64(b) }", 7, 2).result).toBe(3.5);
    expect(go("java", "int f(int a) { return a / 0; }", 1).trouble?.says).toMatch(/divide by zero/);
  });
  it("lets an int run out of room in Java and C++, and has more room in a long", () => {
    expect(go("java", "int f(int a) { return a + 1; }", 2147483647).result).toBe(-2147483648);
    expect(go("java", "long f(int a) { long b = a; return b + 1; }", 2147483647).result).toBe(2147483648);
  });
  it("says so when a place isn't there", () => {
    for (const [language, code] of [["java", "int f(int[] a) { return a[3]; }"], ["cpp", "int f(vector<int> a) { return a[3]; }"], ["go", "func f(a []int) int { return a[3] }"]] as const) expect(go(language, code, [1, 2, 3]).trouble).toMatchObject({ kind: "running", line: 1, says: expect.stringMatching(/no place 3\. The places go from 0 to 2/) });
  });
  it("hands over a copy in C++, unless it says &", () => {
    const code = (sign: string) => `void change(vector<int>${sign} a, int${sign} b) {\n  a[0] = 9;\n  b = 9;\n}\nvector<int> f(vector<int> a) {\n  int b = 1;\n  change(a, b);\n  return {a[0], b};\n}`;
    expect(go("cpp", code(""), [1, 2]).result).toEqual([1, 1]);
    expect(go("cpp", code("&"), [1, 2]).result).toEqual([9, 9]);
    expect(go("cpp", "struct P { int x; };\nint f() { P a{1}; P b = a; b.x = 5; return a.x; }").result).toBe(1);
    expect(go("cpp", "struct P { int x; };\nint f() { P* a = new P{1}; P* b = a; b->x = 5; return a->x; }").result).toBe(5);
    expect(go("cpp", "int f(vector<int> a) { for (int& x : a) x *= 2; int& last = a.back(); last += 1; return a[0] + a[1]; }", [1, 2]).result).toBe(7);
  });
  it("shares lists in Go, but not a list that's been added to", () => {
    expect(go("go", "func set(a []int) {\n\ta[0] = 9\n\ta = append(a, 4)\n}\nfunc f(a []int) []int {\n\tset(a)\n\treturn a\n}", [1, 2]).result).toEqual([9, 2]);
    expect(go("go", "func f() int {\n\tm := map[string]int{}\n\tm[\"a\"]++\n\treturn m[\"a\"] + m[\"b\"]\n}").result).toBe(1);
    expect(go("go", "func f(a []int) []int {\n\tb := a[1:]\n\tb[0] = 5\n\treturn a\n}", [1, 2]).trouble?.says).toMatch(/through a slice/);
  });
  it("knows a letter is a number underneath", () => {
    expect(go("java", "int f(String s) { return s.charAt(0) - 'a'; }", "c").result).toBe(2);
    expect(go("java", "String f(String s) { char c = s.charAt(0); c++; return \"\" + c; }", "c").result).toBe("d");
    expect(go("cpp", "string f(string s) { s[0] = s[0] - 'a' + 'A'; return s; }", "cat").result).toBe("Cat");
    expect(go("go", "func f(s string) int { return int(s[0] - 'a') }", "c").result).toBe(2);
  });
  it("keeps the smallest on top in Java, and the biggest in C++", () => {
    expect(go("java", "int f(int[] a) { PriorityQueue<Integer> q = new PriorityQueue<>(); for (int x : a) q.add(x); return q.poll(); }", [3, 1, 2]).result).toBe(1);
    expect(go("cpp", "int f(vector<int> a) { priority_queue<int> q; for (int x : a) q.push(x); return q.top(); }", [3, 1, 2]).result).toBe(3);
  });
  it("shows a class's own fields, and lets a method use them by name", () => {
    const trace = go("java", "class Solution {\n  int count = 0;\n  int f(int[] a) {\n    for (int x : a) add(x);\n    return count;\n  }\n  void add(int x) { count += x; }\n}", [1, 2]);
    expect(trace.result).toBe(3); expect(trace.steps.at(-1)!.vars.map(([name]) => name)).toContain("count");
  });
  it("adds to a list in a Go map that hasn't got one yet, and puts a long list in order without taking for ever", () => {
    expect(go("go", "func f(a []int) int {\n\tm := map[int][]int{}\n\tfor _, x := range a {\n\t\tm[x%2] = append(m[x%2], x)\n\t}\n\treturn len(m[1])*10 + len(m)\n}", [1, 2, 3, 5]).result).toBe(32);
    const long = Array.from({ length: 200 }, (_, i) => (i * 73) % 200), sorted = go("go", "func f(a []int) []int {\n\tsort.Slice(a, func(i, j int) bool { return a[i] < a[j] })\n\treturn a\n}", long);
    expect(sorted.result).toEqual(long.map((_, i) => i));
  });
  it("says what's wrong, and on which line", () => {
    expect(go("java", "int f(int a) {\n  int b = a\n  return b;\n}", 1).trouble).toMatchObject({ kind: "spelling", line: 2, says: expect.stringMatching(/semicolon/) });
    expect(go("cpp", "int f(int a) {\n  return b;\n}", 1).trouble).toMatchObject({ kind: "running", line: 2, says: expect.stringMatching(/no `b` here/) });
    expect(go("go", "func f(a int) int {\n\tfor {\n\t}\n}", 1).trouble?.kind).toBe("long");
    expect(go("typescript", "enum A { B }\nfunction f() {}").trouble).toMatchObject({ kind: "spelling", line: 1 });
    expect(go("java", "int g() { return 1; }").trouble?.kind).toBe("missing");
    expect(go("java", "class Node { int v; Node next; }\nint f() { Node a = null; return a.v; }").trouble?.says).toMatch(/`a` is null/);
  });
  it("can't get at the page it's on", () => {
    for (const [language, code] of [["typescript", "function f(): unknown { return (window as any).document; }"], ["java", "Object f() { return window; }"], ["cpp", "auto f() { return globalThis; }"], ["go", "func f() any { return document }"], ["java", "Object f() { return \"\".constructor; }"], ["go", "func f(a []int) any { return a.constructor }"]] as const) { const { result, trouble } = go(language, code, [1]); expect(result === undefined && Boolean(trouble) || result === undefined).toBe(true); }
  });
});
