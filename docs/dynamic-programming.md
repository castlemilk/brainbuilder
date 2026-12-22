The dedicated dynamic programming course opens at `/courses/dynamic-programming`. It adds 16 workshops in four stages, with 48 graded concept challenges and links to eight existing JavaScript/Python coding exercises. Web and native clients share the same authored material and challenge rules through `@brainbuilder/courseware`.

The stages move from defining states, repeated work, memoization and tabulation to rolling memory, maximum subarrays, minimum coins and obstacle grids. They then introduce capacity/item choices, update direction, word boundaries and two-string prefixes, before teaching edit distance, solution reconstruction, cost analysis and an independent derivation capstone. The ordered prerequisite path explains what a learner needs before an exercise. Learners can browse later workshops; within a workshop, challenges unlock sequentially after correct answers.

Each workshop explains recognition signals, the exact state meaning, base cases, recurrence, evaluation order, why the recurrence works, its invariant, costs and common mistakes. A manually stepped table or register trace shows exact values with row/column labels, active cells and dependency cells. Text explains every step. Complete JavaScript and Python patterns use the same original constructed example and are verified by execution.

Each workshop contains guided, application and transfer challenges. The first provides scaffolding; later challenges change the input, remove support or ask the learner to diagnose a state, transition or boundary condition. Choices include feedback specific to the misconception. Numeric cells use explicit checking and reject incomplete or non-integer input without counting it as a wrong attempt. A checked answer exposes the worked reasoning. Hints and early solution reveals preserve assistance evidence and do not unlock the next challenge by themselves.

The shared engine records attempts, first-attempt correctness, hint use and solution reveals separately. Revisiting a passed challenge does not manufacture more attempts. Saved answers are revalidated against the current authored answers, and a changed lesson revision resets that workshop's evidence. Web saves drafts, trace position and progress in its own localStorage namespace. Native saves the same workshop evidence and drafts using its existing persistent file adapter. These records represent guided practice and workshop completion. Only a successful full submission in the existing code runner awards a solved coding exercise.

The public curriculum document at `/learning/dynamic-programming.json` includes all material, examples, challenges, source references, stage definitions, prerequisite paths and coverage. The eight existing exercise contracts come from `coding-public-catalog.json`; private grading data is excluded. Original teaching examples and diagrams are distinguished from the bounded general principles supported by MIT OpenCourseWare lecture sections. The reusable authoring prompt is in `content-studio/prompts/dynamic-programming-authoring.md`.

The authoring run at `content-studio/runs/dynamic-programming-20261005` records all six registered micro-content format decisions for every workshop. Questions, worked examples and challenges have concrete drafts. Visual drafts include generated SVGs of the actual labelled board, with text alternatives. Comparisons are used where contrasting a mistaken or alternative formulation teaches a distinct rule. Unused formats have objective-specific skip reasons. The hashed assembly includes the complete lesson records and the exact workshop rules. An independent educational review must check the actual drafts, calculations, source scope, assets, format choices and assembly before publication; a structural check alone is insufficient.

Validate the material and clients with:

```sh
node scripts/export-dynamic-programming.mjs
npm run test -w packages/courseware
npm run test -w apps/web
npm run test -w apps/mobile
npm run typecheck -w apps/web
npm run typecheck -w apps/mobile
npm run build -w apps/web
npm run build -w apps/mobile
node scripts/content-pipeline.mjs check content-studio/runs/dynamic-programming-20261005 --review
python3 scripts/verify-dynamic-programming.py
```

For another authoring pass, choose a new run directory with `node scripts/build-dp-curriculum.mjs content-studio/runs/<new-id>`. During an unapproved pass, `--refresh` updates only changed drafts and preserves revision history. Re-export, execute both patterns and review the current digest after any material change. Web builds refresh both public curriculum exports. The DP addition uses the existing isolated code runner and does not require a new backend service.
