---
name: Brainbuilder
description: A warm, tactile learning instrument for focused practice in short sessions.
colors:
  paper: "oklch(96% 0.023 86)"
  paper-deep: "oklch(91% 0.035 80)"
  surface: "oklch(98% 0.018 85)"
  surface-strong: "oklch(99% 0.014 85)"
  ink: "oklch(22% 0.035 62)"
  muted: "oklch(43% 0.035 68)"
  line: "oklch(72% 0.035 78)"
  ember: "oklch(64% 0.19 38)"
  teal: "oklch(62% 0.13 178)"
  violet: "oklch(58% 0.2 292)"
  ring: "oklch(60% 0.17 38)"
  white: "#ffffff"
  learning-action: "#08796f"
  learning-action-hover: "#075c55"
  learning-on-action: "#ffffff"
  learning-selected: "#d7f2ec"
  learning-on-selected: "#17473d"
  learning-error: "#fae3db"
  learning-error-text: "#8c2f1d"
typography:
  display:
    fontFamily: "Fraunces, Outfit, serif"
    fontSize: "3.75rem"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "0em"
  headline:
    fontFamily: "Fraunces, Outfit, serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1
  title:
    fontFamily: "Fraunces, Outfit, serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0em"
rounded:
  sm: "10px"
  md: "16px"
  lg: "20px"
  xl: "22px"
  2xl: "24px"
  card: "26px"
  hero: "28px"
  pill: "999px"
spacing:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.learning-action}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
    height: "44px"
  card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
    height: "48px"
  chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  nav-active:
    backgroundColor: "{colors.learning-action}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  progress-track:
    backgroundColor: "{colors.line}"
    rounded: "{rounded.pill}"
    height: "10px"
---

# Design System: Brainbuilder

## Overview

**Creative North Star: "The Learning Sketchbook"**

Brainbuilder is a warm, active learning instrument. It combines paper-like surfaces, dark ink outlines, vivid annotation colors, and strong display typography so serious study feels approachable without becoming childish or static. The interface should feel ready to mark up, press, test, and revisit rather than passively browse.

The system is compact and tactile for short sessions, but it has enough structure for deep guided paths. Web uses a sketchbook canvas with a three-column desktop shell and a single-column mobile flow; native mobile carries the same visual language into thumb-friendly cards and a fixed bottom tab bar. Controls are crisp, high-contrast, and visibly interactive. The product should feel like an active learning instrument, not a marketing page.

**Key Characteristics:**
- Warm paper and quiet tonal surfaces.
- Dark ink outlines with restrained teal, ember, and violet annotations.
- Fraunces display type paired with practical Outfit body type.
- Rounded, pressable surfaces with clear state changes.
- Quick feedback motion that yields to reduced-motion preferences.

## Colors

The palette is a warm paper field marked by dark ink, with three functional accent colors that separate progress, action, and focus without turning the interface into a rainbow.

### Primary
- **Signal Teal** (`{colors.teal}`): Primary actions, active navigation, progress fills, successful sync, and learning states that indicate forward movement.
- **Margin Ember** (`{colors.ember}`): Immediate action, attention, next-bite content, offline/error status, and energetic prompts.
- **Focus Violet** (`{colors.violet}`): Objectives, practice, completion, selected learning concepts, and reflective feedback.

### Neutral
- **Warm Paper** (`{colors.paper}`): The main page canvas and default card surface.
- **Paper Deep** (`{colors.paper-deep}`): Visual boards and recessed learning surfaces that need separation from the page.
- **Quiet Surface** (`{colors.surface}`): Soft panels, lesson containers, and low-contrast secondary surfaces.
- **Strong Surface** (`{colors.surface-strong}`): Bright card interiors and content blocks that need a clean reading field.
- **Ink** (`{colors.ink}`): Primary text, structural borders, diagrams, and the visual anchor of the system.
- **Muted Ink** (`{colors.muted}`): Supporting copy, captions, metadata, and lower-emphasis status text.
- **Warm Line** (`{colors.line}`): Dividers, progress tracks, quiet borders, and unselected states.
- **Focus Ring** (`{colors.ring}`): The consistent visible keyboard and focus-within indicator.
- **White** (`{colors.white}`): High-contrast text on accent fills and bright input interiors.

**The Rarity of Ink Rule.** Use ink for structure and legibility, not as a decorative fill. Accent colors should identify meaning or state, not merely add variety.

## Typography

**Display Font:** Fraunces (with Outfit and serif fallbacks)
**Body Font:** Outfit (with ui-sans-serif and system-ui fallbacks)
**Label/Mono Font:** Outfit for labels; ui-monospace, SFMono-Regular, Menlo, Consolas for code surfaces.

**Character:** Fraunces gives headings a curious, editorial study-note character while Outfit keeps controls, body copy, and metadata direct and highly readable. Display type is bold and compact; body type is open enough for focused reading on small screens.

### Hierarchy
- **Display** (700, 2.25rem to 3.75rem, 0.95 line-height): Page titles, course titles, and the main learning invitation.
- **Headline** (700, 1.875rem, 1 line-height): Card and section headings that establish the next learning action.
- **Title** (700, 1.5rem, 1.1 line-height): Supporting panels, lesson blocks, and compact content titles.
- **Body** (400, 1rem, 1.5 line-height): Explanations, prompts, and learning content. Keep reading measure around 58 to 68ch when the layout permits.
- **Label** (700, 0.875rem, 1.25 line-height, normal tracking): Buttons, eyebrows, status labels, metadata, and compact navigation. Uppercase is reserved for short eyebrows and category labels.

**The Two-Voice Rule.** Let Fraunces announce the learning idea; let Outfit carry the action and explanation. Do not use display type for long-form body copy or dense controls.

## Layout

The spatial model is a compact learning workspace rather than a landing-page hero. The main content is capped at 1240px and organized with a 5px gap rhythm in the web application, expanding into a 160px navigation rail, flexible content column, and 220px utility rail at the 1024px desktop breakpoint. Cards commonly use 16px to 24px internal padding and 12px to 20px gaps.

Below 1024px, web collapses to a single-column flow with a bottom navigation treatment. At 767px and below, lesson guides and flow steps become horizontal, scroll-snap rows; preview copy is clamped so the next action remains visible. Native mobile uses 16px page padding, 16px vertical rhythm, safe-area insets, and a fixed bottom tab bar with generous touch targets. The default button minimum is 44px, with primary actions commonly reaching 48px or 50px.

**The Short-Session Rule.** Preserve the next useful action in the first viewport. On narrow screens, reduce preview density and convert secondary collections to horizontal rails rather than shrinking controls below comfortable touch size.

## Elevation & Depth

Depth is tonal with ink lift. Warm paper establishes the canvas, white and near-white surfaces create reading layers, and dark outlines make cards and learning boards feel physical. Shadows are restrained and offset enough to suggest a sketchbook stack, not a floating dashboard. Borders carry more structural weight than shadows; use lift to clarify cards, boards, and state changes.

### Shadow Vocabulary
- **Sketch card lift** (`0 18px 40px oklch(24% 0.04 64 / 0.12)`): Default web elevation for primary cards and workspace panels.
- **Learning board lift** (`5px 6px 0 oklch(var(--ink) / 0.1)`): Compact offset lift for interactive visual boards and lesson flow surfaces.
- **Soft panel edge** (`0 1px 0 oklch(var(--ink) / 0.08)`): Barely-there separation for guide cards and repeated content blocks.
- **Native card lift** (`shadowOpacity: 0.1-0.12`, `shadowRadius: 14-16`): Mobile equivalent of the sketchbook stack where platform shadow APIs replace CSS shadows.

**The Tonal-First Rule.** Establish depth with paper, surface, and line tokens before adding a shadow. A shadow should clarify a surface or interaction, never compensate for weak grouping.

## Shapes

The form language is rounded, outlined, and pressable. Large workspace cards use 24px to 28px corners; regular cards and lesson panels use 20px to 24px; inputs and compact controls use 16px to 20px. Pills are reserved for actions, chips, progress, and status. Structural borders are usually 2px ink or accent; quiet supporting borders are 1px to 1.5px line.

Circular markers, progress tracks, and icon actions use fully rounded geometry. Learning diagrams use the same outlined vocabulary as the surrounding cards so visualizations feel native to the system rather than embedded widgets.

## Components

### Runtime ownership and learning workspace

The existing runtime palette is canonical (Model B). The display token records its 3.75rem maximum; runtime headings retain the documented fluid 2.25rem–3.75rem range. Zero letter spacing is serialized as 0em for schema compatibility. `apps/web/src/index.css` defines the OKLCH palette, the accessible `--learning-*` action/state tokens, and global `--scroll-*` roles. Tailwind references the OKLCH variables; `apps/web/src/adaptive/adaptive.css` consumes these same variables through local `--micro-*` aliases. `LearningPrimitives.tsx` owns repeated session-length, subject, notice and textarea controls. DESIGN.md mirrors accepted values and records their purpose.

| Token family | Runtime owner | Consumer |
|---|---|---|
| paper, surface, ink, muted, line, ring | index.css root variables | Tailwind and adaptive.css |
| learning-action / hover / on-action | index.css `--learning-*` | Learning primary actions and active application navigation |
| learning-selected / on-selected | index.css `--learning-*` | Game selection and positive notices |
| learning-error / error-text | index.css `--learning-*` | Invalid answers and material validation |
| Scrollbar thumb, track, hover, active | index.css `--scroll-*`, derived from muted, paper-deep and ink | Every application-owned overflow surface |

The Learning Sketchbook identity is preserved. On `/learn`, the current idea owns the page. A quiet desktop margin shows the real session queue; narrow screens retain the idea count and stage sequence without the extra column. The older leaderboard is absent from this focused workspace. Understand, Play and Remember use actual sequence markers and completed checks. Primary learning actions use the system's pill geometry, with a 48px minimum height.

Refinement drift decisions (2026-09-07): the adaptive button's 12px corner returned to the documented pill shape; repeated raw teal literals moved to shared accessible action/state tokens; the unrelated progress rail was replaced by the current session outline on `/learn`. Other native and legacy course layout rules remain in force.

### Buttons
- **Character:** Tactile and confident, with a clear press target and unmistakable state.
- **Primary:** Teal fill, white text, 2px ink border, pill shape, and 48px minimum height with compact horizontal padding.
- **Secondary / Ghost:** Paper fill with ink border and ink text; hover may tint toward the relevant accent without changing the control's shape.
- **Hover / Focus:** Hover shifts background toward the semantic accent or lifts the control slightly. Focus uses a 3px ring with 3px offset. Active states use a small downward press or scale response.
- **Disabled:** Preserve the geometry and label while reducing opacity to 50%; do not hide disabled actions that explain the next step.

### Chips
- **Style:** Paper or near-white fill, pill geometry, and a quiet line or ink border. Use accent text/background tint for selected, objective, outcome, and status variants.
- **State:** Selected chips use teal, ember, or violet according to meaning and switch to white text when the accent becomes a solid fill.

### Cards / Containers
- **Corner Style:** 24px to 28px for primary panels; 16px to 22px for nested blocks.
- **Background:** Paper for default content, surface or strong surface for nested reading areas, paper-deep for visual boards.
- **Shadow Strategy:** Use sketch card lift on primary web panels and restrained platform shadows on native cards; quiet blocks may use border-only separation.
- **Border:** 2px ink for structural cards; 2px semantic accent for highlighted sections; 1px to 1.5px line for repeated supporting items.
- **Internal Padding:** 16px by default, 20px to 24px for desktop panels, and 12px to 14px for dense mobile lesson blocks.

### Inputs / Fields
- **Style:** Bright paper/white interior, 2px ink border, 16px to 20px radius, bold readable text, and at least 48px height.
- **Focus:** A 3px ring with 3px offset; search fields also use a focus-within ring around the complete field.
- **Error / Disabled:** Keep error and offline states visible in the layout; disabled fields retain their border and geometry while reducing contrast.

### Navigation
- **Desktop:** A sticky, outlined left rail with the Brainbuilder wordmark in display type and compact stacked links. Active links use a teal fill and white text; inactive links remain ink or muted with a light accent hover tint.
- **Mobile:** A fixed, safe-area-aware bottom tab bar uses five evenly distributed touch targets. The active tab is a teal rounded surface; inactive tabs use muted icons and labels.
- **Utility:** Streak, sync, and progress indicators are compact pills or soft panels adjacent to the primary workspace, never competing with the current learning action.

### Learning Visuals
Interactive diagrams, simulations, code traces, and sorting/tree surfaces use paper-deep or white framed boards with ink outlines and semantic accent states. Animation communicates entry, search, progression, or completion; the visual must remain understandable when motion is reduced.

## Do's and Don'ts

### Do:
- **Do** use warm paper as the grounding surface and reserve accents for meaningful learning states.
- **Do** pair Fraunces headings with Outfit controls and body copy.
- **Do** use 2px ink or semantic borders to make cards feel tangible.
- **Do** keep touch targets at least 44px and preserve visible focus with the ring token.
- **Do** turn dense mobile collections into horizontal snap-scrolling rails when needed.
- **Do** make diagrams, quizzes, progress, and buttons reflect real state and real actions.
- **Do** honor `prefers-reduced-motion` by collapsing animation and transition durations.

### Don't:
- **Don't** turn Brainbuilder into a glossy marketing page or a childish game surface.
- **Don't** use accent colors as decoration without a semantic role.
- **Don't** replace the paper-and-ink structure with generic flat white dashboard cards.
- **Don't** hide critical actions or learning progress on mobile.
- **Don't** use display type for dense paragraphs, labels, or code.
- **Don't** rely on motion alone to communicate search, completion, selection, or error state.

### Editorial artwork
Nine original imagegen illustrations give the learning sketchbook a tactile visual family: miniature paper, matte ceramic, warm ivory, deep teal, sage, ochre, and muted ember. Use subject covers for software, science, design, and history; use discovery, play, library, growth, and material illustrations for page context. Keep small navigation and action icons in Lucide/Ionicons.

Use one compact illustration in a page introduction and decorative subject thumbnails in collections. Keep artwork outside live learning diagrams and answer controls. Reserve image geometry, use empty alt text alongside descriptive copy, lazy-load collection images, and retain session order badges. On phones, the title group owns its full row. Unknown subjects use the discovery cover. Sources, exact prompts, and web/native derivatives are catalogued in `assets/learning-art/manifest.json`.

### Hands-on concept games
Three.js scenes extend the framed learning board for search, stack construction, and the water cycle. Their depth and motion explain the current rule: candidates recede when removed, the top stack tile is actionable, and water moves between labeled phases. Always keep the equivalent textual board and controls beside the scene. Canvas text and color are supplemental.

Use anime.js for committed scene transitions, tile placement, and connection feedback. Keep scenes stable across answers, render on demand, and stop motion when reduced motion is requested. Dedicated 44px drag grips preserve scrolling elsewhere; matching and sequencing also support select/place and explicit reorder controls. Native uses the same rules with platform controls and motion.

