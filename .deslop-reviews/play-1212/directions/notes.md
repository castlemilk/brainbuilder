# Quick games in Play

“I want to get it on the first move. Let me try something, see why it worked, and do it again when the situation changes.”

The user asked for brand building and algorithms. The prior project discussion also made short sessions and both platforms important. The three new games live in Play with one short task, the board, a result, and optional help. These are practice sessions. They do not award lesson credit.

## What needed to change

1. At 390 × 844, the 58-exercise coding library dominated the opening screen. The next world title was barely visible. A short game needed to be available immediately.
2. The opening sentence did not identify a concrete task. Each preview now describes one decision and launches it.

## What was missing

1. There was no playable brand-building challenge. Recognition with the product name removed is the final test.
2. A correct guess alone does not establish a search strategy. The last delivery can lack the requested order. Learners have to rule out every possible parcel.
3. Finding a cheap route and connecting every island are different goals. The new game counts the cost of an entire network and explains redundant connections.

## The five decisions worth questioning

1. Does the first tap start a game? Opening Play now shows four game links instead of none of these four. One tap opens a board.
2. Does the player have a genuine choice? The first draft of Shelf appeal had a single answer. Two colours, two symbols and two patterns now produce eight valid designs. The shelf test uses the player’s selections throughout.
3. Do players need to understand why a move worked? Each board gives feedback about the objects they just changed. An order may be missing, a cheap bridge may be redundant and a rival can copy the colour.
4. Does 3D help? The can rotates to show a label around a cylinder. The other two games keep costs and parcel positions in a flat plane for accurate taps. All nine rounds also work without WebGL.
5. Is a win evidence of mastery? These games allow hints and retries, so they do not add course progress. A first-time learner study and native device checks remain outstanding.

## Alternatives considered

1. Extra multiple choice questions would be quick to add, but the learner could pass without touching the problem.
2. An animated walkthrough would show the correct order before the learner had tried.
3. A separate arcade would create another destination.
4. A continuous world tying design, parcel handling and infrastructure together would require more context to enter a task.
5. Short playable boards within the existing Play screen gave each skill its own physical action and fit both platforms. This was the chosen approach.

## Art and layout

The two full-resolution concepts used the built-in image generator and the same project-fixture screenshots, before/play-1440.png and before/practice-1440.png, in that order. The copy and settings are in brief.json.

Field guide grouped navigation into illustrated rows. On desktop its strong coding action drew attention away from the first board. Triptych led with the actual learning objects, then the titles and arrows, with the existing coding and world destinations below. Its single uninterrupted paper ground and photographic miniatures are the chosen desktop direction. Phones borrow the field guide’s stacked rows. The live catalog gained a fourth game during implementation. Equal columns accommodate that entry on wide screens and wrap on smaller screens. Game previews use transparent artwork. Clickable boards are separate, state-driven interfaces.

## Review scope

Fresh project data, no stored session, no remote API. Play and Coding practice at scroll position zero. Light appearance, reduced motion, 1× pixel density, 1440 × 940 and 390 × 844 CSS pixels for Play and 1440 × 940 for Coding practice. Extra game checks cover both appearances and browser rendering with and without WebGL. The new routes did not exist before this change.

Checked reading order, first action, empty space, typography, icon and colour consistency, target sizing, focus, round transitions, recovery and reduced motion. Used the installed Unslop, Impeccable, design-taste-frontend and GPT Taste material as applicable to in-app screens. Applied React guidance on lazy loading, keeping state local, avoiding redundant fetches, and releasing graphics resources. There is no server-side rendering, remote mutation, long list, marketing hero or right-to-left locale on the reviewed routes. A separate Vercel composition guide was unavailable. Checked the component boundaries and shared state ownership directly. This is an implementation review, not a study with learners.

## References for the design

