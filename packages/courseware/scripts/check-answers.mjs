/**
 * Runs every worked answer, and all the explorer's code, in the real language, against every example. The page's own runner is checked by the tests;
 * this checks that the answers are right in Java, C++, Go and TypeScript themselves.
 *
 *   node scripts/check-answers.mjs [java|cpp|go|typescript …] [--set lists]
 *
 * With --set, only that set of problems from learning-model/src/here/sets is checked.
 *
 * It needs a JDK, g++, Go and this repo's TypeScript. Anything that isn't installed is said, not skipped quietly.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { open } from "../src/answers/book.ts";
import { cpp } from "../src/answers/cpp.ts";
import { go } from "../src/answers/go.ts";
import { java } from "../src/answers/java.ts";
import { typescript } from "../src/answers/typescript.ts";
import { cpp as cppHere } from "../src/answers/here/cpp.ts";
import { go as goHere } from "../src/answers/here/go.ts";
import { java as javaHere } from "../src/answers/here/java.ts";
import { typescript as typescriptHere } from "../src/answers/here/typescript.ts";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const catalog = JSON.parse(readFileSync(join(root, "packages/learning-model/src/coding-public-catalog.json"), "utf8"));
const answers = Array.isArray(catalog) ? catalog : (catalog.problems ?? Object.values(catalog)[0]), books = { java, cpp, go, typescript };
const load = async (path) => { const { outputFiles } = await build({ entryPoints: [join(root, path)], bundle: true, write: false, format: "esm", platform: "node", logLevel: "error" }); return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`); };
const { jobs, argsOf, codeOf } = await load("packages/courseware/src/explorer/index.ts"), { hereProblems, loadEveryProblem, setOfProblem } = await load("packages/learning-model/src/here/index.ts"), { files: answerFiles } = await load("packages/courseware/src/answers/here/index.ts"), { casesHere, codingProblems } = await load("packages/learning-model/src/coding.ts");
await loadEveryProblem();
const answerSets = Object.fromEntries(await Promise.all(Object.entries(answerFiles).map(async ([set, file]) => [set, await file()])));
const all = (language) => Object.values(answerSets).map((one) => one[language]).join(""), booksHere = { java: javaHere + all("java"), cpp: cppHere + all("cpp"), go: goHere + all("go"), typescript: typescriptHere + all("typescript") };
const at = process.argv.indexOf("--set"), only = at > 0 ? process.argv[at + 1] : undefined, words = process.argv.slice(2).filter((_, i) => at < 0 || (i + 2 !== at && i + 1 !== at));
/** The explorer's code, told apart by entry and act. What the JavaScript says is what the others have to say. */
const shown = jobs.flatMap((job) => job.entries.flatMap((entry) => entry.acts.map((act) => ({ id: `${entry.id}.${act.id}`, functionName: act.call.javascript, act, tests: job.presets.map(({ values }) => { const args = argsOf(act, values); return { args, expected: new Function("args", `${codeOf(act, "javascript")}\nreturn ${act.call.javascript}(...args);`)(structuredClone(args)) }; }) }))));
const sets = only ? [{ title: "here", problems: hereProblems.filter((one) => setOfProblem(one.id) === only).map((one) => ({ ...one, tests: one.here.cases })), raw: (language) => answerSets[only][language] }] : [{ title: "answers", problems: answers, raw: (language) => books[language] }, { title: "here", problems: hereProblems.map((one) => ({ ...one, tests: one.here.cases })), raw: (language) => booksHere[language] }, { title: "more", problems: codingProblems.filter((one) => !one.here && casesHere(one)).map((one) => ({ ...one, tests: casesHere(one).cases })), raw: (language) => books[language] }, { title: "explorer", problems: shown, raw: (language) => shown.map((one) => `# ${one.id}\n${codeOf(one.act, language)}`).join("\n\n") }];
const text = JSON.stringify;

