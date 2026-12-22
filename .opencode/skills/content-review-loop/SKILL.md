---
name: content-review-loop
description: Use when reviewing, auditing, rewriting, or improving Brainbuilder course content, lesson copy, quiz prompts, learning guides, or generated learning paths through a bounded evidence-based feedback loop.
compatibility: Brainbuilder monorepo with npm, Taskfile, Vitest, Playwright, and shared courseware packages.
---

# Brainbuilder Content Review Loop

Use this skill for content quality work, not for a general code review. Content includes courseware, lesson summaries, learning guides, objectives, worked examples, quiz prompts and distractors, lab instructions, feedback copy, teach-back prompts, generated learning paths, and user-facing learning terminology.

The goal is useful learner progress: a learner should understand the idea, see how it works, practice it, check understanding, and explain it back in a short session. A rewrite is successful only when it improves that loop without inventing facts or breaking the content model.

## Operating Contract

- Preserve Brainbuilder's terminology and learning model from `PRODUCT.md`, `.impeccable.md`, and `DESIGN.md`.
- Treat supplied source truth as authoritative. If a claim, example, answer, or sequence is uncertain, flag it or ask one focused question; never fill the gap with a plausible invention.
- Prefer specific, teachable language over motivational filler, generic productivity copy, or decorative narrative.
- Keep every content-backed interaction honest. IDs, answer keys, links, completion rules, and feedback must agree with the source data.
- Make the smallest coherent change that resolves verified findings. Do not rewrite unrelated content for style alone.
- Keep content changes separate from visual redesign unless the content cannot be evaluated without its rendered surface.

## Scope And Context

Resolve the scope before editing:

1. If the user names files, routes, lessons, topics, or a content type, use that as the scope.
2. Otherwise inspect the changed files and choose the smallest meaningful content surface.
3. For shared course content, inspect `packages/courseware/src` first, then its consumers in `apps/web`, `apps/mobile`, and tests.
4. For generated or custom learning content, inspect `packages/learning-model/src` and the path from input draft to rendered lesson.
5. For UI copy, inspect the owning component and its rendered route, but do not turn the task into a visual polish pass unless requested.

Read before changing:

- `PRODUCT.md` for users, purpose, terminology, and product constraints.
- `.impeccable.md` and `DESIGN.md` when copy is rendered in the product.
- The complete relevant source object or lesson, not just the matching string.
- Tests, audits, and existing review artifacts for the scoped content.

## Independent Assessments

Run two separate assessments. Finish Assessment A before reading detector or test findings so mechanical signals do not anchor editorial judgment.

### Assessment A: Content And Learning Review

Review the source as an editor and learning designer. Record evidence before proposing edits.

Check:

- Outcome: Can a learner tell what they will be able to do?
- Mental model: Is the core idea explained in plain language before jargon or implementation detail?
- Progression: Does the sequence move from predict or orient, to observe, to try, to check, to explain back?
- Example quality: Does the worked example expose the reasoning, state changes, tradeoffs, or invariant instead of merely showing an answer?
- Practice quality: Does the learner make a meaningful decision or produce an answer rather than only press through a passive sequence?
- Misconceptions: Do distractors, traps, and feedback address realistic wrong reasoning?
- Specificity: Could this copy be reused unchanged for an unrelated topic? If so, replace generic language with the actual concept, data, or learner action.
- Cognitive load: Are instructions short, ordered, and limited to what is needed at that step?
- Tone and inclusion: Is the copy serious, approachable, readable, and free of shame, false urgency, or unsupported claims?
- Teach-back: Does the learner have enough material to explain the idea in their own words?

Classify findings as `P0` blocking comprehension or correctness, `P1` materially weakening the learning loop, or `P2` polish and consistency.

### Assessment B: Evidence And Integrity Review

Independently verify the content against code, data, and rendered behavior.

Check:

