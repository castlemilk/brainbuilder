import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

export type ChangeSource = "commit" | "pull-request";

export type RawChange = {
  source: ChangeSource;
  ref: string;
  title: string;
  body?: string;
  author?: string;
  occurredAt?: string;
  url?: string;
  labels?: string[];
  changedFiles: string[];
  patch: string;
};

export type LearningExample = {
  id: string;
  noveltyKey: string;
  source: {
    kind: ChangeSource;
    ref: string;
    title: string;
    author?: string;
    occurredAt?: string;
    url?: string;
  };
  bugSignals: string[];
  concepts: string[];
  changedFiles: string[];
  patch: string;
  confidence: "high" | "medium" | "low";
  exercise: {
    title: string;
    prompt: string;
    learningGoal: string;
    hints: string[];
    acceptanceCriteria: string[];
  };
};

export type ExampleDataset = {
  schemaVersion: 1;
  generatedAt: string;
  repository?: string;
  examples: LearningExample[];
};

type GitCommand = (args: string[]) => string;

const bugSignals: Array<[string, RegExp]> = [
  ["fix language", /\b(fix|fixed|fixes|bug|bugfix|hotfix|regression|broken|incorrect|wrong)\b/i],
  ["failure language", /\b(crash|error|failure|failing|exception|timeout|race|deadlock|leak|security|vulnerability)\b/i],
  ["repair language", /\b(null|nil|undefined|edge case|off[- ]by[- ]one|retry|fallback|guard|validation|sanitize)\b/i]
];

const conceptSignals: Array<[string, RegExp]> = [
  ["dynamic programming", /\b(dynamic programming|memo|memoization|dp\b|knapsack|subsequence|recurrence)\b/i],
  ["graph algorithms", /\b(graph|dijkstra|bfs|dfs|shortest path|topological|frontier|traversal)\b/i],
  ["trees", /\b(tree|bst|avl|rotation|heap|trie)\b/i],
  ["sorting and search", /\b(sort|sorting|binary search|quickselect|partition|merge)\b/i],
  ["concurrency", /\b(thread|async|await|promise|mutex|lock|race|parallel|concurr)\b/i],
  ["api and reliability", /\b(api|http|grpc|request|response|retry|timeout|cache|database|migration)\b/i],
  ["testing", /\b(test|spec|fixture|assert|snapshot|coverage)\b/i]
];

