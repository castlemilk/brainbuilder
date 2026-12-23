import { describe, expect, it } from "vitest";
import { runInNewContext } from "node:vm";
import { spawnSync } from "node:child_process";
import { redBlackTechniques } from "./content/techniques-red-black";

type Node = { key: number; red: boolean; left: Node | null; right: Node | null };
type Inspection = { valid: boolean; blackHeight: number; height: number };
const lesson = redBlackTechniques[0];

function executable() {
  return runInNewContext(`${lesson.javascript}\n({llrbInsert, llrbHas, llrbInorder, llrbInspect, redBlackSummary})`, {}, { timeout: 1000 }) as {
    llrbInsert: (root: Node | null, key: number) => Node;
    llrbHas: (root: Node | null, key: number) => boolean;
    llrbInorder: (root: Node | null) => number[];
    llrbInspect: (root: Node | null) => Inspection;
    redBlackSummary: (keys: number[], query: number) => unknown;
  };
}

function permutations(keys: number[]): number[][] {
  if (!keys.length) return [[]];
  return keys.flatMap((key, index) => permutations(keys.filter((_, i) => i !== index)).map(rest => [key, ...rest]));
}

const histories = [
  ...permutations([-3, 0, 2, 5, 9]),
  [30, 20, 10, 25, 27, 20],
  [0, 0, 0, -1, -1, 2, 2, 0],
  [-2.5, 0.25, 3.75, -2.5],
  Array.from({ length: 256 }, (_, i) => i),
  Array.from({ length: 256 }, (_, i) => 255 - i),
];

/** Checks structure directly, independent of the lesson's validator/repair code. */
function oracle(root: Node | null, expectedKeys: number[]) {
  const ordered: number[] = [], blackCounts: number[] = [];
  let height = 0;
  expect(root?.red ?? false).toBe(false);
  function visit(node: Node | null, lower: number, upper: number, blacks: number, depth: number, redParent: boolean) {
    if (node === null) {
      blackCounts.push(blacks + 1); // include the terminal black NIL
      height = Math.max(height, depth);
      return;
    }
    // Asked of about 65,000 boxes, so these are plain checks that only reach for the test library when one is wrong.
    if (!(node.key > lower && node.key < upper)) expect.fail(`${node.key} should be between ${lower} and ${upper}`);
    if (node.right?.red) expect.fail(`${node.key} has a red link on its right`);
    if (redParent && node.red) expect.fail(`${node.key} is red under red`);
    const next = blacks + (node.red ? 0 : 1);
    visit(node.left, lower, node.key, next, depth + 1, node.red);
    ordered.push(node.key);
    visit(node.right, node.key, upper, next, depth + 1, node.red);
  }
  visit(root, -Infinity, Infinity, 0, 0, false);
  expect(new Set(blackCounts).size).toBe(1);
  const expected = [...new Set(expectedKeys)].sort((a, b) => a - b);
  expect(ordered).toEqual(expected);
  expect(height).toBeLessThanOrEqual(2 * Math.log2(expected.length + 1));
  return { valid: true, blackHeight: blackCounts[0], height };
}