### Explorable learning worlds

The Play workspace gives a topic world the full content area. Its discovery-lab presentation uses navy structure, cool off-white text, restrained cyan interaction cues, and amber attention signals. Compact sans-serif headings and thin borders keep the map primary. Author recognizable landscape sections and network stations; geometric detail should explain the system. Keep the broader learning sketchbook identity on reading surfaces.

Pair the Three.js world with a readable mission, current-location readout, station descriptions, and semantic move controls. Selecting a place inspects it; an explicit action changes the simulation. A reachable selected network station offers one contextual travel action with its bridge cost. Current position, selection, goal, and accepted route must remain distinguishable by shape or text as well as color. Camera motion never changes learning progress. Keep bridge costs and closed routes available as text outside the canvas.

Touch scrolling is the default over a world. An explicit Rotate view mode enables camera dragging, with separate rotate, zoom, and reset controls. Render on demand, respect reduced motion, and keep the mission playable when 3D is unavailable. Native presents the same stations, connections, choices, explanations, and completion rules through platform controls. New world authoring follows `docs/exploration-worlds.md`.

### Discovery streams
The discovery surface presents a large editorial learning card inside a single vertical scroll container. Preserve the Learning Sketchbook palette and artwork; a deep teal stage distinguishes directed explanations. Reading slides move horizontally within one concept, with explicit previous/next controls. The viewport shell reserves space for navigation; both the stream and the course catalogue receive their own remaining-height scroll region, including at enlarged text sizes.

Use brief format labels, a clear idea title, and a quiet source-course footer. Scene controls use learner language (Play, Pause, Next step), with captions outside the animated stage. Course endings are explicit. Repeated discovery material carries Review-round labels. Decorative imagery never supplies the only evidence for an answer.

### Home v1: compact session and path list (12 November 2026)

This scoped treatment applies to native Home and web `/`. Its approved composition leads with one useful session, a decorative selection sculpture and one primary action, followed by real course and practice destinations. Other screens retain their existing design rules. Runtime owners are `apps/mobile/src/today/NativeToday.tsx` and `apps/web/src/today/today.css`.

| Home role | Light native and web | Dark native |
| --- | --- | --- |
| Canvas | `#F6F1E7` | `#151C19` |
| Session surface | `#FFFCF7` | `#1D2823` |
| Main text | `#252820` | `#EDF0E7` |
| Supporting text | `#5B625B` | `#C8D1C5` |
| Dividers and borders | `#D9D7CA` | `#405247` |
| Selected navigation and icon ground | `#E5EEE7` | `#23483F` |
| Actions | `#006B63` | `#8BD4C4` |
| Text on primary action | `#FFFCF7` | `#102D27` |

Home uses flat tonal separation and 1-unit borders: 18-unit session corners, 12-unit action/path/icon corners and a circular 48-unit profile control. The primary action is at least 52 units tall. These are Home-specific values; the legacy pill and outlined-card rules above remain applicable elsewhere.

Fraunces carries live editorial headings: native invitation 34/38, session 24/28 and section 26/32, all weight 700; web invitation fluid 36–52px at 1.08 line-height and section/session headings 28px at 1.15, weight 650. Native body remains system type (17/25; metadata 14/21). Web uses local Outfit (body 18px/1.5, metadata 15px/1.5); narrow session titles reduce to 25px. Native loads local Fraunces through `expo-font`; local TTFs and OFL licenses accompany both web families.

Content caps at 1080 units. Native puts session and paths side by side from 768 units when font scale is below 1.3; larger text restores a column and stacks session art above its title. Widths below 360 also stack the art. Web uses a 200px navigation rail and two content columns from 1024px, then a single scrollable column with bottom navigation; below 360px the art stacks. Native follows system dark appearance. Web v1 retains its light palette. Artwork has empty/decorative accessibility semantics; headings, destinations and actions remain live text.


### Course paths and lesson entry (12 November 2026)

The approved Home world now extends to the native course catalogue, course outline and lesson entry, and the web course/lesson shell and `/learn`. Native Home and courses share `apps/mobile/src/design/learning-theme.ts`; `course-styles.ts` owns the scoped course treatment. Web consumes the Home palette through `apps/web/src/paths/paths.css`. The Home palette above remains canonical for these surfaces, including native dark appearance.

Use flat surface separation, fine dividers, 18-unit course/lesson corners and 12-unit action/lesson-row corners. Native primary actions retain a 52-unit minimum height. Fraunces carries catalogue, course and lesson headings: native catalogue 34/40 and course/lesson 30/35–36, weight 700. Web course/lesson titles use fluid 32–48px Fraunces at 1.12 line height, reducing course titles to 30px on phones. System body type remains native; web retains Outfit.

Ordered unit and lesson rows carry the curriculum, real completion state and one next action. Catalogue level belongs with factual metadata below the title. Supporting practice destinations follow the native catalogue and outline; wide web places supporting course content beside the outline. Below 1024px web becomes one column; native widths below 360 or font scale at least 1.3 stack course artwork and copy. Web hides the decorative course art below 360px so the live title keeps its space. Course routes highlight Learn on web.

`ConceptArtwork` isolates reusable decorative images on both platforms. The connected-frame course sculpture preserves the selection sculpture's ivory, sage and teal material family, transparent ground and restrained contact shadow. Keep it outside exact teaching diagrams and answer controls, with decorative accessibility semantics. Native lesson guidance is an optional disclosure; text remeasures on font-scale changes without resetting its lesson owner. Existing teaching, assessment, DP, editor and world interiors retain their incumbent treatments. Behavior, previews, artwork provenance and verification are recorded in `docs/course-paths-uplift.md`.


### Progress and Saved learning (12 November 2026)

The approved compact Home world extends to native Your learning and web `/progress` and `/library`. The paired study is refinement guidance within that world. Native Progress contains the Progress / Saved switch within the existing six global destinations; web retains the existing URLs with Progress and Saved labels. Runtime owners are `apps/mobile/src/records/NativeLearningRecords.tsx`, `apps/web/src/records/LearningRecords.tsx` and `apps/web/src/records/records.css`. The Home palette above remains canonical, including native dark appearance; body type remains native system and web Outfit.

Use short Fraunces headings, sage paired navigation, flat rows and fine 1-unit dividers. Native titles use 34/42 and supporting headings 29/36, reducing to 24/32 and 22/30 at font scale 1.3 or above; web titles use fluid 34–46px at 1.15 line height and supporting headings 28–36px at 1.2. Paired navigation has 12-unit outer corners, 9-unit selected corners and a 48-unit minimum target. Native primary actions are at least 52 units tall with 12-unit corners; removal controls retain a 44-unit minimum. Course completion uses a quiet 5-unit track beside factual lesson counts.

Content remains capped at 1080 units in the web shell. Native records place support beside the main record from 760 units when font scale is below 1.3; larger text restores a column. Web records split at 1000px. Narrow layouts put Course progress or Your material after the main content, separated by a fine top divider. Empty states pair one modest decorative bookmark sculpture with a brief explanation and one primary action. Populated states use live factual rows in place of the sculpture. The bookmark is hidden from assistive technology and belongs outside teaching diagrams and answer controls; its source prompt and identical native/web derivatives are recorded in `assets/learning-art/learning-records-v1.json`.

Progress separates recorded attempts, finished sessions, due reviews and completed course lessons. Due reviews lead the practice list. Saving an idea changes only the bookmark state; it does not imply practice, course completion or lasting mastery. Saved offers explicit open and remove actions, with imported material in its own supporting section. Local persistence and accessible failure notices are part of the state presentation: failed writes keep the current visit usable and explain that the change could not be saved. Native course completion shares the existing learning snapshot. Dynamic Type refreshes text measurements and the bottom navigation without resetting the active lesson owner. Behavior, artwork provenance, verification limits and final review links are recorded in `docs/learning-records-uplift.md`.


### For you and active lessons (12 November 2026)

The approved compact Home world extends to native For you, web `/feed`, their interest editors and active micro lessons. The Home palette above remains canonical; native shares `apps/mobile/src/design/learning-theme.ts` and its system dark appearance. Web retains the light Home palette. Runtime owners are `apps/mobile/src/discovery/NativeDiscovery.tsx`, `apps/mobile/src/adaptive/NativeMicroLearning.tsx`, `apps/web/src/discovery/uplift.css` and `apps/web/src/adaptive/lesson-uplift.css`. The paired feed/lesson study is refinement guidance within the approved world. Both apps reuse the existing subject art bank and transparent selection sculpture, with decorative accessibility semantics and live teaching content kept separate.

Use flat tonal panels with fine 1-unit dividers, 18-unit panel corners and 12-unit action corners. Primary actions retain a 52-unit minimum height; quiet utilities and manual learning controls retain at least 44-unit targets. Sage selected states and teal actions carry meaning. Fraunces gives the page, card and lesson their short editorial headings; native body remains system type and web body remains Outfit. Native discovery headings use 34/42 and idea titles 27/33, reducing to 24/32 and 22/30 at font scale 1.3 or above; native lesson titles use 32/39, reducing to 24/32. Native explanations use 17-unit body text with 27–28-unit line height. Web feed headings use fluid 34–46px at 1.15 line height, idea titles 26–34px at 1.18 and active lesson titles 30–44px at 1.16. Web feed explanations use 17px/1.65; active lesson explanations use 18px/1.65 with a reading measure up to 65ch.

Feed introductions group one modest artwork with the live title, followed by format, course and recommendation context. Study this idea precedes following and recommendation tuning. Keep one vertical scroll owner for the active stream or interest editor, with space reserved for global navigation. Native content caps at 880 units and leaves room for the tablet rail; web places an 840px stream beside compact manual navigation on wide screens and moves that navigation below the stream on phones. Native widths below 360 units or font scale at least 1.3 stack artwork and title; web stacks below 360px. Deeper course interests remain an optional disclosure and keep selected interests intact.

Active micro lessons lead with quiet back/save utilities, the live idea title and Understand / Play / Remember stages, then explanation and practice. Preserve authored teaching order and explicit alternatives to learning gestures. Native text-size changes remeasure text without remounting the session owner or discarding selected and checked answers. A lesson visit returns to the originating For you, Explore or selected-course stream and its active card; web also retains its supported subject filter through the existing unfinished-session guard. Completed private practice uses the same full-lesson entry and return context. Browsing, opening and private practice carry no mastery or course-completion claim; assessment, first-attempt scoring, saving and local storage retain their existing ownership.

This guidance is scoped to discovery and active micro lessons. Dedicated course lesson interiors, imported bite details, the content editor, DP and world interiors retain their incumbent treatments. The handoff, artwork provenance, final ship verdict and verification limits are recorded in `docs/discovery-lesson-uplift.md`.


### Play and coding practice (12 November 2026)

The approved compact Home world extends to the native Play hub, web `/play`, lab chooser and outer board frame, coding library and active coding workspace. Native owners are `apps/mobile/src/practice/NativePlayHub.tsx`, `NativeCodingPractice.tsx` and the Play integration in `MobileApp.tsx`. Web owners are `apps/web/src/practice/PlayHub.tsx`, `PracticeLaunch.tsx`, `PracticeWorkspace.tsx`, `CodeEditor.tsx`, `uplift.css` and the quiet Play page shell. The Home palette above remains canonical, including native dark appearance through `learning-theme.ts`. Immersive world interiors keep their existing focused lab system.

Use flat tonal surfaces, fine 1-unit separators, 18-unit primary panels and 12-unit controls. Primary actions retain a 52-unit minimum height; quiet practice controls retain at least 44-unit targets, or 48 on Android. World and exercise choices use flat rows with factual metadata. Sage marks selection and teal marks actions. Web focus uses a 2px action-colored outline with a 3px offset. Existing play-workbench and subject artwork stays modest, decorative and separate from live teaching boards; this continuation adds no production raster.

Fraunces carries short Play, library and problem headings. Native Play titles use 36/43 and section headings 29/36; practice titles use 34/41 and supporting headings 26/33. At font scale 1.3 or above, those pairs reduce to 26/34 and 24/32 for Play, and 24/32 and 22/30 for practice before platform text scaling. Native body remains system type at 17/25–26 with 14/21 metadata. Web page titles use fluid 34–46px Fraunces at 1.15 line height, weight 650, with 28px supporting headings. Web body remains Outfit; problem material uses 17px/1.65. Code uses readable monospace on a deep green field (`#192824`) with light text (`#ECF5EF`); web syntax colors keep keywords, strings, numbers and comments legible. Native retains its plain-text editor and editing toolbar.

Play places coding practice before world choices and concept games, then the optional lab chooser with its selected board below. Direct web lab links keep that board in focus with Back to Play. The coding library leads with real solved/saved counts, a next unsolved exercise, search and optional filters, then the flat exercise list. Supporting technique and DP paths follow the choices. Counts come from runtime content and learner state; the current catalogue contains 58 exercises. Study artwork titles and counts never supply product data.

Native Play caps at 1080 units and coding content at 900; artwork and copy stack below 360 units or at font scale 1.3 and above. Web Play caps at 1080px and joins the Home shell's 200px rail from 1024px. Wide web keeps study material and code beside each other; at 900px and below, explicit Study material / Code & tests controls select the visible pane. Narrow layouts stack filters and run actions while preserving text and controls. Native retains Problem / Editor / Learn, safe-area ownership and all six global destinations. Text-size changes remeasure text without remounting the exercise or editor owner.

**The Draft Continuity Rule.** Keep separate JavaScript and Python drafts, editor history and tools, reset confirmation, cancellation and stale-result protection attached to their existing owners. Examples, constraints, hints, worked solutions, walkthroughs and test details remain reachable. Storage failures and runner errors remain visible alongside the retained draft. **The Honest Completion Rule.** Only a valid full passing submission records a solved problem; sample runs, revealed solutions and lesson checks do not imply completion or an adaptive attempt. Board status reflects committed learner actions: no decorative XP reward, and manual comparison counts start at zero and advance with completed pairs.

The [scoped brief](.impeccable/surfaces/play-practice-uplift.md) and [handoff](docs/play-practice-uplift.md) record the refinement study, final ship verdict and verification limits. The approved compact Home reference remains the visual authority. The Play/practice study is guidance within that world, with its exact prompt stored beside it and embedded in the PNG. Detector warnings about the pinned display font, inherited code font and older root ramps are not new design rules.


### Interactive worlds and hands-on labs (12 November 2026; native verification complete)

The approved compact Home direction now extends to native and web world interiors and the classic search, stack, water and probability lab chrome. This scoped continuation narrows the earlier exclusions of world interiors; the approved compact Home composition remains the visual authority. Native owners are `apps/mobile/src/worlds/NativeExplorationWorld.tsx`, `apps/mobile/src/adaptive/games/NativeInteractiveLab.tsx`, `NativeProbabilityLab.tsx`, `apps/mobile/src/design/lab-theme.ts` and `apps/mobile/src/components/LearningText.tsx`. Web owners are `apps/web/src/worlds/ExplorationWorld.tsx`, its `uplift.css` and `apps/web/src/adaptive/games/uplift.css`.

