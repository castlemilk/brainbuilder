---
name: Brainbuilder
description: A focused learning workspace in paper, sage and teal.
colors:
  canvas: "#F6F1E7"
  surface: "#FFFCF7"
  ink: "#252820"
  muted: "#5B625B"
  divider: "#D9D7CA"
  boundary: "#768073"
  selection: "#E5EEE7"
  action: "#006B63"
  on-action: "#FFFCF7"
  danger: "#8C2F1D"
  danger-surface: "#FAE3DB"
  success: "#174B45"
  success-surface: "#E5EEE7"
  dark-canvas: "#151C19"
  dark-surface: "#1D2823"
  dark-ink: "#EDF0E7"
  dark-muted: "#C8D1C5"
  dark-divider: "#405247"
  dark-boundary: "#819181"
  dark-selection: "#23483F"
  dark-action: "#8BD4C4"
  dark-on-action: "#102D27"
  dark-danger: "#FFD4C8"
  dark-danger-surface: "#512B25"
  dark-success: "#C8F1E6"
  dark-success-surface: "#23483F"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "34px"
    fontWeight: 600
    lineHeight: "43px"
  heading:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: "32px"
  row:
    fontFamily: "Outfit, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "28px"
  body:
    fontFamily: "Outfit, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: "27px"
  label:
    fontFamily: "Outfit, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: "26px"
  caption:
    fontFamily: "Outfit, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "24px"
rounded:
  small: "4px"
  inner: "9px"
  control: "12px"
  panel: "16px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  section: "32px"
  page: "48px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.on-action}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "14px 20px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.action}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  button-quiet:
    textColor: "{colors.action}"
    rounded: "{rounded.control}"
    padding: "10px 0"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "12px"
  session-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "24px"
---

# Design System: Brainbuilder

## Overview

**Creative North Star: "The focused learning workspace"**

Brainbuilder keeps the learning material and the next useful action visible. Its warm paper and sage fields, teal actions, serif headings and flat divided collections give serious learning an approachable daily rhythm. Use one bounded surface for a focused task and let collections remain rows.

This records the shipped shared system for web and native. `packages/design-system/src/tokens.json` is the implementation authority; this frontmatter is its portable reference. `npm run design:tokens` generates web CSS, while TypeScript exports the same values to native. The component workshops render production primitives. The app remains in incremental migration; older teaching/game layouts and the inherited custom native navigation are not new system rules.

**Key Characteristics:**

- Content and the next decision lead.
- Semantic colors work in both appearances.
- Controls wrap and grow with text.
- Real state, recovery and learning records determine copy.

The system replaces the prior append record with the user's authorized global reconciliation. Immutable prior documents and their SHA-256 provenance are in [history](docs/design-system/README.md#history). Practical imports, contribution rules, adoption and source snapshots are in the [system guide](docs/design-system/README.md).

## Colors

Paper and sage support reading; teal marks interaction. The frontmatter includes light roles and their `dark-` counterparts; generated CSS and native appearance selection choose the matching set together.

### Primary

- **Action teal / on-action:** primary actions, links, selected routes, focus and caret. Always pair action backgrounds with on-action content.
- **Sage selection:** selected choices and restrained inset navigation ground; preserve the explicit selected state.

### Secondary

- **Danger / danger-surface:** failure notices, invalid boundaries and validation summaries.
- **Success / success-surface:** recovered and status notices. An error announcement must also visibly use the danger pair.

### Neutral

- **Canvas / surface:** page ground and focused task/input ground.
- **Ink / muted:** primary content and supporting copy; muted is still readable text.
- **Divider / boundary:** content separation versus an identifiable interactive edge. Use boundary for inputs and outlined choices.

**The Meaning Before Color Rule.** Use semantic roles, including paired danger and success surfaces; do not infer meaning from a green or red literal. A content divider is not an interactive boundary.

## Typography