- Course structure and content completeness with `task course:audit`.
- Source package tests with `npm run test -w packages/courseware` and `npm run test -w packages/learning-model` when relevant.
- Consumer tests with `npm run test -w apps/web` and `npm run test -w apps/mobile` when shared content or user-facing copy changed.
- IDs, route links, modality labels, answer keys, feedback, XP values, completion gates, and generated output.
- Placeholder text, duplicate concepts, broken references, contradictory terminology, and claims not supported by source data.
- Actual route behavior with `npm run e2e -w apps/web` when the content is rendered on web.
- Mobile rendering with the existing mobile checks when the content is shared with native.

When rendered content is in scope, use `task review:feedback` for the bounded desktop/mobile screenshot packet. Inspect the same routes before and after the change. Do not treat a clean detector or passing test as proof that the lesson teaches well.

## Synthesis And Improvement

Combine the assessments into one finding table. Do not concatenate two reports or fix every stylistic preference.

Use this shape:

| Priority | Source | Finding | Evidence | Smallest useful change | Verification |
| --- | --- | --- | --- | --- | --- |

Prioritize correctness and learner action in this order:

1. Incorrect answer, broken progression, impossible completion, or misleading instruction.
2. Missing explanation, weak worked reasoning, invalid distractor, or feedback that does not explain recovery.
3. Generic copy, terminology drift, verbosity, repetition, and minor rhythm issues.

Apply one bounded edit batch:

- Preserve stable IDs, object shapes, route contracts, and public APIs unless the user explicitly requests a model change.
- Keep each lesson's content internally consistent: summary, outcome, blocks, checks, feedback, and teach-back prompt must describe the same concept.
- For quizzes, make the correct option defensible from the lesson and make each distractor represent a recognizable misconception.
- For labs and simulations, state the learner's goal, the decision they make, what success means, and what to try after an error.
- For generated paths, preserve the user's topic, selected mode, and real downstream actions.
- Do not add fake citations, testimonials, proof, personalization, or externally sourced facts.

## Bounded Loop

Use this sequence and stop when the evidence says the material is good enough:

1. **Baseline:** record the scope, source files, current tests, relevant routes, and existing artifacts.
2. **Assessment A:** complete the content and learning review without mechanical findings.
3. **Assessment B:** run the relevant audits and behavior checks independently.
4. **Synthesis:** select only verified `P0` and `P1` findings plus a small number of high-value `P2` fixes.
5. **Edit:** make one coherent improvement batch.
6. **Verify:** rerun the relevant tests, audits, and routes. Re-capture the same screenshots when rendering changed.
7. **Confirmation:** compare before and after evidence and report resolved, partial, and unresolved findings.

The default budget is one edit batch and one confirmation pass. A second batch is allowed only when the first verification exposes a material regression or leaves a `P0` finding unresolved. Stop after two batches, or sooner when a pass produces no material improvement. Do not start a new hunt after the confirmation pass.

## Artifact Packet

When the review is more than a one-file copy fix, persist a compact packet under `artifacts/content-review/<scope-slug>/` unless the user specifies another location:

- `baseline.md`: scope, source files, routes, commands, and baseline result.
- `assessment-a.md`: editorial and learning findings made before mechanical evidence.
- `assessment-b.md`: audits, tests, integrity checks, and rendered evidence.
- `synthesis.md`: the unified prioritized finding table and chosen edit batch.
- `confirmation.md`: post-change results, screenshot links, and resolved/partial/unresolved status.

If the repository's artifact directory is ignored, that is acceptable; still report the exact paths in the final response. Do not store credentials, private keys, or learner data in the packet.

## Final Report

Report:

- The content scope and files changed.
- The material learning or correctness problems found.
- The improvements made and why they improve the learner loop.
- Commands run and their results.
- Screenshot or route evidence when relevant.
- Detector findings that are intentional false positives or remain out of scope.
- Any unresolved factual question, test gap, or next action.

Never claim that content was audited, rendered, or improved by evidence that was not actually produced. If scope or factual truth is ambiguous, stop before editing and ask one concise clarification question.
