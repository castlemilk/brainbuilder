/**
 * Worked answers in the languages the catalog doesn't have. Each is kept once, and its starting code is cut from it, so
 * the two can never disagree. Pieces are separated by an empty line at the start of a line.
 */
export type TypedLanguage = "typescript" | "java" | "cpp" | "go";
export type Answer = { start: string; answer: string };

const given: Record<TypedLanguage, Record<string, string>> = {
  typescript: {
    Node: `type Node = { value: number; left: Node | null; right: Node | null };`,
    Links: `type Links = { values: number[]; next: (number | null)[]; head: number | null };`,
    Op: `type Op = [name: string, ...values: number[]];`,
  },
  java: {
    Node: `class Node {\n  int value;\n  Node left, right;\n\n  Node(int value, Node left, Node right) {\n    this.value = value;\n    this.left = left;\n    this.right = right;\n  }\n}`,
    Links: `class Links {\n  int[] values;\n  int[] next; // -1 means nothing comes next\n  int head;\n}`,
    Op: `record Op(String name, int[] values) {}`,
  },
  cpp: {
    Node: `struct Node {\n  int value;\n  Node* left = nullptr;\n  Node* right = nullptr;\n};`,
    Links: `struct Links {\n  vector<int> values;\n  vector<int> next; // -1 means nothing comes next\n  int head;\n};`,
    Op: `struct Op {\n  string name;\n  vector<int> values;\n};`,
  },
  go: {
    Node: `type Node struct {\n\tvalue       int\n\tleft, right *Node\n}`,
    Links: `type Links struct {\n\tvalues []int\n\tnext   []int // -1 means nothing comes next\n\thead   int\n}`,
    Op: `type Op struct {\n\tname   string\n\tvalues []int\n}`,
  },
};
const isType = (part: string) => /^(class|record|struct|type)\s/.test(part);
/** Splits at an empty line that isn't inside anything. */
const parts = (text: string) => { const out: string[] = []; let now: string[] = []; for (const line of text.split("\n")) { if (!line && now.length && /^[})]/.test(now.at(-1)!) || (!line && now.length && !now.some((one) => /^\S.*[{(]$/.test(one)))) { out.push(now.join("\n")); now = []; } else if (line || now.length) now.push(line); } if (now.length) out.push(now.join("\n")); return out; };
const inward = (text: string, by = "  ") => text.replace(/^(?=.)/gm, by);

export function open(language: TypedLanguage, raw: string, names: Readonly<Record<string, string>>): Record<string, Answer> {
  const book: Record<string, Answer> = {}, tab = language === "go" ? "\t" : "  ", remark = "// Write your answer here";
  for (const entry of raw.split(/^# /m).slice(1)) {
    const id = entry.slice(0, entry.indexOf("\n")).trim(), all = parts(entry.slice(entry.indexOf("\n") + 1).trim());
    const ready = all.flatMap((one) => (one.startsWith("+") ? one.slice(1).split(" ").map((name) => given[language][name]) : []));
    const types = all.filter((one) => isType(one)), rest = all.filter((one) => !isType(one) && !one.startsWith("+")), main = rest.find((one) => new RegExp(`\\b${names[id]}\\(`).test(one.split("\n")[0]))!;
    const signature = main.split("\n")[0], empty = `${signature}\n${tab}${remark}\n}`;
    // A type in the signature is part of the question. One that's only used inside is part of the answer.
    const asked = types.filter((one) => signature.includes(/^\w+\s+(\w+)/.exec(one)![1])), wrap = (inside: readonly string[]) => (language === "java" ? [`class Solution {\n${inward(inside.join("\n\n"))}\n}`] : inside);
    book[id] = { start: [...ready, ...asked, ...wrap([empty])].join("\n\n"), answer: [...ready, ...types, ...wrap(rest)].join("\n\n") };
  }
  return book;
}
