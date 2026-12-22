# Mixed-format learning streams

`/feed` is the discovery entry point. It interleaves the authored micro-lessons and existing courseware units as reading cards, horizontal reading slides, animated interactive stories, and challenges. Each card links to its course and exact source lesson. Legacy `/feed?bite=...` walkthroughs remain available. Discover is also a native tab with the same shared content and director rules.

Course streams preserve lesson order and stop at an explicit end. A learner can choose review mode to keep scrolling. Discovery pages continue through the available inventory and label subsequent passes as Review rounds; this is not a generator of unlimited new facts. Pages load six cards at a time, prune earlier windows when safe, and offer earlier-card navigation. Web retains card position within its browser tab; native retains position for the current app visit. Slide and story position are local to mounted players and are not durable progress records.

## Content contract

`packages/learning-model/src/learning-stream.ts` provides `StreamCourse`, `StreamLesson`, the courseware adapter, inventory composition, and paging. `longCourseStream(course, subject)` namespaces units by course ID and preserves authored quiz feedback. It adapts reading and quizzes; full simulations, labs, projects, and other original blocks remain in the source lessons. It skips a derived storyboard if the source cannot fit the validated short-story schema.

The existing `MicroLesson` import accepts optional fields:

- `course: { id, title, summary, position }` creates a named course. Repeat the course details consistently and assign distinct positive positions. Parsed combined libraries reject conflicting definitions and duplicate positions. Lessons without this field remain in subject collections.
- `presentation.slides` supplies 2–8 `{ title, body }` reading slides.
- `presentation.story` supplies a versioned storyboard. Content without a custom presentation gets derived reading slides and, when suitable, an interactive story.

The learning-material importer retains the one-choice, one-match, one-order assessment contract and its 20-lesson/100,000-character library limits. Material review shows the course, slides, script, and answer explanations before import. The ChatGPT prompt describes slides and named-course metadata. A complete editable example is in `docs/content-templates/sorted-search-lesson.json` and downloadable from My material. The installed `knowledge-course-authoring` skill covers knowledge maps, provenance, prerequisites, course structure, scripts, and assessments; provenance and prerequisite manifests are authoring artifacts, not currently imported runtime fields.

## Story direction

`packages/learning-model/src/storyboard.ts` validates a directed acyclic graph of explain and checkpoint scenes. Explain scenes have timed beats, captions, complete visual snapshots, and a next-scene link. Checkpoints have explicit options, feedback, correctness, and branch destinations. Missing links, cycles, unreachable scenes, duplicate option labels, invalid snapshots, and timing limits reject the complete import.

Feed stories render through `storyCarouselPages` as horizontal, reader-paced carousels on web and native. Each explain beat is a complete page; an unanswered checkpoint blocks the next branch. A committed choice shows feedback before the learner continues, and Previous retains that choice. The final answer remains on the selected path, with no second reveal box. Timings stay compatible with the import schema but never advance these text cards. Reserve Play for actual video or staged timed content after its presentation has been reviewed for readable pacing. The existing `directStory` director remains available for future timed delivery; the feed does not use it.

These are rendered animated lessons, not encoded video files or recorded narration. The schema does not accept executable scripts or arbitrary component references. Captions and a readable script accompany every story. Future audio/video assets need validated media references, caption tracks, and platform media adapters.

## Learning evidence

Discovery exposure, story completion, and exploratory challenges do not write adaptive mastery or course XP. The full lesson remains the assessment and persistence boundary. Reusing a revealed practice question does not establish performance on a fresh assessment. Authors should vary later checks when measuring transfer.

## Validation

Shared tests cover branching, beat navigation, clock cancellation, malformed graphs, authoring limits, named-course ordering, feedback preservation, and review paging. Web/native interaction tests cover playable controls, exact lesson links, topic/course transitions, position restoration, and offscreen pausing. Production builds export web, iOS, and Android. This pass did not include browser visual QA or a native simulator run; exported native bundles are not App Store releases.
