import { existsSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import {
  buildLearningExample,
  datasetWithExamples,
  extractGitHistory,
  extractMergedPullRequests,
  type ExampleDataset
} from "./index.js";

type Options = {
  repo: string;
  out: string;
  maxCommits: number;
  maxPullRequests: number;
  since?: string;
  includePrs: boolean;
};

function parseArgs(args: string[]): Options {
  const valueFor = (flag: string, fallback: string) => {
    const index = args.indexOf(flag);
    return index >= 0 ? args[index + 1] ?? fallback : fallback;
  };
  return {
    repo: resolve(valueFor("--repo", ".")),
    out: resolve(valueFor("--out", "artifacts/examples/git-examples.json")),
    maxCommits: Number(valueFor("--max-commits", "100")),
    maxPullRequests: Number(valueFor("--max-prs", "50")),
    since: args.includes("--since") ? valueFor("--since", "") : undefined,
    includePrs: args.includes("--prs")
  };
}

function repositorySlug(repo: string): string | undefined {
  try {
    const remote = execFileSync("git", ["-C", repo, "remote", "get-url", "origin"], { encoding: "utf8" }).trim();
    const match = remote.match(/github\.com[/:]([^/]+\/[^/.]+?)(?:\.git)?$/);
    return match?.[1];
  } catch {
    return undefined;
  }
}

function readExisting(path: string): ExampleDataset | undefined {
  if (!existsSync(path)) return undefined;
  return JSON.parse(readFileSync(path, "utf8")) as ExampleDataset;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const changes = extractGitHistory(options.repo, { maxCommits: options.maxCommits, since: options.since });
  let allChanges = changes;
  const repository = repositorySlug(options.repo);

  if (options.includePrs && repository) {
    try {
      allChanges = [...allChanges, ...extractMergedPullRequests(repository, { maxPullRequests: options.maxPullRequests })];
    } catch (error) {
      console.warn(`Could not load merged PRs: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const examples = allChanges
    .filter((change) => buildLearningExample(change) !== null)
    .map((change) => buildLearningExample(change))
    .filter((example): example is NonNullable<ReturnType<typeof buildLearningExample>> => Boolean(example));
  const existing = readExisting(options.out);
  const dataset = datasetWithExamples(repository, existing, examples);

  mkdirSync(dirname(options.out), { recursive: true });
  writeFileSync(options.out, `${JSON.stringify(dataset, null, 2)}\n`);
  console.log(`Extracted ${examples.length} candidates; wrote ${dataset.examples.length} novel examples to ${options.out}`);
}

main();