The Home light palette above supplies ivory canvas/surfaces, sage selection and feedback, teal actions and fine dividers. Native `lab-theme.ts` consumes the shared learning theme, including its system dark roles, and adds semantic teal/coral counter and error roles. The final iPhone/iPad portrait captures verify these dark roles alongside light appearance and enlarged text. Web retains light surrounding chrome and a contained dark live diorama stage (`#07131f`). Probability counters retain T/C labels as well as distinct teal/coral colors.

Use flat tonal separation, 1-unit panel borders, 18-unit main panels and 12-unit controls/feedback. Native lab boards have 16-unit padding and 14-unit stack gaps; native worlds have 18-unit stack gaps. Web labs use an 18px gap and board-heading padding; worlds use 24px workspace gaps. Primary actions are at least 52 units high; quiet native targets are at least 44, or 48 on Android. Fraunces carries short headings, with native system body at 17/26 and metadata at 14/21; web retains Outfit. Native world titles use 32/39 and lab titles 28/35, reducing to 24/32 at font scale 1.3 or above before platform scaling. Web world titles use fluid 32–44px/1.16, reducing to 30px below 680px; lab titles use fluid 25–32px/1.2.

Lead with the live mission/challenge, factual counts and current model state. General context belongs in About this world; map utilities remain disclosed and reachable. Native worlds cap at 1080 units and wrap semantic station tiles; at font scale 1.3 or above, the station grid explicitly becomes a column with full-width nodes. Web worlds cap at 1120px, place map and mission beside each other above 980px, and put the station/route reference beneath the workspace; narrower layouts become one column. Web probability build controls become one column below 420px. Text/manual actions remain available when 3D fails. Scrolling remains the default, with explicit Rotate view and camera controls.

Preserve reducer ownership, inspection versus travel, route costs and closed bridges, accepted routes, undo/reset/hints, mission/completion rules and explanations. Camera movement carries no progress. Lab inputs, round order, guided/unassisted history, reduced motion, continue-once guards and parent assessment ownership retain their existing rules. `LearningText` refreshes text measurements on text-size changes without remounting world or lab state owners. Search candidates use a width of 64 × max(1, fontScale) while retaining horizontal scrolling. Probability circles use a diameter of 30 × max(1, fontScale) and a proportional radius; their T/C glyphs use 12/16 type, centered with no font padding. Counter groups retain their accessible labels, counts and wrapping. The three native regressions and device UI checks establish retained learner state through live text-size changes.

The [world/lab study](.impeccable/mocks/worlds/world-lab-v1.png) and its [exact prompt](.impeccable/mocks/worlds/world-lab-v1.json) guide layout within the approved Home identity. They supply neither new identity approval nor runtime teaching content; no new production raster replaces a live map or board. The [scoped brief](.impeccable/surfaces/world-lab-uplift.md) and [handoff](docs/world-lab-uplift.md) record the implementation and evidence.

The final [capture manifest](.impeccable/review/world-lab-uplift/capture-manifest.json) contains 139 native portrait frames and 33 unchanged web frames; [native metadata](.impeccable/review/world-lab-uplift/native-final/capture-manifest.json) records device, appearance, text size, state and scrolled details. The [native verification](.impeccable/review/world-lab-uplift/native-final/verification.json) records 19 passing UI checks across phone and tablet, both worlds and all four labs, including main-action presses at accessibility-extra-large, eight-counter teal/coral limits and wrapping, disabled/guided/completed states and retained learner state. The 35 native and 59 web focused tests, both typechecks, web build, Android export and full Xcode Release simulator build pass; native checks were rerun after the final corrections.

The historical [finish review](.impeccable/review/world-lab-uplift/finish-review.md) requested replacement native evidence. The [full finish review](.impeccable/review/world-lab-uplift/finish-review-complete.md) inspected all 168 then-current frames and found one material issue: enlarged native probability glyphs. The [token-fix verdict](.impeccable/review/world-lab-uplift/token-fix-verdict.md) marks that finding **RESOLVED**, disposition **SHIP**, after phone/tablet recaptures including multiple eight-counter groups. That verdict scores the listed fix; it is not a new whole-surface or whole-app review.

Native verification used the user's authorized Xcode UI test controls on new named review devices, preserving original learning data. The desktop CUA touch/window bridge remains unreliable after restarts; the successful verification does not establish its recovery. Evidence covers iOS/iPadOS Simulator portrait. Android has export evidence only; physical-device performance/gestures and landscape remain outside the evidence.


### Dynamic programming and course lessons (12 November 2026; final fixes verified)

The approved compact Home direction now extends to native and web DP paths, workshops and course lesson interiors. This scoped continuation narrows the earlier exclusions for these interiors; it preserves the Home identity and each platform's established navigation. Native owners are `apps/mobile/src/dp/NativeDynamicProgrammingCourse.tsx`, the course lesson and scoped lesson styles in `apps/mobile/src/MobileApp.tsx`, `apps/mobile/src/design/course-styles.ts` and `apps/mobile/src/intuition/NativeIntuitionWorkshop.tsx`. Web owners are `apps/web/src/dp/DynamicProgrammingCourse.tsx`, `dp.css`, `uplift.css`, the course lesson/check in `apps/web/src/App.tsx` and `apps/web/src/paths/lesson-interiors.css`.

The Home palette above remains canonical: ivory canvas and surface, warm ink, sage selection, teal actions and fine dividers. Native consumes `learning-theme.ts` and the shared lab roles, including system dark appearance. Web retains the light palette. Selected answers use sage and an action-colored boundary; normal factual invariants use muted informational text. Actual incorrect assessments retain explicit error feedback. Current and dependency table cells retain written roles alongside their semantic colors.

Fraunces carries short headings; native body remains system type and web remains Outfit. Native DP titles use 32/38, weight 700, supporting headings 24/30, weight 600, and body 17/26. Native course titles retain 30/36, weight 700, with material/check headings 24/30, weight 600. Web DP titles use fluid 32–48px/1.15, weight 650, reducing to 32px below 640px. Web lesson material headings use 26px/1.25, weight 600, reducing to 24px below 640px; material body uses 17px/1.65 and a measure up to 68ch. Position and estimated time are factual context beside or after the relevant heading. Renderer and modality labels do not precede titles.

Use flat tonal separation and fine 1-unit boundaries. Web trace, challenge and lesson material panels have 18px corners and 24px padding, reducing to 16px padding below 640px. Native course material/check panels have 18-unit corners and 18-unit padding; the native DP explanation and challenge sections use top separators. Controls have 12-unit corners, primary actions a 52-unit minimum height and regular DP/check actions a 48-unit minimum. The native DP numeric input retains its 10-unit corners. Web focus uses a 3px action-colored outline with a 3px offset. These values describe this scope rather than replacing historical tokens globally.

Native DP content caps at 920 units; native course material caps at 760. Web DP caps at 920px. Native retains Explain / Challenges panes and the course material pager; web retains a scrolling lesson with Explain / Challenges anchor links. Native material precedes optional guidance and supporting intuition practice. Teaching tables retain horizontal scrolling and accessible row/column context. Native cells use a width of 110 × max(1, fontScale), with content-sized height. At font scale 1.3 or above, native course model nodes become full-width vertical rows, the decorative connecting rail hides and material controls stack. Model node height grows with its live label. Live text changes remeasure leaves without remounting the lesson or workshop owner.

**The Live Model Rule.** Authored courseware, exact model content and reducers remain the teaching authority. Generated study tables, diagrams and numbers never become production answers or runtime state. Playback uses learner language such as Play example, Next step, Previous step and Reset example, including accessible names. **The Learning Continuity Rule.** Preserve all sixteen workshops, stage order, trace position, numeric drafts, help evidence, challenge unlocks, lesson material, prerequisites, deep dive, practice links and completion gates. Selected or revealed answers do not imply success; every required course check must pass before completion. Supporting intuition games retain their own progress ownership.

The [lesson study](.impeccable/mocks/lessons/dp-course-lessons-v1.png) and [exact built-in imagegen prompt/provenance](.impeccable/mocks/lessons/dp-course-lessons-v1.json) guide hierarchy, spacing and materials within compact Home. They are neither a new identity approval nor a locked reproduction comp. No generated teaching raster replaces a live table or model. The [scoped brief](.impeccable/surfaces/dp-course-lessons-uplift.md) and [handoff](docs/dp-course-lessons-uplift.md) record the implementation and evidence.

The final [capture manifest](.impeccable/review/dp-course-lessons/capture-manifest.json) contains 132 valid frames: 102 actual native iPhone/iPad Simulator portrait frames and 30 live web frames at 1440×1000, 390×844 and 320×844. Native covers light/dark and live accessibility-extra-large text, including Stage 2 retention through text-size changes on phone and tablet; this is not the largest iOS text category. The [validation](.impeccable/review/dp-course-lessons/validation.json) and [native verification](.impeccable/review/dp-course-lessons/native/verification.json) record 35 native and 61 web focused tests, six selected native UI tests, both typechecks, web production and iOS Release Simulator builds, and Android export passing. The [full finish review](.impeccable/review/dp-course-lessons/finish-review.md) identified four material findings; the [fix verdict](.impeccable/review/dp-course-lessons/fix-verdict.md) resolves all four and records disposition **ship**. It scores those fixes, not a new whole-app review. One web detector ran; native received platform-based review. Physical-device gestures/performance, Android runtime and landscape remain outside the evidence. No deployment is included.


### Onboarding and profile continuation (12 November 2026)

The approved compact Home world extends to optional learning-plan setup and the local profile on web and native. The built owners are `apps/web/src/profile/ProfilePage.tsx`, `profile.css`, `apps/mobile/src/profile/NativeProfile.tsx` and their existing app integrations. The [paired image study](.impeccable/mocks/profile/onboarding-profile-v1.png) and [exact prompt/provenance](.impeccable/mocks/profile/onboarding-profile-v1.json) guide the continuation; no generated raster is shipped in the form. The incumbent Home palette remains canonical: ivory canvas, warm surface, sage selection, teal actions, quiet green-neutral text and fine dividers. Native follows the same light/dark roles in `learning-theme.ts`; web retains the light palette.

Fraunces carries short page, section and identity headings; web body remains Outfit and native body remains system type. Web page headings use weight 600 at fluid 32–44px / 1.15 with −0.02em tracking, resolving to 32px below 768px; section headings use 26px / 1.25. Web form/body copy uses 17px with 1.5–1.6 line height, labels 16px / 1.5 at weight 600, and notes 15px / 1.5–1.6. Native base page headings use 32/39, section headings 24/31 and identity names 28/36; body, inputs, goal titles and actions use 17pt, labels 17/25 and notes 15/23. These are base values: full native system text scaling remains enabled. Only leaf text measurements refresh on font-scale changes; the form owner and its draft remain mounted through theme/type changes.

The web form caps at 920px with a 24px main rhythm. Name and Email share two columns with a 20px gap; the saved profile places a 280px action column beside identity/goals with a 48px gap. At widths below 768px, both become one column with 24px gaps and stacked form actions. Native centers a single column capped at 760pt inside the existing shell with a 20pt main gap. Its decorative 64pt initials tile hides from font scale 1.3 onward, leaving room for live identity text.

Use flat tonal depth, fine 1-unit borders/separators and 12px/pt corners on fields, goal controls, actions and notices. Goal rows have 16-unit padding and a 12-unit icon/copy gap; selection combines a sage fill with a teal boundary and an explicit selected state. Inputs retain 14-unit horizontal / 12-unit vertical padding and a 52-unit minimum height; native input minimum height grows to `max(52, 28 × fontScale + 24)`. Primary actions retain a 52px/pt minimum and quiet actions a 48px/pt minimum; content may grow with text. Web focus uses a 3px action-colored outline with a 3px offset. Pressed/disabled native controls use the existing opacity states. The goal check mark is a real state affordance, not decorative display type.

**The Draft Continuity Rule.** Keep visible labels, shared validation and at least one selected goal. Editing one field clears only that field’s obsolete error; another field’s error remains until that field is edited or the form is resubmitted. Native editing suppresses the previous successful-save notice while preserving genuine storage-failure notices; committed success appears after saving. **The Local Profile Rule.** Name, email and chosen goals describe device-local state. Optional Home/Explore routes, edit/cancel, creation to Browse, Continue learning and View progress keep their real destinations. Storage failures explain visit-only changes; neither profile choices nor saving imply learning progress, cloud authentication or synchronization.

The [scoped brief](.impeccable/surfaces/onboarding-profile-uplift.md) and [handoff](docs/onboarding-profile-uplift.md) retain behavior and storage details. Final evidence records 67 focused tests (38 web, 26 native, 3 model), passing web/native type checks, web production build, iOS Release build and Android export, plus 64 current frames (30 web, 34 native). Eight pre-fix native dark onboarding frames are explicitly historical; current shared-form corrections are evidenced through editing on phone and tablet. The [original finish review](.impeccable/review/onboarding-profile/finish-review.md) covered 62 frames and found two material state-feedback defects; the [final verdict](.impeccable/review/onboarding-profile/finish-verdict.md) resolves both with disposition **ship**, scoped to those fixes. Physical devices, landscape, Android runtime, VoiceOver traversal and performance remain unverified; accessibility-extra-large is not the OS maximum. The handoff preserves the initial tablet test limitation and later successful continuation rather than claiming every historical run passed.

Not canonized: the minor adjacent native identity/goals separators noted in review are incidental repetition, not a new divider rule. No new global token source or regenerated historical sidecar accompanies this scoped append.


### Settings and preferences continuation (12 November 2026)

The approved compact Home/profile world extends to Settings and its focused Motion form on web and native. Built owners are `apps/web/src/settings/SettingsPage.tsx`, `settings.css`, `Preferences.tsx`, `apps/mobile/src/settings/NativeSettings.tsx`, `Preferences.tsx`, `storage.ts` and `packages/learning-model/src/preferences.ts`. Settings is reached from profile inside the existing shell. Its divided Learning list opens the real Profile and goals screen, the For you interests editor even when interests are configured, and Animation preferences. That entry opens Motion; the accessibility information section is titled Display. These short headings preserve whole words at enlarged phone text. Settings adds no navigation destination.

The incumbent Home palette remains canonical: ivory canvas and warm surface, warm ink, quiet green-neutral copy, fine dividers, sage selection and teal actions. Native consumes `learning-theme.ts`, including its device-selected dark roles; web retains the light palette. Selection combines a tonal fill, action-colored boundary and explicit radio state. The final web separators use the existing `--bb-line` source; no new divider color or token is introduced. Flat rows and tonal radio surfaces supply the hierarchy without decorative elevation.

Fraunces carries short page and section headings; body and control copy remain Outfit on web and system type on native. Web page headings use 40px/1.2 at weight 600 with −0.02em tracking, reducing to 32px below 768px; sections use 26px/1.25. Body uses 17px/1.6, labels 17px/1.5 at weight 600 and notes 15px/1.6. Native base page headings use 32/39 and sections 24/31, both weight 600; body, labels and actions use 17/26, notes 15/23 and notices 16/25. Full system scaling remains enabled on native leaf text. Theme and live type changes preserve the mounted preference draft owner. Web explains browser zoom rather than offering an unsupported appearance override.

