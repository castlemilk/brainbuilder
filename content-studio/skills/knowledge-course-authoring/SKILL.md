---
name: knowledge-course-authoring
description: "Build source-backed courses or scrolling microlearning content by running a library of format skills and reviewing their drafts. Use for topic-to-content pipelines, curricula, mixed-format lesson packs, and extending the content skill library."
---

# Knowledge Course Authoring

Turn source material into teachable decisions and coherent explanations. A continuous interface can present finite learning units without confusing browsing, playback, and demonstrated understanding.

For a request to build micro content for a topic or course, run the library pipeline in [pipeline.md](references/pipeline.md): prepare the source brief, apply `micro-content-design` with each registered format skill, then review the drafts and selected assembly. This is the default Brainbuilder production route. Individual format edits can use the relevant generator directly; don't rerun an entire course for a wording fix.

## Establish the knowledge structure

Identify the audience, prior knowledge, and observable learning objectives. Resolve subject terminology before choosing formats. Map objectives to prerequisites, evidence, misconceptions, worked examples, and application checks. Distinguish prerequisites from related topics; required edges should permit a teachable order.

Ground substantive claims in supplied material or verified authoritative sources. Record exact supporting locations and preserve conditions, units, uncertainty, and disagreements. An attractive example or generated illustration is not evidence. Keep unsupported gaps explicit rather than manufacturing facts, citations, numerical scenarios, or media rights. For evidence and media records, read [authoring-contract.md](references/authoring-contract.md).

## Choose the learning route

A course has bounded outcomes, an intentional lesson order, resumable position, and a recognizable completion point. Make appropriate courses continuously scrollable while retaining lesson boundaries, prerequisite context, and progress. Do not silently append unrelated discovery items as course requirements.

Discovery items need enough context to make sense when entered independently. Reuse course lessons through explicit IDs and optional “continue this course” links. Recommend related or next material without assuming exposure established mastery. A finite catalogue may offer more items when available; do not disguise a repeating list as new content. Preserve a learner's position when returning from a lesson, branch, or activity.

## Script the explanation and the decisions

Apply [micro-content-design](../micro-content-design/SKILL.md) before generating each objective’s content. Pass its formula and any relevant visual/interaction decisions to each format generator; use it within the format rather than creating an extra card. It connects a concrete opening, visible reasoning, purposeful participation and a resolved answer, while distinguishing design hypotheses from learning evidence.

Choose formats for their teaching purpose, without forcing every lesson through every medium. For reusable learning chunks, read [learning-chunks.md](references/learning-chunks.md): it defines five format contracts and their answer/reveal rules. An objective names what to learn; the explanation and takeaway must actually teach or answer it. Combine concise prose with meaningful images; use horizontal slides for a connected sequence inside a vertical item. State the main idea before requiring swipes, and provide accessible next/previous controls. Nested gestures must leave vertical navigation usable.

For interactive video or directed scenes, author the actual narration, visual action, timing or advance condition, learner controls, checkpoint, feedback, and next destination. Distinguish a script, an animated scene, and a playable video asset accurately. Do not imply that narration text is already recorded media. Use [storyboards.md](references/storyboards.md) when writing scenes or branches.

Make checkpoints test a stated objective. Branch from evaluated actions to feedback, remediation, or continuation; include a way back and a terminal state. Preserve first-attempt and assistance evidence. A revealed checkpoint is not fresh independent assessment. Watching, scrolling, or seeking must not pass an unanswered check. For game implementation, the companion `interactive-learning-games` skill is useful when available; keep the course contract independent of a renderer.

## Deliver portable content

Inspect existing types and import contracts before writing structured output. Separate knowledge IDs, content, branch rules, and assessment evidence from UI components, gestures, playback, and storage. Share those semantics across web and native adapters. Include text alternatives, transcripts/captions, and equivalent controls; media failure or reduced motion must preserve the explanation and decisions. Pause narration and playback when their item is inactive.

For Brainbuilder, read [brainbuilder.md](references/brainbuilder.md), including its importable example. Verify current types instead of relabeling legacy data.

## Validate the authored experience

Check factual support and objective coverage separately from schema validity. Verify IDs, references, prerequisite order, branch reachability, terminal paths, asset availability, and answer/feedback consistency. Test a representative course from entry to completion, an independent discovery entry, remediation and return, resume, and accessible playback/interaction fallbacks. Progress must reflect the intended evidence once, even after replay or navigation. Report produced artifacts and validation limits honestly.
