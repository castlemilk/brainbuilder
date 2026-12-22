# Brainbuilder learning workspace

## Product context

This contract governs the web microlearning workspace at `/learn`, its home launch controls, and its connection to the application navigation. It refines the existing Learning Sketchbook identity for adult learners using short sessions on desktop and mobile browsers. The native app and older course screens retain their existing platform contracts.

The interface language is English. Dates use the learner's browser locale and timezone; no Japan-market assumptions apply. Target WCAG 2.2 AA, readable reflow, reduced motion, and at least 44px primary touch targets.

## Business-context sources

| Scope | Source | Reviewed |
|---|---|---|
| Audience and learning purpose | PRODUCT.md | 2026-09-07 |
| Review scheduling and scoring | packages/learning-model/src/adaptive.ts; docs/adaptive-learning.md | 2026-09-07 |
| Device-local persistence and import validation | apps/web/src/adaptive/store.ts | 2026-09-07 |
| User direction | Preserve and solidify the existing UI using Impeccable and Frontend Design Premium | 2026-09-07 |

There are no new account, billing, deletion, or permission operations in this refinement.

## Visual contract

DESIGN.md owns visual intent. The existing runtime tokens remain canonical: `apps/web/src/index.css` → Tailwind theme and `adaptive/adaptive.css` → rendered controls. Shared learning controls live in `LearningPrimitives.tsx`; they consume the inherited palette and accessible action tokens. The supported web appearance remains light, with a forced-colors fallback.

## Canonical UI Map

| Capability | Canonical owner | Source of truth | Allowed variants | Verification |
|---|---|---|---|---|
| Select/Listbox | SubjectPicker in apps/web/src/adaptive/LearningPrimitives.tsx | This contract | Native select; platform popup geometry and keyboard behavior accepted | Browser keyboard selection and open popup |
| Form | MaterialStudio, LearningTextarea and preflightLessons | Shared model parser and this contract | Topic input; bounded auto-growing JSON and prompt textareas | AdaptiveLearning.test.tsx validation and draft tests |
| Scrollbar | apps/web/src/index.css | DESIGN.md runtime mapping | Global thin visible track; local horizontal candidate scrolling | Browser computed style and overflow checks |
| Toast | LearningNotice in LearningPrimitives.tsx | This contract | Persistent inline info, success, error; no transient toast overlay | Live-region and failure tests |
| CRUD | MaterialStudio → preflightLessons/importLessons | Shared model validation; store.ts | Review then additive import; material export; no delete/edit workflow | Import, duplicate, review, and recovery tests |

## Flow ledger

| Operation | Trigger | Result and feedback | Recovery and focus |
|---|---|---|---|
| Start session | Begin session, idea row, concept game | A fixed queue; current idea and stage shown; progress advances through Understand, games, Remember | Focus the lesson heading, then each stage heading |
| Game move | Select choice, pair, or sequence item | Visible selected/matched/placed state | Focus the next available move; focus Check when complete; corrections remain possible before checking |
| Check answer | Check my answer | Explanation and correct answer; answer controls lock | Focus feedback heading; Continue commits once |
| Show explanation | Show explanation | Guided-practice status announced | Scoring consequence appears before use; controls remain available |
| Complete idea | Confidence selection | Save immediately; next idea or completion view | Save failure remains visible; completed ideas remain in memory for the visit |
| Leave session | Leave session or application navigation | Native HTML dialog protects current work; Keep learning initially focused | Escape cancels and restores focus; confirmation retains completed ideas and discards current idea |
| Review material | Review material | Validate schema, IDs and aggregate capacity before preview; show idea, example, takeaway and all answers | Error remains beside JSON, associated with the field and focused; typed input retained |
| Import material | Import lesson(s) | Revalidate, add once, show local save outcome; offer first imported lesson | A failed import retains the preview and original input |
| Copy prompt | Copy learning prompt | Copy acknowledgement; stable busy button | Clipboard failure reveals selectable prompt |

## Navigation and responsive behavior

- Learn opens `/learn`; Learning feed remains a visible sibling link from the workspace. Existing feed deep links continue to work.
- Workspace tabs preserve roving focus, ArrowLeft/ArrowRight, Home/End, and tab/panel associations. Tab choices enter browser history; subject and duration replace query state. Invalid query values recover to defaults.
- The document title reflects the active lesson, workspace tab, or completed session.
- The workspace excludes the legacy leaderboard rail. A desktop session outline uses the same real lesson queue. Narrow browsers keep the idea count and stage indicator and omit the redundant outline.
- The existing application main content is the narrow-screen scroll owner. On desktop the document scrolls naturally. Textareas grow to a bounded height and then scroll internally; no user resize handle alters the layout.
- App navigation during a session opens an exit dialog. Actual page unload uses the browser lifecycle warning. Browser history navigation retains the existing route behavior; an unfinished idea is not a saved session draft.

## Validation, drafts, and feedback

- Review and Import use the same `preflightLessons` path. Inputs are data, never instructions or HTML. Library caps remain 20 custom lessons and 100,000 serialized characters.
- Material JSON and topic drafts are kept in sessionStorage within the current tab. Import or Discard clears JSON; no persistent account storage or cloud transmission is introduced. A storage failure is reported instead of claiming a saved draft.
- Validation uses textual, field-associated feedback with `aria-invalid` and `aria-describedby`. There is no browser form-validation submission in the material workflow.
- No fake loading or progress states. Clipboard operations expose busy state; local synchronous validation does not pretend to be a remote request.
- Progress is device-local. Storage failure means visit-only memory. Completion labels say “without help” because guided answers are excluded from unaided accuracy.