Use a single column capped at 920px on web and 760pt on native, with a main gap of 24px and 20pt respectively. Fine 1-unit rules divide sections and destination rows. Sections have 24-unit top padding and 16-unit internal gaps; destination rows have a 76-unit minimum height and 16-unit vertical padding. Radio choices use 18-unit padding, a 14-unit icon/copy gap, 12-unit corners and a 12-unit inter-option gap. Primary actions retain a 52-unit minimum height; quiet actions retain 48 units and grow with text. Web actions become a column with 12px gaps below 768px. Native actions already stack. Notices use sage, 16-unit padding and 12-unit corners. Web links, buttons and inputs retain a 3px action-colored focus outline with a 3px offset; disabled actions use half opacity.

**The Explicit Preference Rule.** Follow device and Reduce animations are the only motion choices. Selection is a draft until Save changes; Cancel or back discards an unapplied draft. A success notice appears only after persistence succeeds and clears on the next draft edit. Genuine storage warnings remain visible; failed saves apply the choice for the visit, explain that persistence failed and leave retry available. The versioned local preference record is separate from profile, feed and learning records. Unreadable existing data blocks overwriting. Native writes are serial and use a recoverable pending file; this is not a guarantee of atomic filesystem replacement.

**The Accessibility Precedence Rule.** Effective reduced motion is saved app reduction OR device reduction. Follow device cannot disable an operating-system accessibility preference. Existing course autoplay, walkthrough pulses, lab feedback, arrival motion and web transitions respond to reduction; manual learning controls remain usable. Motion preference does not change learning state, scoring or world rules. Native begins conservatively while device/preferences state loads. Display information describes the actual platform behavior: native follows device appearance and text size; web keeps its light palette and browser zoom.

The [paired settings study](.impeccable/mocks/settings/settings-preferences-v1.png) was generated with built-in image_gen using the approved profile study as an identity reference. Its [exact prompt and provenance](.impeccable/mocks/settings/settings-preferences-v1.json) are stored beside the image and the prompt is embedded in the PNG. It guides continuation within compact Home rather than a locked reproduction. No generated bitmap ships in these utility screens. The [scoped brief](.impeccable/surfaces/settings-preferences-uplift.md) and [handoff](docs/settings-preferences-uplift.md) record the implemented behavior and evidence.

The final [capture manifest](.impeccable/review/settings-preferences/capture-manifest.json) records 50 current frames: 24 web at 1440×1000, 390×844 and 320×844, and 26 native phone/tablet Simulator portrait frames in light/dark and large/accessibility-extra-large text. The [validation](.impeccable/review/settings-preferences/validation.json) records 67 focused tests (38 web, 27 native, 2 shared model), passing web/native type checks, web production and iOS Release builds, and Android export. Final phone and tablet selected UI journeys each report Passed with one executed case; original journeys also passed before the heading-only fix. Nine browser scenarios and two real-course checks cover draft/save/cancel/restoration, configured interests, storage failure/corruption and both app/device motion precedence paths. Native storage failure is unit tested.

One web detector recorded seven advisories and no warnings; native received platform review. The [initial finish review](.impeccable/review/settings-preferences/finish-review.md) found one material defect: undefined web divider references. The CSS-only correction replaced both references with the incumbent line token, followed by the same 24 web captures, nine browser scenarios, two motion checks, production build and type check. The [finish verdict](.impeccable/review/settings-preferences/finish-verdict.md) resolves that finding with disposition **ship**, scoped to the separator fix rather than a second whole-surface review. Native source and evidence were unchanged.

Evidence excludes physical devices, landscape, Android runtime, VoiceOver traversal and performance. Accessibility-extra-large is not the largest OS category. The native OS Reduce Motion listener was reviewed in source but was not toggled during UI tests; shared policy tests and web device simulation supplement it. The task-local exact-output compiler probe wrapper from the prior phase was reused; no system compiler, project or cache change is claimed. No commit or deployment is included.

Not canonized: no scoped build defect is promoted into a rule. The study's duplicate headings, illustrative phone chrome and extra appearance row do not establish runtime components. No new global token source or regenerated historical sidecar accompanies this scoped append.


### Search and browse continuation (12 November 2026)

The approved compact Home/profile/settings world extends to Browse and its search results on web and native. Built owners are `apps/web/src/browse/BrowseCatalog.tsx`, `browse.css`, `apps/mobile/src/browse/NativeBrowse.tsx`, the app-root integrations and `packages/learning-model/src/browse.ts`. The incumbent palette remains canonical: ivory canvas and warm surface, warm ink, quiet green-neutral copy, fine dividers, sage selection and teal actions. Web consumes the compact Home custom properties; native consumes `learning-theme.ts`, including device-selected dark roles. Selected filters combine sage fill, an action-colored boundary and an explicit pressed/radio state. The search placeholder uses the muted text role at full opacity. No new global token source is introduced.

Fraunces carries page, section and result headings; body and control copy remain Outfit on web and system type on native. Web page headings use 40px/1.2 at weight 600 with −0.02em tracking, reducing to 32px below 768px; sections use 26px/1.25 and result titles 23px/1.3, reducing to 22px below 768px. Body uses 17px/1.6 and metadata 15px/1.6. Native base page headings use 32/39, sections 24/31 and result titles 23/31, all weight 600; body and actions use 17/26 and metadata 15/23. Native path titles use base 32/39, switching to 26/34 from font scale 1.3 to retain whole words while full OS scaling remains enabled. Theme and live text changes preserve the mounted query/filter owner.

Use a single column capped at 920px on web and 760pt on native, with a main gap of 24px and 20pt respectively. Search controls have a 14-unit internal rhythm. Type filters wrap with 8-unit gaps; subjects expand from a labeled disclosure. Optional learning goals stay collapsed below the controls and before Results. Results are content-sized rows separated by fine canonical rules, with 22-unit vertical padding and 8-unit copy gaps. Flat tonal depth continues the incumbent utility surfaces. Search, type filters and primary actions use 12-unit corners. Primary actions retain a 52-unit minimum height and quiet/filter actions 48 units. The native input minimum grows to `max(52, 28 × fontScale + 24)`. Web search has one container focus outline, action-colored at 3px with a 3px offset; the nested input does not add another outline. Other interactive elements retain that visible focus treatment.

**The Explicit Search Rule.** Search combines every query word with the selected type and optional subject; All starts from the whole catalog rather than feed interests. Counts describe the complete matching set, while Show more adds 12 visible rows at a time. Clear search retains type/subject; Clear filters and Show all learning reset query/type/subject/batch and focus search. **The Browse Continuity Rule.** Root-owned query, type, subject and visible limit survive real path/course/lesson entry and return. Saved custom micro lessons come from existing stores; browsing creates no search history, adaptive attempt, progress or completion. Native path outlines list actual module names and find related lessons. Path summaries derive actual module totals, including standard web topic metadata; custom web authored subtitles remain intact. Web retains its real custom path builder in a disclosure. Preserve the six incumbent navigation destinations and their existing web/native naming differences.

The [paired search study](.impeccable/mocks/browse/search-browse-v1.png), [exact prompt](.impeccable/mocks/browse/search-browse-v1.prompt.txt) and [provenance](.impeccable/mocks/browse/search-browse-v1.json) guide this continuation within compact Home; the prompt is also embedded in the PNG. This is not a locked reproduction specification and no generated bitmap ships in the results. The [scoped brief](.impeccable/surfaces/search-browse-uplift.md) and [handoff](docs/search-browse-uplift.md) record behavior and evidence.

The final [capture manifest](.impeccable/review/search-browse/capture-manifest.json) records 49 current frames: 21 web at 1440×1000, 390×844 and 320×844, and 28 actual iPhone/iPad Simulator portrait frames in light/dark and large/accessibility-extra-large text. All 12 final contact sheets and critical individual frames were opened by the build owner; the full reviewer opened all 49 manifest images individually. The [validation](.impeccable/review/search-browse/validation.json) records 65 focused tests (37 web, 24 native, 4 shared model), passing production/type checks, iOS Release build and Android export. Three complete browser journeys passed. Final native summaries each record Passed with one executed selected case on phone and tablet; a supplemental evidence-only phone recapture also passed one case after the reviewer requested a complete enlarged result row. Earlier incomplete native test-control attempts are excluded.

One web detector ran, recording nine advisories and no warnings; native received platform review. The [full finish review](.impeccable/review/search-browse/finish-review.md) identified one material defect: web search placeholder contrast. The scoped correction set the muted role and full opacity, followed by the same three complete browser journeys, 21 web captures and production build. Native remained unchanged. The [final verdict](.impeccable/review/search-browse/verdict.md) resolves the finding with disposition **ship**, scoped to that fix rather than a second whole-surface review. The pre-fix review remains historical evidence.

Evidence excludes physical devices, landscape, Android runtime, VoiceOver traversal and performance; accessibility-extra-large is not the largest OS category. The task-local exact-output compiler probe wrapper was reused without system compiler, project or shared-cache changes. One unrelated capstone timeout under concurrent builds passed the full 37-case rerun with a 10-second test budget. The task-owned capture host was stopped, isolated review simulators restored to light/large, and the latest Release installed/launched on the original phone without clearing app data. No commit or deployment is included.

Not canonized: the corrected low-contrast placeholder, earlier stacked goals placement, nested input focus outline and stale module subtitle are defects, not system rules. The study's illustrative device chrome and sample content do not establish runtime components. The complete incumbent DESIGN prefix and historical sidecar are preserved; scoped extensions and the documentation receipt live with this review.


### Notifications and reminders continuation (13 November 2026)

The approved compact Home/settings world extends to the local Inbox and Reminders editor on web and native. Built owners are `apps/web/src/notifications/NotificationsPage.tsx`, `notifications.css`, the shared web `settings.css`, `apps/mobile/src/notifications/NativeNotifications.tsx`, their hooks/storage adapters, app integrations and `packages/learning-model/src/reminders.ts`. The incumbent Home palette remains canonical: ivory canvas, warm reading surfaces, ink, quiet green-neutral copy, fine dividers, sage selection and teal actions. Native consumes `learning-theme.ts`, including device dark appearance; web retains its light palette. Selected filters and weekdays combine a sage surface, action-colored boundary and explicit selected/checked state. No global token source is added.

Fraunces carries the short Inbox and Reminders headings and supporting headings; body and controls remain Outfit on web and system type on native. Web page headings inherit 40px/1.2 at weight 600 with −0.02em tracking, reducing to 32px below 768px; supporting headings use 26px/1.25, body 17px/1.6 and metadata 15px/1.6. Native page headings use base 32/39 at weight 600, reducing to base 24/31 from font scale 1.3 before full OS scaling. Supporting headings remain 24/31; body/actions use 17/26 and metadata 15/23. Preserve whole words and normal wrapping. Live appearance and text-size changes preserve the mounted editor draft owner.

Use one focused column capped at 920px on web and 760pt on native, with 24px and 20pt main gaps respectively. Inbox entries are content-sized rows with a fine top rule, 24-unit top separation and 16-unit internal gaps. Date/read metadata and actions wrap. Full weekday names wrap across rows rather than becoming ambiguous initials. Keep flat tonal depth, 12-unit corners, 48-unit minimum filter/quiet targets and 52-unit primary actions/time fields. Native uses its platform switch; web uses semantic form controls. Web keyboard focus remains a 3px action-colored outline with a 3px offset. At 767px and below, web Save and Cancel stack. Native large text legitimately scrolls through the form and action details while the existing shell retains its safe-area and tablet rail ownership. Six global destinations remain; entry stays under Settings.

**The Explicit Reminder Rule.** Enablement, full weekdays and 24-hour device-local time are a draft until Save changes. Cancel or back discards unapplied changes. Validation requires at least one selected day when enabled and a valid time from 00:00 to 23:59. Saving starts the schedule at save time, displays the committed next date and reports success only after persistence succeeds. Default reminders are off; turning them off preserves inbox history. Preserve the visible delivery explanation beside the editor and inbox: reminders are in-app, collected on entry and while the inbox is mounted, including its 30-second check and focus/resume handling. No push, email, background delivery, lock-screen badge or permission service is promised.

**The Honest Inbox Rule.** All/Unread, counts, actual scheduled date and read state describe the stored reminder rows. Start a session enters the real learning owner (`/learn` on web and the current native session); Mark as read and Dismiss change only reminder state. Collect only the latest missed occurrence, never a backlog, retain at most 30 rows and keep the last-issued occurrence after dismissal so it does not reappear. The separate versioned reminder store preserves unreadable data instead of overwriting it. Failed writes retain visit-only state through route remount, display a storage warning and leave retry available. Inbox actions do not award progress, mastery or learning completion.

The [paired inbox/editor study](.impeccable/mocks/reminders/notifications-reminders-v1.png), [exact prompt](.impeccable/mocks/reminders/notifications-reminders-v1.prompt.txt) and [provenance](.impeccable/mocks/reminders/notifications-reminders-v1.json) guide this continuation within compact Home; the prompt is embedded in the PNG. This is guidance rather than a locked reproduction, and no generated bitmap ships. The [scoped brief](.impeccable/surfaces/notifications-reminders-uplift.md) and [handoff](docs/notifications-reminders-uplift.md) record implemented behavior and evidence.

The final [capture manifest](.impeccable/review/notifications-reminders/capture-manifest.json) records 63 PNGs: 33 web at 1440×1000, 390×844 and 320×844, and 30 portrait iPhone 17 Pro/iPad Pro 11 M5 iOS 26.5 Simulator frames in light/dark and large/accessibility-extra-large text. All PNGs decoded; the build owner and reviewer opened all 12 contact sheets and critical individual frames, including four supplemental enlarged-phone details. Scrolled states are labeled as details. The [validation](.impeccable/review/notifications-reminders/validation.json) records 75 passing focused tests (41 web, 28 native, 6 shared model), both type checks, web production build, iOS Release build and Android export. Three complete browser journeys and two latest native selected cases passed, with one actual executed case on each device and zero failures. Earlier incomplete test-control attempts are excluded; correcting a switch target and an enlarged-heading capture threshold required no production change.

One web source detector recorded three advisories and no warnings for incumbent boundary/type/radius choices; no native detector or repeat was run. The fresh full [finish review](.impeccable/review/notifications-reminders/finish-review.md) has disposition **ship**, with no material fixes. Evidence excludes physical devices, landscape, Android runtime, VoiceOver traversal and performance; accessibility-extra-large is not maximum OS text. The task-local exact-output compiler probe wrapper was reused without system compiler, project or shared-cache mutation. Only the new reminder fixture key was reset off on isolated review simulators; test apps were terminated and light/large restored. The task-owned capture host was stopped and the latest Release installed/launched on the original phone without clearing app data. No commit or deployment is included.

