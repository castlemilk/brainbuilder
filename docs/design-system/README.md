# Brainbuilder design system

The canonical visual rules are in [DESIGN.md](../../DESIGN.md); the live-panel extension is [.impeccable/design.json](../../.impeccable/design.json). The panel’s synthesized tonal ramps are preview metadata, not additional production colors.

The system keeps the learning material and the next useful action visible. It consolidates the compact ivory, sage and teal language across web and native. The component workshops render production components; example interactions do not write learner records.

- Web workshop: [local design reference](http://127.0.0.1:5173/design-system).
- Component compositions and assets: [live reference library](http://127.0.0.1:5173/design-system/references), with [API and reuse guidance](reference-v1/README.md).
- Learner adoption: [real course/lesson and DP patterns](course-adoption-v1/README.md), including native counterparts and the application direction study.
- Native workshop: run `npm run design:workshop --workspace @brainbuilder/mobile`. The explicit `EXPO_PUBLIC_DESIGN_SYSTEM=1` launch flag selects the reference; normal builds open the app.
- Direction: [imagegen board](direction-v1.png), with its exact [prompt](direction-v1.json). Built-in imagegen produced this guidance study. These durable copies are byte-identical to the original `.impeccable/mocks/design-system/direction-v1.png` and adjacent JSON recorded by the review. Generated example claims and estimates are not product copy.

Further [elevated direction studies](explorations/elevated-v1/README.md) explore an evergreen daylight/dark pair. The approved direction now has a bounded [Elements and motion workshop](elements.md), with [component/motion boards and provenance](explorations/elements-v1/README.md). These boards guide exploration; the live components and shared tokens remain implementation authority.

## Courses and arriving

The course kit is part of the system: [writing a course](../course-kit.md) covers the pieces, diagrams and word cards, and [For you](../for-you-feed.md) covers today’s five and how the bench greets each kind of visit. The design book shows all of it working.

## Source of truth

`packages/design-system/src/tokens.json` owns semantic colors, spacing, radii, typography, control geometry, layout and motion. TypeScript exports the same object for native. `npm run design:tokens` generates the web CSS; `npm run design:check` checks parity, text contrast in both appearances and control boundary contrast. Never edit generated CSS by hand.

Use `@brainbuilder/design-system` for platform-neutral values and types. Web imports its generated CSS through `src/design/system.css`. Native `useLearningAppearance` retains the existing system-appearance and font-loading behavior while consuming the shared colors. Do not remount screen owners when appearance or text size changes.

## Foundations

| Role | Rule |
| --- | --- |
| Color | Canvas under the page; surface for a focused task or input; ink for content; muted for supporting text; action for interactions; selection for chosen controls; danger/success paired with their semantic surfaces. |
| Boundaries | Divider separates content. Boundary identifies an interactive control and meets 3:1 against canvas/surface. Do not use a faint content divider as an input boundary. |
| Typography | Fraunces for page/section headings; Outfit on web and system body on native. Body 17/27, labels 17/26, row titles 20/28, section headings 24/32, captions 15/24. Native page titles use a platform fit of 32/40; at larger system text their base becomes 22/30 and still scales fully. |
| Space | 4, 8, 12, 16, 24, 32, 48. Tight within a control; 24 between content rows; 32 before a new section. |
| Shape | 4 small details, 9 inset tab faces, 12 controls, 16 focused panels. No nested panel stacks or hard offset shadows. |
| Size | 48 minimum quiet/control targets; 52 primary targets. These are minima, never fixed heights for labels. Reading width 760, wide workspace 1080, field width 520. |
| Motion | 160ms feedback, 240ms settling, exponential ease-out. No entrance delay on content. Reduced motion removes transitions and spinner rotation while keeping a busy label/state. |
| Icons | Existing Lucide web and Ionicons native families. Decorative icons hidden; icon-only actions explicitly named. No emoji substituting for controls. |

## Components

Web imports from `apps/web/src/design/components.tsx`; native imports from `apps/mobile/src/design/components.tsx`.

| Component / pattern | Contract |
| --- | --- |
| Button | Primary, secondary, quiet. Busy preserves the label, announces busy and blocks repeat activation; disabled remains named. Native uses Pressable and growing LearningText. |
| ActionLink (web) | Real href and native browser behavior. Only an ordinary same-tab click is intercepted. A command uses Button instead. |
| ChoiceGroup | One selected value, visible pressed/selected state. Wraps without shrinking type. Web Arrow keys/Home/End move focus and selection, skipping disabled choices; native exposes individually named buttons and selected states. This is a choice group, not route navigation. |
| SearchField | Persistent visible label, controlled or web-uncontrolled query, focus-preserving clear, associated description/error. Web optionally supports explicit submit without owning a form or fetching. Native controlled query survives text-size remeasurement. |
| TextField | Persistent label, native input attributes, associated description/error. Caller owns validation, values and submission. Native input remeasures at live text-size changes without remounting its state owner. Native `invalid` supports a caller-owned error summary; `error` also renders an associated message. |
| TaskCheck | Checkbox selection with visible detail; controlled `checked` or local `defaultChecked`, `onCheckedChange`, disabled state. A check does not mean learned or complete. |
| HintDisclosure | Read-only hints, single/multiple opening, controlled `openIds` or local `defaultOpen`, `onOpenChange`; flat divided rows. Native content appears immediately while its chevron settles. |
| AnswerGroup | Controlled `value`/`onChange`; web radio fieldset and native named radio group with checked choices. Consumer owns assessment, feedback and persistence. `hideLabel` retains the accessible name. Web `describedBy` associates feedback; native option detail uses accessibilityHint. Group/option disabling is supported. |
| LessonPosition | Zero-based location exposed as named determinate progress and current-step text on both platforms. `compact` shows the current name/position for long sequences. Web uses HTML progress/list; native uses progressbar semantics. Not completion or mastery. Empty steps render nothing. |
| CourseCheck | Platform-local draft answer plus explicit Check answer invoking the existing scorer. Changing selection hides stale feedback. Assessment, rewards and completion gates remain consumer-owned; native assessed-feedback announcement is retained. |
| SearchWindowStudy (prototype) | Controlled four-state binary-search example with Back/Next/reset; imported from each platform’s `ElementsWorkshop.tsx`. Fixed checked example data, no learner writes. |
| PageHeader / Section (web) | Heading hierarchy and section rhythm. Use actual heading levels and an appropriate page title. |
| LearningRow (web) | Flat divided content with a named destination. Native `learningStyles` supplies equivalent row geometry for native content owners. |
| ScreenState / NativeScreenState | Loading, empty and error with honest description and real recovery. Skeletons are hidden from accessibility and never fabricate totals. |
| StateNotice / NativeStateNotice | In-context status/recovery. Errors use danger/dangerSurface; recovered status uses success/successSurface. Preserve existing records and explain exactly what can be done. |
| Page patterns | `bb-page`, route-link `bb-tabs`, subject field, ordered idea list, sections and local-data note. Shared web patterns are owned by `design/patterns.css`, not a feature stylesheet. Native equivalent comes from `learningStyles`. |

```tsx
// Web
<Button loading={saving} onClick={save}>Save changes</Button>
<ActionLink href="/learn" onNavigate={navigate}>Start session</ActionLink>
<SearchField label="Find a subject" value={query} onChange={setQuery} />

// Native
<Button label="Save changes" loading={saving} onPress={save} />
<SearchField label="Find a subject" value={query} onChange={setQuery} />
```

## Gamma provenance

Original source and full usage briefs were retrieved through the requested Gamma Design Library connector. Snapshots are retained in `gamma-button.json`, `gamma-search-field.json` and `gamma-elastic-segment.json`. Button and Search field are adapted to Brainbuilder. Elastic segment supplies the keyboard selection model; the app uses wrapping pressed buttons and omits the decorative trail. Native counterparts use platform controls, not React DOM source.

The Elements extraction adds `gamma-task-check.json`, `gamma-disclosure-stack.json`, `gamma-guided-steps.json` and `gamma-comparison-reveal.json`. Task check and Disclosure stack inform the production primitives; Guided steps informs the controlled study. Comparison reveal is research only. Platform-specific [API guidance](elements.md) distinguishes implemented behavior from upstream references.

The reference library adds `gamma-choice-card-group.json` and `gamma-progress-indicator.json`: original source and full usage briefs, with CSS omitted from the snapshots. They inform real radio semantics, separate selection/assessment and honest determinate values. The adaptations use existing Brainbuilder styles; course adoption now supplies native counterparts with platform semantics.

The snapshots distinguish Gamma's own implementations from external study references. External links are not imported source, and no upstream license is invented. Gamma's catalogue validation state is recorded separately from this app's checks.

## Adoption and remaining work

This pass connects the token source to the native learning/lab/course appearance chain and the web compact shell. Common utility patterns are shared by achievements, goals, activity, insights, study plans and reviews. Reusable actions are used in recovery panels and utility flows; labeled search is used in Browse, Help and subject search; profile Name/Email fields use the field primitive. The workshops demonstrate the same components.

The existing courseware/game algorithms, diagrams, content, save behavior, review timing and session-return state stay with their owners. Older feature-specific styles still exist in the large app files and teaching boards. The inherited native six-destination custom navigation, including its expanded large-text grid, remains a platform migration limitation; this extraction does not establish standard iOS navigation conformity. They are migration work, not additional canonical tokens. Prefer the shared components when touching those areas; do not mechanically replace meaningful diagram colors or domain layouts.

| Adoption area | Current shared system | Remaining boundary |
| --- | --- | --- |
| Web compact shell and utility pages | Semantic token bridge and shared feature-neutral page, route, section and row patterns | Older feature-specific teaching/game layouts remain. |
| Review queues and study plans, web/native | Shared actions, choices, search and learning rhythm | Scheduling, save behavior and session-return state remain with existing owners. |
| Browse, Help and subject search | Labeled search with consumer-owned filtering/query | Domain content and data retrieval stay local. |
| Profile, web/native | Labeled name/email fields and semantic validation notices/boundaries | Consumer owns validation and persistence. |
| Recovery and empty/loading states | Shared actions, state panels and error/recovered notices | Real recovery behavior and learner records stay with consumers. |
| Native learning, labs and courses | Shared semantic appearance chain | Teaching geometry and inherited native navigation are not wholesale migrated. |
| Main course and DP outlines/lessons, web/native | Flat divided rows, shared decorative connected-study PNG, AnswerGroup, compact LessonPosition and explicit course checking | Authored teaching content, scorer, rewards, storage and completion gates retain their existing owners. |

The Elements extension adds workshop-only adoption of TaskCheck, HintDisclosure and the SearchWindowStudy prototype on both platforms. Existing learner screens, records and save behavior are unchanged by this extension; the adoption table above describes the earlier shared-system migration.

The reference-library extension originally introduced web reference examples of AnswerGroup and LessonPosition, shared illustrative content and a [canonical asset pack](../../packages/design-system/assets/reference-v1/README.md). Its original evidence remains scoped to that delivery. The public asset folder and downloadable ZIP mirror the immutable pack; this adoption does not regenerate or alter them.

The subsequent [course and lesson adoption](course-adoption-v1/README.md) implements native counterparts and integrates both patterns in actual main-course and DP flows. CourseCheck separates draft selection from explicit scoring. Web course position and native material position name location, not completion. Scoped web color bindings and native appearance roles keep daylight/dark chrome related; current DP cells use action/on-action and dependencies selection/ink while authored values and written roles remain intact. Native text grows without a cap. Specialized teaching renderers, unrelated games and the inherited custom global navigation remain outside this migration.

## Adding or changing a component

Existing `ConceptArtwork` and `LearningArtwork` components remain the entry points for authored learning imagery on each platform. Use an image when it helps explain or identify the learning material, with meaningful alternative text or a decorative designation. Keep existing asset provenance with the file; do not substitute an emoji, a stock icon tile or a new generated illustration for a working teaching diagram. Fraunces and Outfit are self-hosted in the existing font assets. Native body text follows the platform.

1. Find at least three uses with the same purpose. Reuse an existing primitive before adding a new one.
2. Define meaning and interaction first. Keep navigation, choice and commands distinct.
3. Bind shared semantic tokens. Keep platform-specific affordances in platform code.
4. Show default, focus/pressed, disabled, busy, error and long-text states where relevant in the workshop.
5. Check real integrated behavior, keyboard use, dark appearance, narrow layout and native large text. Tests should cover the interaction contract rather than repeat implementation details.
6. Document the consumer migration and any deliberate exception. Remove superseded rules after migration.

No new color, radius, shadow, heading style or animation belongs in a feature without a concrete reason. Do not build new wrappers merely to reduce line count.

## Validation and limits

[Validation](../../.impeccable/review/design-system/validation.json) records token parity/contrast, interaction tests, type checks, web/iOS builds and Android export. Phone/tablet iOS Simulator journeys cover live dark appearance, accessibility-extra-large text, controlled-query retention and recovery. Android has export evidence only; no hardware, VoiceOver/screen-reader, maximum-text or performance claim is made.

The [full finish review](../../.impeccable/review/design-system/finish-review.md) initially returned `fix`. Its one semantic-state correction is [scored resolved](../../.impeccable/review/design-system/fix-verdict.md) with `ship` scoped to that correction. The original 54 captures/ten contacts remain baseline evidence; 24 targeted current captures/four contacts cover the correction. This is not a new full-surface or all-platform conformity pass. The [documenter receipt](../../.impeccable/review/design-system/documenter-receipt.md) records source integrity and documentation provenance.

The [Elements verification](../../.impeccable/review/elements-motion/README.md) records 11 web and 37 native tests, typechecks, parity/contrast, web/iOS builds and Android export. A fresh [finish review](../../.impeccable/review/elements-motion/finish-review.md) inspected all 41 captures and returned `ship` with no material fixes. Its scope and platform limits remain in that evidence record; [documentation integrity](../../.impeccable/review/elements-motion/documenter-receipt.md) records this narrow addition.

The [reference-library verification](../../.impeccable/review/reference-library/README.md) records 12 focused web tests, the web build, shared token parity/contrast and a native typecheck for shared exports. Its fresh [finish review](../../.impeccable/review/reference-library/finish-review.md) inspected all 26 authoritative captures and returned `ship` with no material fixes. This is web/reference evidence only; no native build/runtime, hardware, screen-reader, zoom or performance claim is added. The [documenter receipt](../../.impeccable/review/reference-library/documenter-receipt.md) records the bounded documentation and integrity check.

The [course adoption evidence](../../.impeccable/review/course-component-adoption/README.md) records 71 focused web and 40 native tests, typechecks, token parity/contrast, web/iOS Release builds and Android export. Its fresh [finish review](../../.impeccable/review/course-component-adoption/finish-review.md) inspected all 86 raw captures (45 web, 41 native) and found no material UI defect; its documentation-only persistence correction is reconciled here and in DESIGN.md, pending reviewer rescoring. Web views cover 1440/390/320; iOS 26.5 phone/tablet include both appearances, accessibility-extra-large text and tablet landscape. Large-text images are scrolled excerpts. One scoped web detector returned no findings; native detection was skipped. No Android runtime, hardware, screen-reader, maximum-text, zoom or performance claim is added. The [documenter receipt](../../.impeccable/review/course-component-adoption/documenter-receipt.md) records unchanged reviewed source hashes.

## History

The user's broad system request explicitly authorized global reconciliation. The prior append-only design record and sidecar were copied before replacement and remain immutable evidence of earlier deliveries, not competing sources of current tokens.

| Backup | SHA-256 |
| --- | --- |
| [DESIGN.before-system.md](history/DESIGN.before-system.md) | `3282959e72fd1c26174dadbf00248eed3f63b029c907a37291792730f2df3955` |
| [design.before-system.json](history/design.before-system.json) | `30c87383051b286fabb5c1231adbf58b4fc28dfb3e256238017d5da7adf9f628` |

