# Example Mining

`@brainbuilder/example-miner` turns real software repairs into reviewable learning-example candidates. It is intentionally deterministic and dependency-free: the first pass uses commit/PR language, changed files, and patches to identify bug-fix candidates and generate an exercise scaffold. A later editorial or model-assisted pass can turn accepted candidates into course blocks or games.

## Local history

```sh
npm run extract:examples -- --repo . --max-commits 200 --since "12 months ago"
```

The default output is `artifacts/examples/git-examples.json`. It contains the source ref, patch, bug signals, inferred concepts, confidence, prompts, hints, and acceptance criteria. Re-running against the same output only adds candidates with a new normalized patch fingerprint.

## Merged pull requests

The PR path uses the GitHub CLI and the repository's `origin` remote:

```sh
npm run extract:examples -- --repo . --prs --max-prs 100 --out artifacts/examples/git-examples.json
```

`gh auth status` must succeed. If PR access fails, local commit extraction still completes and the CLI reports the PR warning.

Useful flags:

- `--repo <path>`: repository to inspect; defaults to `.`.
- `--out <path>`: JSON dataset path; defaults to `artifacts/examples/git-examples.json`.
- `--max-commits <n>`: local history limit; defaults to `100`.
- `--max-prs <n>`: merged PR limit when `--prs` is enabled; defaults to `50`.
- `--since <date>`: forwarded to `git log`.
