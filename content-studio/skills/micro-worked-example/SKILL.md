---
name: micro-worked-example
description: "Author a compact worked example with checked inputs, reasoned steps, and a verified result. Use for teaching a process, calculation, trace, or application, independently or in a course-format pipeline."
---

# Worked example

Teach a procedure or application through one concrete case in the requested output format. Read the audience, objective, prerequisites, and supporting sources before choosing the case.

Apply [micro-content-design](../micro-content-design/SKILL.md) as the shared generation formula, then use this format’s specific teaching and output contract.

## Make the teaching decisions

Choose the smallest case that exposes the decision the learner must understand. Include a meaningful boundary or stopping condition when it matters; do not pad the example with repeated mechanical steps. State inputs, units, conventions, and assumptions before using them. Label constructed values as a teaching example rather than measured evidence.

Solve the case independently before writing the walkthrough. Show each meaningful transition with both its result and its reason. For a trace, distinguish position from value and show why execution continues or stops. For a calculation, carry units and check intermediate values. For a qualitative process, tie decisions to explicit criteria instead of inventing numerical precision.

Finish with the verified result and the transferable rule, including the conditions under which it applies. A list of instructions without a solved outcome is incomplete. The learner should be able to reconstruct the result from the displayed steps.

## Resolve and review

Use explicit stepping or readable prose; the final result must remain reachable without waiting for animation. Keep earlier steps accessible. Completion means the worked case reaches its result and explains what generalizes. Watching the solution is guided learning, not an independent assessment.

An optional fresh case may test transfer, but must have its own checked solution and reveal path. Do not reuse the demonstrated case as fresh evidence. Skip this format when the objective offers no useful application or process, or when missing assumptions or source evidence prevent a defensible result; identify the gap instead of fabricating an example.

## Pipeline handoff

Use the orchestrator's common brief, objective, source records, and output contract. Return one envelope with `skill: "micro-worked-example"`, supplied ID/revision, source IDs actually used, and `status: "draft"`. Put the problem in `content.question`, reasoning in `content.explanation` and `content.steps`, and result plus generalization in `content.answer`; add `slides` only if useful for delivery. An unsuitable run returns `status: "skipped"` with a concrete reason. Outside a pipeline, use the requested format. Do not invent source IDs or add a full game suite; the host adapter handles lesson constraints.
