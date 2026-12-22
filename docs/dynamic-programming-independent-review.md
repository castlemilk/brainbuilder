# Independent dynamic programming review

Reviewed on 2026-10-05 using `micro-content-review`, the common micro-content design contract, and all six versioned generator skills supplied by this run.

The reviewed run is `content-studio/runs/dynamic-programming-20261005`, with digest `ffb54727a7c1eea1a06454c8b1353b20ad498d9068a1748f84b27b2b1ad4bd1d`. Its `review.json` records 96 individual decisions: 70 actual drafts approved and 26 format skips justified. `node scripts/content-pipeline.mjs check content-studio/runs/dynamic-programming-20261005 --review` confirms that this review is current, with host parsing and assembly passing. Structural validation supports review freshness; it does not establish factual correctness by itself.

## Actual review scope

Read all 16 authored lessons, their 48 challenges, four-step traces, complete JavaScript and Python implementations, state/base/recurrence/order reasoning, prerequisites, costs and boundary explanations. Read all 70 current drafts and 26 actual skip decisions, including all revised causal question and visual answers. The six completed comparisons hold their comparison criteria constant and give conditional conclusions. Skipped comparisons repeat boundaries already taught by the corresponding trace and changed-case challenges; the separate story format would duplicate the existing manual trace and decision workshop.

The assembly contains the complete authored material and exact workshop engine source. Those bytes match the current records and engine. Worked traces, game choices and indexed answers preserve the corresponding approved drafts. The prerequisite graph progresses through four stages without a cycle. Source mappings agree with the supplied brief and reference scopes; the original stair, grid and segmentation examples are derived teaching cases rather than attributed source exercises. Primary-source retrieval was verified by the coordinating agent; this independent review checked the supplied source evidence and actual claims.

Rendered and visually inspected all 16 final SVG assets at their actual dimensions. Their values, dependency provenance, labels and captions agree with the numerical traces; equivalent text describes the labelled data and transition. They are diagrams, not recorded video or audio.

## Independent calculation

Executed 583 fresh cases per language, or 1,166 successful implementation evaluations, against separately computed oracles. The oracles enumerate stair routes, contiguous subarrays, right/down grid routes with obstacles, once-only item subsets, word segmentation paths and common subsequences; they use shortest-path search for coin counts and edit distance. They also verify valid maximal recovered subsequences rather than assuming a single acceptable tie outcome.

| Lesson | Cases per language |
| --- | ---: |
| State meaning | 11 |
| Overlapping subproblems | 11 |
| Memoization | 11 |
| Tabulation | 11 |
| Rolling state | 11 |
| Ending-here state | 121 |
| Minimum coins | 78 |
| Grid paths | 70 |
| 0/1 knapsack | 40 |
| Loop direction | 40 |
| Word boundaries | 8 |
| Longest common subsequence | 49 |
| Edit distance | 25 |
| Reconstruction | 49 |
| Complexity accounting | 40 |
| Changed-objective capstone | 8 |

Cases include empty inputs, nonempty all-negative arrays, unreachable amounts/prefixes, blocked starts and destinations, greedy traps, positive-weight once-only item availability, dictionary duplicates/empty entries, unmatched strings and reconstruction ties. Complexity claims were checked separately: numeric-capacity DP is pseudo-polynomial in binary capacity length, copied string slices can increase character work, exact integers do not have constant bit cost, and output/recovery storage is distinct from scalar optimum computation.

## Findings repaired and rechecked

- Correct choices initially always appeared first. The 30 actual choice challenges now place the answer first, middle and last ten times each, preserving option identities and feedback.
- The compressed knapsack final board displayed an overwritten lower-capacity value as a dependency. Explicit before/after item rows now identify old capacity 3 as value 3, yielding final capacity 6 value 7. Rolling-state diagrams likewise identify old/new register values.
- The tabulation question incorrectly named its moves-1-or-3 stair example Fibonacci. The actual question and explanation now describe the corresponding stair routes.
- Question and visual conclusions initially repeated objectives instead of answering their questions. All 32 current conclusions were reread after replacement with concrete causal resolutions.
- Long complexity column headings overlapped in the SVG. Widths now derive from the longest heading, and all 16 final assets were visually rechecked.
- Source scope was corrected so the MIT alternating coin game is not claimed as a minimum-coin-change source. The final reference supports the relevant dependency/state principles and LCS material.

No blocking findings remain against the recorded digest.

## Native behavior verification

The final native suite passes 82 tests in 15 suites, and mobile TypeScript checking passes. Actual native controls complete all 48 authored challenges, including valid wrong answers, malformed numeric input without attempt increments, sequential gating, help/reveal behavior, persisted drafts and unchanged first-attempt/help evidence on resume. A correct answer shows its full causal solution without retroactively marking it assisted. Coding practice links open the existing runner workspace without declaring a problem solved, and returning restores the separate DP path without changing the original course progress.

These are component/storage/implementation checks, not physical device execution. The coordinating agent separately verified phone-width browser flows and final iOS/Android exports. DP workshop completion describes the completed guided challenges; only the existing coding runner's full submission can establish coding-problem completion.
