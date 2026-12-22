The algorithms course includes 45 focused technique lessons, alongside the existing 47 foundations and labs. All 58 public coding exercises have a concrete learning path. Open **Learn** in an exercise to follow its prerequisites, or select **Learn the techniques** in the practice library. Lessons link back to exercises that use their technique, including prerequisite applications. Red-black insertion and range-minimum segment trees are explicitly scoped extension lessons with concept checks and executable teaching code; the public runner has no equivalent full coding questions yet.

Material teaches recognition signals, the state invariant and its justification, a constructed worked example, executable JavaScript and Python patterns, complexity assumptions, common traps, and a changed-case application check with feedback for each choice. The paths cover cursor scans, reversal, prefix/suffix products, hashing, sliding windows, stacks and queues, pointer rewiring and Floyd cycle entry, tree recursion and BST bounds, heaps, graphs, binary search, backtracking, dynamic programming, greedy proofs, tries, union-find, LRU caches, Fenwick trees, segment trees and left-leaning red-black insertion. The new DFS/BFS comparison demonstrates different first routes on one graph; the three new lessons each add a topology diagram, conditional operation comparison and three checks. Existing lessons supply the complete bubble, merge, quick and jump-search implementations.

The content is shared by web and native clients through `@brainbuilder/courseware`. Lessons use portable text, code trace, quiz and reflection blocks. New code traces use Previous/Next at the learner's pace. The native text renderer displays every paragraph. Reading a lesson or inspecting a pattern does not mark a coding question solved: only a successful full code submission does that. Course completion requires each lesson to be completed; completing the final lesson no longer awards the preceding lessons. Every check in a lesson must pass before completion is available. These short checks support practice and course progress; they do not claim long-term mastery.

The source registry attaches the exact chapter or lecture scope to each authored lesson. It links Princeton's algorithm chapters, MIT's dynamic-programming and greedy lecture notes, and the original Fenwick reference. Exercise-specific conventions come from `coding-public-catalog.json`; private grading data is never used in authoring or included in the export. All examples are original constructed inputs, checked by running both language patterns. No external prose or media is copied.

The public export at `/learning/coding-techniques.json` includes the complete authored material, prerequisite IDs, source records, example fixtures and exercise coverage. `npm run build -w apps/web` refreshes it before building. The export is a portable curriculum document; it is not a MicroLesson import pack with manufactured match/order games.

Authoring applies the knowledge-course-authoring pipeline, micro-content-design, question-explainer, worked-example and challenge skills. The pipeline records every registered format decision; comparison, image and directed-story entries are skipped where a second presentation repeats the same mechanism. The actual course assembly and generated drafts are retained in `content-studio/runs/coding-techniques-20261005`. Independent review covers teaching, calculations, source scope, checks and skips. The supplemental three-lesson run is retained in `content-studio/runs/problem-solving-structures-20261005`, with actual vector-visual and comparison drafts as well as question/worked/challenge material. See `docs/problem-solving-structures.md` for scope and validation. A passing structural check alone does not prove educational correctness.

Validate with:

```sh
node scripts/export-coding-techniques.mjs
npm run test -w packages/courseware
npm run typecheck -w apps/web
npm run typecheck -w apps/mobile
node scripts/content-pipeline.mjs check content-studio/runs/coding-techniques-20261005 --review
python3 scripts/verify-technique-curriculum.py
```

For a new authoring pass, retain the existing reviewed run and choose a new run directory with `node scripts/build-technique-curriculum.mjs content-studio/runs/<new-id>`. Update the content records and coverage mapping together. Re-execute the examples and review the new bytes before publishing.
