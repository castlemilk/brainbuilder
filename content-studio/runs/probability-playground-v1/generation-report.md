# Probability course pipeline trial

The trial produced four beginner objectives through all six format skills: 24 authored drafts, four exact-count teaching SVGs, and a selected four-lesson pack. Learners see a hands-on challenge, a branching carousel, comparison slides and a worked example. All twelve portable choice/match/order games remain available in the course lessons.

## Roles and production

- Planning, integration decisions and adversarial review: Astra.
- Research, course drafting and exercise implementation: Luna 5.6 at Max reasoning.
- Three decorative covers: built-in image generation, with retained prompts and originals. The tool did not expose a model selector; the requested gpt-image-2.5 variant could not be verified.
- Arithmetic and states: authored JSON, code-native diagrams and a shared deterministic reducer. Generated imagery carries no numerical evidence.

## What this trial changed

- **Ambiguous order games.** Review rejected tasks where two independent calculations could be swapped. Revised tasks follow dependent list transformations or physical draw/return/remix actions.
- **Assembly fidelity.** The first assembly changed selected explanations and omitted explainers from story/slide lessons. The checker now requires the selected question, explanation, worked steps and answer to survive assembly exactly, alongside games and authored presentation content. Lesson examples are editorial copy reviewed for correctness.
- **Real parser validation.** The CLI now checks all drafts and the pack through the host parsers, comparing the parsed result with its input. Unsupported fields cannot quietly disappear during delivery.
- **Fewer repeated feed cards.** Each lesson declares its preferred format. Four objectives now produce four complementary cards; older material without this declaration keeps its existing choices.
- **Asset review freshness.** Approvals bind both the original PNG and actual web/native image bytes. Replacing a rendered image invalidates its review.
- **Comparison contract.** Prose comparisons no longer require slides, aligning the checker with the format skill.
- **Honest practice evidence.** The lab preserves mistakes and assistance across challenge resets. Opening, scrolling and experimenting alone do not award progress. Each round has a single answer-reveal destination.

## Boundaries

This is a supervised agent pipeline, not a background generation service. The run checker establishes structural compatibility and review freshness; source accuracy and teaching quality still require independent review. Three supported game types remain required by the current portable importer. The four SVG diagrams accompany the illustrated reader; arbitrary image paths are not imported into app presentations. The new lab is one purpose-built interaction shared across web and mobile, not a general arbitrary-game generator. A finite course ends and offers review; the general discovery feed can continue selecting other material.

The named six-counter course model uses blue/red/yellow counters. The first lesson's interactive lab deliberately transfers the same ratio rule to its own explicitly stated teal/coral bag, including a 3-of-4 to 2-of-3 removal example.

## Integration verification

- Shared model: 82 tests passed. Web: 65 tests passed. Native: 35 tests passed. Pipeline: 16 checks passed.
- Three additional independent adversarial component journeys passed in the review harness.
- Web production build and native TypeScript checks passed; Expo exports succeeded for iOS and Android, including all new artwork.
- Local in-app browser exercised the four-card course and all three lab rounds, reveal/edit/reopen recovery, before/after evidence, and guided completion. At 390 × 844, the dialog measured 348 px client width and 348 px scroll width: no horizontal overflow.
- No iOS/Android device or simulator session was run; native validation is component tests, typechecking and export, not a device usability claim.
