# Brainbuilder reference assets

The shared asset source lives in `packages/design-system/assets/reference-v1`. The web explorer at `/design-system/references` displays these files and downloads. Run `node scripts/export-design-reference-assets.mjs` from the project root to regenerate the two SVG sheets, manifest, web copies and complete ZIP. Do not edit the public copies independently.

- `learning-folio.png`: transparent editorial illustration for focus. Four unmarked folios, one edged in teal. Use near a lesson introduction or a supporting empty-state message.
- `connected-study.png`: transparent editorial illustration for connected ideas. Three joined blocks. Use near a course introduction or study plan.
- `composition-reference.png`: built-in imagegen exploration only. Its botanical picture, eyebrow labels, serif button text, invented source title and generated answer prose are not runtime guidance. The explorer uses authored binary-search reasoning and sans control labels.
- `component-states.svg`: deterministic static reference for available, selected, unavailable and assessed answer states, in both appearances.
- `style-foundations.svg`: deterministic reference for the existing colors, type, space, geometry and motion values, in both appearances.
- `prompts.json`: exact built-in generation and edge-refinement prompts. Original generated files were preserved; selected refinements supply the two PNGs.
- `manifest.json`: file sizes, hashes, PNG dimensions and intended roles.

Both illustrations have real alpha and are previewed on paper and evergreen backgrounds. They are decorative metaphors: never use them as algorithm diagrams, progress indicators, completion evidence or a substitute for readable text. Retain the original aspect ratio, use contain sizing, keep clear space and supply empty alt text when the adjacent text already states their meaning. The library uses descriptive alt text because the assets themselves are being examined. Do not tint the raster art to represent state or add UI shadows/glows.

The SVGs embed the project's Fraunces and Outfit fonts and carry their OFL license text in metadata. The standalone license files are included as well. The PNGs were made with built-in imagegen, with no imported reference artwork. Gamma's original Choice card group informs the radio pattern; Progress indicator informs honest determinate values. Gamma source/brief records remain in `docs/design-system/gamma-choice-card-group.json` and `gamma-progress-indicator.json`.

Native can consume the PNG source through static asset imports with contain sizing. Apply the existing semantic themes, growing LearningText and 48/52 minimum controls to equivalent compositions; use named radio and progress semantics. This reference pack does not add a native screen or establish a native runtime check. Web AnswerGroup and LessonPosition are live reference components; no learner screen has adopted them in this pass.
