---
name: micro-content-review
description: Review generated microlearning chunks and assembled lesson packs against their source brief and teaching format; use as the review stage of the content skill library or for a requested content review.
---

# Review micro content

Review the actual draft and supplied source evidence, not an author's claim that it passed checks. For a library run, read the brief, generator skills, every draft or skip, and any assembled pack. Use the orchestrator's supplied output contract and current digest; do not create your own approval token.

Read [micro-content-design](../micro-content-design/SKILL.md) as the common design contract alongside the selected format skill. Judge its formula through the actual content, without requiring literal headings, a fixed page count or every medium.

For each draft, resolve its opening question yourself from the evidence, then compare that result with the answer. Reject an objective, unanswered reflection prompt, correctness badge, or repeated question masquerading as the conclusion. Check that the explanation teaches the reasoning and includes the conditions that change the answer. Verify numerical traces and indexed answers by calculating them, including no-match and early-stop cases when relevant.

Check the specific format: a worked example needs real inputs and a checked result; a comparison needs shared dimensions and a conditional conclusion; a visual must explain what to notice and include its promised asset plus equivalent text; a story needs reachable decisions, feedback and an ending; a game needs an unambiguous evaluation and a reachable explained solution. Distinguish a silent scene script from recorded video or audio. Missing essential media is a revision, not a finished visual.

Treat the teaching sequence as content structure, not a numbered UI template. Check that each card has one primary answer destination appropriate to its medium; a deck that already includes its answer should not also carry a separate answer reveal box. Retain useful progress indicators and accessible alternative transcripts.

Judge each item as an independent scrolling entry: can the intended beginner understand its setup and retrieve the answer without another card or unavailable playback? Check cognitive load, prerequisite context, swipe/step alternatives, and the boundary between guided practice and independent evidence. Do not convert exposure or answer reveal into mastery.

When imagery or engagement is part of the brief, verify its teaching role, the clarity of the opening promise, and the explained payoff. Flag misleading visual evidence or an unintentional pre-answer cue; separate an aesthetic recommendation from a content blocker. Do not demand a picture, game, or fixed page count when the chosen format does not need it.

Review skips for a concrete teaching reason. A format being inconvenient to author is not evidence that it is unsuitable. For a pack, check that assembly preserves the approved question/explanation/answer, consistent course order and IDs, and the source-to-draft mapping. Run the actual host parser when available. Do not claim that schema checks establish factual accuracy or that component tests establish device execution.

Return per-task `approved`, `needs-revision`, or `skipped` with a specific reason and checked evidence. Include a pack verdict when one is present. Identify exactly what needs correction; do not silently rewrite content while approving its old digest. Keep suggestions separate from blocking findings. If reviewing an ordinary document rather than a library run, return the same judgments in the user's requested format.