- [CS Unplugged search activities](https://classic.csunplugged.org/activities/searching-algorithms/)
- [Princeton minimum spanning trees](https://algs4.cs.princeton.edu/43mst/)
- [Distinctive brand assets](https://www.designatlas.org/en/disciplines/brand-design/distinctive-brand-assets/)
- [W3C pointer alternatives](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements/)

## What the review caught

The initial mobile view lacked a direct path to a quick game. The desktop introduction did not tell players what they could do. Both changed in the first pass. On the next pass, real pointer clicks exposed a caption row tall enough to cover design controls. Only the artwork now takes the full height of the display. The click sequence is recorded in apps/web/tests/quick-games.spec.ts. Launching Chromium from the test runner was blocked by the macOS process sandbox. The sequence was also exercised directly in Chrome.

The source material available for this review included the supplied instructions, project guidance and one earlier project conversation. Older discussions may be missing. The aim at the top is a paraphrase.

## Exact prompts

### Triptych

Use case: ui-mockup. Render one high-fidelity, front-on screenshot of the specified screen at the requested viewport.

Surface family: Brainbuilder Play, an interactive learning workspace for adults. Image 1 supplies the target content and actions. Image 2 is the neighboring screen and establishes the surface treatment. Match its existing shell, type scale, controls and density. Render only the interface.

Binding rules from the target project’s design guidance. Apply the rules for this surface family throughout the mockup. They take precedence over art direction and review suggestions:

Paper and sage support reading; teal marks interaction.

The serif marks page and section hierarchy. Body, row titles, labels and supporting text remain straightforward and readable.

Use one bounded surface for a focused task and let collections remain rows.

Separate repeated content with dividers. Reserve a bounded panel for a focused task; do not nest panel stacks or add hard offset shadows.

Direction: Triptych. One wide illustrated shelf under Play on warm #F6F1E7. Three evenly spaced compositions across the main area on one seamless ground with aligned baselines; no enclosing boxes. Each centred miniature is almost 200px tall with its title in 24px Fraunces underneath, 17px Outfit description, #006B63 arrow. Lower down calm flat ruled entries from the old hub.

Art direction within the existing system: High-end product still-life, cheerful vintage toy workshop. Photographic tactile miniature objects in raking natural light, on the warm paper surface. Clever distinct detail on packaging, recognisable objects at small size. Original, polished, joyful yet restrained.

Screen, audience and viewport: New Play screen for adults learning through hands-on challenges, desktop web 1440x940. Redesign the upper area of reference 1 for quick games.

Questions the viewer must be able to answer and action to take: Which of three real mini-games looks fun? What do I do? Click a game directly. Keep coding practice and exploration easy to find.

Verbatim content, available data and controls: Main heading Play. Subhead Quick games. Render these games in order with their exact labels: Shelf appeal — Give a drink its own identity. Parcel hunt — Find an order with fewer guesses. Island links — Connect every island for the lowest cost. Each whole game is a link with a right arrow. Below keep Coding practice, Explore a world, Practice labs. Keep sidebar from target.

Chart or other representation and how to read it: Show each game using its own tactile playable object: three short beautifully branded aluminium soft drink cans (striking retro sun graphic, teal/orange/violet), kraft mail parcels with string and air mail stamps, small teal islands with a lighthouse, sailboat, pines, footbridge. Original polished miniature 3D illustrations on the same warm cream paper. No charts.

Visible content budget and mobile reading order: Before: half the first viewport spent on one coding action and two worlds, phone can't see all choices. After: 3 games before other activities. Mobile should stack the three links first, 48px minimum targets.

Render only the supplied facts. Copy category names verbatim, without adding explanatory subtitles, inferred schedules, dates, deltas, targets or benchmarks. Label units and time windows only when supplied. Show comparisons on a shared scale with direct labels where they fit. Encode status with text or shape as well as color. Use a table when exact lookup is the task.

Achieve density through aligned rows, shared headers, consistent units and grouping. Reclaim repeated card padding and redundant labels. Preserve readable type, actionable controls and room to distinguish groups. Every mark should answer a stated question.

Applicable review instructions for this particular screen:

Remove old tagline, colons, badge clutter and redundant CTAs. Give each game one title, one short line, a vivid object. Use whitespace and hairlines.

Keep active Play on left and contrast clear. Targets grounded together on paper, align arrows and titles precisely.

Balance type and evocative, beautifully art-directed miniature imagery. Do not leave the large empty area under the coding action.

Custom game art with a recognizable silhouette and exquisite texture. No hero slogan, marketing, gradients in UI, repeated card boxes, extraneous menu, or decorations.

Reserve a stable art area for each preview.

Use the same typography and arrow treatment per clickable game.

Visible acceptance checks: All 3 minis have equal visual weight, game names read first after Play, no text over art.

### Field guide

Use case: ui-mockup. Render one high-fidelity, front-on screenshot of the specified screen at the requested viewport.

Surface family: Brainbuilder Play, an interactive learning workspace for adults. Image 1 supplies the target content and actions. Image 2 is the neighboring screen and establishes the surface treatment. Match its existing shell, type scale, controls and density. Render only the interface.

Binding rules from the target project’s design guidance. Apply the rules for this surface family throughout the mockup. They take precedence over art direction and review suggestions:

Paper and sage support reading; teal marks interaction.

The serif marks page and section hierarchy. Body, row titles, labels and supporting text remain straightforward and readable.

Use one bounded surface for a focused task and let collections remain rows.

Separate repeated content with dividers. Reserve a bounded panel for a focused task; do not nest panel stacks or add hard offset shadows.

Direction: Field guide. Under Fraunces Play heading compose a field guide with three generously tall horizontal ruled rows, wide tactile hand-painted 3D scenes on left, bold game name in 24px type with short action line 17px Outfit beside it and #006B63 arrow on right. Reserve the right third for existing coding practice and world links. Warm #F6F1E7 canvas. No card grid.

Art direction within the existing system: Artful children's book cut-paper collage made for adults, screenprint grain, vivid orange ink, pine green and cornflower, matte stepped paper dioramas.

Screen, audience and viewport: New Play screen for adults learning through hands-on challenges, desktop web 1440x940. Redesign the upper area of reference 1 for quick games.

Questions the viewer must be able to answer and action to take: Which of three real mini-games looks fun? What do I do? Click a game directly. Keep coding practice and exploration easy to find.

Verbatim content, available data and controls: Main heading Play. Subhead Quick games. Render these games in order with their exact labels: Shelf appeal — Give a drink its own identity. Parcel hunt — Find an order with fewer guesses. Island links — Connect every island for the lowest cost. Each whole game is a link with a right arrow. Below keep Coding practice, Explore a world, Practice labs. Keep sidebar from target.

Chart or other representation and how to read it: Show each game using its own tactile playable object: three short beautifully branded aluminium soft drink cans (striking retro sun graphic, teal/orange/violet), kraft mail parcels with string and air mail stamps, small teal islands with a lighthouse, sailboat, pines, footbridge. Original polished miniature 3D illustrations on the same warm cream paper. No charts.

Visible content budget and mobile reading order: Before: half the first viewport spent on one coding action and two worlds, phone can't see all choices. After: 3 games before other activities. Mobile should stack the three links first, 48px minimum targets.

Render only the supplied facts. Copy category names verbatim, without adding explanatory subtitles, inferred schedules, dates, deltas, targets or benchmarks. Label units and time windows only when supplied. Show comparisons on a shared scale with direct labels where they fit. Encode status with text or shape as well as color. Use a table when exact lookup is the task.

Achieve density through aligned rows, shared headers, consistent units and grouping. Reclaim repeated card padding and redundant labels. Preserve readable type, actionable controls and room to distinguish groups. Every mark should answer a stated question.

Applicable review instructions for this particular screen:

Remove old tagline, colons, badge clutter and redundant CTAs. Give each game one title, one short line, a vivid object. Use whitespace and hairlines.

Keep active Play on left and contrast clear. Targets grounded together on paper, align arrows and titles precisely.

Balance type and evocative, beautifully art-directed miniature imagery. Do not leave the large empty area under the coding action.

Custom game art with a recognizable silhouette and exquisite texture. No hero slogan, marketing, gradients in UI, repeated card boxes, extraneous menu, or decorations.

Reserve a stable art area for each preview.

Use the same typography and arrow treatment per clickable game.

Visible acceptance checks: All three games readable as interactive entries. Visual focus on game artifacts and names. No dashboard.
