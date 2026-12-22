# Elements and motion usage

This bounded workshop extends the approved evergreen daylight/dark direction with three live examples: a binary-search learning object, supporting hints and study selections. Existing learner flows do not use these new controls yet. The examples keep state locally and do not write learning records or save preferences.

Open the web [Elements and motion workshop](http://127.0.0.1:5173/design-system/elements). On native, run `npm run design:workshop --workspace @brainbuilder/mobile` and choose **Elements and motion**. The `EXPO_PUBLIC_DESIGN_SYSTEM=1` launch flag selects the design reference; normal builds open the app. Native workshop section choices are local examples, not a replacement navigation system.

## Imports and ownership

Import `TaskCheck` and `HintDisclosure` from the platform's `src/design/components.tsx`. Each reexports its own implementation from `elements.tsx`. Import `SearchWindowStudy` directly from the platform's `src/design/ElementsWorkshop.tsx`; it is a controlled prototype, not a reusable arbitrary-data lesson renderer. Shared example data and `HintItem` come from `@brainbuilder/design-system`.

Keep the owner mounted when appearance, text size or workshop section changes. The workshops retain step, selected ids and open hint ids in that owner. Controlled props remain authoritative; defaults seed local state only. The components do not fetch, validate lesson content or persist selections.

## TaskCheck: a selected choice

A checked item means selected, not learned or complete. Keep the label readable and optional detail visible; do not strike through selected text or infer mastery from it. The flat divided row has a 48-unit minimum target and a 24-unit check box with 4-unit corners. Check feedback uses the existing 160ms token. Web uses an HTML checkbox and its normal keyboard behavior; native uses a Pressable with checkbox role, checked/disabled state and uncapped `LearningText`.

| Prop | Web and native contract |
| --- | --- |
| `label: string` | Required visible name. |
| `detail?: string` | Visible supporting text; associated description on web, accessibility hint on native. |
| `checked?: boolean` | Controlled value. Owner updates it after `onCheckedChange`. |
| `defaultChecked?: boolean` | Initial local value; defaults to false. Omit `checked` for uncontrolled use. |
| `onCheckedChange?: (checked: boolean) => void` | Reports the next selection. Does not save anything. |
| `disabled?: boolean` | Prevents activation while retaining name and state. |

Web also accepts input attributes except `type`, `onChange` and `children`; use `onCheckedChange` for selection. `id` connects the label/input, and `className` styles the outer label. Native additionally accepts `reduceMotion?: boolean`; it can further reduce motion but cannot override device/app reduction. Web has no `reduceMotion` prop.

```tsx
// Same selection API on both platforms; caller owns the meaning.
const [selected, setSelected] = useState(false);
<TaskCheck
  label="Follow the search window"
  detail="Watch how the remaining values change."
  checked={selected}
  onCheckedChange={setSelected}
/>

// Local example state, with no persistence.
<TaskCheck label="Try an example without hints" defaultChecked />
```

## HintDisclosure: supporting reasoning

Use read-only supporting text next to the concept. Items are `{ id: string; title: string; content: string }`; use unique, stable ids and plain text content. The divided stack has 52-unit minimum triggers and no panel shadow.

| Prop | Web and native contract |
| --- | --- |
| `items: readonly HintItem[]` | Required hint title/content pairs. |
| `mode?: "single" \| "multiple"` | Defaults to single. Opening an item in single mode replaces the current open ids. Multiple mode toggles each item independently. |
| `openIds?: string[]` | Controlled open ids. Owner updates after `onOpenChange`. |
| `defaultOpen?: string[]` | Initial local open ids; defaults to empty. Omit `openIds` for uncontrolled use. |
| `collapsible?: boolean` | Defaults to true. False prevents closing an already open item only in single mode. It does not force an initial item open or constrain multiple mode. |
| `onOpenChange?: (ids: string[]) => void` | Reports the next ids without mutating the owner's array. |

Web has heading-contained buttons, `aria-expanded`/`aria-controls`, named regions, and closed panels marked hidden and inert. Opening settles the panel's grid track and chevron over 240ms. Native exposes expanded buttons; hidden content stays mounted with `display: none` and is excluded from accessibility. Native content appears immediately; only the chevron settles over 240ms. There is no native height or content-entry animation.

Native additionally accepts `reduceMotion?: boolean`. Web has no such prop and follows the provider/root/OS policy described below. The owner supplies valid ids and consistent initial state; the component does not normalize arbitrary `defaultOpen`/`openIds` arrays to the selected mode.

```tsx
const [openIds, setOpenIds] = useState<string[]>([]);
<HintDisclosure
  items={searchHintItems}
  mode="multiple"
  openIds={openIds}
  onOpenChange={setOpenIds}
/>

// Local single-open example. The current hint cannot be closed,
// but another hint can replace it.
<HintDisclosure
  items={searchHintItems}
  defaultOpen={["midpoint"]}
  collapsible={false}
/>
```

## SearchWindowStudy: a controlled learning object

Both platforms require `index: number` and `onIndexChange: (index: number) => void`. Native additionally accepts `reduceMotion?: boolean`; web has no motion prop. Invalid indices render frame zero. The owner supplies the new index after Back, Next comparison or Start again; the component does not own or save a session.

```tsx
// Import from the current platform's design/ElementsWorkshop.
const [index, setIndex] = useState(0);
<SearchWindowStudy index={index} onIndexChange={setIndex} />
```

The fixed input is `[2, 4, 6, 8, 10, 12, 14, 16]`, target 14. Four explicit frames compare 8, 12 and 14, then report index 6 after three comparisons. The final found state is a separate explanatory frame. `packages/design-system/src/element-studies.ts` owns these checked example values and hints; generated image text is never the algorithm source.

The same eight values keep their order through each step. Excluded values remain readable; the remaining window uses selection/ink, the midpoint has an action boundary and a four-unit lift, and the found value uses action/on-action. Web has eight columns, becoming four at 639px or narrower. Native has eight columns at widths of at least 640, four below that, and two when fontScale is at least 1.3. A single accessible array description states values, window and midpoint; explanatory text reports the current step. Larger-text layouts grow without capping font scaling.

The teaching tiles alone have soft depth: web `0 3px 6px rgb(0 0 0 / .12)`; native black shadow with offset `{ width: 0, height: 3 }`, opacity .12, radius 4 and elevation 2. This bounded treatment is not a global elevation token. Supporting hints and selections remain flat.

## Motion and reduced motion

The implementation reuses 160ms feedback, 240ms settling and the shared exponential ease-out. Native uses the existing React Native Animated API with native-driver transform/opacity feedback and stops interrupted animations. No animation package, global palette or motion token was added.

Web should be rendered inside the existing design styles and `PreferencesProvider`. That provider writes `data-bb-reduced-motion` on the document root; the elements stylesheet also honors `prefers-reduced-motion`. The workshop's `data-bb-motion="reduced"` scope adds a local preview. A preview cannot defeat device/app reduction; the reduction control is disabled when reduction is enforced. Do not invent a web `reduceMotion` prop.

Native `useReducedMotion` combines preference readiness, app setting and the live device setting. The optional local `reduceMotion` prop is ORed with that result; pass the workshop's local reduction to its controls/prototype when embedding an equivalent preview.

Reduced motion retains the same array, boundaries, selected state, open hint text, explanation and actions immediately, removing interpolation and midpoint lift. It does not remove controls, hide reasoning or reset example state. Native hints retain their immediate content behavior in either mode.

## Provenance and limits

Gamma's Task check and Disclosure stack source/full briefs inform the two primitives; Guided steps informs Back/Next/reset continuity. Comparison reveal remains research only. [The two built-in imagegen boards](explorations/elements-v1/README.md) provide visual direction, not runtime imagery or teaching truth. Their pair-sum prose, arbitrary grid/node labels and incorrect third-frame midpoint highlight were rejected. Dynamic-programming grids and connected-node objects remain unimplemented directions.

The [verification record](../../.impeccable/review/elements-motion/README.md) reports 11 web and 37 native tests, both typechecks, token parity/contrast, web and iOS builds and Android export. The fresh [finish review](../../.impeccable/review/elements-motion/finish-review.md) individually inspected 41 captures and returned `ship`, with no material fixes. Native evidence covers iOS phone/tablet, dark appearance and larger text; Android has export evidence only. It does not establish hardware, screen-reader, maximum-text, older-OS or performance coverage. The local tile-shadow detector advisory remains a documented exception.