## Verification scope

TypeScript, web unit/interaction tests and production build cover the touched web workflow. Browser evidence covers desktop, phone, gameplay, tab keyboard behavior, material error/review, exit-dialog cancellation and shared navigation. Existing native exports are unaffected by this web refinement.

## Editorial artwork contract
- Page illustrations and subject thumbnails are decorative; titles, action labels, and learning diagrams carry meaning independently.
- Web uses 320/960px WebP derivatives; native bundles 720px PNGs for offline use. Originals remain under `assets/learning-art/source`.
- Artwork never replaces interactive diagrams or overlays answers. Session-order badges remain readable over their own paper background.
- Phone workspace introductions span their own row so the secondary feed link cannot squeeze the heading.
- Library mode guidance describes the action available after opening the lesson; it does not claim playback has started.

## Hands-on games extension (2026-09-08)

- Curated binary-search, stack, and water-cycle lessons replace their choice slot with a lab. Shared rules own moves, attempts, hints, reset, and completion on web and native. Each lab still contributes one of the existing three lesson results. Unknown imported topics retain the generic validated game types.
- Search requires inspecting the midpoint and choosing which half to keep across three targets. Stack construction permits only top removal across three targets. Water actions follow the explained phase transitions. Invalid moves explain the rule and preserve the board. Hints and mistakes make the result guided practice; restarting cannot erase that evidence.
- Match games support drawing connections and selecting a concept then its meaning. Sequence games support dragging, tap placement/removal, and explicit earlier/later controls. Drafts remain editable before checking; canceled drags commit nothing. Focus follows the next available action after React commits the updated board.
- DOM controls remain playable while the scene loads, after a rejected scene import, when WebGL is unavailable, and after context loss. Reduced motion displays the committed state immediately. Motion never gates scoring or continuation.
- Current extension evidence: shared-rule tests, web interaction tests, real Three.js CPU raycasting with a mocked GPU renderer, native control tests, TypeScript, and production web/iOS/Android exports. No new browser visual inspection or native simulator run was performed for this extension; earlier browser evidence above applies to the earlier workspace refinement.

## Discovery and course streams (2026-09-08)

- `/feed` opens mixed-format discovery; explicit legacy bite links keep the original walkthrough. Discover navigation exposes the full course library as a sibling route. Courses can be followed in ordered scroll form or opened as their source lessons.
- The same shared content renders on web and native. Imported named-course metadata keeps authored identity and order; ungrouped imports remain subject collections. Slides and storyboard metadata survive import/export and appear in material review.
- Continuous discovery pages expose existing inventory, then explicitly labeled reviews. Course streams stop unless the learner opts into review. Earlier cards remain reachable after window pruning. Card position is retained per browser tab or native app visit; it is not a persistent enrollment or mastery signal.
- Only the active visible story can play. Offscreen/background transitions pause; returning stays paused. The director owns timing, branching, and stale-event protection. Captions, scripts, manual stepping, and reduced motion preserve the lesson without animation.
- Challenges open a focused practice surface. Completing a discovery activity does not award adaptive mastery; source lessons retain that boundary. Focus returns to the launch control when web practice closes.
- Current evidence is model and component interaction tests plus production web/native exports. Browser layout, real touch gesture rendering, and native simulator validation remain outside this pass.

## For you discovery (2026-09-08)

- For you is the main navigation and Home entry to `/feed`. Interests are optional and editable; Explore and ordered Courses remain sibling modes. External app navigation into For you resets the visible mode to match its URL.
- The interest editor owns focus while open and restores it to Your interests on close. Preferences and feedback remain device-local, with visible save-failure feedback. Native preference writes recover an interrupted pending file.
- Interest, course feedback, novelty, diversity and validated microlearning practice inform the shared algorithm. Delivered cards stay stable; navigation into a lesson preserves the active personalized session. Downvoted material has a bounded share when alternatives exist. Repeated cards are clearly labeled review.
- Discovery exposure never changes mastery. Continuous material comes from available authored inventory, not automatic content generation. Details and verification live in `docs/for-you-feed.md`.

## Story playback repair (2026-09-08)

- Pressing Play explicitly selects a story for playback, independently of the passive reading cursor. A visible button is no longer disabled simply because its card is outside the upper reading band. Only one story plays at a time; leaving the viewport, opening another activity or backgrounding the app pauses it, and returning stays paused.
- Web and native show immediate playback status and elapsed scene timing. Native exposes scene progress accessibly. Static reading holds are visibly timed; the existing director advances scenes and pauses at predictions.
- Regression tests reproduce the formerly disabled Play control, verify positive timer progress and the next scene, preserve offscreen pause, and verify that starting another story pauses the previous one.

## Silent story presentation (2026-09-08)

- Stories identify themselves as “Silent visual story · no audio.” A distinct cover precedes playback; Play reveals the first frame immediately, including under reduced motion. Next step opens that first frame without skipping it. Pausing at zero retains the frame, and Replay restarts playback.
- Generated opening scenes develop from the idea to its takeaway after three seconds while retaining the full explanation as a caption. Authored storyboard timings stay unchanged.
- The shared director records whether a story has started. Checkpoint-first authored stories expose their question immediately. Web moves keyboard focus to a prediction or completion heading when playback replaces the focused control.
- Regression coverage asserts actual content changes immediately and within three seconds on both platforms, rather than only checking the timer or Play/Pause label.