Not canonized: no scoped build defect becomes a system rule. The study's illustrative phone chrome, sample dates/content and composition do not establish runtime components; its enabled schedule does not override the default-off product state. This append preserves the complete incumbent DESIGN prefix and historical sidecar; scoped extensions and the documentation receipt live with this review.


### Help and support continuation (13 November 2026)

The approved compact Home/settings world extends to Help articles and the local support-report flow on web and native. Built owners are `apps/web/src/help/HelpPage.tsx`, `help.css`, the inherited web `settings.css`, `apps/mobile/src/help/NativeHelp.tsx`, their app integrations and `packages/learning-model/src/help.ts`. The incumbent palette remains canonical: ivory canvas, warm reading surfaces, ink, quiet green-neutral copy, fine dividers, sage selection and teal actions. Native consumes `learning-theme.ts`, including device dark appearance; web retains the light palette. Selected categories and topics combine explicit selected/checked state with the inherited tonal and action roles. No new global token source is added.

Fraunces carries short Help, Support and Review report titles and article/section headings; body and controls remain Outfit on web and system type on native. Web page headings inherit 40px/1.2 at weight 600 with −0.02em tracking, reducing to 32px below 768px; supporting headings use 26px/1.25, body 17px/1.6 and notes 15px/1.6. Native page headings use base 32/39 at weight 600, reducing to base 24/31 from font scale 1.3 before full OS scaling. Supporting headings remain 24/31, body/actions/labels use 17/26 and notes 15/23. Preserve whole words, normal wrapping and full native leaf-text scaling. The concise “Find an answer.” introduction leaves search visible in the enlarged phone first viewport. Theme and live text changes preserve the mounted Help owner.

Use a focused column capped at 920px on web and 760pt on native, with 24px and 20pt main gaps respectively. Search and field labels have a 12-unit rhythm; category choices wrap with 8-unit gaps. Article rows use fine top dividers, 22-unit vertical padding and 8-unit copy gaps; native rows retain a 76-unit minimum. Article sections use 24-unit top separation and 16-unit internal gaps. Keep flat tonal depth, 1-unit boundaries and 12-unit corners on search, filters, multiline fields, notices and primary actions. Quiet/filter/topic targets retain 48-unit minima and primary/search controls 52 units; content remains reachable by scrolling at enlarged type. Multiline fields have a 120px minimum on web and 140pt on native; the web review is a read-only textarea and native review is selectable live text. Web search has one 3px action-colored focus outline with a 3px offset; its nested input adds no second outline. Other web controls retain that visible focus treatment.

**The Answer Continuity Rule.** Search combines every query word with All, Learning or Your device, ignoring case and accents. Counts describe the matching set of six source-grounded articles; empty results offer Show all help and focus recovery. Article/back preserves query and category. Articles describe real Browse, Saved, Progress, Reminders, Motion and local-data behavior, with genuine destination actions. Native Saved instructions explain Progress → Saved, and the action opens Progress. Preserve the six incumbent global destinations and their platform differences.

**The Reviewed Report Rule.** Required description and optional expectation lead to an exact report preview before email, copy or share. The report contains topic, platform and entered words only; no learner-store read, automatic attachment or persistence is added. Keep the complete native report selectable and accessible as its dynamic text, with a separate visible label; an automation identifier must not replace spoken report content. Email opens a draft to the confirmed support address for review in the mail app. Web copy has selectable-text failure recovery; native sharing has cancellation and failure messages. Edit and Clear remain real actions. The draft survives Help subviews and native appearance/type changes; leaving Help discards it. No automatic sending, ticket creation or response guarantee is claimed.

The [paired Help/support study](.impeccable/mocks/help/help-support-v1.png), [exact prompt](.impeccable/mocks/help/help-support-v1.prompt.txt) and [provenance](.impeccable/mocks/help/help-support-v1.json) guide this continuation within compact Home; the prompt is embedded in the PNG. The user supplied `ben.ebsworth@gmail.com` after generation, superseding the study’s unavailable-contact copy. This is guidance rather than a locked reproduction, and no generated bitmap ships. The [scoped brief](.impeccable/surfaces/help-support-uplift.md) and [handoff](docs/help-support-uplift.md) record behavior and evidence.

The final [capture manifest](.impeccable/review/help-support/capture-manifest.json) records 76 current PNGs: 36 web at 1440×1000, 390×844 and 320×844, and 40 portrait iPhone 17 Pro/iPad Pro 11 M5 iOS 26.5 Simulator frames in light/dark and large/accessibility-extra-large text. The build owner opened all 14 initial contact sheets and critical individual frames, shortened the introduction on both platforms in one bounded correction and confirmed search visibility over the same matrix. Web search-320 is a scrolled detail; returned-320 supplies its top state. Overlapping native reading/form frames are details, and sharing frames are actual OS UI. The reviewer opened all 14 current contact sheets and 12 critical individual frames for the full review; corrected report frames were reopened for the targeted verdict.

The [validation](.impeccable/review/help-support/validation.json) records 81 passing focused cases (45 web, 32 native, 4 shared model), both type checks, web production, iOS Release and Android export. Three complete browser journeys passed. The latest phone/tablet accessibility summaries each record Passed, two actual executed selected cases and zero failures, for four final native cases. The initial incomplete tablet share-dismissal attempt is excluded; its test-control correction did not imply a production fix. Native unit tests, types, Release build, Android export and the same 40 native frames were refreshed after the report accessibility correction; web was unchanged.

One web source detector recorded three incumbent-value advisories and no warnings; no native detector or repeat ran. The original full [finish review](.impeccable/review/help-support/finish-review.md) has disposition ship. A subsequent targeted source-only [accessibility addendum](.impeccable/review/help-support/finish-review-accessibility-addendum.md) identified the native report’s spoken-label override. Removing that override while retaining selection, complete text and the visible label resolves the sole scored finding. The same reviewer’s [final verdict](.impeccable/review/help-support/verdict.md) records **ship** for that correction, not a new whole-surface review. [Native accessibility evidence](.impeccable/review/help-support/native/accessibility-evidence.json) records actual accessibility-tree report labels containing both entered fields on phone and tablet. Actual VoiceOver traversal remains unverified.

Email evidence checks the encoded recipient and complete report body plus mocked native handoff success/failure; no actual mail composer or delivery was tested and no report was sent. Web clipboard copy was read back, including denied-write recovery. Native OS sharing was opened and canceled without choosing an activity or recipient. Evidence excludes physical devices, landscape, Android runtime and performance; accessibility-extra-large is not maximum OS text. The task-local exact-output compiler probe workaround was reused without system compiler, project or shared-cache mutation. Cleanup stops the task-owned capture host, terminates isolated review apps and restores light/large; no data was seeded or cleared. The corrected latest Release is installed/launched on the original phone with user data preserved. No commit or deployment is included.

Not canonized: the earlier oversized introduction and generic native report spoken-label override are corrected defects, not inherited rules. The study’s illustrative device chrome, sample content, composition and superseded unavailable-contact wording do not establish runtime components. This append preserves the complete incumbent DESIGN prefix and historical sidecar; scoped extensions and the documentation receipt live with this review.


### Empty, loading and error continuation (13 November 2026)

#### Overview

The approved compact Home world extends to honest empty, loading and recovery states on web and native. Shared copy and platform primitives retain the learning context and offer a real next action. This is an Operate continuation, not a new identity or a locked reproduction. The built-in imagegen triptych guides the direction; existing bookmark artwork remains in genuine record empties and no new runtime bitmap is introduced.

Built owners are `packages/learning-model/src/screen-states.ts`, web `src/states/*` and native `src/states/*`, their app wrappers, Records, Browse, Help and Notifications integrations, web `adaptive/store.ts`, and native Motion/Profile preference reads. This continuation does not migrate every lesson or code widget. Local built-in learning remains usable; no new network timeout or full-screen offline flow is implied.

#### Colors

The incumbent ivory canvas, warm surface, ink, muted green-neutral copy, fine dividers, sage selection and teal action roles remain canonical. Web consumes the existing light tokens; native consumes semantic light/dark roles from `learning-theme.ts`. Notices use selection tone and ink rather than an ornamental warning-color takeover. No new global palette or token source is established.

#### Typography

Fraunces carries short state titles, Outfit carries web body/actions and system type carries native body/actions. Web state headings use 600 weight at 26px/1.3 with −0.02em tracking; the standalone recovery h1 uses 36px, reducing to 32px below 768px. Web explanations use 17px/1.6, actions 17px/1.5 and a 65ch explanation measure. Native state titles use base 24/31 at 600 weight, reducing to base 20/28 from font scale 1.3 before full OS scaling; body/actions use base 17/26. Native record page titles retain their separate enlarged base 24/32. Whole words and normal wrapping take priority over first-viewport density. The state owner is not keyed by appearance or text size.

#### Layout

State panels are full-width content sections with 24-unit vertical padding and a 20-unit main gap. Actions wrap, using a 12-unit gap on native and 12px by 24px on web. Native Progress/Saved tabs stack vertically from font scale 1.3, so Progress remains a whole word and selection survives live text changes. Enlarged content may scroll; the shell retains its existing safe-area and tablet-rail ownership. Standalone recovery centers a column capped at 680px on web and 760pt on native.

#### Elevation & Depth

Keep flat tonal depth and fine canonical dividers. State panels and loading rows start with a 1-unit rule. Placeholder bars are muted divider-colored geometry, not content or animated material. No new shadow vocabulary is added.

#### Shapes

Primary actions and tonal notices retain 12-unit corners; primary targets have a 52-unit minimum and quiet actions a 48-unit minimum. Content may grow with text. Primary padding is 14px by 20px on web and 14pt on native; notices use 16-unit padding and 8-unit gaps. Static placeholder rows use 20-unit vertical padding and a 10-unit internal gap. Their two bars are 78% and 44% wide, 12 and 10 units high, with functional 4-unit ends; this does not introduce a new control-radius rule.

#### Components

**The Honest State Rule.** Distinguish genuine absence, filtered zero results, an active asynchronous read, unavailable saved data, failed persistence and an unexpected render failure. Unknown records never become an empty shelf. Keep known records visible with a notice and Open Help. Preserve unreadable raw storage, keep unaffected keys usable and describe affected changes as visit-only. Do not offer a storage reset or promise that retry repairs a persistent fault.

**The Active Read Rule.** Show loading only while the actual asynchronous read is pending. Pair a labeled indeterminate status with three static, accessibility-hidden placeholder rows. Do not invent items, percentages, shimmer or an artificial delay. Each surface handles its asynchronous read/write errors; a render boundary covers unexpected rendering failures.

**The Recoverable Screen Rule.** Retain the ordinary six-destination shell for surface states. If rendering the shell or its provider fails, use the minimal recovery view with a real child-subtree remount, an unsaved-changes warning and a user-operated Email support action. Remounting does not clear saved learning. Keep the support address selectable on native; opening a draft never means a message was sent.

Empty records retain existing bookmark artwork and real Explore lessons or Start a session actions. Browse and Help filtered results reset to real content; Inbox distinguishes All-empty from Unread-zero and offers the appropriate reset or Choose reminders action. Loading uses a polite web status with `aria-busy`, or a labeled native indeterminate progressbar. Web error copy uses an alert; native notices expose alert/live-region semantics. Web focus uses the inherited 3px action-colored outline with a 3px offset. Primary hover darkens and quiet hover underlines.

Web storage protection is per key: unreadable raw data is not overwritten, malformed valid JSON is flagged, and genuine empty custom arrays remain valid. Other keys continue to persist. Failed removal describes visit-only state rather than disk success. Native partial records retain known practice and a working Open Help action; unavailable combined-store course counts/tracks are suppressed while the real outline action remains. Fatal recovery sits outside the preference provider, uses actual Fragment remounting and includes the user-supplied `ben.ebsworth@gmail.com` support address. Native safe-area fallback metrics also cover a first-root failure.

#### Do's and Don'ts

- **Do** preserve the state reason, known content and a real reachable next step.
- **Do** let native titles, tabs and actions reflow under full system scaling and semantic dark appearance.
- **Don't** turn unreadable data into absence, overwrite protected raw data, invent a reset action or claim successful persistence after a failed write.
- **Don't** ship review delays, fault switches, fake loading items or generated study pixels.

The [triptych study](.impeccable/mocks/states/empty-loading-error-v1.png), [exact prompt](.impeccable/mocks/states/empty-loading-error-v1.prompt.txt) and [provenance](.impeccable/mocks/states/empty-loading-error-v1.json) record built-in imagegen direction using the earlier Help study as identity reference. The exact prompt is also embedded in the PNG. Illustrative device chrome, sample composition and copy do not override implemented behavior. The [surface brief](.impeccable/surfaces/empty-loading-error-uplift.md) and [handoff](docs/empty-loading-error-uplift.md) record the scoped delivery.

The final [manifest](.impeccable/review/empty-loading-error/capture-manifest.json) records 84 captures: 42 web at 1440×1000, 390×844 and 320×844, and 42 portrait iPhone 17 Pro/iPad Pro 11 M5 iOS 26.5 Simulator frames in light/dark and large/accessibility-extra-large text. All 84 PNGs decoded and their hashes/dimensions matched. The build owner opened 17 initial contact sheets, made one correction batch (whole-word enlarged native record tabs and partial-record Help), then confirmed the same journeys plus one loading detail per device. Six affected native contact sheets and three critical originals were reopened. The independent [finish review](.impeccable/review/empty-loading-error/finish-review.md) opened all 17 contact sheets and 12 critical originals, with disposition **ship** and no material findings. Scrolled details are identified, not presented as complete first viewports.

The final [validation](.impeccable/review/empty-loading-error/validation.json) records 92 focused passing tests (53 web, 39 native), three complete web journeys and two final selected native cases, one per device with zero failures. Web production/types, native types, iOS Release and Android export passed. The initial native exact-title accessibility assertion failed because a row button includes metadata; its prefix-match correction was a test-control change and those initial attempts are excluded. One web source detector recorded four advisories and no warnings, with [disposition](.impeccable/review/empty-loading-error/detector-disposition.md); no native detector or repeat ran.

Hard-to-hold states use context-only Vite response overrides and a separate review-only native bundle using production components. These fixtures hold reads or inject a render fault without shipping a production delay/debug route or seeding/clearing real learning files. The fatal fixture releases its persistent fault when actual production retry runs; the recovery boundary and remount UI remain production code. The task-local exact-output compiler probe wrapper left the system compiler, project configuration and shared caches unchanged. Evidence excludes physical devices, landscape, Android runtime, actual VoiceOver traversal, performance, maximum OS text and actual mail composer/delivery. Accessibility-extra-large is not the OS maximum. Web mail URL and mocked native handoff success/failure were checked; no composer was activated and no message sent.

Cleanup removed the separate review bundle from both isolated simulators, restored light/large and stopped the task-owned host. The latest corrected normal Release was installed/launched on the original phone with learning data preserved; unrelated servers/processes were left alone. No commit or deployment is included.

