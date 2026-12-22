# Mixed-format scripts and directed scenes

Read when authoring interactive video, narrated animation, horizontal slides, or a branching walkthrough. Fit the script to the host schema; these are planning fields, not executable APIs.

Text-based feed stories are horizontal, multistep carousels. The learner swipes or uses previous/next controls to advance; there is no timer, automatic advance, or Play button. A storyboard can describe this sequence without implying timed media exists.

## Scene contract

For each scene, specify a stable ID and its objective/claim references, the learner-facing text or exact narration, visual composition and action, required media, and how the scene advances. Distinguish estimated production duration from an actual media timestamp. Add captions/transcript content and a text equivalent for essential visual action.

Use direction to teach: a close view may reveal a comparison, a highlight may show the changing search window, or a cut may distinguish before and after. State the intended semantic change so an adapter can render it without copying camera motion. Avoid directions that imply a factual event occurred when the scene is a hypothetical example.

At a checkpoint, include the prompt, possible actions, evaluation rule, feedback for meaningful outcomes, destination IDs, assistance policy, and return/continue behavior. Require an explicit learner decision where assessment is intended. If a scene, transcript, or previous attempt reveals the answer, frame that checkpoint as guided practice; use a new application for independent evidence. If there is no evaluation, describe the interaction as exploration rather than a scored check.

## Branching and playback

Validate the scene graph: referenced scenes exist, intended scenes are reachable, every branch can finish or return, and optional loops have an exit. Intentional remediation loops are valid; silently trapping a learner is not. A branch may rejoin later only if it preserves the context needed for the next objective.

Separate presentation position from learner evidence. Paging, seeking, restarting, pausing, losing audio, or interrupting an animation must not award an unanswered checkpoint or erase an attempt. In a branching carousel, expose explanation pages only as far as the first unanswered checkpoint. Show feedback after the learner's decision and before continuing along the selected branch. Retain the final answer for review. Resetting presentation may rewind a scene while assessment history remains intact; accepting input must not depend on an animation completion promise.

Keep transcripts aligned with the authored content and identify branch-specific passages. Include visual information needed to understand a scene, not just spoken words. Provide captions for actual media and meaningful controls for sound, replay and step navigation. Stop offscreen playback and narration; only the intended active item should play. Resume should restore a valid scene and branch state.

Reserve Play for actual video or deliberately staged timed content with verified readable pacing. Check real caption/narration alignment and allow enough time to read the displayed text and interpret essential visuals; verify with the intended audience and display conditions rather than applying a universal reading threshold. Authoring timestamps alone do not establish this. Keep pause and accessible text/caption alternatives available for genuine timed delivery.

## Slides in a vertical stream

Use a horizontal sequence when adjacent slides build one explanation: a claim, worked example, comparison, or takeaway. Keep the parent item's objective and context visible. Preserve the horizontal position when moving vertically away and back where the product supports it. Do not make horizontal navigation the only way to find critical controls.

Provide a slide count and next/previous actions alongside touch gestures. Let long text remain readable at larger type sizes instead of forcing a fixed-height panel to crop it. Keyboard, native, and reduced-motion adapters should retain the same ordering and information. Scrolling through slides can mark exposure; it does not independently establish an assessment result.

## Authoring example

For a sorted-search lesson: show the full sorted list and target; narrate why sorted order permits elimination; ask which side can be excluded after a specified comparison. An incorrect branch identifies the target that would be discarded, then returns to the comparison with assistance recorded. The successful branch shows the smaller window, explains the invariant, and advances to a fresh application. A transcript states the values and relationship so the decision remains possible without animation. Source the algorithm and verify the example's arithmetic before producing media.
