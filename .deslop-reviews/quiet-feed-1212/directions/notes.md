# A quieter Brainbuilder

The learner should be able to open the app, understand one idea and try it in a game without first organising a study plan.

The most useful wording was “the for you spams now” and “it still feels dense.” The earlier request for a “full 3d effect game thats interactive” is a reason to make the games easier to find. The game engines remain intact.

This review used the available conversation, the attached prompt, the project design rules, the learning flows and tests. The complete raw archive of previous conversations was unavailable. I treated the visible problem on the current web app as the strongest evidence.

## Five decisions, ranked

1. **What counts as an idea?** Binary search can be read, swiped through, played as a story or practised. Those formats belong to one lesson. Grouping by course and lesson takes the current web set from 418 presentations to 108 recommendations.
2. **Who decides when to move on?** In the previous reader, an on-screen loading trigger could keep appending cards. A fresh run went from 6 to 78 and later 156 mounted articles without an intentional advance. The learner now asks for the next idea. A finite subject ends with an explicit restart.
3. **What has to happen before learning?** The first visit used to show a subject form. It now opens with the lesson. The picker is still available under Interests. A practice game also waits for an explicit choice.
4. **How much of the catalogue belongs on the first screen?** Learn initially shows the two planned ideas in the default session. A new Algorithms learner sees the first unit’s three lesson links. All 92 remain accessible. Coding practice initially shows 12 of 58. Search covers all exercises.
5. **Which progress belongs to this learner?** The catalogue came with 55% completion for Data Structures and 40% for Algorithms 101. Those numbers described a sample account. The web topic list now starts at the first module and shows numbered choices. Custom paths use actual recorded work. The course and Progress screens keep their own completion tracking.

## Gaps

1. **Missing evidence.** No study with learners measured whether this change improves comprehension or completion rates. No claim about those outcomes follows from fewer controls.
2. **Misleading signals.** A card appearing on screen says little about mastery. The reader remembers views for ranking without granting practice progress. The previous preset topic percentages were unrelated to the fresh learner.
3. **What failed in use.** Keeping a loading trigger in the viewport could advance the feed repeatedly. The format selector and feedback repeated on many cards. The first revision also left Explore visible after clicking the main For you link. A browser retest and an app regression now cover Back and the subject filter.
4. **Blind spots.** A user can import 20 lessons and exceed the old 120-entry navigation buffer. The new 128-lesson test covers going all the way back. Cross-refresh recommendation history remains limited to the latest 100 entries. The new reader applies to web. The native app retains its existing presentation order.
5. **Open verification.** Standalone Chromium failed to start under the local operating system restrictions. The 220 Playwright cases were enumerated, without a completed end-to-end run. The in-app browser checked real layouts and selected flows. Screen reader output, physical touch devices and long-term retention remain unverified.

## Ten approaches considered

1. Leave the feed intact and change the explanatory copy. The scrolling defect would remain.
2. Increase spacing between cards. The list could still grow.
3. Slow the loading trigger down. Accidental advances would still be possible.
4. Keep a short moving window. The old cursor could move without permission.
5. Replace automatic loading with a button for six more cards. This bounds each step but repeats the interface.

The five more substantial choices were these.

6. **One manual reader, selected.** A single illustration, explanation and study action fit on a 390 × 844 phone. It keeps direct access to the existing formats and requires no new content system.
7. **A subject index instead of a feed.** Useful when the learner already knows what they want. Explore and Browse already cover this.
8. **One game as the first screen.** Strong when practising a known skill. It makes reading harder to discover. Play remains a direct destination.
9. **One lesson per day.** A small daily commitment could work for some people. A calendar limit would stop a learner who wants another idea.
10. **Merge Home, Learn and For you.** This could remove a navigation choice, but also merges resuming, planning and discovering. Keep those tasks separate until navigation evidence justifies the change.

No product decision blocks this implementation. A useful future comparison would measure how often a first visit leads to a completed exercise.

## Checks and evidence

The gallery uses the project catalogue in isolated local builds, light appearance and reduced motion at 1440 × 900 and 390 × 844. Images labelled “first” show the initial visit. “Feed” compares the old uncontrolled stream after setup with the new reader after one deliberate advance. Different lesson titles in that pair reflect the change in selection. The old and new capture sets use the same catalogue.

The layout log contains route, viewport width and a list of detected problems per row. It covers 38 routes at 320 and 390 pixels in dark mode, then at 768, 1024 and 1366 pixels in light mode. Two additional phone checks cover the corrected topic page. The checks looked for missing page headings, horizontal page overflow, overlap with bottom navigation, and undersized or overflowing mobile tab buttons.