/** What the main function takes, as the language writes it. */
function takes(language, answer, name) {
  const line = answer.split("\n").find((one) => new RegExp(`\\b${name}\\(`).test(one) && /^\s*(?!if|for|while|return)\S.*\{$/.test(one)), inside = line.slice(line.indexOf(`${name}(`) + name.length + 1);
  let deep = 1, end = 0; while (deep) { const one = inside[end++]; if ("(<[{".includes(one)) deep += 1; if (")>]}".includes(one)) deep -= 1; }
  const parts = []; let now = ""; deep = 0;
  for (const one of inside.slice(0, end - 1)) { if ("(<[{".includes(one)) deep += 1; if (")>]}".includes(one)) deep -= 1; if (one === "," && !deep) { parts.push(now.trim()); now = ""; } else now += one; }
  if (now.trim()) parts.push(now.trim());
  if (language === "go") { const all = parts.map((one) => one.split(/\s+(.*)/)[1]); for (let i = all.length - 2; i >= 0; i -= 1) all[i] ??= all[i + 1]; return all; }
  return parts.map((one) => (language === "typescript" ? one.replace(/^\w+:\s*/, "") : one.replace(/\s*\w+$/, "").replace(/^const /, "").replace(/&$/, "").trim()));
}
const writes = {
  java(type, value) {
    if (type.endsWith("[]")) return `new ${type} {${value.map((one) => { const inner = writes.java(type.slice(0, -2), one); return inner; }).join(", ")}}`;
    if (type.startsWith("List<")) return `new ArrayList<>(Arrays.asList(${value.map((one) => writes.java(type.slice(5, -1), one)).join(", ")}))`;
    if (type === "Op") return `new Op(${text(value[0])}, new int[] {${value.slice(1).join(", ")}})`;
    if (type === "Links") return `links(${writes.java("int[]", value.values)}, ${writes.java("int[]", value.next.map((one) => one ?? -1))}, ${value.head ?? -1})`;
    if (type === "Node" && value && "next" in value) return `new Node(${value.value}, ${writes.java("Node", value.next)})`;
    if (type === "Node") return value ? `new Node(${value.value}, ${writes.java("Node", value.left)}, ${writes.java("Node", value.right)})` : "null";
    return text(value);
  },
  cpp(type, value) {
    if (type.startsWith("vector<")) return `${type}{${value.map((one) => writes.cpp(type.slice(7, -1), one)).join(", ")}}`;
    if (type === "Op") return `Op{${text(value[0])}, {${value.slice(1).join(", ")}}}`;
    if (type === "Links") return `Links{{${value.values.join(", ")}}, {${value.next.map((one) => one ?? -1).join(", ")}}, ${value.head ?? -1}}`;
    if (type === "Node*" && value && "next" in value) return `new Node{${value.value}, ${writes.cpp(type, value.next)}}`;
    if (type === "Node*") return value ? `new Node{${value.value}, ${writes.cpp(type, value.left)}, ${writes.cpp(type, value.right)}}` : "nullptr";
    return type === "string" ? `string(${text(value)})` : text(value);
  },
  go(type, value) {
    if (type.startsWith("[]")) return `${type}{${value.map((one) => writes.go(type.slice(2), one)).join(", ")}}`;
    if (type === "Op") return `Op{${text(value[0])}, []int{${value.slice(1).join(", ")}}}`;
    if (type === "Links") return `Links{[]int{${value.values.join(", ")}}, []int{${value.next.map((one) => one ?? -1).join(", ")}}, ${value.head ?? -1}}`;
    if (type === "*Node" && value && "next" in value) return `&Node{${value.value}, ${writes.go(type, value.next)}}`;
    if (type === "*Node") return value ? `&Node{${value.value}, ${writes.go(type, value.left)}, ${writes.go(type, value.right)}}` : "nil";
    return text(value);
  },
  typescript: (_, value) => text(value),
};
const same = (a, b) => (typeof a === "number" && typeof b === "number" ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)) : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((one, i) => same(one, b[i])) : a && b && typeof a === "object" && typeof b === "object" ? Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((key) => same(a[key], b[key])) : a === b);
/** A chain says −1 where the examples say nothing. */
const back = (value) => (value && typeof value === "object" && Array.isArray(value.next) && "head" in value ? { ...value, next: value.next.map((one) => (one === -1 ? null : one)), head: value.head === -1 ? null : value.head } : value);
const run = (command, args, cwd) => { const out = spawnSync(command, args, { cwd, encoding: "utf8", maxBuffer: 1 << 26 }); if (out.error?.code === "ENOENT") throw new Error(`${command} isn't installed, so these weren't checked`); if (out.status !== 0) throw new Error(`${command} said no:\n${(out.stderr || out.stdout).slice(0, 4000)}`); return out.stdout; };

