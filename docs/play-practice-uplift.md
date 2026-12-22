# Play and coding practice uplift

Native Play and web /play now continue the approved compact Home world with a
clear coding-practice entry, world choices, concept-game entry and a compact
practice-lab chooser. The chosen board remains live below the chooser. Direct
web lab links keep the selected game in focus with Back to Play. Immersive world
maps retain their existing focused lab presentation and controls.

The coding library presents real solved/saved counts, a next unsolved exercise,
search, optional filters and a flat list of all 58 exercises. Supporting technique
and DP paths follow the choices. Active exercises use Fraunces headings, readable
problem text, sage selection and a dark green editor. Native keeps Problem /
Editor / Learn; wide web places material and code beside each other, while narrow
web keeps explicit Study material / Code & tests controls. Both apps use the same
ivory, sage and teal roles; native follows the shared dark theme.

## Behavior preserved

- Every existing practice lab and world remains reachable. Existing authored
  problems, examples, constraints, hints, worked solutions, teaching scenes and
  semantic board colors remain intact. No image substitutes for a teaching model.
- JavaScript and Python retain separate local drafts. Editor tools, reset
  confirmation, run cancellation, stale-result protection, sample feedback and
  submitted-test results retain their existing ownership.
- Completion still requires a valid full passing submission. Examples, browsing,
  hints and revealed solutions do not record completion or adaptive practice.
- Decorative lab XP labels were removed because these boards do not record that
  reward. The manual sorting board counts completed pairs from zero rather than
  displaying a fabricated initial comparison count.
- Native text-size changes refresh text measurements without remounting the
  active exercise or editor. Native retains all six global destinations.
- Existing storage notices and execution failures remain visible. Drafts and
  progress remain local; this work adds no server persistence or cross-device sync.

## Imagegen direction

Built-in imagegen produced the [Play/library/editor study](../.impeccable/mocks/practice/play-practice-v1.png)
using the approved compact Home study as reference. The [exact prompt](../.impeccable/mocks/practice/play-practice-v1.json)
is also embedded in the PNG. No fallback CLI/API generation was used. The study
is refinement guidance, not a separately approved replacement identity. Its sample
exercise counts and titles do not become product data.

No new production illustration was needed. Both apps reuse the existing
play-workbench and subject artwork with decorative accessibility semantics.

## Verification

88 focused tests pass: 39 native and 49 web. Coverage includes lab interactions,
world return paths, filtering, bookmarks, language drafts, editor history, runner
validation, cancellation and completion rules. Both app typechecks, web production
build, iOS Release simulator build and Android export pass. The existing web
large-bundle advisory remains.

Browser checks at 1440, 390 and 320px cover Play, lab selection and checked feedback,
library/filters/empty results, problem material, hints, code panes, language draft
switching, reload and runner failure. There are no page errors or horizontal
page overflow. The local web runner returns 404, which appears as a recoverable
execution-service error and leaves the exercise unsolved. Full passing-submission
behavior is covered by existing focused tests; it is not claimed as a live web run.

Native evidence comes from iPhone 17 Pro and iPad Pro 11-inch iOS 26.5 simulators in
portrait. A phone sample run against the configured runner returned two failed
visible tests, kept the draft and left the solved count at zero. Language switching
and enlarged text retained the practice draft. Android export is build evidence
only; physical-device gestures and performance were not measured.

- [Native Play](../.impeccable/review/play-practice-uplift/native-play-phone.png)
- [Native library](../.impeccable/review/play-practice-uplift/native-library-phone.png)
- [Native problem](../.impeccable/review/play-practice-uplift/native-problem-phone.png)
- [Native editor](../.impeccable/review/play-practice-uplift/native-editor-phone.png)
- [Native enlarged dark draft](../.impeccable/review/play-practice-uplift/native-editor-large-dark-detail-phone.png)
- [Native final checked lab](../.impeccable/review/play-practice-uplift/native-lab-detail-tablet.png)
- [Native tablet editor](../.impeccable/review/play-practice-uplift/native-editor-tablet.png)
- [Web Play](../.impeccable/review/play-practice-uplift/web-play-desktop.png)
- [Web problem and editor](../.impeccable/review/play-practice-uplift/web-problem-desktop.png)
- [Web phone editor](../.impeccable/review/play-practice-uplift/web-editor-mobile.png)
- [Web 320px editor](../.impeccable/review/play-practice-uplift/web-editor-small.png)
- [Browser verification](../.impeccable/review/play-practice-uplift/browser-verification.json)

Scoped direction: [surface brief](../.impeccable/surfaces/play-practice-uplift.md).


## Final review and design handoff

**Ship**, with no ordered material fixes. The [five-section finish review](../.impeccable/review/play-practice-uplift/finish-review.md)
accepted the scoped continuation and validated all 35 named captures in the
[capture manifest](../.impeccable/review/play-practice-uplift/capture-manifest.json).
The shipped palette, type, layout, control and state patterns are recorded in
[DESIGN.md](../DESIGN.md#play-and-coding-practice-12-november-2026).
The existing design document and frontmatter were preserved byte for byte before
the scoped guidance was appended; unrelated design sidecars were left intact.

The review carries the limits above: native visuals are iOS simulator evidence,
Android has export evidence only, the live native sample run failed two visible
tests without completion, and the local web runner's 404 remains an honest error.
Full passing-submission behavior is covered by focused tests. The detector's
pinned Fraunces, inherited code-font and older ramp advisories do not become
system guidance. Immersive world interiors retain their existing focused lab
presentation.
