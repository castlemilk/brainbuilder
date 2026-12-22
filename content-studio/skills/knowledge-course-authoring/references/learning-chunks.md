# Reusable learning chunks

Read when choosing or authoring the teaching structure inside a lesson or discovery card. These are content contracts, not additional runtime fields. Use the host schema and keep unsupported authoring notes separate.

## Choose a format for the learning job

A chunk resolves one useful question or decision. Select one primary format; combine formats only when the second adds explanation or application. A complete prose explanation does not need a video, game, or swipe sequence to qualify. Do not manufacture five versions of every lesson by relabeling identical text.

| Format | Use when | Required content and resolution |
| --- | --- | --- |
| Question → explainer → answer | The learner needs to understand why, how, or when something works. | A specific question; an explanation that supplies the reasoning; a direct answer that closes the original question, including relevant conditions. The explainer may be prose, an animation, a supported scene sequence, or an available video. |
| Worked example | A process or calculation becomes clearer through a concrete case. | The problem and assumptions; inputs; meaningful steps with a reason for each; a verified result; the general rule or boundary the example illustrates. Show the reasoning before inviting a fresh attempt. |
| Concept + image | Spatial structure, a relationship, or a change is easier to understand visually. | A clear concept statement; an image or diagram with a defined teaching role; labels or a caption explaining what to notice; the resulting insight; an equivalent text description of essential visual information. Decorative art can support the page but cannot carry the explanation alone. |
| Compare | The learner must distinguish alternatives or choose under constraints. | A shared question; alternatives compared on the same relevant dimensions; similarities and differences; a decision or conclusion with its conditions. Avoid declaring a universal winner when the choice depends on context. |
| Interactive prediction / challenge | Acting on a concept exposes a misconception or demonstrates an application. | The scenario and available actions; an answer or evaluation rule; feedback explaining the observed result; the correct solution and its reasoning; a reachable conclusion after success, an error, or an explicit reveal. A correctness badge alone is insufficient. |

## Objective, explanation, and answer are different content

“Explain when linear search is the right tool” is an authoring objective or an explain-back prompt. It is not a takeaway. A takeaway should instead say when the tool is appropriate and why. Likewise, a question rewritten as an imperative is not an answer, and “Correct!” is not an explanatory solution.

Before delivering a chunk, read its question and final answer together. The answer should resolve the question without requiring another lesson, hidden media, or a guessed inference. Check that the intervening explanation supports it. Keep prerequisite recaps short, but include any condition that changes the answer.

## Reveal and completion rules

- These formats describe the learning flow, not literal interface labels. Use the question, meaningful headings and spacing to structure a card; do not turn the authoring sequence into decorative “01 / 02 / 03” sections. Keep useful slide progress and genuine process steps when they help navigation or understanding.
- Give each card one primary answer location suited to its medium: a reading reveal, the deck's answer slide, or the story's conclusion. Do not add a second answer box beside an answer already present in the same card. Accessible transcripts can provide an alternative path to that same answer.
- Deliver text-based feed stories as horizontal, multistep carousels with swipe and previous/next controls, without a timer or Play button. Stop available pages at an unanswered checkpoint, show explanatory feedback before continuing along the chosen branch, and retain the final answer.
- For an explanatory chunk, present or explicitly reveal the answer. Reaching the final page or the end of genuine timed media must lead to the answer or conclusion; it must not stop on an unresolved prompt. A question used to frame teaching need not require a scored response.
- For a prediction, allow the learner to commit before revealing the result when independent prediction is intended. After an incorrect attempt, explain what went wrong and make the correct reasoning reachable through remediation or a clear solution action. Do not require repeated guessing to obtain the explanation.
- A solution reveal is a valid learning path. Preserve it as assistance if the product records assessment evidence. Replaying the same revealed question is guided practice; use a fresh transfer case for independent evidence.
- Keep “explanation completed,” “answer revealed,” and “independently correct” distinct under the product's existing progress contract. Scrolling, playback, or a reveal must not silently award a correct assessment or mastery.
- Let learners read text steps at their own pace. For genuine timed delivery, provide pause controls and an equivalent text/caption path. Reserve Play for actual video or deliberately staged content whose reading pace and caption alignment have been verified for the intended audience and display; timestamps alone are insufficient, and no numerical reading threshold is universal. Essential information and the final answer must remain reachable with reduced motion, unavailable media, or sound off. A script, still, or silent scene is not an audio/video recording.

When controls disappear on reveal or completion, preserve a sensible focus destination. Keep the explanation and answer readable after progression; a transient animation should not be the only record of the solution.

## Grounded example: when to use linear search

This is project-derived instructional content, not a new import schema or a produced media asset. Supporting source in the Brainbuilder repository:

- `packages/courseware/src/content/searching.ts`: lesson `linear-search`, text block `linear-search-read` (unsorted input, no preprocessing, first match, complexity), code block `linear-search-trace` (the actual loop and return values), and `linear-search-check` (constant extra space). The adjacent `binary-search-code-read` supplies the sorted-input condition for comparison.
- `packages/courseware/src/index.ts`: the `linear-search` enrichment's `workedExample` supplies the constructed list `[9,3,6,1]`, target `6`, three comparisons, and index `2`. This is a teaching example, not measured data.

**Primary format:** question → explainer → answer, using a short worked example inside the explanation.

**Question:** “You need to find 6 in the unsorted list [9, 3, 6, 1], without sorting or building an index first. How can you find it, and what is the trade-off?”

**Explainer:** Inspect the values in their current order. Compare 9 with 6: no match. Compare 3 with 6: no match. Compare 6 with 6: found. Return zero-based index 2 and stop; there is no need to inspect 1. If no value matched, the loop would inspect the whole list and return -1. A visual version can highlight each comparison and then show “found at index 2”; the same text remains a complete explanation without animation.

**Answer:** “Use linear search when you want to search the existing unsorted list without preprocessing. It compares elements in order and returns the first matching index, so this search finds 6 at index 2 after three comparisons. It uses constant extra space, but can require n comparisons in the worst case. Binary search's elimination rule requires sorted input.”

**Takeaway:** “Linear search works directly on unsorted data with constant extra space; the trade-off is potentially checking every element.”

**Optional transfer challenge:** “Find 4 in [8, 2, 4, 9]. Which index is returned, and how many comparisons are needed?” Accept index 2 and three comparisons. Explain: 8 and 2 do not match; 4 does, so the loop returns before checking 9. If the learner chooses four comparisons, show why the early return stops the scan. Provide this solution after the attempt or an explicit reveal; do not mark a revealed answer as independently correct.

The transfer list is a constructed application of the supplied loop, separate from the source's worked example. Verify its result against that loop. Do not broaden “works on unsorted data without preprocessing” into “the only possible search method for unsorted data,” or imply linear search always beats alternatives for a single query; those claims exceed this explanation.