const checks = {
  java(book, dir, problems) {
    problems.forEach((one, i) => {
      const { answer } = book[one.id], types = takes("java", answer, one.functionName), all = answer.replace("class Solution", "class Solution");
      mkdirSync(join(dir, `p${i}`));
      writeFileSync(join(dir, `p${i}`, "Checks.java"), `package p${i};\nimport java.util.*;\n${all}\npublic class Checks {\n${/^class Links/m.test(all) ? "static Links links(int[] values, int[] next, int head) { Links one = new Links(); one.values = values; one.next = next; one.head = head; return one; }\n" : ""}public static void run(java.util.function.Consumer<Object> out) {\n${one.tests.map((test) => `out.accept(new Solution().${one.functionName}(${test.args.map((value, j) => writes.java(types[j], value)).join(", ")}));`).join("\n")}\n}\n}\n`);
    });
    writeFileSync(join(dir, "Main.java"), `import java.util.*;\npublic class Main {\nstatic String json(Object one) throws Exception {\nif (one == null) return "null";\nif (one instanceof Number || one instanceof Boolean) return one.toString();\nif (one instanceof String || one instanceof Character) return "\\"" + one + "\\"";\nList<String> parts = new ArrayList<>();\nif (one.getClass().isArray()) { for (int i = 0; i < java.lang.reflect.Array.getLength(one); i++) parts.add(json(java.lang.reflect.Array.get(one, i))); return "[" + String.join(",", parts) + "]"; }\nif (one instanceof Iterable<?> all) { for (Object each : all) parts.add(json(each)); return "[" + String.join(",", parts) + "]"; }\nif (one instanceof Map<?, ?> map) { for (var each : map.entrySet()) parts.add("\\"" + each.getKey() + "\\":" + json(each.getValue())); return "{" + String.join(",", parts) + "}"; }\nboolean run = one.getClass().getSimpleName().equals("Run");\nfor (var field : one.getClass().getDeclaredFields()) { field.setAccessible(true); parts.add((run ? "" : "\\"" + field.getName() + "\\":") + json(field.get(one))); }\nreturn (run ? "[" : "{") + String.join(",", parts) + (run ? "]" : "}");\n}\npublic static void main(String[] args) {\njava.util.function.Consumer<Object> out = one -> { try { System.out.println(json(one)); } catch (Exception problem) { throw new RuntimeException(problem); } };\n${problems.map((_, i) => `p${i}.Checks.run(out);`).join("\n")}\n}\n}\n`);
    run("javac", ["-d", "out", "Main.java", ...problems.map((_, i) => `p${i}/Checks.java`)], dir);
    return run("java", ["-cp", "out", "Main"], dir);
  },
  cpp(book, dir, problems) {
    const show = `template <class T> void say(const T& one) { if constexpr (is_same_v<T, bool>) cout << (one ? "true" : "false"); else if constexpr (is_same_v<T, char>) cout << '"' << one << '"'; else cout << one; }\nvoid say(const string& one) { cout << '"' << one << '"'; }\ntemplate <class T> void say(const optional<T>& one) { if (one) say(*one); else cout << "null"; }\ntemplate <class T> void say(const vector<T>& all);\ntemplate <class T> void say(const map<string, T>& all) { cout << "{"; bool first = true; for (auto& [key, one] : all) { if (!first) cout << ","; first = false; cout << '"' << key << "\\":"; say(one); } cout << "}"; }\n`;
    writeFileSync(join(dir, "main.cpp"), `#include <bits/stdc++.h>\nusing namespace std;\n${problems.map((one, i) => {
      const { answer } = book[one.id], types = takes("cpp", answer, one.functionName), has = (name) => new RegExp(`^struct ${name}`, "m").test(answer);
      return `namespace p${i} {\n${answer}\n${show}${has("Node") && /Node\* next;/.test(answer) ? 'void say(Node* one) { if (!one) { cout << "null"; return; } cout << "{\\"value\\":" << one->value << ",\\"next\\":"; say(one->next); cout << "}"; }\n' : has("Node") ? 'void say(Node* one) { if (!one) { cout << "null"; return; } cout << "{\\"value\\":" << one->value << ",\\"left\\":"; say(one->left); cout << ",\\"right\\":"; say(one->right); cout << "}"; }\n' : ""}${has("Links") ? 'void say(const Links& one) { cout << "{\\"values\\":"; say(one.values); cout << ",\\"next\\":"; say(one.next); cout << ",\\"head\\":" << one.head << "}"; }\n' : ""}${has("Run") ? 'void say(const Run& one) { cout << "["; say(one.letter); cout << "," << one.count << "]"; }\n' : ""}template <class T> void say(const vector<T>& all) { cout << "["; for (size_t i = 0; i < all.size(); i++) { if (i) cout << ","; if constexpr (is_same_v<T, bool>) say((bool)all[i]); else say(all[i]); } cout << "]"; }\nvoid run() {\n${one.tests.map((test) => `{ ${test.args.map((value, j) => `${types[j]} a${j} = ${writes.cpp(types[j], value)};`).join(" ")} say(${one.functionName}(${test.args.map((_, j) => `a${j}`).join(", ")})); cout << "\\n"; }`).join("\n")}\n}\n}`;
    }).join("\n")}\nint main() {\ncout << setprecision(15);\n${problems.map((_, i) => `p${i}::run();`).join("\n")}\n}\n`);
    run("g++", ["-std=c++17", "-O0", "-fsanitize=address,undefined", "-fno-sanitize-recover=undefined", "-o", "main", "main.cpp"], dir);
    const out = spawnSync("./main", { cwd: dir, encoding: "utf8", maxBuffer: 1 << 26, env: { ...process.env, ASAN_OPTIONS: "detect_leaks=0" } }); if (out.status !== 0) throw new Error(`it stopped part way:\n${out.stderr.slice(0, 2000)}`); return out.stdout;
  },
  go(book, dir, problems) {
    const from = { heap: "container/heap", sort: "sort", slices: "slices", strings: "strings", math: "math", strconv: "strconv" };
    writeFileSync(join(dir, "go.mod"), "module check\n\ngo 1.22\n");
    problems.forEach((one, i) => {
      const { answer } = book[one.id], types = takes("go", answer, one.functionName), uses = Object.entries(from).filter(([name]) => new RegExp(`\\b${name}\\.[A-Z]`).test(answer)).map(([, path]) => path);
      mkdirSync(join(dir, `p${i}`)); writeFileSync(join(dir, `p${i}`, "answer.go"), `package p${i}\n\n${uses.map((path) => `import "${path}"\n`).join("")}${uses.length ? "\n" : ""}${answer}\n`);
      writeFileSync(join(dir, `p${i}`, "run.go"), `package p${i}\n\nfunc Checks(out func(any)) {\n${one.tests.map((test) => `\tout(${one.functionName}(${test.args.map((value, j) => writes.go(types[j], value)).join(", ")}))`).join("\n")}\n}\n`);
    });
    writeFileSync(join(dir, "main.go"), `package main\n\nimport (\n"fmt"\n"reflect"\n"sort"\n"strings"\n${problems.map((_, i) => `"check/p${i}"`).join("\n")}\n)\n\nfunc json(one reflect.Value) string {\nswitch one.Kind() {\ncase reflect.Invalid: return "null"\ncase reflect.Interface, reflect.Pointer: if one.IsNil() { return "null" }; return json(one.Elem())\ncase reflect.Int: return fmt.Sprint(one.Int())\ncase reflect.Float64: return fmt.Sprint(one.Float())\ncase reflect.Bool: return fmt.Sprint(one.Bool())\ncase reflect.String: return "\\"" + one.String() + "\\""\ncase reflect.Slice: parts := []string{}; for i := 0; i < one.Len(); i++ { parts = append(parts, json(one.Index(i))) }; return "[" + strings.Join(parts, ",") + "]"\ncase reflect.Map: parts := []string{}; for _, key := range one.MapKeys() { parts = append(parts, json(key) + ":" + json(one.MapIndex(key))) }; sort.Strings(parts); return "{" + strings.Join(parts, ",") + "}"\ncase reflect.Struct: parts := []string{}; run := one.Type().Name() == "Run"; for i := 0; i < one.NumField(); i++ { value := json(one.Field(i)); if !run { value = "\\"" + one.Type().Field(i).Name + "\\":" + value }; parts = append(parts, value) }; if run { return "[" + strings.Join(parts, ",") + "]" }; return "{" + strings.Join(parts, ",") + "}"\n}\nreturn "\\"?\\""\n}\n\nfunc main() {\nout := func(one any) { fmt.Println(json(reflect.ValueOf(one))) }\n${problems.map((_, i) => `p${i}.Checks(out)`).join("\n")}\n}\n`);
    run("go", ["vet", "./..."], dir);
    const untidy = run("gofmt", ["-l", ...problems.map((_, i) => `p${i}/answer.go`)], dir).trim(); if (untidy) console.log(`go: gofmt would change ${untidy.split("\n").map((path) => problems[Number(/p(\d+)/.exec(path)[1])].id).join(", ")}`);
    return run("go", ["run", "."], dir);
  },
  typescript(book, dir, problems) {
    problems.forEach((one, i) => writeFileSync(join(dir, `p${i}.ts`), `${book[one.id].answer}\nexport const out = [\n${one.tests.map((test) => `${one.functionName}(${test.args.map(text).join(", ")}),`).join("\n")}\n];\n`));
    writeFileSync(join(dir, "main.ts"), `${problems.map((_, i) => `import { out as o${i} } from "./p${i}.js";`).join("\n")}\nfor (const all of [${problems.map((_, i) => `o${i}`).join(", ")}]) for (const one of all) console.log(JSON.stringify(one));\n`);
    writeFileSync(join(dir, "package.json"), '{"type":"module"}');
    run(process.execPath, [join(root, "node_modules/typescript/bin/tsc"), "--strict", "--target", "es2022", "--module", "nodenext", "--moduleResolution", "nodenext", "--lib", "es2022,dom", "--outDir", "out", "main.ts"], dir);
    writeFileSync(join(dir, "out", "package.json"), '{"type":"module"}'); return run(process.execPath, ["out/main.js"], dir);
  },
};

