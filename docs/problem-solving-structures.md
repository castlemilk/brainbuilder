The algorithms course now has 45 focused technique lessons plus 47 foundations and labs. The new DFS/BFS comparison, left-leaning red-black insertion and segment-tree lessons each include a labeled diagram, manually stepped worked states, complete JavaScript/Python patterns, aligned operation comparisons and three graded checks: guided prediction, changed-case application and transfer. All checks must pass before lesson completion; reading or checking a concept does not solve a coding exercise.

| Need | Material | Practice scope |
| --- | --- | --- |
| Fewest equal-cost moves versus depth-first exploration | `/courses/algorithms-data-structures/lessons/technique-dfs-bfs-choice` | Same cyclic graph, exact queues/frames/parents, two-hop BFS versus four-hop first DFS route; links to hop-distances and depth-first-order runner exercises. |
| Keep changing keys ordered without a chain-shaped BST | `/courses/algorithms-data-structures/lessons/technique-red-black-insertion` | Left-leaning 2–3 variant: incoming-link colors, rotations, splits, every black NIL path, insertion/search/inorder and whole-tree checks. Insertion only; no full red-black runner exercise or deletion claim. |
| Dynamic point assignments and interval minima | `/courses/algorithms-data-structures/lessons/technique-segment-tree` | Half-open ranges, padding, disjoint covers, updates that increase or decrease the old minimum, empty interval semantics. Concept checks and executable teaching code; existing mutable-range-sums runner exercise grades sums, not this minimum API. |
| Pick each item at most once under capacity | `/courses/dynamic-programming/lessons/dp-knapsack` and `dp-loop-direction` | Previous item layers, table recurrence, downward compressed updates and the difference from unlimited reuse; existing zero-one-knapsack runner exercise. |
| Other useful structures | Existing heap-top-k/heap-streams, trie-prefix, union-find, fenwick-blocks, monotonic-stack and lru-recency technique lessons | Actual code, worked invariants and exercise paths; choose by required operations, aggregate, update pattern and guarantees. |

The red-black comparison separates exact-key hash lookup, heap extremes and ordered predecessor/range queries. The segment-tree comparison separates fixed sums, dynamic sums and dynamic minima. These choices are conditional: neither a traversal nor a data structure is universally best. General red-black conventions can differ from the stricter left-leaning rules taught here. Range updates, lazy propagation, rank/select augmentation and red-black deletion are further extensions.

Web draws the exact topology as an accessible SVG with a complete visible text equivalent and keyboard-scrollable diagram region on phones. Native uses the same complete node/relation/caption explanation without requiring a new graphics dependency. Sources and portable records are public at `/learning/coding-techniques.json`; the dedicated DP export remains `/learning/dynamic-programming.json`. No private grading data is used for authoring.

Primary source scopes include Princeton's [graph chapter](https://algs4.cs.princeton.edu/41graph/), [BFS parent-path implementation](https://algs4.cs.princeton.edu/41graph/BreadthFirstPaths.java.html), [nonrecursive DFS](https://algs4.cs.princeton.edu/41graph/NonrecursiveDFS.java.html), [balanced search trees](https://algs4.cs.princeton.edu/33balanced/) and [LLRB implementation](https://algs4.cs.princeton.edu/33balanced/RedBlackBST.java.html), plus CMU 15-451 Spring 2024 [Lecture 8 range-query notes](https://www.cs.cmu.edu/~15451-s24/notes.pdf), printed pp.86–90 and92–93. Graphs, tree keys, arrays, diagrams and instructional prose are original constructed material.

The supplemental authoring run is `content-studio/runs/problem-solving-structures-20261005`. It preserves the earlier approved 42-technique and 16-DP runs. All six format decisions are recorded per new lesson: question explainer, worked example, comparison, vector visual and graded challenge drafts are selected; a second branching story is skipped because it duplicates the same transitions and feedback. The assembly hashes full records, their actual compiled CourseLesson blocks and the converter. Independent review checks the current bytes, source bounds, diagram states, all nine answers, language executions and unchanged legacy records before publication.

Validate with:

```sh
node scripts/export-coding-techniques.mjs
npm run test -w packages/courseware
npm run test -w apps/web
npm run test -w apps/mobile
npm run build -w apps/web
npm run build -w apps/mobile
node scripts/content-pipeline.mjs check content-studio/runs/problem-solving-structures-20261005 --review
python3 scripts/verify-technique-curriculum.py
python3 scripts/verify-dynamic-programming.py
python3 scripts/verify-coding-videos.py --require-audio
```

Run a fresh authoring pass with `node scripts/build-structure-curriculum.mjs content-studio/runs/<new-id>`. Within an unapproved pass, `--refresh` preserves changed draft revisions. Re-export and re-review after any changed material. Native export and component tests verify portable integration; they do not claim physical-device execution.

The final material review approved digest `02b90750148b0d1549122500be2bb40c4ed3a1f4dc8a5fdaff7a69d4f0fb784b`: 18 decisions, 15 selected drafts and three story skips. The independent report is `docs/problem-solving-structures-material-review.md`; it records 33,260 language executions and 106,504 independently enumerated completed red-black insertion prefixes. All 530 repository tests passed (courseware103, web122, learning-model219, native86), both client typechecks passed, and production web plus fresh iOS/Android exports succeeded. Browser verification covered all three diagrams, diagram-only scrolling at390px, specific wrong-answer remediation, and completion remaining disabled until every check passed. Completing a new lesson recorded1/92, without claiming preceding lessons complete. Physical native devices were not exercised.
