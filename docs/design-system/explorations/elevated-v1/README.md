# Elevated direction studies

Four imagegen studies explore the next visual step for Brainbuilder. These are proposals, not approved screens or changes to the implemented component library. The current canonical system remains in DESIGN.md.

## Recommendation: Evergreen focus, in daylight and dark

The strongest direction gives the learning material its own visual character: carefully made teaching objects, selective editorial headings, precise sans-serif controls and flat collections. The daylight variant shows that its quality does not depend on a dark background.

| Study | Image | Assessment |
| --- | --- | --- |
| A — Editorial atlas | [View](a-editorial-atlas.png) | Strong hierarchy, but excessive serif use makes controls and content feel bookish. Do not carry this typography treatment forward. |
| B — Precision studio | [View](b-precision-studio.png) | Clear and usable; useful restraint for light mode, but less distinctive as a product identity. |
| C — Evergreen focus | [View](c-evergreen-focus.png) | Strongest dark direction. A restrained interface lets the authored learning object carry the character. |
| D — Evergreen daylight | [View](d-evergreen-daylight.png) | Recommended light partner to C. Forest ink, mineral whites, sage and tactile teaching content feel coherent with the dark study. |

## What to develop

- Keep expressive serif type for short page headings and selected learning questions. Use clear sans type for body, controls, navigation and numeric labels.
- Give concepts a recognizable visual language. Depth and material belong to teaching objects where they explain structure; collections and controls stay quiet.
- Use one strong next action, close to its learning context. Preserve the compact session composition.
- Separate content with rhythm and fine rules. Avoid adding containers around every item.
- Treat light and dark as one family. Preserve semantic error/recovery roles, visible focus, growing controls and full native text scaling from the existing system.

These studies use a binary-search explanation for comparison. They do not replace real checks, learner choices, confidence, or session-return behavior. Any implementation must keep those interactions and their state owners.

## Rendering limits

The A study's phone array repeats a value, and its generated annotations should not be used as teaching material. B/C/D retain the intended eight-value sequence visually. All teaching content still requires a source-backed implementation check.

Some generated buttons and backgrounds have simulated lighting despite the prompt constraints. Use flat action fills in implementation. Do not copy incidental gloss, texture, raster typography, image-frame proportions or presentation shadows into the component system.

## Provenance

All four studies used built-in imagegen. A/B/C are new UI mockups; D is a daylight edit of C with composition and content invariants. Exact final prompts and the reference relationship are in [prompts.json](prompts.json); file hashes and dimensions are in [manifest.json](manifest.json).

All deliverables are saved in this directory. The original generated files remain under the tool's default generated-images location. No runtime raster, token change or implementation is implied by this exploration.