**Display Font:** self-hosted Fraunces with Georgia/serif fallback on web; native uses the existing Fraunces font-loading chain.
**Body Font:** self-hosted Outfit on web; platform body text on native.

The serif marks page and section hierarchy. Body, row titles, labels and supporting text remain straightforward and readable. The frontmatter records the shared base ramp: display, heading, row, body, label and caption. Web prose is limited to 65ch. Do not copy the workshop's larger specimen title into product screens.

Native page titles fit the platform at 32/40; their base becomes 22/30 at fontScale ≥1.3, while section headings become 20/28. These bases still receive full system scaling. `LearningText` refreshes text measurement at live font-size changes without remounting the state owner. Controlled SearchField/TextField inputs are keyed at the input boundary for remeasurement; query and validation stay with the stable consumer. Never add `maxFontSizeMultiplier` or disable scaling to repair layout.

**The Text Has Room Rule.** Keep native text scaling uncapped. Grow and wrap controls rather than clipping labels or remounting learning-state owners.

## Layout

Use the shared spacing ramp. Place compact spacing within a control, a full row interval between collection items, and section spacing before a new heading. Shared layout tokens provide a 760-unit reading width, 1080-unit workspace and 520-unit field width; current web utility pages retain a 900px maximum and 65ch prose. These are maxima, not a reason to stretch content.

Quiet and standard targets have a 48-unit minimum; primary targets have a 52-unit minimum. Use minimum height, never a fixed height that clips wrapping text. Native dimensions are density-independent units. Choices wrap. Web utility headings reduce at 639px, route pairs stack at 380px, and narrow primary actions fill available width. Native paired routes stack at larger system text. The workshop's 900px navigation breakpoint belongs to the reference layout.

## Elevation & Depth

The shared system uses flat tonal layers and fine dividers; it introduces no shadow token. A focused session surface may have a fine divider edge. Supporting controls communicate interaction through semantic color, explicit selection, pressed feedback and visible focus.

The Elements workshop makes one local material exception: eight numbered teaching tiles use soft depth to distinguish the learning object from its flat controls. Web uses `0 3px 6px rgb(0 0 0 / .12)`; native uses black, vertical offset 3, opacity .12, radius 4 and Android elevation 2. This is a prototype-specific teaching treatment, not a global elevation token or a panel recipe.

**The Flat Collections Rule.** Separate repeated content with dividers. Reserve a bounded panel for a focused task; do not nest panel stacks or add hard offset shadows.

## Shapes

Use small corners for details, inset corners for tab faces, control corners for inputs/actions and panel corners for a focused task. Their exact values live in the frontmatter. Outlined controls use the shared one-unit boundary. Avoid turning every row into a rounded container. Existing teaching geometry remains local to its lesson rather than becoming a new primitive.

## Components

### Actions and navigation

`Button` has primary, secondary and quiet variants. Primary is filled action/on-action; secondary uses a surface and boundary; quiet is an underlined action on web. Busy preserves its label, blocks repeat activation and exposes busy state; disabled remains named. Native uses Pressable and growing LearningText.

Web `ActionLink` retains a real href, modified clicks and new-tab behavior. Use it for destinations and Button for commands. Route tabs are links with `aria-current`; ChoiceGroup is a selected value rather than route navigation. The inherited six-destination native shell is remaining platform migration work, not a model for new navigation.

### Choices and fields

ChoiceGroup wraps without shrinking text and exposes pressed/selected state. Web Arrow keys, Home and End move focus and selection together, skipping disabled choices; native choices are named buttons with selected states.

SearchField and TextField keep visible labels and associated description/error. The consumer owns values, validation, fetching and submission. Search clear restores input focus. Web SearchField supports controlled or uncontrolled queries and optional explicit submission without owning a form. Native inputs stay controlled across measurement changes; TextField `invalid` can mark a field for a caller-owned summary, while `error` also renders its message.

### Study selections and supporting hints

