---
name: micro-question-explainer
description: "Author a short question → explanation → answer learning chunk. Use when a learner needs to understand how, why, or when a concept works, including a course-format pipeline invocation."
---

# Question, explanation, answer

Teach one answerable question using the requested output format. Use the audience, objective, prior knowledge, and supplied or verified sources to decide what the learner needs explained.

Apply [micro-content-design](../micro-content-design/SKILL.md) as the shared generation formula, then use this format’s specific teaching and output contract.

## Make the teaching decisions

Choose a question whose answer advances the objective: a mechanism, a reason, or a condition for using an idea. Make its context specific enough to answer. “Explain when linear search is useful” can be an objective; it cannot serve as the explanation or final answer.

Write the answer first to expose missing evidence or an overbroad question. Then build the explanation that earns that answer: identify the relevant condition, explain the relationship or mechanism, and use a small example when it resolves an abstraction. Preserve qualifications that would change the conclusion. Use steps only when a real sequence improves understanding.

The learner-facing result needs a title, question, substantive explanation, and direct answer. The answer must resolve the opening question in ordinary language; do not replace it with another prompt or a correctness badge. Do not require a video, game, or another lesson to supply missing reasoning.

## Resolve and review

Make the answer visible or available through an explicit reveal after the explanation. This framing question does not inherently require a scored response. Completion means the explanation reaches its answer; exposure or reveal does not establish independent mastery. If adding a prediction, distinguish its attempt from the later answer reveal.

Read question and answer together, then verify that the explanation supports every material claim. Skip this format if it would merely duplicate a definition without explaining the requested objective, or if the core answer cannot be grounded in available evidence. State the specific gap.

## Pipeline handoff

For an orchestrated run, follow the supplied brief, objective, source records, and output contract. Return one envelope with `skill: "micro-question-explainer"`, the supplied ID/revision, source IDs actually used, and `status: "draft"` with `content`. Otherwise return `status: "skipped"` and a concrete reason. Do not invent source IDs or claim review approval. Outside a pipeline, deliver the same teaching result in the requested format. Host adapters handle mandatory lesson fields and game counts; do not manufacture other formats to satisfy them.