Not canonized: the corrected broken-word native tabs and missing partial-record Help action are defects, not future rules. Study chrome/composition and task-only fixtures are not production components. This append preserves the exact 80,422-byte incumbent DESIGN prefix and historical global sidecar; existing historical duplication and sidecar limitations are unchanged. Scoped extensions and the hash receipt live with this review.


### Session completion and review continuation (13 November 2026)

#### Overview

The approved compact Home world extends through reflection, a factual completion record and Next steps on web and native. This Operate refinement follows the built-in imagegen triptych without establishing a new identity or locked reproduction. Existing growing-understanding artwork remains a small supporting element; no new runtime bitmap is introduced. Built owners are shared `session-review.ts`, web `SessionReview.tsx`/`session-review.css` and `AdaptiveLearning.tsx`, and native `NativeSessionReview.tsx`/`NativeMicroLearning.tsx`. MobileApp supplies the actual parent scroll reset.

#### Colors

Retain the incumbent ivory canvas, warm surface, ink, muted green-neutral copy, fine dividers, sage interaction tone and teal action roles. Web uses the existing light tokens; native uses semantic light/dark roles from `learning-theme.ts`. Failed-save notices use the shared tonal notice treatment. No new global palette or token source is added.

#### Typography

Short headings use Fraunces; body and actions use Outfit on web and system type on native. Web reflection/completion headings use 600 weight at 32px/1.25, reducing to 28px below 640px, with −0.02em tracking. The takeaway uses 22px/1.5; body uses 17px/1.6 with a 65ch measure. Native headings use base 30/38, reducing to 22/30 from font scale 1.3 before full system scaling; body uses 17/27. Choice titles use 18/27 at 600 weight on both platforms. Appearance and text changes preserve the mounted learning owner and actual scores.

#### Layout

Reflection and completion use a column capped at 760 units with 24-unit gaps. Takeaways have 24-unit vertical padding between fine rules. Reflection choices use full-width divided rows, 20-unit vertical padding, 16-unit horizontal gaps and an 88-unit minimum height; title/detail gaps are 4 units. Completion records use 24-unit vertical padding and 8-unit gaps. Supporting artwork is 180 by 100 units. Content grows and scrolls rather than shrinking text. Stage, completion and Next steps transitions reset the real native parent scroll owner. Preserve the six global destinations and established web/native navigation differences.

Next steps retains subject and duration selection, recommendation ordering and real row actions. On narrow web layouts, row status wraps beneath the content rather than squeezing the title; the final header wraps with a 16-unit gap and guidance appears once. Enlarged native actions remain reachable by scrolling; tablet portrait and landscape retain the incumbent shell.

#### Elevation & Depth

Keep flat tonal separation and canonical fine dividers. Reflection choices and records are open rows rather than stacked cards. No new shadow or material vocabulary is introduced.

#### Shapes

Inherited quiet controls retain 48-unit minimum targets and primary actions retain 52-unit minima with 12-unit corners. Reflection rows remain square and divided. Primary actions and notices grow naturally with wrapped text.

#### Components

**The Equal Reflection Rule.** Offer Still fuzzy, Getting there and I can explain it with equal treatment and no preselected or favored choice. Retain their existing confidence identifiers and supporting detail. Wrong or hinted checks remain guided practice; successful independent first attempts alone count as checks without help. Scheduling, XP and the committed completion guard remain unchanged.

**The Factual Record Rule.** Keep the actual lesson title, independent-check numerator/denominator, chosen confidence and scheduled date separate. Show the lasting-understanding caveat. The completion report is visit-local; underlying adaptive practice persistence is unchanged and no new cloud or historical report is implied. Next steps distinguishes New idea, Review ready and the actual scheduled review date instead of an ambiguous mastery percentage. Every row opens real practice; its native accessibility name includes title, status/date and reason.

**The Confirmed Save Rule.** Native displays Saving progress while the real write is pending, then saved or failed; stale callbacks cannot replace the latest outcome. Web reports the actual synchronous persistence result. Failed writes retain visit-only practice and never claim saved. Footer language does not imply disk success. The shared tonal notice remains readable within the same learning context.

Web reflection/completion keyboard focus uses an action-colored 3px outline with a 4px offset. Native retains full leaf-text scaling, semantic dark appearance and stable learning state; explicit enlarged action details demonstrate scroll reachability without presenting them as first viewports.

#### Do's and Don'ts

- **Do** preserve equal choices, actual check counts, chosen confidence, scheduled dates and honest save outcomes.
- **Do** preserve real recommendation actions, native status/date/reason accessibility names and natural enlarged-text scrolling.
- **Don't** infer lasting understanding from a practice count or turn illustrative study dates into learner data.
- **Don't** ship review fixtures, generated study pixels or a false persistence claim.

The [triptych](.impeccable/mocks/session-review/session-completion-review-v1.png), [exact prompt](.impeccable/mocks/session-review/session-completion-review-v1.prompt.txt) and [provenance](.impeccable/mocks/session-review/session-completion-review-v1.json) record built-in imagegen direction using the approved compact Home study as identity reference. The exact prompt is also embedded in the PNG. Illustrative dates, counts and chrome do not establish runtime truth. The [surface brief](.impeccable/surfaces/session-completion-review-uplift.md) and [handoff](docs/session-completion-review-uplift.md) record delivery.

The final [manifest](.impeccable/review/session-completion-review/capture-manifest.json) and [validation](.impeccable/review/session-completion-review/validation.json) record 50 decoded final PNGs: 21 web at 1440×1000, 390×844 and 320×844, and 29 iOS Simulator frames across portrait iPhone 17 Pro and portrait/landscape iPad Pro 11 M5, both on iOS 26.5. Light, dark and large/accessibility-extra-large text are covered, including live changes with retained scores. Twelve contact sheets cover the matrix. Raw landscape PNGs retain device orientation; contact previews normalize orientation for reading.

The main owner opened all 12 initial sheets, made one material correction batch (web duplicate guidance/header spacing and native failed-save tonal notice), then confirmed the same matrix by opening four changed web originals, two native error originals and one tablet contact sheet. The independent [finish review](.impeccable/review/session-completion-review/finish-review.md) records **ship**, no material fixes, and inspection of all final contacts and critical originals. Final evidence supersedes incomplete earlier attempts.

Validation records 89 passing focused tests (47 web, 31 native, 11 shared model), both type checks, web production, normal iOS Release and Android export. Three full web journeys and two final selected native cases passed, one executed case per device with zero failures. Earlier fixture imports resolving old distribution output, static accessibility-label assumptions and generic iOS hit-target controls were corrected in the harness; those failed attempts are excluded, not production fixes. The source detector returned an empty result after a corrected JSON invocation. Its initial unsupported output flag/path warning produced no saved JSON: two invocations are honestly recorded in the [disposition](.impeccable/review/session-completion-review/detector-disposition.md), with no native or further scan.

Review-only web storage inputs and a separate native bundle use production components and actual learner actions. A cloned authored lesson ID selects the standard choice game; actual match/order games remain. Due mode uses real model scheduling from the prior day and failed native writes reject the real promise. No real learner files were seeded or cleared. The normal bundle excludes fixtures. The task-local exact-output compiler workaround left system/project configuration and shared caches unchanged.

Cleanup removed the separate review apps, stopped the task-owned capture host and restored isolated simulators to light/large/portrait. The latest normal Release was installed/launched on the original phone with data preserved. The local Vite preview remains available; unrelated services and dirty work were preserved. No messages, commit or deployment are included. Evidence excludes physical devices, Android runtime, actual VoiceOver/spoken traversal, maximum OS text and performance; accessibility-extra-large is not the OS maximum. The support email is unchanged and outside this continuation.

Not canonized: corrected duplicate guidance, inherited header spacing and inconsistent failed-save notice are defects, not future rules. Study chrome/counts/dates, task-only fixtures, malformed detector flags and harness failures are not production design conventions. This append preserves the exact 90,472-byte incumbent DESIGN prefix and historical global sidecar; scoped extensions and the documentation receipt live with this review.


# Achievements and milestones continuation — November 2026

## Overview

**Creative North Star: "Pinned compact Home continuation"**

The pinned compact Home world continues into a quiet achievements list and criterion detail within Progress on web and native. This local Operate extension keeps the existing six destinations. The built-in imagegen study guides hierarchy and tone; its alternate navigation and illustrative counts do not establish runtime truth. No new runtime bitmap ships.

Built owners are shared `packages/learning-model/src/achievements.ts`, web `AchievementsPage.tsx`/`achievements.css`, and native `NativeAchievements.tsx`. Existing Progress, adaptive storage and shell owners provide entry, data health and navigation. This scope adds no global token source or new identity.

## Colors

Use the inherited ivory field, light surface, dark ink, muted text, sage selection, teal action and canonical divider roles. Native inherits semantic light/dark roles. Selected filters use action-colored borders and text on the selection tone; earned and pending states both retain legible status words and outlined icons. The factual progress track uses the divider role and action fill.

## Typography

Short Fraunces headings retain the established display voice; body text is Outfit on web and system text on native. Web page headings are (600, 34px/1.25), becoming (30px) below (640px); section and row headings are (24px/1.35), becoming (22px). Body text remains (17px/1.6), with explanatory lines limited to (65ch).

Native titles use a regular base of (32/40). At font scale (1.3) and above, narrow layouts below (600) use (18/26) and wider layouts use (24/32), before full system scaling; this keeps the heading whole on the enlarged phone. Native section/row headings use (24/32), or (20/28) at enlarged scale. Body bases remain (17/27). Natural wrapping and scrolling carry enlargement rather than truncated fixed-height rows.

## Layout

The reading column is at most (900px/units). List rows use fine top/bottom rules, a (96px/unit) minimum and (24px/unit) vertical padding; their height grows with content. Filters wrap with (8px/unit) gaps. Detail separates status, factual measure, How it counts, actual recorded activity, caveat and action. Web primary actions fill the narrow column below (640px); native actions remain reachable in the parent scroll view.

## Elevation & Depth

This continuation stays flat. Fine rules establish sections, tonal selection identifies filters and the linear measure expresses actual progress. It introduces no shadow, trophy material, decorative texture or celebration motion.

## Shapes

Quiet controls retain (12px/unit) corners and a (48px/unit) minimum; primary actions retain (52px/unit). The factual progress track is (8px/unit) high with (4px/unit) corners. Status outlines remain supporting symbols beside text, not bitmap badges.

## Components

**The Recorded Activity Rule.** Derive all six milestones from current device-local adaptive practice records. Keep reached status, capped threshold progress and actual uncapped recorded activity distinct. State that these milestones record activity, not lasting understanding; do not infer mastery, an earned date or a separate award history.

**The Retained Context Rule.** Keep All, Earned and Next explicit, with status words beside outlined icons. Web filters belong to the URL; native filters stay with the stable local screen owner through detail/back and appearance or text changes. Reset the actual parent scroll position for native leaf transitions without remounting that owner.

**The Unknown Record Rule.** Treat unreadable activity as unavailable, preserve its raw stored value and offer Help. Suppress milestone counts instead of presenting an empty record. Native pending reads use the existing labeled loading state; no artificial production delay or destructive reset is introduced.

The six thresholds are one attempted idea, one finished micro session, five distinct attempted ideas, one idea practiced at least twice, three distinct valid calendar learning days and five finished micro sessions. Repeat practice may happen on the same day; learning days need not be consecutive. A recorded attempt does not require a correct answer. Existing adaptive storage remains the owner; there is no separate award key, cloud sync or earned timestamp.

Web `/achievements` and `/achievements/:id` retain Progress selection. Native opens a local Progress child. Reached detail opens View practice in Progress; pending detail opens Choose an idea in Learn. Empty Earned and exhausted Next filters offer real Learn and reset actions. A missing web detail offers recovery to the list. Course lesson completions and feed scrolling are explicitly outside this micro-practice scope.

The shared activity health gate checks record shape and valid calendar dates before existing owners normalize data. Web marks unreadable activity and keeps affected writes visit-only; native retains readable parsed parts, sets its recovery notice and refuses overwrite. Legacy version-one records missing activity fields remain conservatively unavailable and preserved; no migration is claimed.

## Do's and Don'ts

### Do:
- **Do** preserve factual criteria, capped progress, uncapped recorded activity and working practice actions.
- **Do** let rows wrap naturally, retain visible status words and keep full native text scaling.

### Don't:
- **Don’t** substitute demonstration XP, streaks, bookmarks, course completions or feed viewing for micro practice.
- **Don’t** turn study counts, generated navigation, review fixtures or harness failures into production conventions.

The [imagegen study](.impeccable/mocks/achievements/achievements-milestones-v1.png), [exact embedded/adjacent prompt](.impeccable/mocks/achievements/achievements-milestones-v1.prompt.txt) and [provenance](.impeccable/mocks/achievements/achievements-milestones-v1.json) record direction within the incumbent world. The [surface brief](.impeccable/surfaces/achievements-milestones-uplift.md) and [handoff](docs/achievements-milestones-uplift.md) record the outcome.

Final [validation](.impeccable/review/achievements-milestones/validation.json) records 102 focused passing tests (49 web, 39 native, 14 model), both type checks, web production, normal iOS Release and Android export. The [manifest](.impeccable/review/achievements-milestones/capture-manifest.json) records 72 final captures: 36 web across 1440×1000, 390×844 and 320×844, and 36 iOS Simulator captures across phone portrait and tablet portrait/landscape. Native evidence includes light/dark and large/accessibility-extra-large text with retained filters and reachable actions. Raw landscape orientation is retained; contact previews normalize orientation for reading.

Each of three complete web journeys starts without seeded practice and completes the canonical three-game binary session and confidence choice, then reaches Progress and 2 of 6 milestones. Two selected native cases passed, one per device with zero failures. Their isolated authored binary lesson clone selects the standard choice game; actual choice/match/order/confidence actions produce 2 of 6, without a precomputed milestone result. Other fixture states use model-generated records and a separate review bundle/config. No real learner files were seeded or cleared; normal bundles exclude review controls.

The main owner inspected all 13 contact sheets and four critical originals in one batch, found no material visual issue and needed no correction/confirmation batch. The independent [finish review](.impeccable/review/achievements-milestones/finish-review.md) records **ship**, no material fixes. One web source detector returned []; no native or repeat scan ran. The midnight-sensitive model test was corrected to local same-day timestamps. Optional native scroll callbacks stopped scheduling unused teardown timers; a test-only typing flag and mobile capture selectors were corrected. Earlier incomplete capture attempts are excluded.

Cleanup stopped the task-owned host, removed the separate review app from both isolated simulators and restored light/large/portrait. The latest normal Release was installed/launched on the original phone with data preserved. Existing Vite preview, unrelated services and dirty work remain. The task-local exact-output compiler wrapper did not alter system/project configuration or shared caches. No commit or deployment is included.

Evidence excludes physical devices, Android runtime, VoiceOver, maximum OS text and performance; accessibility-extra-large is not maximum text. Not canonized: illustrative study counts/chrome, fixture records and harness corrections do not define future interfaces. No craft-floor defect was identified in the scoped finish review. This append preserves the exact 99,795-byte incumbent DESIGN prefix and historical global sidecar; scoped extensions and receipt remain with this review.


