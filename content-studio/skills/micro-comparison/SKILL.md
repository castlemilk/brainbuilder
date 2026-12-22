---
name: micro-comparison
description: "Author a focused comparison that teaches a distinction or choice under explicit conditions. Use for contrasting methods, concepts, cases, or interpretations, independently or in a course-format pipeline."
---

# Comparison

Help the learner distinguish or choose between alternatives in the requested output format. Establish the objective and the practical question before deciding what to compare.

Apply [micro-content-design](../micro-content-design/SKILL.md) as the shared generation formula, then use this format’s specific teaching and output contract.

## Make the teaching decisions

Select alternatives that address the same question. Name the shared task, assumptions, and criteria that could change the decision. Compare each alternative on the same relevant dimensions; align units, scope, and conditions. A pair of unrelated descriptions is not yet a comparison.

Prioritize the difference that explains the choice or prevents a misconception. Include a meaningful similarity when it clarifies the boundary. Separate supported properties from preferences. If the evidence is uncertain or disputed, preserve that uncertainty rather than making one option a universally correct answer.

Give a concrete scenario and apply the criteria to it. End with a conditional conclusion: which alternative fits this situation, why, and what changed condition could change the answer. For a conceptual distinction rather than a choice, conclude with a usable recognition rule. Do not force a winner when both options satisfy the stated conditions.

## Resolve and review

Keep the comparison and its conclusion accessible together or through explicit navigation; do not reveal only one option and leave the decision unresolved. Completion means the learner can reach both the distinguishing evidence and the reasoned conclusion. Reading a comparison is not evidence of independent application.

Check that every contrasted claim uses compatible assumptions and that the conclusion follows from the criteria. Skip this format if there is no meaningful comparison for the objective, or if evidence is missing for a decisive alternative; specify what would make the comparison defensible.

## Pipeline handoff

Follow the supplied common brief, objective, sources, and output contract. Return one envelope tagged `skill: "micro-comparison"`, supplied ID/revision, used source IDs, and `status: "draft"` with `content`. Put the shared decision in `question`, aligned comparison in `explanation` or `steps`, and conditional conclusion in `answer`. Use `slides` only when a sequence improves readability; do not invent a new table schema. An unsuitable run returns `status: "skipped"` with a concrete reason. Outside a pipeline, use the requested format, including a table when appropriate. Host adapters own mandatory lesson/game constraints.
