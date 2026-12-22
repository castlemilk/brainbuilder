# Progress and Saved learning uplift

Both apps now continue the approved compact Home direction into Your learning.
Progress shows recorded adaptive practice, review dates, and actual course completion.
Saved holds explicit session bookmarks and links to imported material. On native,
open Progress and choose Saved; web keeps the /progress and /library routes and
labels its main destinations Progress and Saved.

The screens share short Fraunces headings, ivory/sage/teal roles, fine dividers,
flat controls and a decorative bookmark sculpture. Native uses system body type
and the same light/dark theme as Home and courses. Web uses local Outfit fonts.
Wide layouts place supporting material beside the primary content; phone and
larger-text layouts stack it underneath.

## Behavior and evidence

- Start a lesson, choose Save for later, then reopen or remove it from Saved.
- Saving does not record an attempt, finish a session or complete a course lesson.
- Progress separates finished sessions, practiced ideas, due reviews and course
  completion. It does not show fixture XP/streaks, hearts, leagues or heuristic
  mastery percentages as learner evidence.
- Imported lessons appear under Your material; Add your own learning material opens
  the existing import workflow. Web's explicit older bite saves remain available.
- Native bookmarks and course progress persist in the existing local learning
  snapshot. Web bookmarks use brainbuilder.saved-learning.v1, and course progress
  retains its existing enrollment store. There is no cross-device sync.
- Storage failure leaves the current visit usable and displays a notice, including
  the preserved older web bite-save and removal controls. Existing
  corrupt native snapshots remain preserved. Uninstalling/clearing device storage
  can remove local records; this work adds no server persistence.
- Live Dynamic Type changes refresh only text measurements and navigation controls;
  the active lesson and its answers remain owned by the existing learning flow.

## Imagegen direction and production asset

Built-in imagegen was used, with no fallback CLI/API call. The approved compact
Home study served as the visual reference for the new paired-screen direction.

- [Paired Progress/Saved study](../.impeccable/mocks/records/progress-saved-v1.png)
- [Exact direction-study prompt](../.impeccable/mocks/records/progress-saved-v1.json)
- [Production bookmark artwork](../assets/learning-art/source/saved-bookmark-v1.png)
- [Exact production prompt](../assets/learning-art/source/saved-bookmark-v1.json)
- [Native/web export paths and SHA-256 hashes](../assets/learning-art/learning-records-v1.json)

Source PNGs include embedded prompt metadata. Both apps consume identical 960px
transparent derivatives; decorative artwork is hidden from assistive technology.
No generated image is used as a teaching diagram or a progress model.

## Verification

73 focused tests pass: 28 native (including storage), 42 web, 3 shared-model tests.
Both app typechecks, web production build, iOS Release simulator build and Android
export pass. The web build retains its existing large-bundle advisory.

Browser checks at 1440, 390 and 320px cover save/reload/reopen/remove/reload,
material entry and due-review links, with no page errors or horizontal overflow.
Native checks use iPhone 17 Pro and iPad Pro 11-inch iOS 26.5 simulators, portrait
per app configuration, plus dark appearance and accessibility-large text. An actual
focused practice produced the native populated Progress record. Reinstall/relaunch
preserved the practice record and saved idea. Android has export evidence only;
physical-device gestures and performance were not measured.

Web populated Progress captures use isolated synthetic test storage, never data
seeded into the app for users. Web saved-state captures come from actual save actions.

- [Native Progress, empty](../.impeccable/review/records-uplift/native-progress-phone.png)
- [Native Progress, recorded practice](../.impeccable/review/records-uplift/native-progress-filled-phone.png)
- [Native Saved, empty](../.impeccable/review/records-uplift/native-saved-phone.png)
- [Native Saved, populated](../.impeccable/review/records-uplift/native-saved-filled-phone.png)
- [Native tablet Progress](../.impeccable/review/records-uplift/native-progress-tablet.png)
- [Native tablet Saved](../.impeccable/review/records-uplift/native-saved-tablet.png)
- [Native dark Progress](../.impeccable/review/records-uplift/native-progress-dark-phone.png)
- [Native large-text Progress](../.impeccable/review/records-uplift/native-progress-large-phone.png)
- [Web Progress, desktop](../.impeccable/review/records-uplift/web-progress-desktop.png)
- [Web Saved, desktop](../.impeccable/review/records-uplift/web-saved-desktop.png)
- [Web Progress, phone](../.impeccable/review/records-uplift/web-progress-mobile.png)
- [Web Saved, phone](../.impeccable/review/records-uplift/web-saved-mobile.png)
- [Web Saved, populated](../.impeccable/review/records-uplift/web-saved-filled-mobile.png)
- [Web Progress at 320px](../.impeccable/review/records-uplift/web-progress-small.png)
- [Storage-failure verification](../.impeccable/review/records-uplift/storage-failure-verification.json)
- [Browser verification report](../.impeccable/review/records-uplift/browser-verification.json)

Visual authority: [.impeccable/surfaces/learning-records-uplift.md](../.impeccable/surfaces/learning-records-uplift.md).
Design record: [Progress and Saved learning in DESIGN.md](../DESIGN.md#progress-and-saved-learning-12-november-2026).

## Review outcome

The [original full-surface review](../.impeccable/review/records-uplift/finish-review.md)
validated all 25 original captures and requested one P2 fix: the preserved older
web bite-save controls did not report rejected storage writes. Both save and
removal now show an accessible consequence notice while retaining the current-visit
change. Successful writes clear the notice.

The [final verdict](../.impeccable/review/records-uplift/finish-verdict.md) marks that
single scored fix resolved and gives a **ship** disposition. It is a review of that
fix, not a second full-surface review. The original captures remain valid; three
additional rejected-write captures show the notice at all three web widths.
The final focused test total is the 73 recorded above.