1. **F1, high.** Repeated loading while idle. The web reader now mounts one article. Scroll and resize tests check that neither the title nor storage writes change. Changing width in the browser preserved 1 / 108.
2. **F2, high.** Multiple recommendations for the same lesson. Five full catalogue runs with different preferences and feedback each delivered 108 unique ideas. A separate test keeps every position accessible in an expanded 128-lesson set.
3. **F3, medium.** Compulsory setup. A fresh visit opens the first idea. Tests cover choosing Science, saving it, cancelling the editor and returning to the same idea.
4. **F4, medium.** Repeated feedback controls and explanations. One options menu contains the reason, course link and vote. Escape returns focus. A test checks for a single response to a vote.
5. **F5, low.** The home introduction repeated what the next action already explained. The actual lesson title leads, with one start action and an alternative underneath.
6. **F6, medium.** The Learn list repeated titles, pictures and new-item labels. Two default choices are visible. Other ideas and game choices stay accessible on demand.
7. **F7, medium.** An unselected lab opened on Play. The picker now waits for a choice. Tests choose the sorting lab and exercise it explicitly.
8. **F8, medium.** Practice showed the full list of 58 exercises at once. The page now reveals 12 initially, with global search and filters.
9. **F9, medium.** Whole-course navigation repeated inside individual lessons. The outline opens the next unit. The lesson puts the interactive diagram before notes and offers a collapsible guide. Tests render each lesson’s stage.
10. **F10, medium.** Review ideas could appear twice and learning tools repeated navigation. Review tests cover unique rows, one action per idea and the link from insights to due work.
11. **F11, low.** Settings and reminders exposed inactive controls. Settings shows five destinations and disabling reminders hides eight inputs. Tests cover focus and the empty inbox.
12. **F12, medium.** The profile directed learners to one fixed lesson. Its main action now goes to the learner’s next steps.

In the first recheck, the original 12 issues were addressed. Three additional findings remained. R1 was stale sidebar navigation, R2 was a partially obscured study button at 390 × 844 and R3 was the 120-entry history cutoff. The wider review also caught F13, the catalogue progress figures. The second recheck covered all four through browser interactions, screenshots and regression tests. An unreadable or newer preferences record is also preserved when the feed opens.

## Review coverage

1. Visual cleanup covered copy, redundant labels, surface hierarchy, spacing, illustration, action emphasis, colour, typography and motion. English left-to-right layouts were in scope.
2. React review covered rendering, subscriptions, state ownership, client data, effects, bundle boundaries and repeated processing. There is no server-rendered page or server data waterfall in this reader. The production build passed. No bundle-size improvement is claimed.
3. Component composition was checked manually across the reader, the shell, shared actions and the choice group. The dedicated composition reference was unavailable, so complete coverage of its rule index is unverified.
4. The interaction review covered empty, success, error and disabled states through component tests and selected browser flows. The browser verified a challenge, slide navigation, menu focus, a two-idea Science filter and explicit restart.
5. The visual comparison checked real heading wraps, content order, artwork and spacing with the primary phone and desktop captures.
6. The app review covered keyboard access, reduced motion, responsive layout, focus return and contrast in the two themes. A marketing landing-page gate does not apply to this learning workspace. No automated accessibility certification is implied.

## References consulted

