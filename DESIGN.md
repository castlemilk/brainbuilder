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
typography:
  display:
    fontFamily: "Fraunces, Outfit, serif"
    fontSize: "clamp(2.25rem, 5vw, 3.75rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "normal"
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
    letterSpacing: "normal"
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
    backgroundColor: "{colors.teal}"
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
    backgroundColor: "{colors.teal}"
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

The spatial model is a compact learning workspace rather than a landing-page hero. The main content is capped at 1240px and organized with a 5px gap rhythm in the web application, expanding into a 160px navigation rail, flexible content column, and 220px utility rail at the 1040px desktop breakpoint. Cards commonly use 16px to 24px internal padding and 12px to 20px gaps.

Below 1040px, web collapses to a single-column flow with a bottom navigation treatment. At 767px and below, lesson guides and flow steps become horizontal, scroll-snap rows; preview copy is clamped so the next action remains visible. Native mobile uses 16px page padding, 16px vertical rhythm, safe-area insets, and a fixed bottom tab bar with generous touch targets. The default button minimum is 44px, with primary actions commonly reaching 48px or 50px.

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
