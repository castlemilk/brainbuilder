---
name: micro-challenge
description: "Author a focused learning challenge or prediction with defensible evaluation, misconception feedback, and an explanatory solution. Use for application checks and guided practice, independently or in a course-format pipeline."
---

# Challenge with an explanatory solution

Make a learner action apply the objective, then explain its result. Use the requested format, available interaction types, audience, prerequisites, and supporting sources.

Apply [micro-content-design](../micro-content-design/SKILL.md) as the shared generation formula, then use this format’s specific teaching and output contract.

## Make the teaching decisions

Choose the evidence needed: a prediction, selection, sequence, relationship, or explanation. Build a scenario that requires the concept rather than guessing from wording. Provide the information needed to act, while preserving the intended decision. Distinguish guided practice from an independent check when prior content already reveals the answer.

Solve and evaluate the challenge before authoring distractors or controls. Define accepted answers and any valid alternatives. Use a sequence only when its ordering is defensible; do not force an arbitrary order on equivalent steps. A matching task needs distinct relationships that do not create ambiguous pairings. Distractors should reflect plausible misconceptions and remain false under the stated conditions.

Author the explanatory solution, including intermediate reasoning when necessary. Feedback should connect the learner's action to the relevant concept, identify why an error fails, and show how to correct it. If the host supports only one explanation, make it address the decisive distinction across the offered answers. “Correct,” “try again,” or a score alone does not teach the solution.

## Resolve and review

Let the learner commit before revealing the solution when prediction is intended. After success, show why the action worked. After an error, provide remediation or an explicit solution reveal; do not require repeated guessing to reach the answer. Preserve first-attempt and assistance evidence where the host records them. An answer reveal can complete guided practice but cannot count as independently correct or silently increase mastery.

Check the scenario, validator, accepted answer, feedback, and final solution for agreement. Skip this format when the objective cannot be fairly tested with available interactions, or the answer cannot be grounded; state the specific limitation. Do not turn an unresolved opinion into a single-answer quiz.

## Pipeline handoff

Use the supplied common brief, objective, sources, and output contract. Return one envelope tagged `skill: "micro-challenge"`, supplied ID/revision, used source IDs, and `status: "draft"` with `content` and only the useful `games` in the supplied MicroGame schema. Keep `content.answer` as the explanatory solution; it is authoring data for controlled reveal, not an instruction to expose the answer before an attempt. Do not manufacture one of every game type: the host adapter owns full-lesson constraints. An unsuitable run returns `status: "skipped"` and a concrete reason. Outside a pipeline, deliver the challenge, evaluation, and solution in the requested format.
