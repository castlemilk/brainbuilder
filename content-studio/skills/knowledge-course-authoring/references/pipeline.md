# Run the micro-content library

Use for requests to build scrolling material for a topic or course, or to extend the format library. In the Brainbuilder repository, `content-studio/library.json` is the registry and `content-studio/skills/` is the versioned source of the installed skills. Locate the repository from the current workspace rather than assuming an absolute path.

## 1. Build the brief

Create a brief with `id`, `topic`, `audience`, `subject`, `objectives` (each `{id, statement, prerequisites: string[]}`), and `sources` (each `{id, location, text}`). Sources must include the relevant supplied excerpt or checked facts, not just an inaccessible URL. Ground any new external claims before authoring. Keep the scope small enough for each objective to resolve in one chunk. A course is an ordered list of these objectives; a topic can begin with one.

Run `node scripts/content-pipeline.mjs init BRIEF.json RUN_DIRECTORY` from the repository root. This snapshots the brief and the current registry in `run.json`, and enumerates one task per objective per generator. It creates no pretend content. The agent performs generation; this script does not call a model or run a background service.

## 2. Run every format skill

Read the registered `preparation` skills, including `micro-content-design`, and each generator's `SKILL.md`. Apply the common formula to each objective: a concrete opening, visible reasoning, purposeful participation when useful, an explained answer and learner-controlled pacing. Give each generator the formula together with one objective, the common audience and sources, its task ID, and the [draft contract below](#draft-contract). Run independent generators in parallel when supported, using isolated draft paths. The design layer is applied within these tasks; it adds no extra draft or required presentation. Keep its decisions in supported draft fields or the existing hashed source brief rather than an untracked sidecar plan. In a Sites task, generators return temporary artifacts to the site-owning agent for integration.

Each task must return a draft or an explicit `skipped` result with a pedagogical reason. Run the suitability decision even for formats likely to be skipped. Do not omit skills silently or force a visual, comparison, or game where it adds no learning value. Standalone skill calls can use another requested output format; this contract is the library's integration boundary.

Choose complementary drafts for the final course rather than publishing six near-identical cards for every objective. When producing a Brainbuilder lesson pack, inspect [brainbuilder.md](brainbuilder.md) and the actual parser. Assemble `pack.json` before review, and preserve a mapping from each lesson to its source drafts. A format draft is not automatically a valid import pack. In particular, the current importer requires choice, match and order games per lesson; combine compatible reviewed game material only where that trio is meaningful, otherwise retain a draft and identify the host limitation. Never manufacture an ambiguous order game to pass the parser.

Store that mapping in `assembly.json` as `{ "lessons": [{ "lessonId": "packed-lesson-id", "contentFrom": "completed-task-id", "gamesFrom": "completed-task-id", "selectionReason": "Why this selection teaches the objective" }] }`. Map each packed lesson exactly once. Optional `presentationFrom` lists additional completed task IDs when combining slides or a story from another draft. Skipped or missing tasks cannot supply an assembly. Keep notes on media integration and assessment limitations alongside the mapping.

`node scripts/content-pipeline.mjs check RUN_DIRECTORY` checks task coverage and structural completeness and prints a digest for the review. If `pack.json` exists, it is included in the digest. Validate that pack with `parseLearningMaterial` separately; the script does not prove factual correctness or execute the host renderer.

## 3. Review, revise, and deliver

Invoke `micro-content-review` on the source brief, all drafts, any assembled pack, and the current digest. Prefer an independent reviewer that did not write those drafts. It reads the actual content, checks the format-specific teaching contract and source support, and returns `review.json`. Fix specific findings, increment changed draft revisions, regenerate the digest, and review the changed material plus any dependent assembly. A review of older bytes cannot approve a changed draft, source brief, registry, skill or pack. The checker includes preparation skills and transitive `dependencies.json` skill resources in the digest, including dependencies added to current instructions for an older run. This verifies reviewed inputs, not proof that an agent invoked a skill.

Run `node scripts/content-pipeline.mjs check RUN_DIRECTORY --review`. This requires a current, complete review with no unresolved changes. A passing check means the authored artifacts are reviewed; it does not authorize external publication or prove native/browser execution. Integrate selected material using the task's existing authorization and normal product checks. Report which skills produced material, which skipped, and any unresolved media or host limits.

## Draft contract

One JSON file per task at the path in `run.json`:

```json
{
  "id": "task-id-from-run",
  "skill": "registered-generator-name",
  "revision": 1,
  "status": "draft",
  "sourceIds": ["source-id-from-brief"],
  "objective": "The exact objective statement from the brief",
  "content": {
    "title": "A specific title",
    "question": "A question the chunk will resolve",
    "explanation": "Supporting reasoning with enough independent context",
    "answer": "A direct answer, not a learning objective"
  }
}
```

`content.steps` may hold 2–8 `{title, body}` worked steps. Optional top-level `slides`, `story` and `games` use the host's current shapes. Games in a draft may be a subset; only the assembled pack must meet import constraints. A visual draft uses `media: {status: "ready" | "needed", path?, alt, caption, brief?}`. A `ready` path is relative to the run directory and must point to an included asset. `needed` records a production brief; it cannot pass final review as a finished visual. Generated media is illustrative, never documentary evidence.

A skip retains `id`, `skill`, `revision`, `objective`, `sourceIds` and `status: "skipped"`, with a nonempty `reason`. Omit unused content rather than adding placeholder fields.

Review shape:

```json
{
  "version": 1,
  "reviewer": "micro-content-review",
  "runDigest": "digest printed by check",
  "decisions": [
    { "taskId": "task-id-from-run", "verdict": "approved", "reason": "Specific conclusion", "evidence": ["Source location and the reasoning checked"] }
  ],
  "pack": { "verdict": "approved", "reason": "Assembly and actual parser checked" }
}
```

Verdicts are `approved`, `needs-revision`, or `skipped`. `pack` is required only when `pack.json` exists. A missing asset or answer requires revision, not approval with a caveat. A skipped task must receive a reviewed skip decision. Schema validity is only one piece of review; don't equate a digest or a green check with pedagogical quality.

## Extend the library

For a new teaching format, add a focused skill under `content-studio/skills/<name>/SKILL.md`, register its name and format in `library.json.generators`, and increment the registry version. It creates one task per objective. Give it an observable completion criterion and avoid another format whose only difference is visual styling.

For a common preparation or design skill, register it in `library.json.preparation` and increment the version, without adding it to `generators`. Each consuming skill declares its required siblings in `dependencies.json` as `{ "skills": ["micro-content-design"] }` and links them from its instructions. The checker follows these declarations, rejects missing or cyclic dependencies, and hashes their complete resource trees. A support role never creates extra task IDs or review decisions. An explicit empty preparation array does not bypass a consuming skill's declared dependency.

Forward-test new guidance with a realistic brief, review the output and keep useful calibration examples. Synchronize changed versioned skills to the discoverable Codex skills directory without replacing unrelated installed skills. Existing runs retain their task registry and IDs; changed shared instructions require refreshed review, not silently rewritten history. New runs use the updated registry. An intentional new authoring pass for an older topic begins a new run.
