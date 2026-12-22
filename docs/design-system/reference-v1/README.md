# Patterns and assets reference pack

Open the [live library](http://127.0.0.1:5173/design-system/references). This pack expands the existing system with a lesson-reading composition, answer and feedback states, a step-position pattern, course contents, glossary/source treatment, styling recipes and two editorial illustrations.

The canonical assets are in [packages/design-system/assets/reference-v1](../../../packages/design-system/assets/reference-v1/README.md). They include two portable SVG sheets with embedded fonts and licenses, two transparent PNG illustrations, an imagegen composition study, exact prompts and a hash manifest. The live library offers individual files and a complete ZIP.

The live web `AnswerGroup` is a controlled, named radio group adapted from Gamma's original Choice card group. The owner supplies selection and assessment separately. `LessonPosition` names the current step, using a determinate progress element and an ordered list with `aria-current="step"`; it never claims mastery or completed learning. Gamma Progress indicator supplies the honest-value principle, not a wholesale UI import. Original source and full usage briefs are recorded in [`gamma-choice-card-group.json`](../gamma-choice-card-group.json) and [`gamma-progress-indicator.json`](../gamma-progress-indicator.json), with CSS omitted from those snapshots.

The binary-search prediction is authored and checked against the existing lesson concept: target 14, first midpoint 8, exclude 2/4/6/8, move the lower bound to index 4. Wrong answers explain why the target must remain in the window. No learning records or preferences are written by the examples.

Built-in imagegen produced the composition study and two illustrations, then refined the illustrations' transparency. The sheet is an exploration, not a locked comp. Its botanical image, eyebrow labels, serif button text, invented source title and generated answer prose are excluded from runtime. Its useful ideas are readable lesson composition, generous choice rows, supporting definitions and paired appearances. The illustrations are decorative metaphors, not teaching diagrams or achievement symbols.

This delivery began as a reference pack and live web explorer. Its historical evidence remains reference-only. The later [course adoption](../course-adoption-v1/README.md) adds native counterparts and real learner-flow use; it preserves this asset pack, tokens, palette and motion values.

## Web API and ownership

Within `apps/web/src`, import the components from `design/components` and load `design/system.css` once. That stylesheet includes `references.css`. Import the illustrative lesson data from `@brainbuilder/design-system`; the package exports `lessonSteps`, `predictionReference` and `referenceArtwork`, not React components. `AnswerOption` is a type exported from `design/reference-components`.

```tsx
import { useId, useState } from "react";
import { AnswerGroup, Button, LessonPosition } from "./design/components";
import { lessonSteps, predictionReference } from "@brainbuilder/design-system";

function PredictionReference() {
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState("");
  const feedbackId = useId();
  return <>
    <AnswerGroup
      label={predictionReference.question}
      description={predictionReference.description}
      options={predictionReference.options}
      value={answer}
      onChange={setAnswer}
      disabled={!!checked}
      describedBy={feedbackId}
    />
    <Button disabled={!answer || !!checked} onClick={() => setChecked(answer)}>
      Check answer
    </Button>
    <Button variant="secondary" onClick={() => { setAnswer(""); setChecked(""); }}>
      Reset example
    </Button>
    <p id={feedbackId} role="status">
      {checked
        ? predictionReference.feedback[checked as keyof typeof predictionReference.feedback]
        : "Choose an answer, then check the reasoning."}
    </p>
    <LessonPosition steps={lessonSteps} current={1} />
  </>;
}
```

The import path above assumes a file directly inside `apps/web/src`. The live `ReferenceLibrary.tsx` adds visible pending/correct/incorrect headings and semantic feedback surfaces. Keep that assessment and recovery behavior with the consumer.

| AnswerGroup prop | Contract |
| --- | --- |
| `label: string` | Required fieldset legend; names the question. |
| `description?: string` | Visible supporting paragraph associated with the fieldset. |
| `options: readonly AnswerOption[]` | Each option has `value`, `label`, optional `description` and optional `disabled`. Use unique, stable values. |
| `value: string` | Required controlled selection. Use an empty string for no selection. |
| `onChange: (value: string) => void` | Required selection callback. Does not submit or assess. |
| `disabled?: boolean` | Defaults to false; disables the fieldset. The reference sets it after explicit checking. |
| `describedBy?: string` | Web-only existing element ids, such as consumer-owned feedback. Appended to the internal description association. |
| `hideLabel?: boolean` | Defaults to false; hides the repeated visible legend while retaining the accessible group name. Available on both platforms. |

The component generates a unique radio name and label/detail ids per instance. Browser radio behavior supplies Space/Arrow selection. The component does not accept assessment, correctness, default value, persistence or submit props; do not infer these from selection.

| LessonPosition prop | Contract |
| --- | --- |
| `steps: readonly string[]` | Ordered visible step names. Empty arrays render nothing. |
| `current: number` | Zero-based position. Integer values clamp into range; non-integers fall back to the first step. |
| `label?: string` | Defaults to `Lesson position`; names progress and the companion step list. |
| `compact?: boolean` | Defaults to false; replaces the full step list with current name and one-based position on both platforms. |

The HTML progress element uses `max={steps.length}` and `value={position + 1}`, with `aria-valuetext` naming the step and its one-based position. The ordered list marks the current item with `aria-current="step"` and visible `Current` text. Reaching the last position does not mark a lesson completed. The consumer owns navigation and state retention.

## Reusing the compositions

Reading, glossary, source footer, course contents and style recipes are markup/CSS references in `ReferenceLibrary.tsx` and `references.css`; they are not exported lesson-renderer APIs. Retain the heading hierarchy, readable measure, source truth and divided contents when adapting them. The reading/art columns, styling pair and artwork pair stack below 640px; wrapping rows/actions keep their labels. The local 30px reading/specimen heading is not a new shared type token.

The live example stores selection, checked result, step and open hints locally. It writes no learning records or preferences. New learner adoption must connect actual authored content, assessment, recovery and persistence deliberately; copying a reference must not invent a learner result.

Native counterparts now live in `apps/mobile/src/design/reference-components.tsx` and are reexported by native `design/components.tsx`. They retain growing `LearningText`, uncapped system scaling and minimum-size controls. AnswerGroup uses a named radiogroup and radio choices with checked/disabled state; option descriptions use `accessibilityHint`. Its API shares the web selection props and `hideLabel`, but has no `describedBy` prop. LessonPosition uses a named progressbar and explicit current-step text, including `compact` mode. No web component can be imported into native. Use static `require(...)` or static imports of the canonical PNG source, contain sizing and original aspect ratio; adapt the relative path to the consuming file. Never rely on a constructed runtime asset path.

## Assets and contribution

Canonical source: [`packages/design-system/assets/reference-v1`](../../../packages/design-system/assets/reference-v1/README.md). Exact web mirror: `apps/web/public/design-assets/reference-v1`; complete download: [`brainbuilder-reference-v1.zip`](http://127.0.0.1:5173/design-assets/brainbuilder-reference-v1.zip). The two SVG sheets embed Fraunces/Outfit fonts and OFL license text; separate licenses remain in the pack. Keep the prompts, provenance and manifest with the artwork.

Run `node scripts/export-design-reference-assets.mjs` from the project root when intentionally changing the pack. It regenerates deterministic sheets and manifest, synchronizes public copies and rebuilds the ZIP. Keep generated source files, mirror and ZIP together; do not edit the public mirror alone. Changes invalidate prior review hashes and need scoped verification. The editable guide here is separate from the generated, hash-covered asset README.

Use descriptive alternative text while examining an asset; use empty alt text for decorative placement when nearby text already carries its meaning. Keep the PNG alpha, contain sizing and clear space. Do not tint art as feedback or use folios/blocks as completion evidence. Generated board copy remains excluded from authored content.

The [verification record](../../../.impeccable/review/reference-library/README.md), [finish review](../../../.impeccable/review/reference-library/finish-review.md) and [documentation receipt](../../../.impeccable/review/reference-library/documenter-receipt.md) define the original reference delivery's evidence. Native course adoption has its own [verification record](../../../.impeccable/review/course-component-adoption/README.md). Existing palette, type tokens and motion values are unchanged; no native build/runtime, device, screen-reader, zoom or performance verification is implied.