describe("red-black insertion teaching material", () => {
  it("checks invariants, sorted keys and membership after every insertion prefix", () => {
    const code = executable();
    let checkedPrefixes = 0;
    for (const keys of histories) {
      let root: Node | null = null;
      const inserted: number[] = [];
      expect(code.llrbHas(root, 17)).toBe(false);
      expect(code.llrbInspect(root)).toEqual(oracle(root, []));
      for (const key of keys) {
        inserted.push(key);
        root = code.llrbInsert(root, key);
        expect(code.llrbInspect(root)).toEqual(oracle(root, inserted));
        expect(Array.from(code.llrbInorder(root))).toEqual([...new Set(inserted)].sort((a, b) => a - b));
        // One comparison for all of them.
        const queries = [-4, -3, 0, 0.25, 2, 5, 9, 27, 256];
        expect(queries.map((query) => [query, code.llrbHas(root, query)]), keys.join(",")).toEqual(queries.map((query) => [query, inserted.includes(query)]));
        checkedPrefixes++;
      }
    }
    expect(checkedPrefixes).toBe(1130);
  });

  it("matches the exact narrated states and duplicate semantics", () => {
    const code = executable();
    const shape = (node: Node | null): unknown => node === null ? null : [node.key, node.red ? "R" : "B", shape(node.left), shape(node.right)];
    let root: Node | null = null;
    const states: unknown[] = [];
    for (const key of [30, 20, 10, 25, 27, 20]) {
      root = code.llrbInsert(root, key);
      states.push(shape(root));
    }
    expect(states).toEqual([
      [30, "B", null, null],
      [30, "B", [20, "R", null, null], null],
      [20, "B", [10, "B", null, null], [30, "B", null, null]],
      [20, "B", [10, "B", null, null], [30, "B", [25, "R", null, null], null]],
      [27, "B", [20, "R", [10, "B", null, null], [25, "B", null, null]], [30, "B", null, null]],
      [27, "B", [20, "R", [10, "B", null, null], [25, "B", null, null]], [30, "B", null, null]],
    ]);
    expect(JSON.parse(JSON.stringify(code.redBlackSummary(...lesson.example.args as [number[], number])))).toEqual(lesson.example.expected);
    expect(code.redBlackSummary([], 8)).toEqual({ ordered: [], contains: false, root: null, valid: true, blackHeight: 1, height: 0 });
    expect(code.redBlackSummary([9, 7, 5], 7)).toEqual({ ordered: [5, 7, 9], contains: true, root: 7, valid: true, blackHeight: 3, height: 2 });
  });

  it("rejects each invariant failure, including ancestor bounds and missing-child black height", () => {
    const code = executable();
    const node = (key: number, red: boolean, left: Node | null = null, right: Node | null = null): Node => ({ key, red, left, right });
    const invalid = [
      node(10, true), // red root
      node(10, false, null, node(12, true)), // right red link
      node(10, false, node(8, true, node(5, true))), // adjacent reds
      node(10, false, node(5, false)), // black heights differ at missing child
      node(10, false, node(5, false), node(20, false, node(8, true))), // local 8<20 passes; ancestor 8>10 fails
      node(10, false, node(10, true)), // duplicate node key
    ];
    for (const root of invalid) expect(code.llrbInspect(root).valid).toBe(false);
  });

  it("executes the same Python histories against independent tree and set oracles", () => {
    const script = `import json, sys, math
payload = json.load(sys.stdin)
exec(payload["python"])
prefixes = 0
for keys in payload["histories"]:
    root = None
    inserted = set()
    for key in keys:
        root = llrbInsert(root, key)
        inserted.add(key)
        counts, ordered, heights = [], [], []
        assert not root["red"]
        def check(node, lo, hi, black, depth, parent_red):
            if node is None:
                counts.append(black + 1)
                heights.append(depth)
                return
            assert lo < node["key"] < hi
            assert node["right"] is None or not node["right"]["red"]
            assert not (parent_red and node["red"])
            b = black + (0 if node["red"] else 1)
            check(node["left"], lo, node["key"], b, depth + 1, node["red"])
            ordered.append(node["key"])
            check(node["right"], node["key"], hi, b, depth + 1, node["red"])
        check(root, float("-inf"), float("inf"), 0, 0, False)
        assert len(set(counts)) == 1
        assert ordered == sorted(inserted)
        assert max(heights) <= 2 * math.log2(len(inserted) + 1)
        assert llrbInspect(root) == {"valid": True, "blackHeight": counts[0], "height": max(heights)}
        assert llrbInorder(root) == sorted(inserted)
        for query in [-4, -3, 0, 0.25, 2, 5, 9, 27, 256]:
            assert llrbHas(root, query) == (query in inserted)
        prefixes += 1
assert redBlackSummary(*payload["example"]["args"]) == payload["example"]["expected"]
assert redBlackSummary([], 8) == {"ordered": [], "contains": False, "root": None, "valid": True, "blackHeight": 1, "height": 0}
print(json.dumps({"prefixes": prefixes}))`;
    const result = spawnSync("python3", ["-c", script], {
      input: JSON.stringify({ python: lesson.python, histories, example: lesson.example }), encoding: "utf8", timeout: 15000,
    });
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ prefixes: 1130 });
  });
});