`TaskCheck` is a checkbox selection, not evidence of learning or completion. Keep its label readable and its optional detail visible; never strike through the selected label. A 24-unit, small-corner check sits beside a flat divided row with a 48-unit minimum target. It supports controlled `checked` or local `defaultChecked` state and reports `onCheckedChange`; the owner decides what selection means and whether to persist it.

`HintDisclosure` keeps read-only reasoning beside the concept in flat divided rows, with 52-unit minimum triggers. Stable item ids identify title/content pairs. It supports single or multiple open items, controlled `openIds` or local `defaultOpen`, and `onOpenChange`. `collapsible={false}` prevents closing the current item in single mode; it does not require an initially open item. Web provides button/region relationships and hides closed panels from interaction; native exposes expanded buttons and hides closed content from accessibility.

Both controls are exported from each platform's `design/components.tsx`. They are currently adopted only by the Elements workshop. [API and usage](docs/design-system/elements.md) records the platform differences; this addition does not migrate existing learner flows.

### Answers and lesson position

`AnswerGroup` presents one controlled answer: a named fieldset of real radio inputs on web and a named radio group with checked/disabled radio choices on native. Bounded, growing choice rows use surface/boundary at rest and selection/action when chosen; web retains a visible whole-row focus outline. The owner supplies `value` and `onChange` and owns assessment. `hideLabel` removes the repeated visible group heading while retaining its accessible name. Web supports `describedBy`; native option descriptions use `accessibilityHint`, with no web id-association API. Both platforms export the components from `design/components.tsx`.

`LessonPosition` exposes a named determinate position on both platforms: HTML progress with an ordered current-step list on web, and a native progressbar with named current-step text. Its zero-based `current` becomes a one-based displayed position; it never means completion or mastery. `compact` keeps the current name and position without listing every step. Real web courses use course location; native lessons use material location. Empty steps render nothing.

`CourseCheck` on each platform keeps selection as a local draft. Only explicit **Check answer** calls the existing course scorer; a changed selection hides stale feedback until checked. Assessment results, rewards and the all-checks completion gate stay with their existing owners. Native preserves the assessed-feedback announcement. DP workshops already submit explicitly and now share AnswerGroup; their saved state is unchanged. The [course adoption guide](docs/design-system/course-adoption-v1/README.md) records the integrated scope beyond the illustrative [reference library](docs/design-system/reference-v1/README.md).

Course outlines use flat whole-row lesson destinations, an explicit next lesson and the shared connected-study artwork. Web lesson/DP chrome scopes legacy color expressions to semantic roles without changing global tokens. Authored DP tables retain values, scrolling and written cell roles: current cells pair action/on-action; dependencies pair selection/ink. Teaching renderers and global navigation retain their existing owners.

### Teaching-object prototype

`SearchWindowStudy` is a controlled workshop prototype, exported from each platform's `ElementsWorkshop.tsx`, rather than a general lesson renderer. The owner retains its index across surrounding appearance, text and section changes. Four states keep the same eight sorted values in order, compare 8, 12 and 14, then report target 14 at index 6 after three comparisons. Back/Next/reset are real local actions and write no learning records. Narrow and larger-text layouts wrap the array while preserving its reading order.

### Content and states

PageHeader/Section preserve heading hierarchy; LearningRow and shared page patterns use divided content, route links and local-data notes. Native `learningStyles` gives content owners equivalent rhythm. ScreenState/NativeScreenState cover loading, empty and error with real recovery; accessibility-hidden skeletons do not invent totals. StateNotice/NativeStateNotice pair danger colors for failure and success colors for recovery while retaining alert/status announcements and real actions.

**The State Tells the Truth Rule.** Explain what was saved, what is unavailable and the real recovery action. Do not turn example data into learner progress or marketing proof.

### Focus, motion and imagery

