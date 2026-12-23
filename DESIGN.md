---
name: Brainbuilder
description: A mind workshop. Ideas are machines you build from parts, in red, yellow, white and blue.
colors:
  canvas: "#EEF1FF"
  surface: "#FFFFFF"
  ink: "#101538"
  muted: "#4A5178"
  divider: "#D3D9F6"
  boundary: "#7079AD"
  selection: "#DDE3FF"
  action: "#2340FF"
  on-action: "#FFFFFF"
  danger: "#A81E0B"
  danger-surface: "#FFE4DD"
  success: "#0A6240"
  success-surface: "#D8F5E6"
  casing-edge: "#C5CDF3"
  logo-peg: "#2340FF"
  warning-surface: "#FFF1C2"
  warning: "#6B4A00"
  dark-canvas: "#0B0F2E"
  dark-surface: "#171D4B"
  dark-ink: "#F2F4FF"
  dark-muted: "#B7BFE8"
  dark-divider: "#2D3673"
  dark-boundary: "#7E8ACF"
  dark-selection: "#2A358F"
  dark-action: "#AEBAFF"
  dark-on-action: "#0B0F2E"
  dark-danger: "#FFB6A6"
  dark-danger-surface: "#4A1B22"
  dark-success: "#90EBBC"
  dark-success-surface: "#123F34"
  dark-casing-edge: "#060922"
  dark-logo-peg: "#FFFFFF"
  dark-warning-surface: "#473508"
  dark-warning: "#FFDE7A"
  bench-field: "#2340FF"
  bench-field-deep: "#172BC4"
  bench-on-field: "#FFFFFF"
  bench-go: "#FF4B2E"
  bench-go-hover: "#FF6146"
  bench-go-edge: "#B42A13"
  bench-on-go: "#1A0500"
  bench-flow: "#FFC800"
  bench-flow-edge: "#B88B00"
  bench-on-flow: "#101538"
  bench-casing: "#FFFFFF"
  bench-ink: "#101538"
  casing-chalk: "#FFFFFF"
  casing-butter: "#FFE48A"
  casing-mint: "#A9EBCB"
  casing-sky: "#A9C4FF"
  casing-rose: "#FFB9C6"
  casing-night: "#2B3272"
typography:
  display:
    fontFamily: "Unbounded, Arial Black, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: "42px"
  heading:
    fontFamily: "Unbounded, Arial Black, sans-serif"
    fontSize: "23px"
    fontWeight: 700
    lineHeight: "31px"
  row:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: "27px"
  body:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: "27px"
  label:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: "25px"
  caption:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "23px"
rounded:
  small: "6px"
  inner: "10px"
  control: "14px"
  panel: "22px"
  machine: "32px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  section: "32px"
  page: "48px"
  bay: "80px"
depth:
  press: "1px"
  key: "5px"
  casing: "8px"
components:
  button-primary:
    backgroundColor: "{colors.bench-go}"
    textColor: "{colors.bench-on-go}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "15px 28px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "11px 20px"
  button-quiet:
    textColor: "{colors.action}"
    padding: "11px 0"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "12px"
---

# Design system: Brainbuilder

**The idea: a mind workshop.** If you can build it, you understand it. A topic is a machine. Machines are built from twelve parts, each part is one idea, and what a learner has built stands on their shelf in a colour they chose.

See it working at `/design-system`, or build the standalone book with `npm run build:design-book -w apps/web`.

## Where things live

| What | Authority |
| --- | --- |
| Colour, type, space, depth, motion | `packages/design-system/src/tokens.json`, then `npm run design:tokens` |
| The logo | `packages/design-system/src/logo.json`, then `npm run design:logo` |
| Parts, machine states, casings, words | `packages/design-system/src/workshop.ts` |
| Part pictures | `packages/design-system/assets/parts` |
| Web components | `apps/web/src/design` and `apps/web/src/design/workshop` |
| Working 3D parts | `apps/web/src/bench` |

`npm run design:check` fails when generated files are stale or a text pair drops below 4.5 to 1. This file's front matter repeats the tokens for tools that read only Markdown.

## Rules

1. **Press red, watch yellow.** Red is only for things people press or turn. Yellow is what moves, lights up, is chosen or is finished. White is the machine. Blue is the bench, and links.
2. **Red is never danger.** Trouble is told in words on the danger surface, with a way to fix it. A button that deletes is a white key with danger text.
3. **One red key on a screen.** Other actions are white keys or links.
4. **Let them break it.** Show the machine working, hand over the control that can make it fail, then explain.
5. **Depth is inside.** "Open it up" takes the same machine apart. It never leads to a separate article.
6. **Say only what's true.** Machine states come from learning records. Nothing is awarded for turning up, and nothing is taken away for a break.

## Colour

Semantic roles (`--bb-ink`, `--bb-surface` and so on) change between day and night. The bench and casing groups (`--bb-bench-*`, `--bb-casing-*`) are physical objects and stay the same in both. Never put a hex value in a feature stylesheet.

## Type

Unbounded is for names and headings. It's wide, so set it smaller than you would another face, with letter spacing at -0.035em and word spacing at 0.12em. Onest does everything else. Reading text stops at 65 characters. Never cap text scaling on native.

## Depth and shape

Things you can press have a solid lower edge, never a blurred shadow. A key is 5 units deep and a casing is 8. Pressing moves the key down to 1. Things you can't press have no edge. Corners grow with the object: 14 for controls, 22 for panels, 32 for machines.

## Motion

Press is 90 ms. Snap is 260 ms with a small overshoot, for joining. Drop is 420 ms and speeds up, for falling. Settle is 260 ms and slows down, for panels. Movement shows weight, joining or cause, or it isn't there. Under reduced motion everything jumps to its end, and no action ever waits for an animation.

## Components

- **Button, ActionLink:** primary, secondary, quiet. Links stay links.
- **Dial:** a real range input under a drawn dial, so arrow keys, touch and screen readers work.
- **ChoiceGroup, AnswerGroup, TaskCheck:** the chosen one is yellow with an ink edge.
- **Lamp:** machine state as a shape, a colour and a word: in its box, on the bench, running, drifting.
- **StepTube:** where someone is in a lesson. It isn't a score.
- **BenchCard:** the one thing to do next.
- **PartBox:** a part that takes a minute or two.
- **ShelfTile, CasingPicker:** ownership.
- **Apprentice:** curious, pleased, puzzled or resting. It asks and notices, and never gives a score.
- **BrandMark, BrandLockup, MarkLoader:** the logo, and the logo building itself while something loads.
- **PartBench:** one working 3D part, with its picture as the fallback where WebGL isn't available.

## 3D

One `Stage` per page, disposed when it leaves. Every part stands on the same plinth and uses the shared `Toolbox` materials. `operate()` runs a part once and returns a plain sentence saying what happened, which the page announces, so nobody needs to see the canvas to follow. `open(0..1)` takes it apart. Rules such as `halvingLooks` are plain functions with tests.

## Logo

A peg, a ring and a ball make a b. Keep half a ball's width clear on every side. Below 24 pixels use the mark alone. Use `reversed` on the bench blue and one ink on yellow. Don't recolour single pieces.

## Words

Machine, part, bench, shelf, open it up, drifting, retune. The full list with what each replaces is `vocabulary` in `workshop.ts`.

## Where this has reached

The tokens, logo, fonts and shared web controls are in place, so existing screens already pick up the new colours and type. Their layouts are still the old ones and are replaced as the rebuild goes on. Native reads the same colours and sizes but still loads its earlier display font. The previous system is kept in [history](docs/design-system/history/DESIGN-learning-workspace-2026-12.md).