# Daily goals and streaks continuation — November 2026

## Overview

**Creative North Star: "Pinned compact Home continuation"**

The pinned compact Home world continues into Daily goals, Choose a goal and Learning streak within Progress on web and native. Existing navigation, flat materials and readable learning records remain authoritative. The imagegen triptych guides hierarchy and tone; its example counts and chrome do not establish runtime behavior.

This local Progress extension adds no global token source, navigation destination or runtime raster. Built owners are the shared [daily-goals model](packages/learning-model/src/daily-goals.ts), [web goals](apps/web/src/goals/DailyGoalsPage.tsx) and [native goals](apps/mobile/src/goals/NativeDailyGoals.tsx).

## Colors

Retain the inherited ivory field, light surface, dark ink, muted copy, sage selection and teal actions. Native uses existing semantic light/dark roles. Goal selection is tonal; practiced dates use action color plus explicit status words and outlined icons. The linear measure uses divider ground and action fill.

## Typography

Short Fraunces headings pair with Outfit web and system native body. Web inherits headings (600, 34px/1.25), becoming (30px) below (640px); section headings are (24px/1.35), becoming (22px). Body remains (17px/1.6), with explanatory copy limited to (65ch). Native title bases are (32/40), or (22/30) at font scale (1.3) and above; section bases are (24/32), or (20/28). Full system scaling still applies. Body bases remain (17/27).

## Layout

Keep the reading column within (900px/units). Goal summary rows have an (80px/unit) minimum and (22px/unit) vertical padding; radio rows have a (64px/unit) minimum. Seven readable date/status rows adapt the study’s compact strip for narrow widths and full native scaling. Web rows stack at (480px) and below. Native actions grow with text inside the existing parent scroll view.

## Elevation & Depth

Fine rules separate open sections. Tonal radio selection and factual progress carry state without new shadows, texture or celebration motion. Existing motion preferences remain intact.

## Shapes

Inherited quiet actions retain a (48px/unit) minimum. Primary actions use (52px/unit) minima and (12px/unit) corners. The progress track is (8px/unit) high with (4px/unit) corners. Radio and date rows remain divided, with natural height.

## Components

**The Factual Practice Rule.** Keep the uncapped recorded count separate from capped goal progress and explicit reached/open status. Count a practice after the actual checks and confidence choice; repeats count. Older date-only records retain minimum counts, including after repeats. Unreadable activity remains unavailable with its raw storage preserved and Help available.

**The Deliberate Goal Rule.** Treat 1, 2 and 4 practices as an unsaved radio draft until Save goal. Back cancels the draft. Report confirmed saving separately from a goal that applies only for this visit. Goal changes preserve motion preferences, and Motion saves preserve the current goal.

**The Calendar Record Rule.** A learning day needs one practice, independently of the selected target. Yesterday’s streak remains active while today is available; future dates are ignored and a gap starts a new streak. State that longest covers up to 365 retained learning dates. Refresh the local day on a 30-second interval and focus/foreground without replacing the editor owner.

Web `/goals`, `/goals/edit` and `/goals/streak` retain Progress selection and browser history. Native Progress owns the child screens without a new destination. Choose an idea opens real Learn practice. Loading and unavailable states use existing components; course completions and feed scrolling remain separate.

## Do's and Don'ts

### Do:

- **Do** keep full native text scaling, naturally growing rows and reachable actions.
- **Do** show actual dates, status words, counting criteria and confirmed or visit-only save feedback.

### Don't:

- **Don’t** infer historical targets, elapsed minutes, mastery, rewards, earned history or synchronization.
- **Don’t** turn illustrative study data, review fixtures or corrected defects into interface rules.

The built-in [imagegen study](.impeccable/mocks/daily-goals/daily-goals-streaks-v1.png), [exact embedded/adjacent prompt](.impeccable/mocks/daily-goals/daily-goals-streaks-v1.prompt.txt) and [provenance](.impeccable/mocks/daily-goals/daily-goals-streaks-v1.json) record guidance within the inherited world, rather than a locked reproduction comp. The [surface outcome](.impeccable/surfaces/daily-goals-streaks-uplift.md) and [handoff](docs/daily-goals-streaks-uplift.md) record delivery.

Final [validation](.impeccable/review/daily-goals-streaks/validation.json) records 123 focused passing tests, completed builds/types, 69 final captures and 13 contact sheets. The independent [full visual review](.impeccable/review/daily-goals-streaks/finish-review.md) returned ship with no material fixes; the separate [compatibility verdict](.impeccable/review/daily-goals-streaks/compatibility-verdict.md) returned ship for preserving the goal during Motion save. Native preference fixtures establish visit memory, not filesystem persistence. iOS Simulator is the native runtime evidence; Android is export-only.

Not canonized: illustrative study counts/chrome, fixture state and the corrected preference-dropping behavior are not future rules. This append preserves the exact 108,790-byte DESIGN prefix and historical global sidecar; the scoped extensions and receipt live with this review.


# Learning calendar and activity history continuation — November 2026

## Overview

**Creative North Star: "Pinned compact Home continuation"**

The pinned compact Home world continues into a learning calendar, chronological history and factual day record within Progress on web and native. Existing six-destination navigation remains authoritative. Built-in imagegen guides hierarchy and tone; generated counts, future checks and alternate chrome do not establish runtime truth.

This local Progress extension introduces no global token source or runtime raster. Built owners are the shared [activity calendar](packages/learning-model/src/activity-calendar.ts), [web activity](apps/web/src/activity/ActivityPage.tsx) and [native activity](apps/mobile/src/activity/NativeActivity.tsx), with existing record owners supplying data health and parent navigation.

## Colors

Retain the inherited ivory field, surface, dark ink, muted copy, sage selection, teal action and fine divider roles. Native uses semantic light/dark roles. Practiced dates combine selection tone and outlined status; today has an action-colored boundary. State remains available in text and full-date accessibility names.

## Typography

Short Fraunces headings pair with Outfit web and system native body. Web inherits page headings (600, 34px/1.25), becoming (30px) below (640px), section headings (24px/1.35), becoming (22px), and body (17px/1.6). Native title bases are (32/40), or (22/30) at font scale (1.3) and above; section bases are (24/32), or (20/28). Body bases are (17/27). Full native system scaling applies; dates and rows grow naturally.

## Layout

The reading column stays within (900px/units); the calendar within (420px/units). Monday-first seven-column dates retain at least (48px/units) of available width per target, with (56px/units) minimum cell height. Below (336px/units) available width, or at native font scale (1.3) and above, use full-width dated rows instead. These rows have a (64px/unit) minimum and (16px/unit) vertical padding. History rows use an (80px/unit) minimum and (24px/unit) vertical padding. Calendar/History tabs stack at enlarged native scaling; filters wrap with (8px/unit) gaps.

## Elevation & Depth

This surface stays flat. Fine rules divide history and counting explanations; tonal selection and outlined status carry state. No shadow, texture, celebration motion or generated illustration is added.

## Shapes

Quiet controls retain (48px/unit) minima and (12px/unit) corners; primary actions retain a (52px/unit) minimum. Calendar/History tabs use the inherited selection field with (12px/unit) outer and (9px/unit) inner corners. Date controls retain (12px/unit) corners. Long copy grows the control rather than clipping it.

## Components

**The Daily Aggregate Rule.** Use existing device-local adaptive dates and daily totals. A practice follows the actual checks and confidence choice; repeats count. Preserve exact totals and legacy minimums. State that individual lessons and session times are unavailable; do not infer a timeline or add an event log.

**The Retained Context Rule.** Keep Calendar/History, selected month, All recorded/Selected month and expanded history with the screen owner through day detail and back. Native appearance and type changes retain that context. Current month returns to the local current month.

**The Honest Date Rule.** Use Monday-first weeks and full-date action names. Future dates are unavailable and never practiced. Distinguish no retained practice, legacy minimums, unreadable activity and native pending reads. Preserve unreadable data and offer Help.

Web `/activity`, `/activity/history` and `/activity/day/:date` keep Progress selected; native uses a stable Progress child owner. History orders retained valid dates newest first, initially shows (20) and adds (20) with Show more days. Choose an idea opens Learn, View daily goals opens the real goals owner and Open Help opens recovery guidance. Invalid or future day links offer calendar recovery without inventing zero activity.

Calendar bounds include the current and preceding (11) months and extend to older retained activity. Navigation stops at the local current month. A (30-second) interval and focus/foreground refresh local dates while preserving a browsed month. Counts say recorded learning days; up to (365) learning dates are retained on this device and older activity can be outside the record. This scope adds no persistence schema, storage key or sync claim.

## Do's and Don'ts

### Do:

- **Do** let full dates and enlarged native text wrap naturally, with actions reachable in the parent scroll view.
- **Do** label totals as recorded learning days and disclose the up-to-365 retained-date limit.

### Don't:

- **Don’t** infer historical targets, session duration, lesson lists, mastery, XP or device synchronization.
- **Don’t** treat study data, review fixtures, corrected defects or capture controls as production conventions.

The built-in [study](.impeccable/mocks/learning-calendar/learning-calendar-history-v1.png), [exact embedded/adjacent prompt](.impeccable/mocks/learning-calendar/learning-calendar-history-v1.prompt.txt) and [provenance](.impeccable/mocks/learning-calendar/learning-calendar-history-v1.json) record guidance in the inherited world. The [surface outcome](.impeccable/surfaces/learning-calendar-history-uplift.md) and [handoff](docs/learning-calendar-history-uplift.md) describe delivery.

Final [validation](.impeccable/review/learning-calendar-history/validation.json) records (111) focused passing tests: (48) web, (37) native and (26) model, plus successful web production/types, native types, iOS Release and Android export. The [capture manifest](.impeccable/review/learning-calendar-history/capture-manifest.json) records (82) decoded, dimensioned and hashed final PNGs across (17) contact sheets: (42) web at three widths and (40) actual iOS Simulator phone/tablet frames. Native evidence includes light/dark, large/accessibility-extra-large and tablet portrait/landscape, with the dated-list adaptation at enlarged scaling. Three actual unseeded web sessions and two final native cases pass, one native case per device with zero failures.

The independent [finish review](.impeccable/review/learning-calendar-history/finish-review.md) returned **ship**, with no material fixes remaining. Native seven-column alignment was corrected and confirmed. Final passing-case evidence excludes incomplete test-control attempts; the final phone log is [phone-confirm-control.log](.impeccable/review/learning-calendar-history/logs/phone-confirm-control.log). One web source detector returned `[]`; no native or repeated detector ran.

Review apps and the task-owned host were removed, isolated simulators restored to light/large/portrait, and the latest normal Release installed/launched on the original phone with learner data preserved. Existing local preview and unrelated work remain. Evidence is iOS Simulator only; Android is export-only. No physical-device, VoiceOver, maximum-text or performance claim, commit or deployment is included.

Not canonized: the corrected native date alignment, illustrative study checks/counts/chrome, review inputs and capture-control failures are not future design rules. This append preserves the exact (114,402-byte) prior DESIGN prefix and historical global sidecar; [scoped extensions](.impeccable/review/learning-calendar-history/design-scoped.json) and [receipt](.impeccable/review/learning-calendar-history/documenter-receipt.md) remain with this review.


# Learning insights and statistics continuation — November 2026

## Overview

**Creative North Star: "Pinned compact Home continuation"**

Learning insights, Statistics and definition detail extend the existing Progress utilities on web and native. Keep the compact ivory/sage/teal world, short editorial headings and open factual rows. This is a local continuation, with no new global tokens, navigation destination or runtime raster. The existing six destinations remain authoritative.

The built [shared model](packages/learning-model/src/learning-insights.ts), [web owner](apps/web/src/insights/InsightsPage.tsx), [web styles](apps/web/src/insights/insights.css) and [native owner](apps/mobile/src/insights/NativeInsights.tsx) establish these scoped rules. The [handoff](docs/learning-insights-statistics-uplift.md) carries counting definitions and evidence links.

## Colors

Use inherited warm ivory ground and surface, dark ink, muted explanations, sage selection, teal actions and fine dividers. Native uses the existing semantic light/dark roles. Active tabs combine filled action color and contrasting text; selected periods combine selection tone and action boundary. Counts and selected state remain readable independently of color.

## Typography

Short Fraunces headings pair with Outfit web and system native body. Web inherits page headings (600, 34px/1.25), becoming (30px) below (640px), and section headings (24px/1.35), becoming (22px). Body is (17px/1.6); controls and numeric row labels use (17px/1.5). Statistics row titles use the body family at (600). Numeric web values use tabular figures.

Native title bases are (32/40), or (22/30) at font scale (1.3) and above; section bases are (24/32), or (20/28). Body bases are (17/27). Full native system scaling still applies to these bases. Large text increases height and wraps; it is never capped to preserve the chart composition.

## Layout

Keep a single reading column within (900px/units), with dated bars within (640px/units). Fine-divided statistics rows have an (80px/unit) minimum and (24px/unit) vertical padding. Bar rows have (16px/unit) vertical padding; section breaks use (24px/unit) top padding. Tabs retain a (480px/unit) maximum. Below (381px) web statistic values move below their labels and chart labels can wrap. At native font scale (1.3) and above, tabs and chart date/count labels stack. Parent scrolling keeps long definitions and actions reachable.

## Elevation & Depth

This utility remains flat. Fine dividers, tonal selection and explicit text carry structure and state. The built surface adds no shadow, texture, decorative chart image or celebratory motion.

## Shapes

Quiet controls retain (12px/unit) corners and (48px/unit) minimum targets; primary actions retain a (52px/unit) minimum. Tab interiors use (9px/unit) corners within a (12px/unit) selection field. Proportional bars use an (8px/unit) track and (4px/unit) corners. Controls grow with their content.

## Components

**The Labelled Comparison Rule.** Last 7/30 days includes today and shows its explicit date span. Seven days has seven daily rows; thirty days has five contiguous blocks of up to seven dates, with each boundary labelled. Each row exposes its numeric exact/minimum count. Bar fill is count divided by the largest displayed count, or zero when all counts are zero; it is never daily-goal progress.

**The Record Scope Rule.** Date-period totals and six whole-record statistics are different scopes. Practices follow actual idea checks and a confidence choice; repeats count. Whole-record practices use the larger of saved idea counters and retained-date minimums. They remain a lower bound when daily totals are incomplete or counters cannot cover that minimum. Preserve the explicit “At least” qualifier wherever required. Definitions explain criteria and coverage before offering real next actions.

**The Retained Range Rule.** Keep view, 7/30 range and definition context with the stable screen owner through detail/back and native appearance/type changes. Web URLs carry the range; native state belongs to the stable Progress child. A (30-second) interval and focus/foreground refresh the local date without replacing the owner.

