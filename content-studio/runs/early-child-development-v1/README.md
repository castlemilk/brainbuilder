# Early child development — library run

Selected course: **Small moments, growing minds** (six lessons, birth–5, caregiver audience).

- `course.md`: readable course with six diagrams, activities and linked references.
- `pack.json`: portable import pack; same bytes shipped in `packages/learning-model/src/content/early-child-development.json` for web and native.
- `run.json`: source brief, objective/prerequisite graph, registered skills and task IDs.
- `drafts/`: all 36 format decisions (34 content drafts, two pedagogical skips).
- `assembly.json`: six selections, media availability and assessment scope.
- `review.json`: independent AI-assisted editorial decisions bound to the checked digest.
- `assets/`: six original SVG diagrams with text alternatives.

Use `node scripts/content-pipeline.mjs check content-studio/runs/early-child-development-v1 --review` from the workspace to check review currency. Changes to shared skill instructions require re-review; a green check is not medical certification.

The app exposes the course through Courses / Child development, a six-lesson practice session and the scrolling course. The feed currently offers alternate presentations of each lesson; these are not additional learning objectives. Diagram binding is not in the current portable presentation schema; complete text equivalents and the subject cover are supplied in app, and actual diagrams are in the reader. No audio or video was produced.

The run surfaced a contract inconsistency: the comparison skill describes slides as optional while the pipeline checker requires them. This edition supplies proper comparison decks; a future library update should reconcile the documentation and checker without silently changing historical runs.
