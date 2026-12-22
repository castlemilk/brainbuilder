# Micro-content skill library

The authoring pipeline is **course/topic brief → shared design formula + each registered format skill → independent review → selected lesson pack**. It runs through Codex skills; the command-line helper creates run records and checks completeness and review freshness. It does not generate content with a background model service.

Use `$knowledge-course-authoring` with a topic, course, audience and source material. For example: “Build scrolling micro content about recursion for beginners using the supplied chapter; run the format library and review the resulting pack.” The orchestrator prepares atomic objectives, invokes each generator and preserves a concrete reason for any unsuitable format. It selects complementary drafts rather than publishing six versions of every idea.

| Skill | Teaches through |
| --- | --- |
| `micro-content-design` | Shared formula for curiosity, reasoning, participation, answer, imagery and layout |
| `micro-question-explainer` | A question, supporting explanation and direct answer |
| `micro-worked-example` | Real inputs, reasoned steps and a checked result |
| `micro-visual-concept` | An image or diagram with teaching labels, caption and text equivalent |
| `micro-comparison` | Alternatives compared on shared dimensions with a conditional conclusion |
| `micro-interactive-story` | Authored beats, predictions, explanatory branches and an ending |
| `micro-challenge` | Games, quizzes or puzzles with evaluation and explained solutions |
| `micro-content-review` | Source, answer, format, media and assembled-pack review |

`knowledge-course-authoring` orchestrates the nine-skill library: one design skill, six format generators and one reviewer, plus the orchestrator itself. The versioned definitions live in [content-studio/skills](../content-studio/skills); discoverable copies are installed in the user's Codex skill library. [library.json](../content-studio/library.json) is the format registry. The full brief, output and review contracts are in [pipeline.md](../content-studio/skills/knowledge-course-authoring/references/pipeline.md).

Start a run from a source-backed brief:

```sh
npm run content:pipeline -- init content-studio/linear-search-brief.json content-studio/runs/linear-search-v2
```

Have the agent invoke every registered skill for the enumerated tasks, then check the drafts and review them:

```sh
npm run content:pipeline -- check content-studio/runs/linear-search-v2
npm run content:pipeline -- check content-studio/runs/linear-search-v2 --review
```

Use `$micro-content-design` directly for a standalone chunk, or `$knowledge-course-authoring` for a course pipeline. For example: “Use $micro-content-design to create a scrolling explanation of sampling bias for new learners, using the supplied source.” All six format skills load the same formula. The formula controls the teaching decisions, not literal numbered UI sections or a fixed page count.

Preparation roles and declared skill dependencies are included in review digests, including for older runs whose task registry has not changed. The design layer adds no seventh content draft. A completed author draft keeps `status: "draft"`; its independent approval lives in `review.json`. The checker rejects missing tasks, unanswered chunks, unexplained skips, missing essential media, invalid assembly references, and approvals of changed sources, drafts, skill resources or pack bytes. The reviewer checks factual and teaching quality separately. The `check` command also runs every draft and the assembled pack through the actual host parsers. It rejects fields that would be discarded, missing selected explainers, and changed answers, games, slides or stories. Editorial lesson examples still receive human/agent review for factual fidelity.

The first [linear-search run](../content-studio/runs/linear-search-v1/run.json) contains all six format drafts, a produced SVG teaching diagram, a selected [import pack](../content-studio/runs/linear-search-v1/pack.json), source-to-draft assembly mapping and an independent review. The pack is a reviewable authoring deliverable; it is not automatically inserted into a learner's saved material. Visual assets remain alongside the drafts because the current lesson importer does not bind arbitrary image paths. The existing linear-search feed card uses the corrected source lesson's question, worked steps and answer.

To grow the library, add a focused skill, register it and increment the library version. Exercise it on a realistic brief and review the output before using it broadly. New runs pick up the extended registry; previous runs retain their task lists. Synchronize changes to the installed skills without replacing unrelated skills.

The design skill was forward-tested with a [text-first sampling-bias chunk](../content-studio/calibrations/micro-content-design-v1/chunk.md). Its [behavior assessment](../content-studio/calibrations/micro-content-design-v1/behavior-assessment.md) records what the generated artifact demonstrates and its limits. This calibration is a standalone content example, not an imported lesson pack or a measured learning outcome.

### Course trial: early child development

`content-studio/runs/early-child-development-v1` exercises the formula outside software engineering: six caregiver objectives, all six format skills, 34 drafts and two reasoned skips, assembled into six lessons with 18 guided activities. `course.md` is the illustrated reader; `pack.json` is the importable course. The exact pack is also shipped in the shared learning model at `src/content/early-child-development.json`, with a test guarding equality so web and mobile stay aligned. Sources, scope limits, format selections and independent review are retained with the run.

This trial originally exposed a mismatch between the checker and the comparison skill. The checker now accepts a complete prose comparison without requiring slides, matching the skill contract. The app has a generated subject cover and complete text equivalents; per-chunk SVG binding remains outside the portable presentation schema.


### Course trial: Make sense of chance

`content-studio/runs/probability-playground-v1` is a four-objective trial covering equally likely outcomes, replacement, removal and sample variation. Luna 5.6 Max authors and implements; Astra plans and independently reviews. The run preserves all six format attempts per objective before choosing the learner-facing sequence. This is an agent-driven authoring pipeline, not an unattended content generation service.

A lesson can select one preferred feed card with `presentation.feedFormat` (`read`, `slides`, `story` or `challenge`). This prevents the new course from appearing as several near-identical cards per idea. Older lessons that omit this field retain their existing format choices. Stories and slides must have usable content before they can be selected.

`presentation.artwork` accepts a registered bundled key, never an arbitrary URL. An assembled course using artwork declares `assembly.artwork` entries with a `key` and relative `path` to its source PNG. Review hashes include the original, both web sizes and the native image, so replacing a displayed asset requires another review. These images provide atmosphere; exact counts and probabilities come from the rendered exercise data. Arbitrary teaching SVG paths remain reader artifacts rather than app image bindings.

The shared “Build the odds” lab tests learner-built ratios, then updates the probability after a known removal. Hint use, revealed solutions, incorrect attempts and resets preserve assistance history. Exploring the bag or opening a card alone does not award learning credit.
