# Dynamic programming and course lessons

The approved compact Home direction now extends to DP paths, workshops and course lesson interiors on both web and native. The built-in imagegen study guides hierarchy and materials within that identity; all teaching tables, diagrams, code and assessment content remain authored courseware.

## Final implementation

- DP worked tables lead the explanation. Web keeps a scrolling lesson with Explain / Challenges anchor links; native retains its Explain / Challenges panes. All sixteen workshops, stage order, trace position, numeric drafts, help evidence and challenge unlocks retain their owners.
- Both apps use shared ivory, sage and teal materials, short Fraunces headings, fine separators and flat action boundaries. Native uses the shared system dark palette and system body type; web retains Outfit and its light palette.
- Native course material precedes optional guidance and intuition practice, retaining the material pager. Course context carries position and actual estimated time. Prerequisites, material, checks, deep dive and practice links remain reachable. Six established global destinations remain.
- Answer selection uses quiet sage treatment. Correct and incorrect feedback remain explicit; completion requires every required check to pass. Supporting intuition progress remains separate.
- Native tables grow with text size and retain horizontal scrolling with explicit current/dependency and row/column context. Model nodes reflow into content-sized vertical rows at enlarged text; controls stack and all complexity labels remain complete. Leaf text measurements refresh without remounting the lesson or workshop owner.
- The final fix batch removes above-title renderer/modality eyebrows, uses Play example / Next step / Previous step / Reset example with explicit accessible names, and places factual invariants in neutral informational text. Error styling remains attached to actual incorrect feedback.

## Sources and design authority

The [scoped brief](../.impeccable/surfaces/dp-course-lessons-uplift.md) and appended [DESIGN.md guidance](../DESIGN.md) describe the final system. The entire pre-existing DESIGN.md prefix and historical `.impeccable/design.json` were preserved; no global token rewrite was made.

The [approved Home reference](../.impeccable/mocks/today/compact-session-v1.png) remains visual authority. The [lesson study](../.impeccable/mocks/lessons/dp-course-lessons-v1.png) and [exact built-in imagegen prompt/provenance](../.impeccable/mocks/lessons/dp-course-lessons-v1.json) are guidance, not a new identity approval, locked reproduction comp or production teaching asset. The study's illustrative chart/table and numbers never supply runtime teaching truth.

Native source owners: `apps/mobile/src/dp/NativeDynamicProgrammingCourse.tsx`, course lesson/check and scoped styles in `apps/mobile/src/MobileApp.tsx`, `apps/mobile/src/design/course-styles.ts` and `apps/mobile/src/intuition/NativeIntuitionWorkshop.tsx`. Web source owners: `apps/web/src/dp/DynamicProgrammingCourse.tsx`, its `dp.css` / `uplift.css`, course lesson/check in `apps/web/src/App.tsx` and `apps/web/src/paths/lesson-interiors.css`. Shared appearance remains in native `learning-theme.ts` / `lab-theme.ts` and web `paths/paths.css`.

## Final verification

The [combined manifest](../.impeccable/review/dp-course-lessons/capture-manifest.json) records 132 valid final frames: 102 actual iPhone/iPad Simulator portrait captures and 30 live web captures at 1440×1000, 390×844 and 320×844. Native captures cover light/dark and live `accessibility-extra-large`, including separate enlarged teaching-board and controls/footer frames. That category is not the largest text size offered by iOS. Contact sheets index every capture; all 32 final sheets and relevant originals were inspected in the fix review.

The [validation record](../.impeccable/review/dp-course-lessons/validation.json) records:

- 61 focused web tests and 35 focused native tests passed.
- Six selected native UI tests passed across phone/tablet, including Stage 2 retention after live text-size changes on both devices.
- Both app typechecks, the web production build, iOS Release Simulator build and Android export passed.
- One web design detector ran; native received platform-based visual review. No second detector ran.

The [native verification](../.impeccable/review/dp-course-lessons/native/verification.json) records retained material position, trace and drafts through live text changes, wrong-answer completion gating, correct-answer unlocking, recorded DP hints and sequential challenge unlocks. The [web interaction record](../.impeccable/review/dp-course-lessons/web/verification.json) covers trace, assessment, assistance, unlocks, draft restoration, enrollment and completion at all three widths.

The [full finish review](../.impeccable/review/dp-course-lessons/finish-review.md) identified four material findings. The [final fix verdict](../.impeccable/review/dp-course-lessons/fix-verdict.md) marks all four resolved and records disposition **ship**. It scores those fixes, not a new whole-surface or whole-app review. The final accessible-name-only binary change had no visual delta; the selected native checks passed against the final build.

Physical-device gestures/performance, Android runtime appearance and landscape are outside this evidence. Android export does not establish runtime verification. No deployment is included.
