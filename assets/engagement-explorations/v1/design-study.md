# Brainbuilder: content worth stopping for

Design exploration, 9 September 2026. Audience: busy adult learners moving between a phone and desktop. The task is to make a useful idea understandable and memorable in a short visit. This study preserves the Learning Sketchbook identity and the current untimed carousel behavior.

## Recommended formula

**Useful curiosity → visible reasoning → meaningful participation → a satisfying resolution, under the learner's control.**

This is an editorial design hypothesis. Research supports several ingredients, but does not establish a universal formula, optimal card duration, image ratio or swipe count. The maintained [engagement design reference](../../../content-studio/skills/knowledge-course-authoring/references/engagement-design.md) contains the evidence, limitations, format guidance and review criteria.

The visual signature I recommend is an **annotated tabletop**: one concrete thing to inspect, with exact labels and a short explanation alongside it. Let photography or illustration establish a recognizable situation; let a precise diagram carry the reasoning. On a phone, stack evidence and its explanation closely. On a wider display, put the short explanatory note beside the same model instead of enlarging the phone card indefinitely.

## What the current feed needs most

This assessment is grounded in source and inspected artwork, not a browser or device usability study.

- **Per-concept imagery.** Attractive subject covers repeat across unrelated lessons. The current content model binds an artwork category, not the instructional SVG already produced by the authoring pipeline. A validated per-chunk instructional-media path is more valuable than generating dozens of unused covers.
- **A shorter opening stack.** Topic, recommendation reason, title, question, image, carousel guidance and scene heading compete before the learner reaches the idea. Let the concrete question be the main heading, with course context quieter.
- **Reasoning changes on each page.** The former timed beats sometimes become two carousel pages with the same caption and another copy of the question. Combine redundant beats; retain each meaningful transformation.
- **An editorially selected format.** Read, slides, story and challenge wrappers are not automatically four distinct learning opportunities. Choose the strongest primary format; use another card for a new example, application, comparison or retrieval attempt.
- **Specific feedback and a changed case.** A quiz repeated after its answer is guided practice. A new input can test application; feedback should explain the selected misconception. Keep a complete answer even when the chosen format has no quiz.

These findings define a proposed next implementation scope; this exploration does not claim that a new renderer or media import contract has been shipped.

## Imagery explored

| Asset | Intended role | Assessment |
|---|---|---|
| [Everyday keys](everyday-keys-v1.png) | Photographic context: checking a small collection | Immediate recognition and appealing material detail. Peripheral props are unnecessary; the colored tag can suggest an answer. Retain as a direction, not assessment evidence. |
| [Key tray, first study](key-tray-v1.png) | Tactile collection with a clear reading direction | Closer to the existing paper-and-ceramic identity. Four compartments provide useful grouping. The tag overemphasizes a candidate before any choice. |
| [Key tray, refined](key-tray-v2.png) | Selected unmarked context image | The edit removes the tag while keeping the composition. All four candidates remain visible. Key shapes and lock compatibility are illustrative; no correct key is asserted from the image. |
| [Layout study](linear-search-layout-study-v1.png) | Visual arrangement of opening, worked example and conclusion | A static design proposal. All final labels, controls, values and accessibility text should be native UI, with actual interaction verified during implementation. |

Suggested context-image alt text: “Four different keys in separate compartments beside a padlock.” If the adjacent text conveys the same context and the image is purely decorative there, use empty alt text instead. Never use the image or its alt text to invent which key opens the lock.

### Layout review

The generated board retains the four values, zero-based indices, three comparisons and uninspected final item correctly. The question, diagram and conclusion have separate visual roles, with no playback label or duplicate answer reveal. Before implementation, reduce the opening image if the action falls below a phone viewport, use the project’s true fonts and tokens, and build the interaction and accessible text as actual UI. The image is a composition study; it does not prove contrast compliance, responsive behavior or working controls.

## A complete linear-search chunk

The illustration introduces a familiar search situation. The numerical example is a separate, exact model; the keys are not secretly mapped to values.

