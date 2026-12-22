# Evergreen elements and motion

Two built-in imagegen studies extend the approved evergreen daylight/dark direction. Exact prompts are in [prompts.json](prompts.json); dimensions and SHA-256 hashes are in [manifest.json](manifest.json).

![Component direction](components.png)

![Motion direction](motion.png)

The useful rule is depth in the teaching object and flat controls around it. The live workshop develops search tiles, supporting hints and study selections. Open [Elements and motion](http://127.0.0.1:5173/design-system/elements), or choose **Elements and motion** in the native design workshop.

The images are guidance, not teaching sources. The component sheet mixes pair-sum prose into a binary-search example and uses arbitrary grid/node labels. The motion sheet contains an inconsistent third-frame midpoint highlight. None of those generated details is shipped as lesson copy or raster teaching content. Runtime uses an explicit, checked binary-search trace: compare 8, 12 and 14 to find target 14 at index 6.

All three live examples—learning object, supporting hints and study choices—have [API, state ownership and platform usage guidance](../../elements.md). Native entry remains `EXPO_PUBLIC_DESIGN_SYSTEM=1`; choose **Elements and motion** from the foundations workshop.

The new reusable controls are `TaskCheck` and `HintDisclosure`, adapted from Gamma's original Task check and Disclosure stack. Guided steps informs continuity and Back/Next/reset. Comparison reveal remains research only. Other grids and connected-node objects remain directions for future work.

The teaching-object prototype keeps all eight values in order, changes the remaining window and lifts the current midpoint by four points/pixels. Feedback uses the existing 160ms and 240ms motion values. System or app reduced motion always wins; a local preview can further reduce motion. State, content and controls remain available without animation. The examples do not record learning or save preferences.

No new global colors, shadows or animation dependencies are introduced. Soft tile depth is a local teaching-material exception, not a panel treatment. These additions are exercised in the component workshops; existing learner screens have not been migrated to them.

[Verification and platform limits](../../../../.impeccable/review/elements-motion/README.md) and the fresh [ship review](../../../../.impeccable/review/elements-motion/finish-review.md) cover this bounded extension.