The six statistics describe recorded practices, ideas with practice records, ideas practiced again, finished micro sessions, retained learning days and available reviews. Available reviews deduplicate currently available library IDs; review suggestions do not measure understanding. Retained valid dates exclude future dates and cover up to (365) learning dates. Saved counters and dates can cover different periods. Course completion and feed viewing remain separate.

Learn, Progress/review, activity History and Help actions open their real owners. Native activity accepts an optional History initial view; ordinary calendar entry still opens Calendar. No render change to the existing seven-column calendar is prescribed. Invalid metric links recover to Statistics with range intact. Keep no records, no practice in the selected period, unreadable records and real native pending reads distinct; unreadable records suppress figures and offer Help instead of becoming zero.

## Do's and Don'ts

### Do:

- **Do** preserve explicit dates, numeric proportions, minimum qualifiers and whole-record coverage explanations.
- **Do** let narrow labels, enlarged native text and action copy wrap at natural height.
- **Do** keep range context stable and actions connected to existing destinations.

### Don't:

- **Don’t** infer mastery, accuracy, elapsed minutes, improvement, efficacy or cross-device synchronization from saved counts.
- **Don’t** add an event log, persistence schema or preference mutation to support this presentation.
- **Don’t** promote generated values/chrome/bar lengths, isolated review inputs or capture failures into design rules.

The built-in [image direction](.impeccable/mocks/learning-insights/learning-insights-statistics-v1.png), [exact prompt](.impeccable/mocks/learning-insights/learning-insights-statistics-v1.prompt.txt) and [provenance](.impeccable/mocks/learning-insights/learning-insights-statistics-v1.json) are guidance in the [pinned compact world](.impeccable/mocks/today/compact-session-v1.png), not a locked reproduction comp. Every runtime count and proportion comes from records.

Final [validation](.impeccable/review/learning-insights-statistics/validation.json) records (112) focused passing tests: (27) model, (48) web and (37) native; both typechecks, web production, iOS Release and Android export passed. Three web journeys at (1440/390/320px) and two iOS Simulator phone/tablet journeys passed, including actual practice completion. The [manifest](.impeccable/review/learning-insights-statistics/capture-manifest.json) covers (77) decoded, dimensioned and hashed PNGs across (16) final contact sheets: (39) web and (38) native. Native evidence includes dark/accessibility-extra-large and tablet landscape. The independent full [finish review](.impeccable/review/learning-insights-statistics/finish-review.md) returned **ship**, with no material fixes. One focused native chart evidence recapture closed the remaining capture gap; production was unchanged. One web detector had no findings; no native or repeat detector ran.

Main-owned cleanup removed isolated review apps and stopped the task host, restored light/large/portrait, and installed/launched the latest normal Release on the original phone with learner data preserved. Existing preview and unrelated work remain. Evidence supports web and iOS Simulator; Android is export-only. No physical-device, VoiceOver, maximum-text or performance claim, commit or deployment is included.

Not canonized: illustrative study rendering/data, review fixtures and capture-control failures. This continuation preserves the exact (121,989-byte) prior DESIGN prefix and historical global sidecar; [scoped extensions](.impeccable/review/learning-insights-statistics/design-scoped.json) and [receipt](.impeccable/review/learning-insights-statistics/documenter-receipt.md) record the bounded update.


# Study plans and learning recommendations continuation — November 2026

## Overview

**Creative North Star: "Pinned compact Home continuation"**

Study plan, Recommendations and Why this idea detail extend the existing Progress utilities on web and native. Preserve the compact Home world and existing six destinations. This is an append-only local continuation; it introduces no global token replacement. [Shared model](packages/learning-model/src/study-plans.ts), [web owner](apps/web/src/plans/StudyPlansPage.tsx), [web styles](apps/web/src/plans/plans.css) and [native owner](apps/mobile/src/plans/NativeStudyPlans.tsx) are the built authority. [Delivery notes](docs/study-plans-recommendations-uplift.md) hold the full behavior and evidence boundary.

## Colors

Retain inherited ivory ground, warm surface, ink, muted explanations, sage selections, teal actions and fine dividers. Native uses semantic light/dark roles. Active tabs use action fill and contrasting text; budget choices pair selection tone with an action boundary and explicit selected state.

## Typography

Use short Fraunces page/section headings with Outfit web and system native body. Idea-row titles use the body family at (600, 20px/1.4 web; 20/28 native). Native page bases are (32/40), or (22/30) at font scale (1.3) and above; section bases are (24/32), or (20/28). Body bases are (17/27). Full system scaling remains active through the existing LearningText component, including fresh measurement on live type changes. Text and action labels wrap at natural height.

## Layout

Keep an open reading column, paired view controls, labelled budget/subject choices, one primary Start before the ordered preview and fine-divided rows. Tabs and subject controls have a (520px/unit) maximum; rows use (24px/unit) vertical padding and a (16px/unit) gap. Web tabs stack below (381px); native tabs stack at font scale (1.3) and above. Budgets wrap. The native subject chooser filters text and shows up to (20) matches with guidance to narrow larger results. Keep the current subject visible. Parent scrolling keeps detail and actions reachable.

## Elevation & Depth

Flat utility surfaces use fine dividers and tonal state. This continuation adds no shadows, texture, ornamental image or entrance choreography.

## Shapes

Retain rounded quiet controls (12px/unit), tab interiors (9px/unit), quiet targets of at least (48px/unit) and primary targets of at least (52px/unit). These are minimum heights; content can grow.

## Components

**The Exact Preview Rule.** Budgets of (2/5/10 estimated minutes) prepare up to (1/2/4 available ideas). Explain that time is a guide. Genuine sequence numbers show the exact order handed to actual practice; resolve deduplicated available library IDs, capped at four. Choices, preview and Start do not record practice. Existing checks and confidence choices do.

**The Factual Recommendation Rule.** Both platforms share due reviews first by earlier saved due date, then new ideas in library order, then least-recently practiced ideas, with library-order ties. A user-chosen first idea is explicitly disclosed; remaining ideas keep ordinary recommendation order. Detail explains due/new/practiced status, saved integer attempts and any suggested date without inferring understanding.

**The Retained Plan Context Rule.** Web URLs and the stable native screen owner retain view, budget, subject, first idea, expanded list and detail/back context. Native return from actual practice restores its originating choices; ordinary navigation clears the queue. A (30-second) refresh and focus/foreground updates preserve choices. Keep pending native reads, unreadable records, missing subject/idea/first choice and empty available libraries distinct. Preserve unreadable data, suppress unsupported figures and provide real Learn/Help recovery.

## Do's and Don'ts

### Do:

- **Do** preserve factual explanations, explicit selected state and exact preview-to-practice order.
- **Do** use semantic native dark roles, full LearningText scaling and natural wrapping for narrow and enlarged layouts.
- **Do** retain visit context through detail/back and actual practice return.

### Don't:

- **Don't** turn a next-session preview into a saved weekly plan, deadline, reminder or preference mutation.
- **Don't** add persistence/schema/event-log requirements or imply mastery, accuracy, measured minutes, efficacy or synchronization.
- **Don't** promote illustrative study values/chrome, fixtures, capture controls or corrected defects into design rules.

The [built-in direction study](.impeccable/mocks/study-plans/study-plans-recommendations-v1.png), [exact prompt](.impeccable/mocks/study-plans/study-plans-recommendations-v1.prompt.txt) and [provenance](.impeccable/mocks/study-plans/study-plans-recommendations-v1.json) guide this inherited [compact Home world](.impeccable/mocks/today/compact-session-v1.png). Generated data/chrome are illustrative; the image is neither a runtime asset nor a locked reproduction comp.

Final [validation](.impeccable/review/study-plans-recommendations/validation.json) records (107) passing focused tests: (14) model, (54) web and (39) native; both type checks, web production, iOS Release and Android export passed. Three web journeys and two final iOS Simulator phone/tablet journeys passed. The [manifest](.impeccable/review/study-plans-recommendations/capture-manifest.json) covers (70) decoded, dimensioned and hashed PNGs across (15) final contact sheets: (39) web and (31) native, including dark/accessibility-extra-large and tablet landscape. The independent full [finish review](.impeccable/review/study-plans-recommendations/finish-review.md) returned **ship**, with no material fixes. One native wrapping correction was confirmed; retain the corrected LearningText behavior, not the defect.

One web detector produced three inherited boundary/corner advisories; [disposition](.impeccable/review/study-plans-recommendations/detector-disposition.md) retains current DESIGN/theme authority for (#768073) and (12/9) corners over the historical sidecar. No repeat or native detector ran. Cleanup removed isolated review apps and the task host, restored light/large/portrait, and installed/launched the normal latest Release on the original phone with learner data preserved. Evidence is iOS Simulator only; Android is export-only. No hardware, VoiceOver, maximum-text or performance claim, commit or deployment is included.

Not canonized: generated sample facts/chrome, review fixtures, capture controls and corrected native clipping. The exact (130,117-byte) prior DESIGN prefix and historical global sidecar remain intact; [scoped extensions](.impeccable/review/study-plans-recommendations/design-scoped.json) and [receipt](.impeccable/review/study-plans-recommendations/documenter-receipt.md) record this boundary.


# Review queue and spaced repetition continuation — November 2026

## Overview

**Creative North Star: "Pinned compact Home continuation"**

Review queue, factual review detail and How spacing works extend the existing Progress utilities on web and native. Preserve the pinned compact Home world and six existing destinations. This local continuation introduces no global token replacement or runtime raster. The [shared model](packages/learning-model/src/review-queue.ts), [web owner](apps/web/src/reviews/ReviewQueuePage.tsx), [web styles](apps/web/src/reviews/reviews.css) and [native owner](apps/mobile/src/reviews/NativeReviewQueue.tsx) are the built authority; [delivery notes](docs/review-queue-spaced-repetition-uplift.md) record the evidence boundary.

## Colors

Retain inherited ivory ground, warm surface, ink, muted explanations, sage selections, teal actions and fine dividers. Native uses semantic light/dark roles. Selected controls combine tone, boundary and explicit selected state; status and dates remain readable in text.

## Typography

Short Fraunces page/section headings pair with Outfit web and system native body. Row titles use practical body type. Native title bases are (32/40), or (22/30) at font scale (1.3) and above; section bases are (24/32), or (20/28). Body bases are (17/27). Full LearningText system scaling remains active; text and controls grow naturally.

## Layout

Keep paired view controls, labelled timing/subject/batch choices, one Start above the numbered preview and fine-divided factual rows. Tabs and subject controls stay within (520px/units). Web tabs stack below (381px); native tabs stack at font scale (1.3) and above. Controls wrap; parent scrolling keeps detail and actions reachable. Native subject search shows up to (20) matches with narrowing guidance. Lists initially show (6) reviews and add (6) on Show more; switching timing or subject resets that expansion.

## Elevation & Depth

Flat utility surfaces use fine dividers and tonal state. No shadow, decorative image, texture or entrance choreography is added.

## Shapes

Retain quiet control corners (12px/units), tab interiors (9px/units), quiet target minima (48px/units) and primary target minima (52px/units). Content can increase height.

## Components

**The Saved Date Rule.** Due now means saved suggested timestamp at or before now; Upcoming means strictly after now. Deduplicate available library IDs and include only practiced ideas with a saved review date. Both lists order earlier dates first, with library-order ties. Preserve unavailable material records and disclose their count.

**The Exact Review Rule.** Due batches of up to (1/2/4 ideas) show the exact ordered IDs handed to actual practice, capped by availability. Keep one primary Start before the genuinely numbered preview, following compact StudyPlans. Upcoming offers individual Practice early through detail. Preview and Start do not record practice; existing checks and confidence do.

**The Factual Spacing Rule.** Detail shows saved attempts, last-practiced and suggested timestamp. Read-only guidance explains existing checks/confidence: successful early practice retains the saved date; a difficult attempt can move it sooner. Confidence labels explain behavior and are not settings. Dates and counts do not establish lasting understanding.

**The Retained Review Rule.** Web URLs and the stable native owner retain timing, subject, batch size, expansion, detail and spacing context through back and actual session return. Canonical local reviewReturn retains the browser leave guard. Native theme/type changes retain choices; ordinary navigation clears queued-session state. A (30-second) and focus/foreground refresh updates dates without replacing selections.

Public spacing guidance stays readable without readable learning records. No reviews, nothing due, no upcoming, a missing subject/review, unavailable material, unreadable records and actual native pending reads remain distinct. Unreadable records suppress figures and offer Help; missing material offers My material without deleting its records.

## Do's and Don'ts

### Do:

- **Do** use semantic native dark roles, full LearningText scaling, fresh subject-input measurement and natural-height wrapping.
- **Do** distinguish missing/empty/loading/unreadable states, preserve records and offer actual Learn, Help and My material destinations.

### Don't:

- **Don’t** add scheduling algorithms, storage/schema, preferences, event logs, manual rescheduling, reminders or synchronization claims to this presentation.
- **Don’t** infer mastery, accuracy, efficacy or forecasts from review dates, confidence labels or attempts.
- **Don’t** promote generated example dates/chrome, choice-like guidance rows, fixtures or corrected defects into design rules.

The [imagegen study](.impeccable/mocks/review-queue/review-queue-spaced-repetition-v1.png), [exact embedded/adjacent prompt](.impeccable/mocks/review-queue/review-queue-spaced-repetition-v1.prompt.txt) and [provenance](.impeccable/mocks/review-queue/review-queue-spaced-repetition-v1.json) guide the inherited [compact Home world](.impeccable/mocks/today/compact-session-v1.png). Generated future Due dates, alternate chrome and choice-like rows are illustrative, not runtime dates or settings. No locked comp or new visual world is established.

Final [validation](.impeccable/review/review-queue-spaced-repetition/validation.json) records (122) focused passing tests: (20) model, (58) web and (44) native, plus (4) web/(5) native repeat checks; both types, web production, iOS Release and Android export passed. Three web and two final iOS Simulator journeys passed. The [manifest](.impeccable/review/review-queue-spaced-repetition/capture-manifest.json) records (71) verified PNGs, (42) web/(29) native, across (15) contacts. Independent full [review](.impeccable/review/review-queue-spaced-repetition/finish-review.md) returned **ship**, with no material findings. Corrected numbering, narrow controls and missing-record copy were confirmed in one batch; defects are not inherited rules.

Cleanup removed review apps and the owned host, restored light/large/portrait, and installed/launched the latest normal Release on the original phone with learner data preserved. One web detector returned `[]`; native was skipped. Evidence is iOS Simulator only and Android export-only; no hardware, VoiceOver, maximum-text or performance claim, commit or deployment. [Delivery notes](docs/review-queue-spaced-repetition-uplift.md) link the actual-cycle and cleanup evidence.

Not canonized: illustrative study facts/chrome, fixture/capture controls and corrected defects. The exact (136,984-byte) prior DESIGN prefix and historical global sidecar remain intact; [scoped extensions](.impeccable/review/review-queue-spaced-repetition/design-scoped.json) and [receipt](.impeccable/review/review-queue-spaced-repetition/documenter-receipt.md) record this boundary.