const wanted = words.length ? words : Object.keys(checks);
let bad = 0;
for (const language of wanted) {
  const dir = mkdtempSync(join(tmpdir(), `answers-${language}-`));
  try {
    for (const { title, problems, raw } of sets) {
      const home = join(dir, title); mkdirSync(home);
      const book = open(language, raw(language), Object.fromEntries([...(title === "more" ? codingProblems : []), ...problems].map((one) => [one.id, one.functionName]))), missing = problems.filter((one) => !book[one.id]); if (missing.length) throw new Error(`nothing for ${missing.map((one) => one.id).join(", ")}`);
      const lines = checks[language](book, home, problems).trimEnd().split("\n"); let at = 0, right = 0;
      for (const one of problems) for (const test of one.tests) { const said = back(JSON.parse(lines[at++] ?? '"nothing"')); if (same(said, test.expected)) right += 1; else { bad += 1; console.log(`${language} ${one.id}: ${text(test.args).slice(0, 80)} gave ${text(said)?.slice(0, 80)}, not ${text(test.expected).slice(0, 80)}`); } }
      console.log(`${language} ${title}: ${right} of ${at} examples right, ${problems.length} pieces of code`);
    }
  } catch (problem) { bad += 1; console.log(`${language}: ${problem.message}`); } finally { rmSync(dir, { recursive: true, force: true }); }
}
process.exitCode = bad ? 1 : 0;