const noisyFiles = /(^|\/)(lockfile|package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$/i;

export function extractBugSignals(change: Pick<RawChange, "title" | "body" | "labels" | "patch">): string[] {
  const text = [change.title, change.body ?? "", ...(change.labels ?? [])].join(" ");
  return bugSignals.filter(([, pattern]) => pattern.test(text)).map(([label]) => label);
}

export function inferConcepts(change: Pick<RawChange, "title" | "body" | "changedFiles" | "patch">): string[] {
  const text = [change.title, change.body ?? "", ...change.changedFiles, change.patch].join(" ");
  const concepts = conceptSignals.filter(([, pattern]) => pattern.test(text)).map(([label]) => label);
  return concepts.length ? concepts : ["debugging and reasoning"];
}

export function isBugFixCandidate(change: RawChange): boolean {
  if (!change.patch.trim() || !change.changedFiles.some((file) => !noisyFiles.test(file))) {
    return false;
  }
  return extractBugSignals(change).length > 0;
}

export function normalizePatch(patch: string): string {
  return patch
    .split("\n")
    .filter((line) => !line.startsWith("diff --git ") && !line.startsWith("index ") && !line.startsWith("--- ") && !line.startsWith("+++ ") && !line.startsWith("@@"))
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

export function noveltyKeyFor(change: Pick<RawChange, "title" | "changedFiles" | "patch">): string {
  const normalized = [[...change.changedFiles].sort().join("\n"), normalizePatch(change.patch)].join("\n");
  return createHash("sha256").update(normalized).digest("hex").slice(0, 20);
}

export function buildLearningExample(change: RawChange): LearningExample | null {
  if (!isBugFixCandidate(change)) {
    return null;
  }

  const signals = extractBugSignals(change);
  const concepts = inferConcepts(change);
  const confidence = signals.length >= 2 && change.changedFiles.some((file) => /test|spec/i.test(file)) ? "high" : signals.length >= 2 ? "medium" : "low";
  const focus = concepts[0] ?? "debugging and reasoning";
  const title = change.title.replace(/^(fix|bugfix|hotfix):?\s*/i, "").trim();

  return {
    id: `${change.source}-${change.ref}`,
    noveltyKey: noveltyKeyFor(change),
    source: {
      kind: change.source,
      ref: change.ref,
      title: change.title,
      author: change.author,
      occurredAt: change.occurredAt,
      url: change.url
    },
    bugSignals: signals,
    concepts,
    changedFiles: change.changedFiles,
    patch: change.patch,
    confidence,
    exercise: exerciseFor(focus, title, change)
  };
}

export function selectNovelExamples(candidates: LearningExample[], existing: LearningExample[] = []): LearningExample[] {
  const seen = new Set(existing.map((example) => example.noveltyKey));
  return candidates.filter((candidate) => {
    if (seen.has(candidate.noveltyKey)) {
      return false;
    }
    seen.add(candidate.noveltyKey);
    return true;
  });
}

export function extractGitHistory(repoPath: string, options: { maxCommits?: number; since?: string } = {}, run: GitCommand = (args) => execFileSync("git", args, { cwd: repoPath, encoding: "utf8", maxBuffer: 12 * 1024 * 1024 })): RawChange[] {
  const maxCommits = options.maxCommits ?? 100;
  const log = run(["log", "--no-ext-diff", `-${maxCommits}`, ...(options.since ? [`--since=${options.since}`] : []), "--format=%x1e%H%x1f%aI%x1f%an%x1f%s%x1f%b"]);
  const changes: Array<RawChange | null> = log
    .split("\x1e")
    .map((record) => record.trim())
    .filter(Boolean)
    .map((record) => {
      const [ref, occurredAt, author, title, body = ""] = record.split("\x1f");
      if (!ref || !title) return null;
      const changedFiles = run(["diff-tree", "--no-commit-id", "--name-only", "-r", "--root", ref]).split("\n").map((file) => file.trim()).filter(Boolean);
      const patch = run(["show", "--no-ext-diff", "--format=", "--find-renames", ref]);
      return { source: "commit", ref, title, body, author, occurredAt, changedFiles, patch };
    });
  return changes.filter((change): change is RawChange => change !== null);
}

export type PullRequestRecord = {
  number: number;
  title: string;
  body?: string;
  mergedAt?: string;
  url?: string;
  author?: { login?: string };
  labels?: Array<{ name?: string }>;
};

export function pullRequestsToChanges(records: PullRequestRecord[], diffFor: (number: number) => string): RawChange[] {
  const changes: RawChange[] = records.map((record) => ({
    source: "pull-request" as const,
    ref: String(record.number),
    title: record.title,
    body: record.body,
    author: record.author?.login,
    occurredAt: record.mergedAt,
    url: record.url,
    labels: record.labels?.map((label) => label.name ?? "").filter(Boolean),
    changedFiles: [],
    patch: diffFor(record.number)
  }));
  return changes.map((change) => ({
    ...change,
    changedFiles: filesFromPatch(change.patch)
  }));
}

export function extractMergedPullRequests(repo: string, options: { maxPullRequests?: number } = {}, run: GitCommand = (args) => execFileSync("gh", args, { encoding: "utf8", maxBuffer: 12 * 1024 * 1024 })): RawChange[] {
  const records = JSON.parse(run(["pr", "list", "--repo", repo, "--state", "merged", "--limit", String(options.maxPullRequests ?? 50), "--json", "number,title,body,mergedAt,url,author,labels"])) as PullRequestRecord[];
  return pullRequestsToChanges(records, (number) => run(["pr", "diff", String(number), "--repo", repo]));
}

export function datasetWithExamples(repository: string | undefined, existing: ExampleDataset | undefined, examples: LearningExample[], generatedAt = new Date().toISOString()): ExampleDataset {
  return {
    schemaVersion: 1,
    generatedAt,
    repository: repository ?? existing?.repository,
    examples: selectNovelExamples(examples, existing?.examples ?? [])
      .concat(existing?.examples ?? [])
  };
}

function filesFromPatch(patch: string): string[] {
  return [...patch.matchAll(/^diff --git a\/(.+?) b\/(.+)$/gm)].map((match) => match[2] ?? match[1] ?? "");
}

function exerciseFor(focus: string, title: string, change: RawChange): LearningExample["exercise"] {
  const promptByFocus: Record<string, string> = {
    "dynamic programming": "Reproduce the failing case, identify the repeated subproblem, then choose the state and dependency order that makes the fix correct.",
    "graph algorithms": "Replay the failing graph or frontier state. Choose the next invariant-preserving operation before comparing it with the patch.",
    trees: "Draw the structure before and after the fix. Make the smallest pointer or ordering change that preserves the tree invariant.",
    "sorting and search": "Find the smallest input that breaks the old behavior, then select the comparison or boundary update that restores the invariant.",
    concurrency: "Recreate the interleaving that fails. Decide which operation must be atomic or ordered before inspecting the repair.",
    "api and reliability": "Simulate the failure at the boundary. Choose the validation, retry, or fallback behavior that keeps the contract explicit.",
    testing: "Write the missing regression test first. Predict the assertion that would fail before applying the change.",
    "debugging and reasoning": "Construct the smallest failing example, state the broken invariant, and explain why the patch fixes that case without hiding the bug."
  };
  return {
    title: `Debug: ${title || change.title}`,
    prompt: promptByFocus[focus] ?? promptByFocus["debugging and reasoning"]!,
    learningGoal: `Turn a real ${focus} repair into a repeatable debugging decision.`,
    hints: [
      "What input, state, or timing makes the old behavior fail?",
      "Which invariant or contract should remain true?",
      "What regression test would prevent this from returning?"
    ],
    acceptanceCriteria: [
      "The learner can state the failing case in one sentence.",
      "The learner can name the invariant restored by the fix.",
      "The learner can explain why the regression test would fail before the patch."
    ]
  };
}