| Teaching moment | Learner-facing content | Visual / action |
|---|---|---|
| Opening | **Would you sort first?** Find 6 in the unsorted list `[9, 3, 6, 1]`. This is one lookup. | Optional context image, then the exact four values. No candidate preselected. Swipe or Next reveals the mechanism. |
| Mechanism | **Check the existing order.** 9 does not match; 3 does not match; 6 matches. Return index 2 after three comparisons. | Preserve the same four cells and their indices. Show inspected, matched and uninspected states with words and shape as well as color. The final 1 remains uninspected. |
| Application, when practice serves the objective | **Which 4 gets returned?** Find 4 in `[9, 4, 6, 4]`. | Ask before highlighting an answer. A first-match implementation returns index 1 after two comparisons. Explain why index 3 is not reached. Provide feedback for index/count confusion separately. |
| Resolution | **A small list. A single lookup.** Linear search is a good fit for a small collection or a one-off unsorted lookup because it needs no preprocessing. It uses O(1) extra space; a scan is O(n) in the worst case. Repeated lookups may justify an index; sorted data may benefit from binary search. | One readable final answer. Offer a specific next example, such as a missing target, while keeping a clear stopping point. |

This is a flexible content script, not a requirement for four cards or four screens. A worked example can have several small changes; a concise explanatory card can resolve the same objective without a mandatory prediction. The layout artwork shows representative moments, not every branch or accessibility state.

## A repeatable art and layout brief

For each chunk, specify the opening question, evidence to notice, what changes, action if any, complete answer, and source. Then choose one visual role: concrete context, structure, change, contrast or application. Specify factual invariants, caption, equivalent text, crop requirements, state colors and what must remain hidden until the learner acts.

Use imagegen for relevant photos, cutaways and physical scenes. Use the existing icon system for controls and code-owned diagrams for labels, values, geometry and interactive state. Generated art must earn its space; not every chunk needs an illustration. Keep the same objects and viewpoint through a scene sequence so visual novelty does not erase spatial understanding.

## Bounded next experiment

Begin with one linear-search objective. Compare the current opening against an annotated-tabletop opening and a diagram-first opening, keeping the objective, input, explanation, answer and controls equivalent. Initial qualitative sessions should reveal whether learners identify the question, evidence and action; distinguish an index from a comparison count; and explain early stopping.

Measure immediate understanding, a later unassisted check and a fresh application separately from visual preference and perceived control. Dwell time and continuation are diagnostic measures, not proof of learning. A small design study cannot establish an uplift. Choose the later check, sample and analysis for the actual product decision before collecting results.

Once the composition is selected, apply the visual grammar to a non-software topic to test whether it generalizes. Preserve the shared web/native teaching semantics, avoid automatic text playback, and implement per-chunk media support before broad asset production.

## Provenance and scope

- Used the installed Frontend Design Premium (1.4.0) and its frontend-design base, plus Impeccable (4.1.1), to study hierarchy, subject-specific composition, continuity, responsive intent and restraint. Impeccable reported a 4.1.2 update; it was not installed during this work.
- Used the built-in `image_gen` tool, not the API/CLI fallback. [OpenAI's Images 2.5 announcement](https://openai.com/index/introducing-chatgpt-images-2-5/) states availability in Codex. The tool exposes neither a model selector nor a returned model ID, so this study cannot certify the specific Flare/Sunburst backend.
- Exact prompts are in [prompts.json](prompts.json) and [layout-prompt.txt](layout-prompt.txt). Original generated files remain at their tool-returned locations; workspace copies are alongside this document.
- Generated imagery is a design artifact, not a live interface, factual source photograph or tested interaction. No production UI, browser behavior or native layout was changed by this study.
- Existing DESIGN.md / UX-CONTRACT.md contain historical Play/timing passages. The latest user-approved, reader-paced carousel behavior governs this exploration. This study reports that drift without using it to restore timers or redesign the whole app.
