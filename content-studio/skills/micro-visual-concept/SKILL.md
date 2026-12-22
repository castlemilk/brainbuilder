---
name: micro-visual-concept
description: "Author a concept-and-image learning chunk with a teaching diagram or asset brief, caption, alt text, and explicit media readiness. Use when a visual relationship aids understanding, independently or in a course-format pipeline."
---

# Concept and image

Use a visual to teach one relationship in the requested output format. Establish the concept, audience, objective, and supporting evidence before selecting or briefing media.

Apply [micro-content-design](../micro-content-design/SKILL.md) as the shared generation formula, then use this format’s specific teaching and output contract.

## Make the teaching decisions

Name what the learner should see: spatial structure, correspondence, scale, a causal relationship, or a before/after change. Choose the simplest representation that exposes it. A photograph may establish real context; a diagram can isolate relationships. Decorative art does not satisfy this format's teaching role.

Author the concept explanation and conclusion alongside the visual. Specify the objects, relationships, labels, emphasis, and any scale or perspective conventions. For an asset brief, describe what must be visible and why, including misleading details to avoid. Identify a reconstruction or metaphor when it could be mistaken for direct evidence. Keep factual support separate from the image's origin.

Write a caption that directs attention and explains the insight. Provide alt text or a text equivalent containing the information needed to learn without seeing the asset. Avoid color-only distinctions. For complex diagrams, put the full explanation in accompanying text rather than an unreadable alt-text inventory.

## Resolve and review

The conclusion must answer the chunk's question; “look at this image” is not a resolution. Completion requires the intended relationship to be explained and an equivalent text path to the insight. Viewing an image does not demonstrate mastery.

Verify a supplied or produced asset exists and matches the brief before marking it ready. If no usable asset is available, return the brief, alt text, caption, and complete textual explanation, explicitly marking media as needed. This is an unresolved visual draft, not a produced image. Do not invent an asset path, claim generation occurred, or treat a source URL as permission to reuse media. Skip the format when a visual adds no explanatory value, or the essential depicted relationship lacks evidence.

## Pipeline handoff

Follow the orchestrator's brief, objective, source records, and output contract. Return one envelope tagged `skill: "micro-visual-concept"`, supplied ID/revision, used source IDs, and `status: "draft"` with `content` and `media`. Use `media.status: "ready"` with a verified usable path, alt, and caption; otherwise use `"needed"` with a substantive brief, alt, and caption, omitting fabricated paths. An unsuitable run returns `status: "skipped"` and a specific reason. Outside a pipeline, honor the requested output format and media scope. Do not add unrelated formats or mandatory host game types.
