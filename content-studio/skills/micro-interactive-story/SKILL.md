---
name: micro-interactive-story
description: "Author an actual interactive scene script with meaningful beats, learner decisions, explanatory branches, and a reachable answer. Use for directed visual learning stories or storyboards, independently or in a course-format pipeline."
---

# Interactive learning story

Author a complete sequence of explanation and decisions. Text-based feed stories use untimed horizontal carousels with swipe and previous/next controls, without a timer or Play button. Use the requested format and the audience, objective, sources, and renderer capabilities to choose what unfolds and what the learner decides.

Apply [micro-content-design](../micro-content-design/SKILL.md) as the shared generation formula, then use this format’s specific teaching and output contract.

## Make the teaching decisions

Choose a change over time or a decision whose consequences teach the concept. Define the opening question and final answer first. Plan the reveal around the evidence needed for a meaningful prediction; do not show the same answer first and then call its recall independent assessment.

Author actual learner-facing text for every beat, its visible state or action, and its explicit advance condition. Each carousel page must change information or clarify a relationship. Replace vague directions such as “animate the concept” with the values, labels, emphasis, or transformation the learner will see. Where the import schema requires timestamps, retain valid authoring metadata without applying it as carousel timing or implying verified playback.

At each checkpoint, specify the prompt, available actions, evaluation, explanatory feedback, and destination for meaningful outcomes. Stop available pages at the unanswered checkpoint; show feedback before continuing along the selected branch. An error branch should explain the misconception and rejoin or finish with the correct reasoning. Every intended path must reach a conclusion or explicit exit. Observe the host graph restrictions; a renderer requiring acyclic scenes needs forward remediation rather than a loop.

## Resolve and review

Every terminal path must resolve the opening question and retain its final answer for review. Include a text explanation and answer reachable without timed playback. Keep captions or scene text aligned with essential visual information. Paging, restarting, reduced motion, or media failure must not conceal the solution or award an unanswered checkpoint. Reveals and retries are assistance when assessment evidence is recorded.

Reserve Play for actual video or deliberately staged timed content with verified readable pacing. Check the real presentation's reading demands, essential visuals, and caption/narration alignment for the intended audience and display; do not substitute a universal numerical reading threshold or untested timestamps. Provide pause and accessible text/caption alternatives, and stop genuine playback when inactive. Distinguish an untimed story carousel, a narration script, and a recording; never claim audio/video assets exist without verification.

## Pipeline handoff

Use the orchestrator's common brief, objective, source records, and output contract. Return one envelope tagged `skill: "micro-interactive-story"`, supplied ID/revision, used source IDs, and `status: "draft"` with both `content` and an actual `story` in the supplied Storyboard schema. Use complete beat snapshots and explicit destination IDs; follow its limits rather than inserting unsupported camera or media fields. Skip with `status: "skipped"` and a concrete reason if interaction adds no teaching value, essential evidence is absent, or the required teaching action cannot be represented meaningfully. Outside a pipeline, deliver the full beat/branch script in the requested format. The host adapter handles mandatory game counts; do not add a separate game suite.
