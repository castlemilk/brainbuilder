# Brainbuilder course paths and lesson entry

The 12 November 2026 continuation carries the approved [Home composition](../.impeccable/mocks/today/compact-session-v1.png) into native course browsing, the Algorithms & Data Structures path and lesson entry, then the web course and learning shell. It retains the ivory canvas, sage selection, teal actions, Fraunces headings and fine boundaries. The [surface contract](../.impeccable/surfaces/course-paths-uplift.md) defines the scope.

## Behavior and scope

Native **Start this course** enrolls the learner and opens the earliest unfinished lesson. **Continue learning** selects the next unfinished lesson without recording completion. When every lesson is complete, **Review this course** opens the first lesson for review. Counts, ordered units, lesson status and estimated time come from the existing course and enrollment data.

The native catalogue appears before coding and dynamic-programming launchers; course-specific technique links follow the outline. Lesson entry keeps the title, summary and material position visible, with the existing learning guide available through an optional disclosure that exposes its expanded state and Show/Hide action to accessibility services. Returning to the outline resets scroll to the top. Native text remeasures when font scale changes without remounting the lesson owner or resetting its material position.

Web keeps enrollment explicit: **Enroll in course** is followed by **Start first lesson** or **Continue learning**, selecting the earliest unfinished lesson. A completed course offers **View completion**, and outline lessons remain available for review. Course routes highlight **Learn**. Course and lesson chrome, plus the `/learn` shell, share Home's quiet palette; desktop support content sits beside the outline and narrow layouts use one column.

The shared native Home/course palette is extracted into [learning-theme.ts](../apps/mobile/src/design/learning-theme.ts), with course styles in [course-styles.ts](../apps/mobile/src/design/course-styles.ts). Reusable [native ConceptArtwork](../apps/mobile/src/components/ConceptArtwork.tsx) and [web ConceptArtwork](../apps/web/src/components/ConceptArtwork.tsx) isolate decorative artwork. Web course styling lives in [paths.css](../apps/web/src/paths/paths.css).

Exact teaching models, quiz assessment rules and completion requirements remain unchanged. Dedicated teaching, dynamic-programming, editor and world interiors retain their existing layouts. No new persistence was added; broader storage and state-persistence behavior remains unchanged.

## Previews

The 12 path/lesson captures were accepted as valid finish evidence. The two catalogue captures document the subsequent scoped fixes.

| Native iOS Release simulator | Path | Lesson |
| --- | --- | --- |
| Phone | [Light](../.impeccable/review/paths-uplift/native-path-phone.png) | [Standard text](../.impeccable/review/paths-uplift/native-lesson-phone.png) |
| Tablet | [Light](../.impeccable/review/paths-uplift/native-path-tablet.png) | [Standard text](../.impeccable/review/paths-uplift/native-lesson-tablet.png) |
| Accessibility/appearance | [Dark phone](../.impeccable/review/paths-uplift/native-path-dark-phone.png) | [Large-text phone](../.impeccable/review/paths-uplift/native-lesson-large-phone.png) |

Post-fix native catalogue: [phone](../.impeccable/review/paths-uplift/native-catalogue-phone.png), [tablet](../.impeccable/review/paths-uplift/native-catalogue-tablet.png).

| Web width | Path | Lesson |
| --- | --- | --- |
| 1440 CSS px | [Desktop](../.impeccable/review/paths-uplift/web-path-desktop.png) | [Desktop](../.impeccable/review/paths-uplift/web-lesson-desktop.png) |
| 390 CSS px | [Mobile](../.impeccable/review/paths-uplift/web-path-mobile.png) | [Mobile](../.impeccable/review/paths-uplift/web-lesson-mobile.png) |
| 320 CSS px | [Small](../.impeccable/review/paths-uplift/web-path-small.png) | [Small](../.impeccable/review/paths-uplift/web-lesson-small.png) |

## Artwork and prompts

Built-in `image_gen` produced a transparent connected-frame sculpture in the established ivory, sage and teal family. It is decorative course artwork, separate from live teaching diagrams.

- [Original source, 1536 × 1024](../assets/learning-art/source/course-structures-v1.png) and [exact prompt sidecar](../assets/learning-art/source/course-structures-v1.json).
- Shipped transparent 960 × 640 PNGs: [native](../apps/mobile/assets/learning-art/course-structures-v1.png) and [web](../apps/web/public/images/art/course-structures-v1.png).
- The [asset manifest](../assets/learning-art/course-paths-v1.json) records provenance, dimensions, hashes and exports. Exact prompts are also embedded in the source and exported PNGs.

## Validation and limits

Completed implementation verification: **27 focused native tests and 44 focused web tests (71 total)**, mobile and web typechecks, an iOS Release simulator build, a web production build and an Android export.

Actual browser interaction covered enrollment, quiz answers, exactly one lesson completion and continuation to `loops-and-growth` at 1440, 390 and 320 CSS pixels, without horizontal overflow or browser errors. Native interaction covered Start, guide disclosure, material navigation, return to the outline, Continue and Home. A live native font-size change retained material position **2 of 5**. Native phone, tablet, dark appearance and large-text captures are linked above.

The [initial finish review](../.impeccable/review/paths-uplift/finish-review.md) identified two native catalogue fixes: use the shared Fraunces heading and move course level into the metadata row. Both were resolved. The [finish verdict](../.impeccable/review/paths-uplift/finish-verdict.md) has disposition **ship** for those two scored fixes only; it does not claim a broader audit.

Android was exported but was not tested on a device; physical native hardware was not tested. This continuation adds no broader persistence validation or migration of teaching, DP, editor or world interiors. The scoped visual rules are appended to [DESIGN.md](../DESIGN.md).