Web focus is an explicit three-unit action outline with separation from the control (normally four units; existing recovery actions use three). Preserve focus through keyboard choices and clear actions. Standard feedback is 160ms and settling is 240ms with exponential ease-out. The Elements study uses these existing values for check feedback, disclosure settling and a bounded four-unit midpoint lift. Native hint content appears immediately; only its chevron settles. No new animation dependency, autoplay or loop is introduced.

Reduced motion removes transitions, midpoint lift and spinner rotation while preserving the same values, selection, expanded content, explanations and actions. System or app reduction wins over the workshop preview, which can only further reduce motion. Web controls have no `reduceMotion` prop: use the preference provider/root reduction policy and OS media query; the workshop adds its local reduction scope. Native controls also accept `reduceMotion`, ORed with their shared preference hook. Do not delay content entry.

Keep Lucide on web and Ionicons on native. Hide decorative icons and name icon-only actions. `ConceptArtwork` and `LearningArtwork` remain the authored imagery entry points. The built-in imagegen [direction study](docs/design-system/direction-v1.png) and [exact prompt/provenance](docs/design-system/direction-v1.json) guide the shared palette and composition; they are not an approved comp or a runtime asset. Generated estimates, marketing claims, gloss and oversized artboard type are not product rules.

The evergreen [Elements and motion boards](docs/design-system/explorations/elements-v1/README.md) extend the approved direction as research. Generated pair-sum prose, grid/node labels and an incorrect midpoint highlight were rejected as teaching content. Comparison reveal and the boards’ generated grid/node object treatments remain research. Existing authored dynamic-programming tables are implemented teaching content, not generated artwork; course adoption preserves their values and explicit current/dependency roles.

The shared [reference asset pack](packages/design-system/assets/reference-v1/README.md) supplies two transparent editorial PNGs and portable style/state sheets. Keep these objects contained with their original aspect ratio; use them as supporting metaphors, with essential meaning in text or authored diagrams. The reference composition board is exploratory: generated answer prose, invented source titles, botanical artwork, eyebrow labels and serif controls are not system rules. Choice card group and Progress indicator source/briefs inform the shared answer and position contracts, implemented with platform semantics. The [course application study](docs/design-system/course-adoption-v1/README.md) guides the adopted reading/assessment composition only; its invented statuses, serif controls and inconsistent DP seed/index prose are excluded. Course and DP outlines reuse the unchanged connected-study PNG decoratively, with teaching meaning in authored content.

Gamma Button and Search field source/full briefs inform the production behaviors. Elastic segment informs keyboard selection; its decorative stretching trail is omitted in favor of wrapping controls. Task check and Disclosure stack inform the new selections/hints; Guided steps informs bounded step continuity. [Source snapshots and adaptation notes](docs/design-system/README.md#gamma-provenance) retain catalogue status separately from this app's validation; do not invent a license for external references.

## Do's and Don'ts

### Do:

- **Do** use shared semantic tokens and regenerate CSS after changing the source.
- **Do** keep one primary action per local decision area and distinguish navigation from commands and choices.
- **Do** verify both appearances, keyboard focus, narrow web and native large text when changing a shared component.
- **Do** keep native state owners stable and inputs controlled across text-size remeasurement.
- **Do** retain learning terminology, real records, authored diagrams and existing artwork provenance.

### Don't:

- **Don't** add a feature-local color, radius, shadow, type role or animation without a concrete need.
- **Don't** replace a useful teaching diagram with an emoji, icon tile or decorative generated illustration.
- **Don't** use fixed control heights or capped native font scaling to make a layout fit.
- **Don't** claim hardware, screen-reader, Android-runtime or all-surface conformity from Simulator and export evidence.
- **Don't** fabricate mastery, totals, sync status, testimonials or learning outcomes.

Not canonized: older bright teaching/game palettes, hard offset shadows and feature-specific layouts are inherited migration work; the custom native navigation is a platform limitation. This record does not claim those features were rewritten or that every surface meets platform conventions.
