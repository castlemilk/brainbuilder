# Calibrate the formula

These examples demonstrate specificity, not mandatory page counts or reusable source evidence. Ground the facts in the actual task's supplied material. The labels below explain the authoring decisions; they are not numbered headings to render in a card.

## Worked example: first-match linear search

Audience: a beginner who understands a list and zero-based indices. Objective: explain which matching index a scan returns and why it stops. Assume the supplied material defines a first-match scan from left to right.

**Opening:** “Which 4 gets returned?” Display `[9, 4, 6, 4]` with indices `0, 1, 2, 3`. State that this scan returns as soon as it finds a match. Before a prediction, show every item without marking either 4 as correct.

**Reasoning:** Inspect 9 at index 0: no match. Inspect 4 at index 1: match. The return ends the scan; index 2 and index 3 remain uninspected. Keep the same four cells on screen and distinguish inspected, matched and uninspected with text and shape as well as color.

**Participation:** If predicting precedes the explanation, ask for the returned index. A response of 3 confuses a later match with the first match; explain early return. A response of 2 confuses the two comparisons with the returned position; show the zero-based index labels. If the reasoning was already shown, call the action guided practice or supply a different input before assessing application.

**Answer:** “Return index 1 after two comparisons. This implementation stops at the first matching value, so the second 4 is not reached.”

**Visual brief:** A code-owned four-cell array is sufficient. A photo of keys could introduce the idea of testing candidates, but is optional context and cannot prove the returned index. No additional image generation is needed for this exact trace.

## Comparison: revision versus retrieval practice

Audience: adult learners choosing how to review supplied course material. Objective: distinguish rereading from attempting recall. Suppose the supplied evidence supports a delayed-retention benefit of retrieval practice in its stated setting; preserve that scope rather than claiming every quiz works.

**Opening:** “You recognize the page. Can you explain it with the page closed?”

**Evidence:** Pair two actions against shared criteria. Rereading: the explanation is visible and familiar. Retrieval: close the material, attempt a concise explanation, then compare it with the source and correct gaps. Keep both actions available together rather than requiring memory of a previous comparison slide.

**Participation:** Optional: ask the learner to close a familiar paragraph and state its main idea. Treat seeing the paragraph again as feedback, not an independent second attempt.

**Answer:** “Recognition while rereading can feel fluent. Trying to recall reveals what you can produce without the page. Use the source afterward to correct omissions, and check the idea again later.” Keep the study's population, material and timing limits with the source note.

**Layout:** A paired comparison with short copy needs no stock book illustration and no mandatory game. On a phone, group the same criterion's two actions together. The direct answer closes the opening question.

## Source-limited requests

If asked for an engaging historical anecdote without supporting evidence, do not invent an eyewitness quotation or generate a reconstruction labeled as an archival photograph. Draft the framing and identify which claim needs a source. Generate an illustrative scene only when authorized and label its role. Engagement never repairs missing evidence.

## What to hand off

A generator should receive the common source brief, objective, audience and selected format, plus any important visual or interaction decisions. It should return complete learner-facing content in the actual host contract. Do not add an unsupported `engagementScore`, `videoUrl` or other field merely because this skill discussed design or media.