- [W3C carousel animation guidance](https://www.w3.org/WAI/tutorials/carousels/animations/) informed the check for user-controlled movement.
- [React effect troubleshooting](https://react.dev/reference/react/useEffect) informed the check for a state update that starts another update.
- [GOV.UK heading and label guidance](https://design-system.service.gov.uk/get-started/labels-legends-headings/) informed the removal of repeated headings.
- [Brilliant’s description of interactive learning](https://brilliant.org/faq/) was a comparison point for how an activity can teach a concept. The measurements above all come from Brainbuilder.

## Visual directions

Two image-guided concepts were generated using the existing target and neighbouring app screen as references, with project-owned example content. The selected Reading column keeps the lesson title first, the illustration to the right on desktop and the next control in a predictable position. Open book gives the picture more space and puts two prominent actions in competition. The shipped design keeps the existing paper background, serif headings, teal controls and illustrations. All before and after images are captures of running code.


## Reading column prompt

```text
Use case: ui-mockup. Render one high-fidelity, front-on screenshot of the specified screen at the requested viewport.

Surface family: Brainbuilder desktop learning workspace, left navigation and interactive reading. Image 1 supplies the target content and actions. Image 2 is the neighboring screen and establishes the surface treatment. Match its existing shell, type scale, controls and density. Render only the interface.

Binding rules from the target project’s design guidance. Apply the rules for this surface family throughout the mockup. They take precedence over art direction and review suggestions:

Paper and sage support reading; teal marks interaction.

The serif marks page and section hierarchy. Body, row titles, labels and supporting text remain straightforward and readable.

Use the shared spacing ramp. Place compact spacing within a control, a full row interval between collection items, and section spacing before a new heading.

Separate repeated content with dividers.

Direction: Reading column. One flat reading column with a compact 140px wide paper model illustration to the right of the title. Below the subject and title show a sentence, a quiet format selector, then study. Next idea and previous arrow in a fixed position in the heading row. Header tabs are understated underlined words. Use Fraunces 34 and Outfit 17. Paper #F6F1E7, teal #006B63, fine dividers.

Use the documented type, spacing and action treatments to draw attention to the primary task.

Screen, audience and viewport: For you, a busy adult learner opening a single software engineering idea, desktop 1440 × 900

Questions the viewer must be able to answer and action to take: What can I learn now? Where do I study, or move to a different idea?

Verbatim content, available data and controls: Use the same Brainbuilder sidebar and its labels. For you (selected), Explore, Courses. Your interests. Software engineering. Cut the search in half. Binary search uses the sorted order to rule out half of the remaining values. Study this idea. Read, Slides, Story, Challenge as one format selector. Next idea. Previous arrow disabled. More options behind a single ellipsis.

Chart or other representation and how to read it: One lesson with the existing software-logic paper illustration. No chart or progress estimates.

Visible content budget and mobile reading order: Previously 6 cards continually appending. Now exactly one, 1 primary action, 1 lesson title. No setup or busy toolbars. Main column no wider than 1080px. Phone keeps the idea first.

Render only the supplied facts. Copy category names verbatim, without adding explanatory subtitles, inferred schedules, dates, deltas, targets or benchmarks. Label units and time windows only when supplied. Show comparisons on a shared scale with direct labels where they fit. Encode status with text or shape as well as color. Use a table when exact lookup is the task.

Achieve density through aligned rows, shared headers, consistent units and grouping. Reclaim repeated card padding and redundant labels. Preserve readable type, actionable controls and room to distinguish groups. Every mark should answer a stated question.

Applicable review instructions for this particular screen:

Avoid filler, boxed rows, badges, support copy and motivational taglines.

Primary action must stand apart. Quiet controls distinct, 48px clickable. Align heading and content.

Keep a crisp two-line or shorter lesson title and clear reading order.

Use equal edges, generous whitespace and one overall focal point, a single icon style.

Preserve a stable art region.

One set of controls for the visible lesson.

Visible acceptance checks: Lightweight typography leads. Everything visible, no duplicated title or feed.

```

## Open book prompt

```text
Use case: ui-mockup. Render one high-fidelity, front-on screenshot of the specified screen at the requested viewport.

Surface family: Brainbuilder desktop learning workspace, left navigation and interactive reading. Image 1 supplies the target content and actions. Image 2 is the neighboring screen and establishes the surface treatment. Match its existing shell, type scale, controls and density. Render only the interface.

Binding rules from the target project’s design guidance. Apply the rules for this surface family throughout the mockup. They take precedence over art direction and review suggestions:

Paper and sage support reading; teal marks interaction.

The serif marks page and section hierarchy. Body, row titles, labels and supporting text remain straightforward and readable.

Use the shared spacing ramp. Place compact spacing within a control, a full row interval between collection items, and section spacing before a new heading.

Separate repeated content with dividers.

Direction: Open book. One generous two-part open spread. The left third is the existing software engineering paper sculpture, the right has subject, title, short sentence, and Study this idea. Below a fine rule, place format selector and next idea. Keep header tabs left aligned, no separate headline. Fraunces 34 and Outfit 17 on #F6F1E7 with #006B63 action.

Use the documented type, spacing and action treatments to draw attention to the primary task.

Screen, audience and viewport: For you, a busy adult learner opening a single software engineering idea, desktop 1440 × 900

Questions the viewer must be able to answer and action to take: What can I learn now? Where do I study, or move to a different idea?

Verbatim content, available data and controls: Use the same Brainbuilder sidebar and its labels. For you (selected), Explore, Courses. Your interests. Software engineering. Cut the search in half. Binary search uses the sorted order to rule out half of the remaining values. Study this idea. Read, Slides, Story, Challenge as one format selector. Next idea. Previous arrow disabled. More options behind a single ellipsis.

Chart or other representation and how to read it: One lesson with the existing software-logic paper illustration. No chart or progress estimates.

Visible content budget and mobile reading order: Previously 6 cards continually appending. Now exactly one, 1 primary action, 1 lesson title. No setup or busy toolbars. Main column no wider than 1080px. Phone keeps the idea first.

Render only the supplied facts. Copy category names verbatim, without adding explanatory subtitles, inferred schedules, dates, deltas, targets or benchmarks. Label units and time windows only when supplied. Show comparisons on a shared scale with direct labels where they fit. Encode status with text or shape as well as color. Use a table when exact lookup is the task.

Achieve density through aligned rows, shared headers, consistent units and grouping. Reclaim repeated card padding and redundant labels. Preserve readable type, actionable controls and room to distinguish groups. Every mark should answer a stated question.

Applicable review instructions for this particular screen:

Avoid filler, boxed rows, badges, support copy and motivational taglines.

Primary action must stand apart. Quiet controls distinct, 48px clickable. Align heading and content.

Keep a crisp two-line or shorter lesson title and clear reading order.

Use equal edges, generous whitespace and one overall focal point, a single icon style.

Preserve a stable art region.

One set of controls for the visible lesson.

Visible acceptance checks: Picture and lesson read as one unit. Show the next idea control with no adjacent teaser or second card.

```
