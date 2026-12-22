import { describe, expect, it } from "vitest";
import {
  buildLearningExample,
  extractGitHistory,
  extractBugSignals,
  inferConcepts,
  noveltyKeyFor,
  pullRequestsToChanges,
  selectNovelExamples,
  type RawChange
} from "./index";

const fix: RawChange = {
  source: "commit",
  ref: "abc123",
  title: "Fix memo cache for repeated subproblems",
  body: "Adds a regression test for the off-by-one base case.",
  author: "Ada",
  changedFiles: ["src/fib.ts", "src/fib.test.ts"],
  patch: [
    "diff --git a/src/fib.ts b/src/fib.ts",
    "@@ -4,1 +4,1 @@",
    "-if (n <= 1) return 1;",
    "+if (n < 2) return n;"
  ].join("\n")
};

describe("example miner", () => {
  it("detects bug signals and algorithm concepts", () => {
    expect(extractBugSignals(fix)).toEqual(["fix language", "repair language"]);
    expect(inferConcepts(fix)).toContain("dynamic programming");
  });

  it("does not promote an ordinary feature commit because its diff mentions tests", () => {
    const feature: RawChange = {
      ...fix,
      title: "Add algorithm course content",
      body: "",
      changedFiles: ["src/course.ts"],
      patch: "+const fix = testFixture();"
    };
    expect(buildLearningExample(feature)).toBeNull();
  });

  it("turns a real fix into a structured exercise", () => {
    const example = buildLearningExample(fix);
    expect(example).toMatchObject({
      id: "commit-abc123",
      confidence: "high"
    });
    expect(example?.concepts).toContain("dynamic programming");
    expect(example?.exercise.prompt).toMatch(/repeated subproblem/i);
    expect(example?.patch).toContain("n < 2");
  });

  it("deduplicates by normalized patch novelty, not source ref", () => {
    const first = buildLearningExample(fix)!;
    const second = buildLearningExample({ ...fix, ref: "def456", title: "Hotfix memo cache", patch: `${fix.patch}\n` })!;
    expect(noveltyKeyFor(fix)).toBe(noveltyKeyFor({ title: fix.title, changedFiles: fix.changedFiles, patch: fix.patch }));
    expect(selectNovelExamples([first, second])).toHaveLength(1);
  });

  it("converts PR metadata and diffs into the same change shape", () => {
    const changes = pullRequestsToChanges(
      [{ number: 42, title: "Fix Dijkstra timeout", labels: [{ name: "bug" }], author: { login: "Lin" } }],
      () => "diff --git a/graph.ts b/graph.ts\n+return shortestPath();"
    );
    expect(changes[0]).toMatchObject({ source: "pull-request", ref: "42", changedFiles: ["graph.ts"] });
    expect(buildLearningExample(changes[0]!)).not.toBeNull();
  });

  it("extracts commits through an injectable git runner", () => {
    const responses: Record<string, string> = {
      log: "\x1eabc\x1f2026-01-01T00:00:00Z\x1fAda\x1fFix graph traversal\x1fAdds a regression test",
      "diff-tree": "src/graph.ts\nsrc/graph.test.ts",
      show: "diff --git a/src/graph.ts b/src/graph.ts\n-visit(node)\n+visitOnce(node)"
    };
    const changes = extractGitHistory(".", { maxCommits: 1 }, (args) => responses[args[0] === "log" ? "log" : args[0] === "show" ? "show" : "diff-tree"] ?? "");
    expect(changes[0]).toMatchObject({ ref: "abc", title: "Fix graph traversal", changedFiles: ["src/graph.ts", "src/graph.test.ts"] });
  });
});
