import type { DPLesson } from "../dp-types";

/** Original teaching cases: verified arithmetic, explicit state meanings, and fresh practice. */
export const dynamicProgrammingLessons: DPLesson[] = [
  {
    "id": "dp-state",
    "revision": 1,
    "title": "What does one cell actually mean?",
    "summary": "Define a state in a complete sentence before calculating a table. Count stair routes and explain the empty route.",
    "stage": 1,
    "prerequisites": [],
    "objectives": [
      "Define a reusable subproblem with an index and an output meaning.",
      "Derive a base case from the problem, rather than memorizing a number.",
      "Explain why disjoint final moves let counts add."
    ],
    "recognition": "A route can end with one of a small set of moves, and routes to earlier positions can be reused. Our original example permits moves of 1 or 2 steps and asks for ordered routes to stair 4.",
    "stateMeaning": "ways[i] is the number of ordered routes from stair 0 to exactly stair i, using only 1-step and 2-step moves.",
    "recurrence": "ways[i] = ways[i-1] + ways[i-2] for i >= 2. The two terms classify routes by their final move, so no route belongs to both groups.",
    "baseCases": "ways[0] = 1: the empty route reaches the start. ways[1] = 1. Treat negative positions as contributing zero, not as additional routes.",
    "evaluationOrder": "Fill indices from 0 toward n. Each new cell needs only smaller indices.",
    "why": "For stair 4, a route ending in 1 has a unique route to stair 3 before it; a route ending in 2 has a unique route to stair 2. Removing the final move is reversible, so adding the two counts neither misses nor duplicates routes.",
    "invariant": "After filling i, each ways[k] for 0 <= k <= i counts exactly all legal ordered routes to k.",
    "trace": [
      {
        "title": "Give the start a meaning",
        "explanation": "At stair 0 there is one empty route, and stair 1 has the single route [1]. These are meanings, not arbitrary seeds.",
        "board": {
          "caption": "Ordered routes with moves 1 or 2; target 4",
          "rowLabels": [
            "ways"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4"
          ],
          "cells": [
            [
              1,
              1,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Partition by the final move",
        "explanation": "Stair 2 receives one route from 1 and one from 0: [1,1] and [2]. Its count is 1 + 1 = 2.",
        "board": {
          "caption": "Ordered routes with moves 1 or 2; target 4",
          "rowLabels": [
            "ways"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4"
          ],
          "cells": [
            [
              1,
              1,
              2,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              2
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ]
          ]
        }
      },
      {
        "title": "Reuse solved counts",
        "explanation": "The two routes to 2 gain a final 1; the one route to 1 gains a final 2. Three routes reach 3.",
        "board": {
          "caption": "Ordered routes with moves 1 or 2; target 4",
          "rowLabels": [
            "ways"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4"
          ],
          "cells": [
            [
              1,
              1,
              2,
              3,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              3
            ]
          ],
          "dependencyCells": [
            [
              0,
              1
            ],
            [
              0,
              2
            ]
          ]
        }
      },
      {
        "title": "Resolve the original question",
        "explanation": "ways[4] = 3 + 2 = 5. Returning the last cell answers the exact target, while earlier cells remain reusable subproblems.",
        "board": {
          "caption": "Ordered routes with moves 1 or 2; target 4",
          "rowLabels": [
            "ways"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4"
          ],
          "cells": [
            [
              1,
              1,
              2,
              3,
              5
            ]
          ],
          "activeCells": [
            [
              0,
              4
            ]
          ],
          "dependencyCells": [
            [
              0,
              2
            ],
            [
              0,
              3
            ]
          ]
        }
      }
    ],
    "javascript": "function stairWays(n) {\n  const ways = Array(n + 1).fill(0);\n  ways[0] = 1;\n  for (let i = 1; i <= n; i++) {\n    ways[i] = ways[i - 1] + (i >= 2 ? ways[i - 2] : 0);\n  }\n  return ways[n];\n}",
    "python": "def stairWays(n):\n    ways = [0] * (n + 1)\n    ways[0] = 1\n    for i in range(1, n + 1):\n        ways[i] = ways[i - 1] + (ways[i - 2] if i >= 2 else 0)\n    return ways[n]",
    "example": {
      "functionName": "stairWays",
      "args": [
        4
      ],
      "expected": 5
    },
    "complexity": {
      "time": "O(n) additions for nonnegative integer n; counts must fit the numeric representation.",
      "space": "O(n) stored counts, including the start."
    },
    "pitfalls": [
      "Starting ways[0] at zero prevents every later route from starting.",
      "A count and a minimum cost have different base meanings: an empty route has count 1 but cost 0.",
      "Ordered routes distinguish [1,2] and [2,1]; unordered combinations require a different recurrence."
    ],
    "challenges": [
      {
        "id": "dp-state-guided",
        "level": "guided",
        "title": "Name the output",
        "kind": "choice",
        "prompt": "For a minimum-toll route, what should cost[0] mean and contain?",
        "context": [
          "Tolls are charged only when moving away from a checkpoint.",
          "cost[i] means the minimum paid toll to reach checkpoint i from checkpoint 0."
        ],
        "options": [
          {
            "id": "2",
            "label": "Infinity: no move has happened.",
            "feedback": "The start is already reachable; infinity would mean no route exists."
          },
          {
            "id": "0",
            "label": "0: reaching the start requires no paid move.",
            "feedback": "The state measures paid cost, so the empty route costs zero."
          },
          {
            "id": "1",
            "label": "1: there is one empty route.",
            "feedback": "One is the number of empty routes, not its paid cost."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The state asks for paid cost, not the number of routes.",
          "The empty route reaches checkpoint 0 without paying, so cost[0] = 0."
        ],
        "hints": [
          "Read the unit the state returns: money or a route count.",
          "Ask whether the start is already reached before any move."
        ],
        "successFeedback": "The empty route reaches checkpoint 0 without paying, so cost[0] = 0."
      },
      {
        "id": "dp-state-apply",
        "level": "apply",
        "title": "Change the allowed move",
        "kind": "cells",
        "prompt": "Now allow moves of 1 or 3 steps. Fill the counts to stairs 3 and 4.",
        "context": [
          "ways[0] = 1; ways[1] = 1; ways[2] = 1.",
          "Ordered routes count separately. Use only allowed final moves."
        ],
        "fields": [
          {
            "id": "w3",
            "label": "ways[3]",
            "expected": 2,
            "feedback": "Use the predecessor at 2 for a final 1 and the predecessor at 0 for a final 3."
          },
          {
            "id": "w4",
            "label": "ways[4]",
            "expected": 3,
            "feedback": "Use the predecessor at 3 for a final 1 and the predecessor at 1 for a final 3."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "ways[3] = ways[2] + ways[0] = 1 + 1 = 2.",
          "ways[4] = ways[3] + ways[1] = 2 + 1 = 3; the routes are [1,1,1,1], [1,3], and [3,1]."
        ],
        "hints": [
          "Classify each route by its final allowed move.",
          "A move of 3 uses a predecessor three stairs earlier."
        ],
        "successFeedback": "ways[4] = ways[3] + ways[1] = 2 + 1 = 3; the routes are [1,1,1,1], [1,3], and [3,1].",
        "board": {
          "caption": "New case: moves 1 or 3",
          "rowLabels": [
            "ways"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4"
          ],
          "cells": [
            [
              1,
              1,
              1,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              3
            ],
            [
              0,
              4
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ],
            [
              0,
              2
            ]
          ]
        }
      },
      {
        "id": "dp-state-transfer",
        "level": "transfer",
        "title": "An unavailable landing",
        "kind": "cells",
        "prompt": "With moves of 1 or 2, stair 2 is blocked. What are ways[2] and ways[4]?",
        "context": [
          "You may jump over stair 2, but may never land there.",
          "ways[0] = 1 and ways[1] = 1."
        ],
        "fields": [
          {
            "id": "blocked",
            "label": "ways[2]",
            "expected": 0,
            "feedback": "A blocked landing has no legal route ending there."
          },
          {
            "id": "target",
            "label": "ways[4]",
            "expected": 1,
            "feedback": "First recompute ways[3] from the legal predecessors, then ways[4]."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "ways[2] = 0 because no route may land on it.",
          "ways[3] = ways[2] + ways[1] = 1. ways[4] = ways[3] + ways[2] = 1.",
          "The only route is [1,2,1]; blocking a state changes its value, not the meaning of the remaining states."
        ],
        "hints": [
          "A blocked stair contributes no route to later landings.",
          "Jumping over a blocked stair differs from landing on it."
        ],
        "successFeedback": "The only route is [1,2,1]; blocking a state changes its value, not the meaning of the remaining states.",
        "board": {
          "caption": "Blocked stair 2; moves 1 or 2",
          "rowLabels": [
            "ways"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4"
          ],
          "cells": [
            [
              1,
              1,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              2
            ],
            [
              0,
              4
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ]
          ]
        }
      }
    ],
    "practiceProblemIds": [],
    "sourceIds": [
      "mit-dp-foundations"
    ]
  },
  {
    "id": "dp-overlap",
    "revision": 1,
    "title": "Why does recursion repeat the same work?",
    "summary": "Separate the number of calls from the number of distinct Fibonacci states.",
    "stage": 1,
    "prerequisites": [
      "dp-state"
    ],
    "objectives": [
      "Recognize repeated subproblems in a recursion tree.",
      "Count distinct state keys instead of paths through calls.",
      "Explain why recursion alone is not dynamic programming."
    ],
    "recognition": "A recursive definition makes several requests for the same input. For F(6), the branch F(5) requests F(4), even though the other main branch already asks for F(4).",
    "stateMeaning": "F(k) is the k-th Fibonacci value under F(0) = 0 and F(1) = 1. Calls with the same k ask the same question.",
    "recurrence": "F(k) = F(k-1) + F(k-2) for k >= 2.",
    "baseCases": "F(0) = 0 and F(1) = 1; these differ from the stair-route base because they define a different sequence.",
    "evaluationOrder": "Naive recursion follows each branch separately. A table can instead evaluate distinct indices in increasing order.",
    "why": "Repeating F(4) does not create a new state. A recursion tree duplicates the request along different branches; the state graph has only one vertex for each k. Saving the answer at that vertex is the change that removes repeated computation.",
    "invariant": "Every call F(k) returns the same value for a fixed k; without a cache, that fact does not prevent recomputing it.",
    "trace": [
      {
        "title": "Fix the two bases",
        "explanation": "The convention is F(0) = 0 and F(1) = 1. The board tracks distinct answers, not the number of calls.",
        "board": {
          "caption": "Distinct Fibonacci answers; original target 6",
          "rowLabels": [
            "F"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              0,
              1,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Solve one repeated kind of request",
        "explanation": "F(2) = 1. In the naive call tree for F(6), F(2) is evaluated five separate times despite always returning this value.",
        "board": {
          "caption": "Distinct Fibonacci answers; original target 6",
          "rowLabels": [
            "F"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              0,
              1,
              1,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              2
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ]
          ]
        }
      },
      {
        "title": "Spot the overlap",
        "explanation": "F(4) = F(3) + F(2) = 3. It is requested from both the F(5) branch and the root F(6) branch. Repeated requests have one state key: 4.",
        "board": {
          "caption": "Distinct Fibonacci answers; original target 6",
          "rowLabels": [
            "F"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              0,
              1,
              1,
              2,
              3,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              4
            ]
          ],
          "dependencyCells": [
            [
              0,
              2
            ],
            [
              0,
              3
            ]
          ]
        }
      },
      {
        "title": "Compare tree work to state work",
        "explanation": "The result is F(6) = 8. There are only seven distinct keys, 0 through 6, but the uncached implementation makes 25 total calls.",
        "board": {
          "caption": "Distinct Fibonacci answers; original target 6",
          "rowLabels": [
            "F"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              0,
              1,
              1,
              2,
              3,
              5,
              8
            ]
          ],
          "activeCells": [
            [
              0,
              6
            ]
          ],
          "dependencyCells": [
            [
              0,
              4
            ],
            [
              0,
              5
            ]
          ]
        }
      }
    ],
    "javascript": "function uncachedFib(n) {\n  if (n <= 1) return n;\n  return uncachedFib(n - 1) + uncachedFib(n - 2);\n}",
    "python": "def uncachedFib(n):\n    if n <= 1:\n        return n\n    return uncachedFib(n - 1) + uncachedFib(n - 2)",
    "example": {
      "functionName": "uncachedFib",
      "args": [
        6
      ],
      "expected": 8
    },
    "complexity": {
      "time": "Exponential time: Θ(phi^n) calls for nonnegative n, where phi is the golden ratio; arithmetic assumed constant cost.",
      "space": "O(n) maximum recursion depth; the recursion tree is not stored all at once."
    },
    "pitfalls": [
      "A short recursive function can still do exponential work.",
      "Counting only n distinct inputs does not bound uncached call count.",
      "Merge sort also recurses, but its independent halves do not repeat the same state in this way."
    ],
    "challenges": [
      {
        "id": "dp-overlap-guided",
        "level": "guided",
        "title": "Identify one state",
        "kind": "choice",
        "prompt": "In F(7), two branches request F(5). What makes those requests the same subproblem?",
        "context": [
          "F(0) = 0 and F(1) = 1.",
          "There are no changing parameters besides k."
        ],
        "options": [
          {
            "id": "0",
            "label": "Both have the same input k = 5 and the same output meaning.",
            "feedback": "A state key captures everything that changes its answer."
          },
          {
            "id": "1",
            "label": "Both occur at the same recursion depth.",
            "feedback": "Equal depth does not imply equal input; F(6) and F(5) can be siblings."
          },
          {
            "id": "2",
            "label": "They return a number smaller than F(7).",
            "feedback": "Many different subproblems return smaller numbers; size alone does not identify a state."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The function depends only on k.",
          "Both requests are for the identical value F(5), so one saved answer can serve both."
        ],
        "hints": [
          "Compare the function parameters, not the branch positions.",
          "Ask whether either request has information that changes its answer."
        ],
        "successFeedback": "Both requests are for the identical value F(5), so one saved answer can serve both."
      },
      {
        "id": "dp-overlap-apply",
        "level": "apply",
        "title": "Count reusable keys",
        "kind": "cells",
        "prompt": "If all keys from F(0) through F(8) are kept, how many distinct keys exist, and what is F(8)?",
        "context": [
          "F(0) = 0; F(1) = 1.",
          "A repeated request does not create another key."
        ],
        "fields": [
          {
            "id": "keys",
            "label": "Distinct keys",
            "expected": 9,
            "feedback": "Both endpoints 0 and 8 count as state keys."
          },
          {
            "id": "value",
            "label": "F(8)",
            "expected": 21,
            "feedback": "Apply the Fibonacci recurrence to each distinct index."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "The inclusive indices 0 through 8 contain 9 keys.",
          "The values end 5, 8, 13, 21, so F(8) = 21.",
          "The potentially large call tree can reuse a small set of answers."
        ],
        "hints": [
          "Count indices inclusively, including the two bases.",
          "Each next value is the sum of the previous two."
        ],
        "successFeedback": "The potentially large call tree can reuse a small set of answers."
      },
      {
        "id": "dp-overlap-transfer",
        "level": "transfer",
        "title": "When caching helps",
        "kind": "choice",
        "prompt": "Which situation provides a reason to add memoization?",
        "context": [
          "Assume computing each uncached state is expensive.",
          "All parameters determining an answer are included in the key."
        ],
        "options": [
          {
            "id": "1",
            "label": "Every recursive call has a different state and is visited once.",
            "feedback": "There is no repeated state work to remove; caching may only add storage."
          },
          {
            "id": "2",
            "label": "Two calls have different keys but similar answers.",
            "feedback": "Similar results are not interchangeable; the key must identify the exact question."
          },
          {
            "id": "0",
            "label": "Many branches repeatedly request the same state.",
            "feedback": "A saved answer eliminates repeated computation of that state."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Memoization reuses answers to identical questions.",
          "Its time saving comes from repeated states, not from recursion or similar-looking outputs alone."
        ],
        "hints": [
          "Look for repeated questions, not merely repeated syntax.",
          "Consider whether a stored answer will ever be requested again."
        ],
        "successFeedback": "Its time saving comes from repeated states, not from recursion or similar-looking outputs alone."
      }
    ],
    "practiceProblemIds": [
      "fibonacci-value"
    ],
    "sourceIds": [
      "mit-dp-foundations"
    ]
  },
  {
    "id": "dp-memoization",
    "revision": 1,
    "title": "How do you reuse an answer safely?",
    "summary": "Cache completed results by the full state key, including valid zero answers.",
    "stage": 1,
    "prerequisites": [
      "dp-overlap"
    ],
    "objectives": [
      "Distinguish a missing result from a zero result.",
      "Cache each completed state once.",
      "Account for recursion depth as well as cache storage."
    ],
    "recognition": "You have a correct acyclic recursive rule and repeated states. Add a cache without changing the meaning of the rule.",
    "stateMeaning": "memo[k] stores F(k) after it has been fully solved. An absent key means not solved yet, while zero is a legitimate saved value.",
    "recurrence": "On a cache hit return memo[k]. Otherwise solve F(k-1) and F(k-2), add them, save the completed result, then return it.",
    "baseCases": "Seed memo[0] = 0 and memo[1] = 1. Use a membership test, not a truthiness test.",
    "evaluationOrder": "Top-down requests descend to smaller indices. Save a state after its dependencies return. This acyclic dependency order eventually reaches a base.",
    "why": "The first request for k performs its work; later requests perform a lookup. For target 7 there are six nonbase keys, 2 through 7. Each is computed once, although it may be requested several times.",
    "invariant": "Every key present in memo maps to the correct completed Fibonacci value; every absent key remains unsolved.",
    "trace": [
      {
        "title": "Separate zero from missing",
        "explanation": "The cache already contains keys 0 and 1. F(0) = 0 is a stored answer even though zero is falsy in JavaScript.",
        "board": {
          "caption": "Completed memo entries after returning subcalls for target 7",
          "rowLabels": [
            "memo"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7"
          ],
          "cells": [
            [
              0,
              1,
              null,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Save only after solving",
        "explanation": "The first F(2) request reads both bases, obtains 1, and saves it. Any later F(2) request returns this stored value.",
        "board": {
          "caption": "Completed memo entries after returning subcalls for target 7",
          "rowLabels": [
            "memo"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7"
          ],
          "cells": [
            [
              0,
              1,
              1,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              2
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ]
          ]
        }
      },
      {
        "title": "Reuse the overlapping branch",
        "explanation": "After F(3) is complete, F(4) reads stored F(3) and F(2). It saves 3; there is no second recursive expansion of F(2).",
        "board": {
          "caption": "Completed memo entries after returning subcalls for target 7",
          "rowLabels": [
            "memo"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7"
          ],
          "cells": [
            [
              0,
              1,
              1,
              2,
              3,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              4
            ]
          ],
          "dependencyCells": [
            [
              0,
              2
            ],
            [
              0,
              3
            ]
          ]
        }
      },
      {
        "title": "Return the requested state",
        "explanation": "F(7) reads saved F(6) = 8 and F(5) = 5 and saves 13. All keys 0 through 7 are now complete.",
        "board": {
          "caption": "Completed memo entries after returning subcalls for target 7",
          "rowLabels": [
            "memo"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7"
          ],
          "cells": [
            [
              0,
              1,
              1,
              2,
              3,
              5,
              8,
              13
            ]
          ],
          "activeCells": [
            [
              0,
              7
            ]
          ],
          "dependencyCells": [
            [
              0,
              5
            ],
            [
              0,
              6
            ]
          ]
        }
      }
    ],
    "javascript": "function memoFib(n) {\n  const memo = new Map([[0, 0], [1, 1]]);\n  function solve(k) {\n    if (memo.has(k)) return memo.get(k);\n    const answer = solve(k - 1) + solve(k - 2);\n    memo.set(k, answer);\n    return answer;\n  }\n  return solve(n);\n}",
    "python": "def memoFib(n):\n    memo = {0: 0, 1: 1}\n    def solve(k):\n        if k in memo:\n            return memo[k]\n        answer = solve(k - 1) + solve(k - 2)\n        memo[k] = answer\n        return answer\n    return solve(n)",
    "example": {
      "functionName": "memoFib",
      "args": [
        7
      ],
      "expected": 13
    },
    "complexity": {
      "time": "O(n) state work assuming constant-time lookup and bounded arithmetic; JavaScript Map lookup is implementation dependent.",
      "space": "O(n) cache entries plus O(n) recursion depth; avoid very large recursive inputs."
    },
    "pitfalls": [
      "if (memo.get(k)) confuses a cached zero with a miss; use memo.has(k).",
      "An index-only key is unsafe if the result also depends on remaining capacity or another changing parameter.",
      "Caching alone does not resolve cyclic dependencies; define a decreasing state measure."
    ],
    "challenges": [
      {
        "id": "dp-memoization-guided",
        "level": "guided",
        "title": "A saved zero",
        "kind": "choice",
        "prompt": "A cache contains {0: 0}. Which lookup preserves that saved answer?",
        "context": [
          "Zero is a valid result.",
          "A miss means the key is absent, not that its value is falsy."
        ],
        "options": [
          {
            "id": "1",
            "label": "Recompute whenever the cached value is falsy.",
            "feedback": "This treats a valid zero as missing and repeats work."
          },
          {
            "id": "2",
            "label": "Replace every zero by 1 so truthiness works.",
            "feedback": "Changing a result changes the mathematical problem."
          },
          {
            "id": "0",
            "label": "Check whether the cache has key 0.",
            "feedback": "Membership distinguishes absence from any valid value."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The key is present even though its value is zero.",
          "Use memo.has(k) in JavaScript or k in memo in Python, then return the stored value."
        ],
        "hints": [
          "Separate the presence of a key from its value.",
          "Ask whether zero answers should be reusable."
        ],
        "successFeedback": "Use memo.has(k) in JavaScript or k in memo in Python, then return the stored value."
      },
      {
        "id": "dp-memoization-apply",
        "level": "apply",
        "title": "Count first computations",
        "kind": "cells",
        "prompt": "For memoized F(9), with keys 0 and 1 preseeded, how many nonbase states are computed and what result is returned?",
        "context": [
          "The function computes every index from 2 through 9 exactly once.",
          "F(0) = 0 and F(1) = 1."
        ],
        "fields": [
          {
            "id": "work",
            "label": "Nonbase computations",
            "expected": 8,
            "feedback": "Count indices 2 through 9 inclusively."
          },
          {
            "id": "value",
            "label": "F(9)",
            "expected": 34,
            "feedback": "Each completed state adds the preceding two Fibonacci values."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "The eight nonbase keys are 2, 3, 4, 5, 6, 7, 8, and 9.",
          "F(7) = 13, F(8) = 21, and F(9) = 34.",
          "Request count can exceed eight, but each nonbase computation happens once."
        ],
        "hints": [
          "Count first computations, not every cache lookup.",
          "The two seeded bases require no new computation."
        ],
        "successFeedback": "Request count can exceed eight, but each nonbase computation happens once."
      },
      {
        "id": "dp-memoization-transfer",
        "level": "transfer",
        "title": "Complete the key",
        "kind": "choice",
        "prompt": "A recursive knapsack solve(i, remaining) returns the best value from items i onward. Which cache key is safe?",
        "context": [
          "An item may fit with remaining = 5 but fail with remaining = 1.",
          "The item list is fixed during one call to the solver."
        ],
        "options": [
          {
            "id": "2",
            "label": "Only the value returned last time.",
            "feedback": "A result does not identify which input question it answers."
          },
          {
            "id": "0",
            "label": "The pair (i, remaining).",
            "feedback": "Both changing inputs determine the remaining subproblem."
          },
          {
            "id": "1",
            "label": "Only i.",
            "feedback": "Equal item index with different capacity can have different answers."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Changing either i or remaining changes the available choices.",
          "Cache by both changing parameters; otherwise an answer for one capacity can be returned for another."
        ],
        "hints": [
          "List every parameter that can change future legal choices.",
          "Try the same item index with two different remaining capacities."
        ],
        "successFeedback": "Cache by both changing parameters; otherwise an answer for one capacity can be returned for another."
      }
    ],
    "practiceProblemIds": [
      "fibonacci-value"
    ],
    "sourceIds": [
      "mit-dp-foundations"
    ]
  },
  {
    "id": "dp-tabulation",
    "revision": 1,
    "title": "Which cell must be solved first?",
    "summary": "Turn dependencies into a safe bottom-up order, using routes with moves of 1 or 3.",
    "stage": 1,
    "prerequisites": [
      "dp-memoization"
    ],
    "objectives": [
      "Read dependencies as an evaluation order.",
      "Fill a table without recursive calls.",
      "Reject an order that reads unsolved cells."
    ],
    "recognition": "Every dependency has a smaller index. A table can compute the same recurrence without a call stack.",
    "stateMeaning": "ways[i] counts ordered routes to exactly i using moves of 1 or 3.",
    "recurrence": "ways[i] = ways[i-1] + (i >= 3 ? ways[i-3] : 0) for i >= 1.",
    "baseCases": "ways[0] = 1. A move whose predecessor is negative contributes zero.",
    "evaluationOrder": "Visit i = 1, 2, ..., n. Both i-1 and i-3, when valid, have already been solved.",
    "why": "For original target 6 the table holds [1,1,1,2,3,4,6]. An increasing order is safe because a route must start at an earlier position. A descending loop would read zeros that are merely uncomputed, not proved unreachable.",
    "invariant": "Before computing i, every valid predecessor cell is complete; after computing it, the prefix through i is correct.",
    "trace": [
      {
        "title": "Establish the source",
        "explanation": "ways[0] = 1 creates the one empty route. All null cells on the board are unknown, not zero.",
        "board": {
          "caption": "Moves 1 or 3; null means not evaluated yet",
          "rowLabels": [
            "ways"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              1,
              null,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              0
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Handle unavailable predecessors",
        "explanation": "ways[1] = ways[0] and ways[2] = ways[1]. There is no legal final move of 3 yet.",
        "board": {
          "caption": "Moves 1 or 3; null means not evaluated yet",
          "rowLabels": [
            "ways"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              1,
              1,
              1,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              2
            ]
          ],
          "dependencyCells": [
            [
              0,
              1
            ]
          ]
        }
      },
      {
        "title": "Use both legal incoming moves",
        "explanation": "ways[3] = ways[2] + ways[0] = 2. Increasing order ensures both reads are complete.",
        "board": {
          "caption": "Moves 1 or 3; null means not evaluated yet",
          "rowLabels": [
            "ways"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              1,
              1,
              1,
              2,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              3
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              2
            ]
          ]
        }
      },
      {
        "title": "Close the dependency order",
        "explanation": "ways[6] = ways[5] + ways[3] = 4 + 2 = 6. No recursion is needed because all dependencies point backward.",
        "board": {
          "caption": "Moves 1 or 3; null means not evaluated yet",
          "rowLabels": [
            "ways"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              1,
              1,
              1,
              2,
              3,
              4,
              6
            ]
          ],
          "activeCells": [
            [
              0,
              6
            ]
          ],
          "dependencyCells": [
            [
              0,
              3
            ],
            [
              0,
              5
            ]
          ]
        }
      }
    ],
    "javascript": "function oneThreeWays(n) {\n  const ways = Array(n + 1).fill(0);\n  ways[0] = 1;\n  for (let i = 1; i <= n; i++) {\n    ways[i] = ways[i - 1] + (i >= 3 ? ways[i - 3] : 0);\n  }\n  return ways[n];\n}",
    "python": "def oneThreeWays(n):\n    ways = [0] * (n + 1)\n    ways[0] = 1\n    for i in range(1, n + 1):\n        ways[i] = ways[i - 1] + (ways[i - 3] if i >= 3 else 0)\n    return ways[n]",
    "example": {
      "functionName": "oneThreeWays",
      "args": [
        6
      ],
      "expected": 6
    },
    "complexity": {
      "time": "O(n) additions for nonnegative integer n, assuming bounded count arithmetic.",
      "space": "O(n) stored counts."
    },
    "pitfalls": [
      "A zero-filled array contains placeholders until a cell is evaluated.",
      "Safe order follows dependencies; increasing indices are not a universal DP rule.",
      "A suffix state that reads larger indices may instead require a descending order."
    ],
    "challenges": [
      {
        "id": "dp-tabulation-guided",
        "level": "guided",
        "title": "A suffix reverses the order",
        "kind": "choice",
        "prompt": "best[i] reads best[i+1] and best[i+2]. Bases at n and n+1 are complete. Which order is safe?",
        "context": [
          "The required result is best[0].",
          "Every nonbase cell needs its larger-index successors."
        ],
        "options": [
          {
            "id": "0",
            "label": "Compute i from n-1 down to 0.",
            "feedback": "Larger dependencies are solved before the current cell."
          },
          {
            "id": "1",
            "label": "Compute i from 0 up to n-1.",
            "feedback": "At i = 0, its required successors would still be unknown."
          },
          {
            "id": "2",
            "label": "Any order is safe because an array exists.",
            "feedback": "Storage does not make uncomputed answers valid."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Safe order is determined by dependency direction.",
          "Because this suffix recurrence reads larger indices, move downward from the bases to best[0]."
        ],
        "hints": [
          "Translate the two reads into arrows between states.",
          "Choose an order in which each arrow points to a completed cell."
        ],
        "successFeedback": "Because this suffix recurrence reads larger indices, move downward from the bases to best[0]."
      },
      {
        "id": "dp-tabulation-apply",
        "level": "apply",
        "title": "Read the completed predecessors",
        "kind": "cells",
        "prompt": "For moves 1 or 3, compute ways[7] and ways[8] from the displayed prefix.",
        "context": [
          "ways[i] reads ways[i-1] and ways[i-3].",
          "The worked prefix through 6 is complete; these two new cells are not yet computed."
        ],
        "fields": [
          {
            "id": "w7",
            "label": "ways[7]",
            "expected": 9,
            "feedback": "Read ways[6] and ways[4], both already complete."
          },
          {
            "id": "w8",
            "label": "ways[8]",
            "expected": 13,
            "feedback": "After computing ways[7], combine it with ways[5]."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "ways[7] = 6 + 3 = 9.",
          "ways[8] = 9 + 4 = 13. Increasing order makes both required predecessors available."
        ],
        "hints": [
          "Choose indices from the recurrence before adding values.",
          "The second predecessor is three positions earlier."
        ],
        "successFeedback": "ways[8] = 9 + 4 = 13. Increasing order makes both required predecessors available.",
        "board": {
          "caption": "Fresh continuation beyond the worked target; moves 1 or 3",
          "rowLabels": [
            "ways"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ],
          "cells": [
            [
              1,
              1,
              1,
              2,
              3,
              4,
              6,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              7
            ],
            [
              0,
              8
            ]
          ],
          "dependencyCells": [
            [
              0,
              4
            ],
            [
              0,
              5
            ],
            [
              0,
              6
            ]
          ]
        }
      },
      {
        "id": "dp-tabulation-transfer",
        "level": "transfer",
        "title": "A dependency cycle",
        "kind": "choice",
        "prompt": "A proposed recurrence has A depend on B and B depend on A, with neither a base. What should happen before tabulation?",
        "context": [
          "There is no stated decreasing parameter.",
          "No cell in this pair can be evaluated first from known answers."
        ],
        "options": [
          {
            "id": "0",
            "label": "Redefine the states or algorithm to remove or explicitly solve the cycle.",
            "feedback": "An acyclic evaluation order needs dependencies that can be resolved."
          },
          {
            "id": "1",
            "label": "Fill A first using B = 0 because the array starts at zero.",
            "feedback": "A placeholder does not justify the value of B."
          },
          {
            "id": "2",
            "label": "Memoize the recurrence and assume recursion terminates.",
            "feedback": "Memoization stores completed answers; neither cyclic request can complete first."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The recurrence has no valid starting point.",
          "Add a meaningful decreasing dimension or use an algorithm designed for the cyclic problem; arbitrary initialization is not a proof."
        ],
        "hints": [
          "Ask which cell could be completed from established facts.",
          "A cache does not create a base case."
        ],
        "successFeedback": "Add a meaningful decreasing dimension or use an algorithm designed for the cyclic problem; arbitrary initialization is not a proof."
      }
    ],
    "practiceProblemIds": [
      "fibonacci-value"
    ],
    "sourceIds": [
      "mit-dp-foundations"
    ]
  },
  {
    "id": "dp-rolling",
    "revision": 1,
    "title": "When can the old cells be forgotten?",
    "summary": "Keep the dependency frontier while preserving a clear before-and-after invariant.",
    "stage": 2,
    "prerequisites": [
      "dp-tabulation"
    ],
    "objectives": [
      "Explain what two rolling registers represent.",
      "Update both registers without losing a required old value.",
      "Decide whether a requested output needs a full table."
    ],
    "recognition": "The recurrence reads only the preceding two values and the caller wants only the final value. Older table entries cannot affect future computation.",
    "stateMeaning": "Before iteration i >= 2, previous = F(i-2) and current = F(i-1). After the update they become F(i-1) and F(i).",
    "recurrence": "next = previous + current; then previous = current and current = next. Preserve the old current until next is computed.",
    "baseCases": "For n = 0 return 0. For n >= 1 initialize previous = 0 and current = 1.",
    "evaluationOrder": "Increase i from 2 through n. The frontier advances one index per iteration.",
    "why": "F(i) depends only on F(i-1) and F(i-2). Once next is formed, F(i-2) has served its final use and can be discarded. Compression changes storage, not the recurrence or its mathematical proof.",
    "invariant": "At the start of iteration i, the registers hold exactly the two named predecessors; after it, they hold the next pair.",
    "trace": [
      {
        "title": "Initialize the frontier",
        "explanation": "For target 8, begin with F(0) = 0 and F(1) = 1. The next iteration is i = 2.",
        "board": {
          "caption": "Fibonacci target 8; registers after the named iteration",
          "rowLabels": [
            "registers"
          ],
          "columnLabels": [
            "i completed",
            "previous",
            "current"
          ],
          "cells": [
            [
              1,
              0,
              1
            ]
          ],
          "activeCells": [
            [
              0,
              2
            ]
          ],
          "dependencyCells": [
            [
              0,
              1
            ]
          ]
        }
      },
      {
        "title": "Preserve the old current",
        "explanation": "Compute next = 0 + 1 = 1 first. Then shift previous to the old current and current to next.",
        "board": {
          "caption": "Fibonacci target 8; iteration 2",
          "rowLabels": [
            "before update",
            "after update"
          ],
          "columnLabels": [
            "previous",
            "current"
          ],
          "cells": [
            [
              0,
              1
            ],
            [
              1,
              1
            ]
          ],
          "activeCells": [
            [
              1,
              0
            ],
            [
              1,
              1
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ]
          ]
        }
      },
      {
        "title": "Discard only expired values",
        "explanation": "After i = 5, the registers hold F(4) = 3 and F(5) = 5. Earlier values are no longer dependencies.",
        "board": {
          "caption": "Fibonacci target 8; iteration 5",
          "rowLabels": [
            "before update",
            "after update"
          ],
          "columnLabels": [
            "previous",
            "current"
          ],
          "cells": [
            [
              2,
              3
            ],
            [
              3,
              5
            ]
          ],
          "activeCells": [
            [
              1,
              0
            ],
            [
              1,
              1
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ]
          ]
        }
      },
      {
        "title": "Return the frontier value",
        "explanation": "After i = 8, current is F(8) = 21. The array was unnecessary because no intermediate list or path was requested.",
        "board": {
          "caption": "Fibonacci target 8; iteration 8",
          "rowLabels": [
            "before update",
            "after update"
          ],
          "columnLabels": [
            "previous",
            "current"
          ],
          "cells": [
            [
              8,
              13
            ],
            [
              13,
              21
            ]
          ],
          "activeCells": [
            [
              1,
              0
            ],
            [
              1,
              1
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ]
          ]
        }
      }
    ],
    "javascript": "function rollingFib(n) {\n  if (n === 0) return 0;\n  let previous = 0, current = 1;\n  for (let i = 2; i <= n; i++) {\n    const next = previous + current;\n    previous = current;\n    current = next;\n  }\n  return current;\n}",
    "python": "def rollingFib(n):\n    if n == 0:\n        return 0\n    previous, current = 0, 1\n    for i in range(2, n + 1):\n        next_value = previous + current\n        previous, current = current, next_value\n    return current",
    "example": {
      "functionName": "rollingFib",
      "args": [
        8
      ],
      "expected": 21
    },
    "complexity": {
      "time": "O(n) additions for nonnegative integer n; exact large Fibonacci integers increase arithmetic cost.",
      "space": "O(1) numeric registers; this counts stored numbers, not bits in arbitrarily large integers."
    },
    "pitfalls": [
      "Updating previous before computing next can overwrite a predecessor.",
      "O(1) registers does not mean O(1) bits for unbounded exact integers.",
      "Discarded cells cannot directly reconstruct a full table or an optimal path."
    ],
    "challenges": [
      {
        "id": "dp-rolling-guided",
        "level": "guided",
        "title": "Preserve both old values",
        "kind": "choice",
        "prompt": "Before an update previous = 5 and current = 8. Which update is safe?",
        "context": [
          "The next value is old previous + old current.",
          "Both registers must shift forward by one Fibonacci index."
        ],
        "options": [
          {
            "id": "1",
            "label": "Set previous = current; then current = previous + current.",
            "feedback": "Both reads now use old current, so it doubles 8 and loses 5."
          },
          {
            "id": "2",
            "label": "Keep previous unchanged and only increase current.",
            "feedback": "The next iteration would read a stale earlier predecessor."
          },
          {
            "id": "0",
            "label": "Compute next first; assign previous = old current, current = next.",
            "feedback": "The sum uses both original values before either is overwritten."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Form the sum while both old predecessors still exist.",
          "The new pair is (8,13); storing next temporarily or using simultaneous assignment preserves the recurrence."
        ],
        "hints": [
          "Write which index each register represents before the update.",
          "Check whether the first assignment destroys a value still needed by the sum."
        ],
        "successFeedback": "The new pair is (8,13); storing next temporarily or using simultaneous assignment preserves the recurrence."
      },
      {
        "id": "dp-rolling-apply",
        "level": "apply",
        "title": "Advance a new frontier",
        "kind": "cells",
        "prompt": "Before i = 10, previous = F(8) = 21 and current = F(9) = 34. Enter the two registers after the iteration.",
        "context": [
          "Return values are exact for these small integers.",
          "The update advances both stored indices by one."
        ],
        "fields": [
          {
            "id": "previous",
            "label": "New previous",
            "expected": 34,
            "feedback": "It becomes the old current."
          },
          {
            "id": "current",
            "label": "New current",
            "expected": 55,
            "feedback": "It becomes the sum of both old values."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "next = 21 + 34 = 55.",
          "After shifting, previous = 34 and current = 55, representing F(9) and F(10)."
        ],
        "hints": [
          "The older register moves to the more recent old value.",
          "Calculate the sum before shifting."
        ],
        "successFeedback": "After shifting, previous = 34 and current = 55, representing F(9) and F(10).",
        "board": {
          "caption": "Fresh frontier before i = 10",
          "rowLabels": [
            "registers"
          ],
          "columnLabels": [
            "previous",
            "current"
          ],
          "cells": [
            [
              21,
              34
            ]
          ],
          "activeCells": [],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ]
          ]
        }
      },
      {
        "id": "dp-rolling-transfer",
        "level": "transfer",
        "title": "A wider dependency frontier",
        "kind": "choice",
        "prompt": "A recurrence reads dp[i-1], dp[i-2], and dp[i-3]. Only the final value is needed. What can be retained?",
        "context": [
          "Dependencies are exactly the preceding three values.",
          "No earlier state is used in a later transition."
        ],
        "options": [
          {
            "id": "2",
            "label": "Only the last value because only one answer is returned.",
            "feedback": "Output size does not determine how much dependency information must remain."
          },
          {
            "id": "0",
            "label": "Three preceding values, shifted after computing the next.",
            "feedback": "The live frontier contains all three required dependencies."
          },
          {
            "id": "1",
            "label": "Two values because Fibonacci used two.",
            "feedback": "The third predecessor remains necessary in this recurrence."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Count the states that future transitions still need.",
          "Retain three predecessor values; constant space follows from a fixed frontier, not from copying the Fibonacci implementation."
        ],
        "hints": [
          "List every value read by the next transition.",
          "Discard only a value that no future transition can read."
        ],
        "successFeedback": "Retain three predecessor values; constant space follows from a fixed frontier, not from copying the Fibonacci implementation."
      }
    ],
    "practiceProblemIds": [
      "fibonacci-value"
    ],
    "sourceIds": [
      "mit-dp-foundations"
    ]
  },
  {
    "id": "dp-ending-here",
    "revision": 1,
    "title": "Why is ending here different from best so far?",
    "summary": "Choose between extending a segment and starting a new one, then keep a separate overall maximum.",
    "stage": 2,
    "prerequisites": [
      "dp-rolling"
    ],
    "objectives": [
      "Define an endpoint-constrained state.",
      "Explain why a global answer cannot be directly extended.",
      "Handle an all-negative array under a nonempty-segment contract."
    ],
    "recognition": "A contiguous segment must end at a particular position to be extended by the next value. The best earlier segment might have ended far away.",
    "stateMeaning": "end[i] is the maximum sum of a nonempty contiguous segment ending exactly at i. best[i] is the maximum of end[0] through end[i].",
    "recurrence": "end[i] = max(values[i], end[i-1] + values[i]); best[i] = max(best[i-1], end[i]).",
    "baseCases": "For a nonempty input, end[0] = best[0] = values[0]. This lesson returns 0 for an empty array by explicit convention.",
    "evaluationOrder": "Scan left to right. Keep the previous ending sum and the overall best.",
    "why": "Any nonempty segment ending at i either contains only values[i], or extends a segment ending at i-1. Choosing the best of those two possibilities is exhaustive. A separate maximum keeps good segments after they stop being extendable.",
    "invariant": "After processing i, ending is the best segment ending at i and best is the best nonempty segment anywhere in the processed prefix.",
    "trace": [
      {
        "title": "Honor the nonempty contract",
        "explanation": "The first segment has sum -4, so both states begin at -4. Starting at zero would silently permit an empty segment.",
        "board": {
          "caption": "Original values [-4, 5, -2, 4, -8, 3]",
          "rowLabels": [
            "value",
            "end",
            "best"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5"
          ],
          "cells": [
            [
              -4,
              5,
              -2,
              4,
              -8,
              3
            ],
            [
              -4,
              null,
              null,
              null,
              null,
              null
            ],
            [
              -4,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              1,
              0
            ],
            [
              2,
              0
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Restart when extension is worse",
        "explanation": "At value 5, extending gives -4 + 5 = 1, while starting here gives 5. end[1] = best[1] = 5.",
        "board": {
          "caption": "Original values [-4, 5, -2, 4, -8, 3]",
          "rowLabels": [
            "value",
            "end",
            "best"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5"
          ],
          "cells": [
            [
              -4,
              5,
              -2,
              4,
              -8,
              3
            ],
            [
              -4,
              5,
              null,
              null,
              null,
              null
            ],
            [
              -4,
              5,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              1,
              1
            ],
            [
              2,
              1
            ]
          ],
          "dependencyCells": [
            [
              1,
              0
            ],
            [
              2,
              0
            ]
          ]
        }
      },
      {
        "title": "Extend through a useful negative",
        "explanation": "At value -2, ending becomes 3 but best stays 5. The next 4 extends 3 to 7, which becomes the overall best.",
        "board": {
          "caption": "Original values [-4, 5, -2, 4, -8, 3]",
          "rowLabels": [
            "value",
            "end",
            "best"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5"
          ],
          "cells": [
            [
              -4,
              5,
              -2,
              4,
              -8,
              3
            ],
            [
              -4,
              5,
              3,
              7,
              null,
              null
            ],
            [
              -4,
              5,
              5,
              7,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              1,
              3
            ],
            [
              2,
              3
            ]
          ],
          "dependencyCells": [
            [
              1,
              2
            ],
            [
              2,
              2
            ]
          ]
        }
      },
      {
        "title": "Keep the earlier optimum",
        "explanation": "After -8, ending falls to -1. At the final 3, restarting yields 3, while best remains 7 from [5,-2,4].",
        "board": {
          "caption": "Original values [-4, 5, -2, 4, -8, 3]",
          "rowLabels": [
            "value",
            "end",
            "best"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5"
          ],
          "cells": [
            [
              -4,
              5,
              -2,
              4,
              -8,
              3
            ],
            [
              -4,
              5,
              3,
              7,
              -1,
              3
            ],
            [
              -4,
              5,
              5,
              7,
              7,
              7
            ]
          ],
          "activeCells": [
            [
              1,
              5
            ],
            [
              2,
              5
            ]
          ],
          "dependencyCells": [
            [
              1,
              4
            ],
            [
              2,
              4
            ]
          ]
        }
      }
    ],
    "javascript": "function bestSegment(values) {\n  if (values.length === 0) return 0;\n  let ending = values[0], best = values[0];\n  for (let i = 1; i < values.length; i++) {\n    ending = Math.max(values[i], ending + values[i]);\n    best = Math.max(best, ending);\n  }\n  return best;\n}",
    "python": "def bestSegment(values):\n    if not values:\n        return 0\n    ending = best = values[0]\n    for i in range(1, len(values)):\n        value = values[i]\n        ending = max(value, ending + value)\n        best = max(best, ending)\n    return best",
    "example": {
      "functionName": "bestSegment",
      "args": [
        [
          -4,
          5,
          -2,
          4,
          -8,
          3
        ]
      ],
      "expected": 7
    },
    "complexity": {
      "time": "O(n) transitions for n values, assuming bounded numeric addition and comparison.",
      "space": "O(1) auxiliary numeric state; the input array is not copied."
    },
    "pitfalls": [
      "Extending best instead of ending can join nonadjacent segments.",
      "Initialize from the first value when a nonempty segment is required.",
      "A negative value can remain inside an optimal segment; discard only when restarting improves the ending sum."
    ],
    "challenges": [
      {
        "id": "dp-ending-here-guided",
        "level": "guided",
        "title": "Choose restart or extend",
        "kind": "choice",
        "prompt": "The previous ending sum is -3, the next value is 4, and the previous overall best is 9. What happens?",
        "context": [
          "The new segment must end at the 4.",
          "The old overall best may end at an earlier index."
        ],
        "options": [
          {
            "id": "2",
            "label": "New ending = 1, overall best = 9.",
            "feedback": "Extension is legal but worse than starting a new segment at 4."
          },
          {
            "id": "0",
            "label": "New ending = 4, overall best = 9.",
            "feedback": "Restarting beats extension (-3+4=1), but the earlier optimum still wins overall."
          },
          {
            "id": "1",
            "label": "New ending = 13, overall best = 13.",
            "feedback": "Adding to overall best can connect nonadjacent segments."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Compare restart 4 with extension 1; the new ending sum is 4.",
          "Keep overall best = max(9,4) = 9. The two states answer different questions."
        ],
        "hints": [
          "Compute the two candidates for a segment ending now.",
          "Compare the chosen ending with the earlier global result only afterward."
        ],
        "successFeedback": "Keep overall best = max(9,4) = 9. The two states answer different questions."
      },
      {
        "id": "dp-ending-here-apply",
        "level": "apply",
        "title": "All values are negative",
        "kind": "cells",
        "prompt": "For [-6,-2,-7], give the ending sum at the final index and the best nonempty segment sum.",
        "context": [
          "An empty segment is forbidden.",
          "Start both states from the first value."
        ],
        "fields": [
          {
            "id": "ending",
            "label": "Final ending sum",
            "expected": -7,
            "feedback": "At the last value, restarting beats extending -2 by -7."
          },
          {
            "id": "best",
            "label": "Best nonempty sum",
            "expected": -2,
            "feedback": "The single value -2 is the best legal segment."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "At -2, restart rather than extend -6: ending = -2 and best = -2.",
          "At -7, max(-7,-2-7) = -7. The overall maximum stays -2.",
          "Zero would answer a different problem that permits the empty segment."
        ],
        "hints": [
          "Compare each single value with extension.",
          "Keep the nonempty requirement visible while choosing a base."
        ],
        "successFeedback": "Zero would answer a different problem that permits the empty segment.",
        "board": {
          "caption": "Fresh all-negative input",
          "rowLabels": [
            "value"
          ],
          "columnLabels": [
            "0",
            "1",
            "2"
          ],
          "cells": [
            [
              -6,
              -2,
              -7
            ]
          ],
          "activeCells": [],
          "dependencyCells": []
        }
      },
      {
        "id": "dp-ending-here-transfer",
        "level": "transfer",
        "title": "A misleading compressed state",
        "kind": "choice",
        "prompt": "A proposed recurrence uses newEnding = max(x, bestSoFar + x). Why is it invalid?",
        "context": [
          "bestSoFar can come from a segment ending before the previous index.",
          "Segments must be contiguous."
        ],
        "options": [
          {
            "id": "1",
            "label": "It stores too few values to perform addition.",
            "feedback": "Two scalar states are sufficient when their meanings are correct."
          },
          {
            "id": "2",
            "label": "It fails only when x is negative.",
            "feedback": "The gap can occur regardless of the sign of x."
          },
          {
            "id": "0",
            "label": "It may attach x to a segment with a gap, breaking contiguity.",
            "feedback": "The extendable state must end immediately before x."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The best earlier segment is not necessarily adjacent to the current value.",
          "Extend only the state constrained to the immediately preceding endpoint; update the global maximum separately."
        ],
        "hints": [
          "Draw the endpoint of the earlier best segment.",
          "Check whether every position between that endpoint and x is included."
        ],
        "successFeedback": "Extend only the state constrained to the immediately preceding endpoint; update the global maximum separately."
      }
    ],
    "practiceProblemIds": [
      "maximum-subarray"
    ],
    "sourceIds": [
      "mit-dp-foundations"
    ]
  },
  {
    "id": "dp-min-coins",
    "revision": 1,
    "title": "How does an unreachable amount behave?",
    "summary": "Minimize a count for an exact target, while keeping unreachable distinct from zero.",
    "stage": 2,
    "prerequisites": [
      "dp-tabulation"
    ],
    "objectives": [
      "Define an exact-amount minimum state.",
      "Ignore unreachable predecessors in a minimum transition.",
      "Explain why a greedy largest-coin choice can fail."
    ],
    "recognition": "You need exactly a target amount and coins may be reused. A small optimal amount can be extended by one final coin.",
    "stateMeaning": "minimum[a] is the fewest coins whose values sum to exactly a; infinity means no such multiset exists.",
    "recurrence": "minimum[a] = min(1 + minimum[a-c]) over positive coin values c <= a with reachable predecessor a-c.",
    "baseCases": "minimum[0] = 0: zero coins make amount zero. All other cells begin unreachable. The public result for an unreachable target is -1.",
    "evaluationOrder": "Increase amount a from 1 through target. Positive coins guarantee a-c < a.",
    "why": "Every solution has a final coin. Removing it leaves an exact smaller amount, whose optimal solution cannot use more coins than the chosen prefix. Try every legal final coin and keep the smallest reachable count.",
    "invariant": "After amount a is evaluated, each earlier cell is either the correct minimum coin count or correctly unreachable.",
    "trace": [
      {
        "title": "Seed the exact empty amount",
        "explanation": "Original coin values are [3,5] and target is 11. Amount 0 needs zero coins; positive amounts are not initially free.",
        "board": {
          "caption": "Exact amounts with reusable coins [3,5]; ∞ is unreachable",
          "rowLabels": [
            "minimum"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10",
            "11"
          ],
          "cells": [
            [
              0,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              0
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "First reachable positive amount",
        "explanation": "Amounts 1 and 2 are unreachable. Amount 3 uses coin 3 after amount 0, so its minimum is 1.",
        "board": {
          "caption": "Exact amounts with reusable coins [3,5]; ∞ is unreachable",
          "rowLabels": [
            "minimum"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10",
            "11"
          ],
          "cells": [
            [
              0,
              "∞",
              "∞",
              1,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              3
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ]
          ]
        }
      },
      {
        "title": "Use a reachable predecessor",
        "explanation": "Amount 6 reads amount 3 via coin 3 and amount 1 via coin 5. Only the first is reachable: 1 + 1 = 2.",
        "board": {
          "caption": "Exact amounts with reusable coins [3,5]; ∞ is unreachable",
          "rowLabels": [
            "minimum"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10",
            "11"
          ],
          "cells": [
            [
              0,
              "∞",
              "∞",
              1,
              "∞",
              1,
              2,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              6
            ]
          ],
          "dependencyCells": [
            [
              0,
              1
            ],
            [
              0,
              3
            ]
          ]
        }
      },
      {
        "title": "Try every final coin",
        "explanation": "For 11, coin 3 reads amount 8 = 2 and coin 5 reads amount 6 = 2. Both yield 3; one solution is [3,3,5].",
        "board": {
          "caption": "Exact amounts with reusable coins [3,5]; ∞ is unreachable",
          "rowLabels": [
            "minimum"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10",
            "11"
          ],
          "cells": [
            [
              0,
              "∞",
              "∞",
              1,
              "∞",
              1,
              2,
              "∞",
              2,
              3,
              2,
              3
            ]
          ],
          "activeCells": [
            [
              0,
              11
            ]
          ],
          "dependencyCells": [
            [
              0,
              6
            ],
            [
              0,
              8
            ]
          ]
        }
      }
    ],
    "javascript": "function fewestCoins(coins, target) {\n  const minimum = Array(target + 1).fill(Infinity);\n  minimum[0] = 0;\n  for (let amount = 1; amount <= target; amount++) {\n    for (const coin of coins) {\n      if (coin <= amount && minimum[amount - coin] !== Infinity) {\n        minimum[amount] = Math.min(minimum[amount], 1 + minimum[amount - coin]);\n      }\n    }\n  }\n  return minimum[target] === Infinity ? -1 : minimum[target];\n}",
    "python": "def fewestCoins(coins, target):\n    minimum = [float('inf')] * (target + 1)\n    minimum[0] = 0\n    for amount in range(1, target + 1):\n        for coin in coins:\n            if coin <= amount and minimum[amount - coin] != float('inf'):\n                minimum[amount] = min(minimum[amount], 1 + minimum[amount - coin])\n    return -1 if minimum[target] == float('inf') else minimum[target]",
    "example": {
      "functionName": "fewestCoins",
      "args": [
        [
          3,
          5
        ],
        11
      ],
      "expected": 3
    },
    "complexity": {
      "time": "O(target × c) transitions for c positive integer coin denominations and a nonnegative integer target; pseudo-polynomial in the numeric target.",
      "space": "O(target) stored minima."
    },
    "pitfalls": [
      "Zero initialization falsely marks positive amounts reachable with no coins.",
      "Zero or negative coin values break the strictly smaller dependency assumption.",
      "The largest available coin is not always part of a minimum-count solution."
    ],
    "challenges": [
      {
        "id": "dp-min-coins-guided",
        "level": "guided",
        "title": "Interpret an unreachable predecessor",
        "kind": "choice",
        "prompt": "For coins [4,6], minimum[3] is infinity. What does a final coin 4 contribute when evaluating amount 7?",
        "context": [
          "The predecessor would be amount 7-4 = 3.",
          "Infinity means no exact construction exists."
        ],
        "options": [
          {
            "id": "0",
            "label": "No reachable candidate from that final coin.",
            "feedback": "A coin cannot complete a route whose predecessor does not exist."
          },
          {
            "id": "1",
            "label": "One coin because infinity is just a placeholder for zero.",
            "feedback": "The predecessor is proved unreachable, not a free amount."
          },
          {
            "id": "2",
            "label": "A negative count so that another coin can compensate.",
            "feedback": "Coin counts are nonnegative and unreachable is not a numeric debt."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "An exact amount 7 ending in coin 4 would require an exact amount 3 first.",
          "Because amount 3 is unreachable, this transition cannot produce a solution."
        ],
        "hints": [
          "Remove the proposed final coin from the target.",
          "Ask whether that remaining exact amount can be built."
        ],
        "successFeedback": "Because amount 3 is unreachable, this transition cannot produce a solution."
      },
      {
        "id": "dp-min-coins-apply",
        "level": "apply",
        "title": "A fresh denomination set",
        "kind": "cells",
        "prompt": "For reusable coins [2,5], give the fewest counts for exact amounts 7 and 9.",
        "context": [
          "Each denomination is a positive integer.",
          "Different orders of the same coins do not change the minimum count."
        ],
        "fields": [
          {
            "id": "m7",
            "label": "minimum[7]",
            "expected": 2,
            "feedback": "Try the final coins 2 and 5 and retain a reachable candidate."
          },
          {
            "id": "m9",
            "label": "minimum[9]",
            "expected": 3,
            "feedback": "Find a reachable predecessor at 7 or 4."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "7 = 2 + 5 requires 2 coins; no single coin has value 7.",
          "9 = 2 + 2 + 5 requires 3 coins. Two coins can total only 4, 7, or 10, so 2 is impossible.",
          "Checking predecessors proves both feasibility and minimality."
        ],
        "hints": [
          "List smaller reachable amounts using 2 and 5.",
          "For a lower count, check whether fewer coins could total the exact target."
        ],
        "successFeedback": "Checking predecessors proves both feasibility and minimality."
      },
      {
        "id": "dp-min-coins-transfer",
        "level": "transfer",
        "title": "Explain a greedy failure",
        "kind": "choice",
        "prompt": "For coins [1,3,4] and target 6, which conclusion is correct?",
        "context": [
          "Coins may be reused.",
          "Greedy repeatedly picks the largest denomination that fits."
        ],
        "options": [
          {
            "id": "2",
            "label": "The target is unreachable because no denomination equals 6.",
            "feedback": "Several positive coins may combine to reach the exact target."
          },
          {
            "id": "0",
            "label": "DP finds 3+3 with 2 coins; greedy uses 4+1+1 with 3.",
            "feedback": "Trying all final coins exposes the better solution discarded by greedy."
          },
          {
            "id": "1",
            "label": "Greedy is optimal because its first coin is the largest.",
            "feedback": "A locally large coin can leave an expensive remainder."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Greedy leaves remainder 2 after selecting 4, requiring two 1 coins.",
          "The DP transition via final coin 3 reads minimum[3] = 1, yielding 2 coins for [3,3]."
        ],
        "hints": [
          "Compare the remainder left by taking 4 with taking 3.",
          "The state is a minimum over all legal final coins."
        ],
        "successFeedback": "The DP transition via final coin 3 reads minimum[3] = 1, yielding 2 coins for [3,3]."
      }
    ],
    "practiceProblemIds": [
      "fewest-coins"
    ],
    "sourceIds": [
      "mit-dp-foundations"
    ]
  },
  {
    "id": "dp-grid",
    "revision": 1,
    "title": "Why do paths enter from above or left?",
    "summary": "Count right/down routes, including blocked cells and boundary conditions.",
    "stage": 2,
    "prerequisites": [
      "dp-tabulation",
      "dp-state"
    ],
    "objectives": [
      "Define a two-dimensional count state.",
      "Distinguish blocked cells from uncomputed cells.",
      "Derive boundary behavior from legal incoming moves."
    ],
    "recognition": "Routes move only right or down, so every nonstart cell has at most two legal predecessors. A blocked landing invalidates both incoming routes.",
    "stateMeaning": "paths[r][c] counts routes from the top-left cell to exactly (r,c), moving right or down without entering blocked cells.",
    "recurrence": "For an unblocked nonstart cell, paths[r][c] = above + left, treating missing neighbors as zero. A blocked cell always has count zero.",
    "baseCases": "The unblocked start has count 1 for the empty route. A blocked start has count 0. Cells outside the grid contribute zero.",
    "evaluationOrder": "Fill rows from top to bottom and columns from left to right. Above and left are complete before the current cell.",
    "why": "A legal route entering (r,c) has a unique last move from above or left. These categories are disjoint; summing predecessor counts counts every legal route once. Obstacles remove landing states rather than changing this partition.",
    "invariant": "After processing a cell in row-major order, every processed count correctly includes all legal routes to that cell.",
    "trace": [
      {
        "title": "Give the start one empty route",
        "explanation": "Cell (0,0) is unblocked and has count 1. Outside the top and left edges there are no incoming routes.",
        "board": {
          "caption": "3×4 grid; blocked cell (1,1); null is uncomputed",
          "rowLabels": [
            "0",
            "1",
            "2"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3"
          ],
          "cells": [
            [
              1,
              null,
              null,
              null
            ],
            [
              null,
              null,
              null,
              null
            ],
            [
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              0
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Respect the top boundary",
        "explanation": "The first row can only be entered from the left, so all its counts are 1. Missing above neighbors contribute zero.",
        "board": {
          "caption": "3×4 grid; blocked cell (1,1); null is uncomputed",
          "rowLabels": [
            "0",
            "1",
            "2"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3"
          ],
          "cells": [
            [
              1,
              1,
              1,
              1
            ],
            [
              null,
              null,
              null,
              null
            ],
            [
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              3
            ]
          ],
          "dependencyCells": [
            [
              0,
              2
            ]
          ]
        }
      },
      {
        "title": "Remove the blocked landing",
        "explanation": "At (1,1), store 0. Cell (1,2) receives 1 from above and 0 from the blocked left; (1,3) then receives 1 + 1 = 2.",
        "board": {
          "caption": "3×4 grid; blocked cell (1,1); null is uncomputed",
          "rowLabels": [
            "0",
            "1",
            "2"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3"
          ],
          "cells": [
            [
              1,
              1,
              1,
              1
            ],
            [
              1,
              0,
              1,
              2
            ],
            [
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              1,
              1
            ],
            [
              1,
              3
            ]
          ],
          "dependencyCells": [
            [
              0,
              3
            ],
            [
              1,
              2
            ]
          ]
        }
      },
      {
        "title": "Combine independent entrances",
        "explanation": "The last cell receives 2 from above and 2 from left. Its count is 4; both groups avoid the obstacle.",
        "board": {
          "caption": "3×4 grid; blocked cell (1,1); null is uncomputed",
          "rowLabels": [
            "0",
            "1",
            "2"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3"
          ],
          "cells": [
            [
              1,
              1,
              1,
              1
            ],
            [
              1,
              0,
              1,
              2
            ],
            [
              1,
              1,
              2,
              4
            ]
          ],
          "activeCells": [
            [
              2,
              3
            ]
          ],
          "dependencyCells": [
            [
              1,
              3
            ],
            [
              2,
              2
            ]
          ]
        }
      }
    ],
    "javascript": "function obstacleRoutes(blocked) {\n  if (blocked.length === 0 || blocked[0].length === 0) return 0;\n  const rows = blocked.length, cols = blocked[0].length;\n  const paths = Array.from({length: rows}, () => Array(cols).fill(0));\n  for (let r = 0; r < rows; r++) {\n    for (let c = 0; c < cols; c++) {\n      if (blocked[r][c]) continue;\n      if (r === 0 && c === 0) paths[r][c] = 1;\n      else paths[r][c] = (r > 0 ? paths[r-1][c] : 0) + (c > 0 ? paths[r][c-1] : 0);\n    }\n  }\n  return paths[rows-1][cols-1];\n}",
    "python": "def obstacleRoutes(blocked):\n    if not blocked or not blocked[0]:\n        return 0\n    rows, cols = len(blocked), len(blocked[0])\n    paths = [[0] * cols for _ in range(rows)]\n    for r in range(rows):\n        for c in range(cols):\n            if blocked[r][c]:\n                continue\n            if r == 0 and c == 0:\n                paths[r][c] = 1\n            else:\n                paths[r][c] = (paths[r-1][c] if r else 0) + (paths[r][c-1] if c else 0)\n    return paths[-1][-1]",
    "example": {
      "functionName": "obstacleRoutes",
      "args": [
        [
          [
            0,
            0,
            0,
            0
          ],
          [
            0,
            1,
            0,
            0
          ],
          [
            0,
            0,
            0,
            0
          ]
        ]
      ],
      "expected": 4
    },
    "complexity": {
      "time": "O(rows × cols) transitions on a rectangular grid; count arithmetic must fit the representation.",
      "space": "O(rows × cols) counts in this full-table implementation."
    },
    "pitfalls": [
      "A blocked start must remain zero rather than being overwritten by a special start case.",
      "Do not read negative indices as valid wraparound neighbors in Python.",
      "If left/up moves are also allowed, these dependencies may cycle and this row-major recurrence no longer applies."
    ],
    "challenges": [
      {
        "id": "dp-grid-guided",
        "level": "guided",
        "title": "A blocked destination",
        "kind": "choice",
        "prompt": "A blocked cell has 3 routes to its above neighbor and 2 to its left neighbor. What value is stored at the blocked cell?",
        "context": [
          "Routes may not enter blocked cells.",
          "The state counts routes ending at the current cell."
        ],
        "options": [
          {
            "id": "0",
            "label": "0, because no legal route may end there.",
            "feedback": "An obstacle invalidates the landing regardless of incoming counts."
          },
          {
            "id": "1",
            "label": "5, because above and left always add.",
            "feedback": "The addition applies only to unblocked cells."
          },
          {
            "id": "2",
            "label": "1, because every cell has one empty route.",
            "feedback": "Only the start has a route with no moves from the start."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "All proposed incoming routes would enter a forbidden cell.",
          "Store zero; its neighbors keep their own valid counts."
        ],
        "hints": [
          "Apply the landing restriction before the recurrence.",
          "An empty route ends only where it started."
        ],
        "successFeedback": "Store zero; its neighbors keep their own valid counts."
      },
      {
        "id": "dp-grid-apply",
        "level": "apply",
        "title": "An obstacle on the boundary",
        "kind": "cells",
        "prompt": "In this fresh 2×3 grid, (0,1) is blocked. Give paths[0][2] and paths[1][2].",
        "context": [
          "Start (0,0) and destination (1,2) are open.",
          "Moves are right or down only."
        ],
        "fields": [
          {
            "id": "top",
            "label": "paths[0][2]",
            "expected": 0,
            "feedback": "The top route cannot cross the blocked predecessor."
          },
          {
            "id": "finish",
            "label": "paths[1][2]",
            "expected": 1,
            "feedback": "A route may go down first and then right twice."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "The first row is [1,0,0]; the obstacle cuts off every later top-row landing.",
          "The second row is [1,1,1], so exactly one route reaches (1,2)."
        ],
        "hints": [
          "A boundary cell has only one possible incoming neighbor.",
          "Recompute the second row from left and above rather than copying the first row."
        ],
        "successFeedback": "The second row is [1,1,1], so exactly one route reaches (1,2).",
        "board": {
          "caption": "Open = 0, blocked = 1",
          "rowLabels": [
            "0",
            "1"
          ],
          "columnLabels": [
            "0",
            "1",
            "2"
          ],
          "cells": [
            [
              0,
              1,
              0
            ],
            [
              0,
              0,
              0
            ]
          ],
          "activeCells": [],
          "dependencyCells": []
        }
      },
      {
        "id": "dp-grid-transfer",
        "level": "transfer",
        "title": "Add a new legal last move",
        "kind": "cells",
        "prompt": "An unblocked 2×2 grid now permits right, down, and diagonal down-right moves. How many routes reach (1,1)?",
        "context": [
          "Each move must stay inside the grid.",
          "paths[0][0] = paths[0][1] = paths[1][0] = 1."
        ],
        "fields": [
          {
            "id": "count",
            "label": "paths[1][1]",
            "expected": 3,
            "feedback": "The destination has three disjoint incoming move types."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "The last move can come from (0,1), (1,0), or diagonally from (0,0).",
          "Add their counts: 1 + 1 + 1 = 3. The extra move changes the recurrence by adding a predecessor."
        ],
        "hints": [
          "Classify routes by their final move again.",
          "The diagonal move supplies one additional incoming state."
        ],
        "successFeedback": "Add their counts: 1 + 1 + 1 = 3. The extra move changes the recurrence by adding a predecessor.",
        "board": {
          "caption": "Fresh 2×2 grid; right/down/diagonal",
          "rowLabels": [
            "0",
            "1"
          ],
          "columnLabels": [
            "0",
            "1"
          ],
          "cells": [
            [
              1,
              1
            ],
            [
              1,
              null
            ]
          ],
          "activeCells": [
            [
              1,
              1
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              1
            ],
            [
              1,
              0
            ]
          ]
        }
      }
    ],
    "practiceProblemIds": [
      "obstacle-paths"
    ],
    "sourceIds": [
      "mit-dp-foundations"
    ]
  },
  {
    "id": "dp-knapsack",
    "revision": 1,
    "title": "Why does choosing an item move to the previous row?",
    "summary": "Model take-or-skip choices while enforcing that each item is available once.",
    "stage": 3,
    "prerequisites": [
      "dp-min-coins"
    ],
    "objectives": [
      "Define a prefix-of-items and capacity state.",
      "Derive include and exclude candidates.",
      "Explain the distinction between at-most capacity and exact fill."
    ],
    "recognition": "You choose from a finite item list. Each item can be taken once, and unused capacity is permitted.",
    "stateMeaning": "value[i][w] is the maximum total value using only the first i items with total weight at most w.",
    "recurrence": "Skip item i-1: value[i-1][w]. If its weight fits, take it: itemValue + value[i-1][w-itemWeight]. Store the larger candidate.",
    "baseCases": "value[0][w] = 0 for every w: no items produce value zero under an at-most capacity. value[i][0] = 0 for positive-weight items.",
    "evaluationOrder": "Fill i from 1 through itemCount. For each row, fill capacities 0 through capacity; every transition reads the previous item row.",
    "why": "An optimal subset either contains the current item or does not. If taken, all remaining items must come from the previous prefix, preventing reuse. The best legal subset from that prefix supplies the optimal remainder.",
    "invariant": "After row i, every capacity cell gives the best value available from exactly the first i permitted items.",
    "trace": [
      {
        "title": "Define unused capacity",
        "explanation": "The no-items row is all zeros. Unused capacity is allowed, so capacity 5 with no items still has attainable value zero.",
        "board": {
          "caption": "Items (weight,value): (2,4), (3,5), (4,7); capacity 5",
          "rowLabels": [
            "0 items",
            "1 item",
            "2 items",
            "3 items"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0,
              0,
              0
            ],
            [
              null,
              null,
              null,
              null,
              null,
              null
            ],
            [
              null,
              null,
              null,
              null,
              null,
              null
            ],
            [
              null,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              5
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Consider the first item once",
        "explanation": "For capacities 2 through 5, item (2,4) improves value to 4. Taking it reads the no-items row, so it is never taken twice.",
        "board": {
          "caption": "Items (weight,value): (2,4), (3,5), (4,7); capacity 5",
          "rowLabels": [
            "0 items",
            "1 item",
            "2 items",
            "3 items"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0,
              0,
              0
            ],
            [
              0,
              0,
              4,
              4,
              4,
              4
            ],
            [
              null,
              null,
              null,
              null,
              null,
              null
            ],
            [
              null,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              1,
              5
            ]
          ],
          "dependencyCells": [
            [
              0,
              5
            ],
            [
              0,
              3
            ]
          ]
        }
      },
      {
        "title": "Compare take and skip",
        "explanation": "At capacity 5, skipping item (3,5) gives 4. Taking it gives 5 + value[1][2] = 9, using the first two items once each.",
        "board": {
          "caption": "Items (weight,value): (2,4), (3,5), (4,7); capacity 5",
          "rowLabels": [
            "0 items",
            "1 item",
            "2 items",
            "3 items"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0,
              0,
              0
            ],
            [
              0,
              0,
              4,
              4,
              4,
              4
            ],
            [
              0,
              0,
              4,
              5,
              5,
              9
            ],
            [
              null,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              2,
              5
            ]
          ],
          "dependencyCells": [
            [
              1,
              5
            ],
            [
              1,
              2
            ]
          ]
        }
      },
      {
        "title": "A later item need not win",
        "explanation": "At capacity 5, taking (4,7) gives 7 + value[2][1] = 7; skipping gives 9. The optimum stays 9 with weights 2 and 3.",
        "board": {
          "caption": "Items (weight,value): (2,4), (3,5), (4,7); capacity 5",
          "rowLabels": [
            "0 items",
            "1 item",
            "2 items",
            "3 items"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0,
              0,
              0
            ],
            [
              0,
              0,
              4,
              4,
              4,
              4
            ],
            [
              0,
              0,
              4,
              5,
              5,
              9
            ],
            [
              0,
              0,
              4,
              5,
              7,
              9
            ]
          ],
          "activeCells": [
            [
              3,
              5
            ]
          ],
          "dependencyCells": [
            [
              2,
              5
            ],
            [
              2,
              1
            ]
          ]
        }
      }
    ],
    "javascript": "function itemValue(weights, values, capacity) {\n  const dp = Array.from({length: weights.length + 1}, () => Array(capacity + 1).fill(0));\n  for (let i = 1; i <= weights.length; i++) {\n    for (let w = 0; w <= capacity; w++) {\n      dp[i][w] = dp[i-1][w];\n      if (weights[i-1] <= w) {\n        dp[i][w] = Math.max(dp[i][w], values[i-1] + dp[i-1][w-weights[i-1]]);\n      }\n    }\n  }\n  return dp[weights.length][capacity];\n}",
    "python": "def itemValue(weights, values, capacity):\n    dp = [[0] * (capacity + 1) for _ in range(len(weights) + 1)]\n    for i in range(1, len(weights) + 1):\n        for w in range(capacity + 1):\n            dp[i][w] = dp[i-1][w]\n            if weights[i-1] <= w:\n                dp[i][w] = max(dp[i][w], values[i-1] + dp[i-1][w-weights[i-1]])\n    return dp[len(weights)][capacity]",
    "example": {
      "functionName": "itemValue",
      "args": [
        [
          2,
          3,
          4
        ],
        [
          4,
          5,
          7
        ],
        5
      ],
      "expected": 9
    },
    "complexity": {
      "time": "O(n × W) transitions for n items and nonnegative integer capacity W, with positive integer weights; pseudo-polynomial in W.",
      "space": "O((n+1) × (W+1)) table cells."
    },
    "pitfalls": [
      "Taking from the current item row can permit the same item more than once.",
      "Zero bases are valid for at-most capacity; exact-fill value optimization needs unreachable states.",
      "Keep item identity distinct even when two items have equal weights and values."
    ],
    "challenges": [
      {
        "id": "dp-knapsack-guided",
        "level": "guided",
        "title": "Choose the dependency row",
        "kind": "choice",
        "prompt": "For a once-only item of weight 3 and value 8, what is the take candidate at capacity 7 in row i?",
        "context": [
          "Rows count how many items are available.",
          "The current item is item i-1."
        ],
        "options": [
          {
            "id": "1",
            "label": "8 + value[i][4].",
            "feedback": "The current row may already include this item and allow reuse."
          },
          {
            "id": "2",
            "label": "8 + value[i-1][7].",
            "feedback": "Taking weight 3 must reduce remaining capacity by 3."
          },
          {
            "id": "0",
            "label": "8 + value[i-1][4].",
            "feedback": "The earlier row excludes the current item, so taking it cannot repeat it."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Taking the item spends 3 units of capacity.",
          "The remainder uses only earlier items: 8 + value[i-1][7-3]."
        ],
        "hints": [
          "Remove the current item from both the item set and capacity.",
          "Identify which row guarantees that this item is unavailable afterward."
        ],
        "successFeedback": "The remainder uses only earlier items: 8 + value[i-1][7-3]."
      },
      {
        "id": "dp-knapsack-apply",
        "level": "apply",
        "title": "Compute a fresh final row",
        "kind": "cells",
        "prompt": "Two once-only items are (weight,value) = (2,3) and (3,6). Give the best values at capacities 4 and 5.",
        "context": [
          "Unused capacity is allowed.",
          "Each listed item is available once."
        ],
        "fields": [
          {
            "id": "v4",
            "label": "value[2][4]",
            "expected": 6,
            "feedback": "Compare taking the second item with keeping the first, without reusing either."
          },
          {
            "id": "v5",
            "label": "value[2][5]",
            "expected": 9,
            "feedback": "Capacity 5 fits both weights exactly."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "At capacity 4, both items together weigh 5 and do not fit; the second alone gives value 6.",
          "At capacity 5, taking the second plus the first gives 6 + 3 = 9.",
          "The state returns the best value, not the amount of capacity filled."
        ],
        "hints": [
          "List the four subsets of two items.",
          "Reject a subset using its total weight, then compare remaining values."
        ],
        "successFeedback": "The state returns the best value, not the amount of capacity filled."
      },
      {
        "id": "dp-knapsack-transfer",
        "level": "transfer",
        "title": "Change at-most to exact fill",
        "kind": "choice",
        "prompt": "Now the selected weights must sum to exactly W. Which initialization is justified?",
        "context": [
          "Positive item weights are assumed.",
          "An unreachable positive weight must not be treated as a feasible zero-value selection."
        ],
        "options": [
          {
            "id": "1",
            "label": "The whole no-items row is zero as before.",
            "feedback": "That would falsely allow exact positive weights without any items."
          },
          {
            "id": "2",
            "label": "dp[0][0] is unreachable because no item was taken.",
            "feedback": "The empty selection reaches exact weight zero."
          },
          {
            "id": "0",
            "label": "dp[0][0] = 0; dp[0][w>0] is unreachable.",
            "feedback": "With no items, only exact weight zero exists."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The contract changed from fitting within a limit to attaining an exact sum.",
          "Only weight zero is reachable with no items; mark other weights unreachable and transition only from reachable states."
        ],
        "hints": [
          "Ask which exact weights the empty subset attains.",
          "A value of zero and an unreachable weight have different meanings."
        ],
        "successFeedback": "Only weight zero is reachable with no items; mark other weights unreachable and transition only from reachable states."
      }
    ],
    "practiceProblemIds": [
      "zero-one-knapsack"
    ],
    "sourceIds": [
      "mit-knapsack"
    ]
  },
  {
    "id": "dp-loop-direction",
    "revision": 1,
    "title": "How can one loop accidentally reuse an item?",
    "summary": "Compress knapsack rows and choose a direction that preserves the old row.",
    "stage": 3,
    "prerequisites": [
      "dp-knapsack",
      "dp-rolling"
    ],
    "objectives": [
      "Explain the hidden row represented by a one-dimensional array.",
      "Choose descending capacity for once-only items.",
      "Distinguish once-only updates from unlimited reuse."
    ],
    "recognition": "Two item rows can share one array if overwriting does not corrupt a dependency. For once-only items, a lower capacity must still represent the previous row when read.",
    "stateMeaning": "Before processing an item, dp[w] is the best value from earlier items at capacity w. During a descending sweep, lower capacities still contain that old row.",
    "recurrence": "For weight a and value v, dp[w] = max(dp[w], v + dp[w-a]) for w from capacity down to a.",
    "baseCases": "All capacities start at zero for at-most capacity with no items.",
    "evaluationOrder": "Process items in any fixed order. Within each once-only item, traverse capacity downward; dp[w-a] has not yet been overwritten for this item.",
    "why": "With one item (2,3), an upward sweep writes dp[2] = 3 and later reads it to write dp[4] = 6. That repeats the item. A downward sweep reads the old zero at dp[2] when updating dp[4], correctly keeping value 3.",
    "invariant": "During a descending item sweep, entries above the cursor are the new row and lower entries are the old row; every take read uses the old row.",
    "trace": [
      {
        "title": "Start from the no-items row",
        "explanation": "All at-most capacities have attainable value zero. The original case has two items, each available once.",
        "board": {
          "caption": "Once-only items (2,3), (3,4); capacity 6",
          "rowLabels": [
            "dp"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0,
              0,
              0,
              0
            ]
          ],
          "activeCells": [],
          "dependencyCells": []
        }
      },
      {
        "title": "Begin at the largest capacity",
        "explanation": "For item (2,3), update capacity 6 from old dp[4] = 0, obtaining 3. Lower entries still belong to the old row.",
        "board": {
          "caption": "Once-only items (2,3), (3,4); capacity 6",
          "rowLabels": [
            "dp"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0,
              0,
              0,
              3
            ]
          ],
          "activeCells": [
            [
              0,
              6
            ]
          ],
          "dependencyCells": [
            [
              0,
              4
            ]
          ]
        }
      },
      {
        "title": "Finish the first descending sweep",
        "explanation": "After capacities 6 through 2, all fitting capacities hold 3. No cell is 6 because the first item was never reused.",
        "board": {
          "caption": "Once-only items (2,3), (3,4); capacity 6",
          "rowLabels": [
            "dp"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              0,
              0,
              3,
              3,
              3,
              3,
              3
            ]
          ],
          "activeCells": [
            [
              0,
              2
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ]
          ]
        }
      },
      {
        "title": "Introduce the next item once",
        "explanation": "For item (3,4), capacity 6 reads the previous-row value at capacity 3: 3. Taking gives 4 + 3 = 7; skipping gives 3. The two labelled rows expose the dependency even though the implementation shares one array. The finished optimum is 7, with each item taken once.",
        "board": {
          "caption": "Two logical rows for once-only item (3,4); capacity 6",
          "rowLabels": [
            "before this item",
            "after this item"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6"
          ],
          "cells": [
            [
              0,
              0,
              3,
              3,
              3,
              3,
              3
            ],
            [
              0,
              0,
              3,
              4,
              4,
              7,
              7
            ]
          ],
          "activeCells": [
            [
              1,
              6
            ]
          ],
          "dependencyCells": [
            [
              0,
              6
            ],
            [
              0,
              3
            ]
          ]
        }
      }
    ],
    "javascript": "function compactItems(weights, values, capacity) {\n  const dp = Array(capacity + 1).fill(0);\n  for (let i = 0; i < weights.length; i++) {\n    for (let w = capacity; w >= weights[i]; w--) {\n      dp[w] = Math.max(dp[w], values[i] + dp[w-weights[i]]);\n    }\n  }\n  return dp[capacity];\n}",
    "python": "def compactItems(weights, values, capacity):\n    dp = [0] * (capacity + 1)\n    for i in range(len(weights)):\n        for w in range(capacity, weights[i] - 1, -1):\n            dp[w] = max(dp[w], values[i] + dp[w-weights[i]])\n    return dp[capacity]",
    "example": {
      "functionName": "compactItems",
      "args": [
        [
          2,
          3
        ],
        [
          3,
          4
        ],
        6
      ],
      "expected": 7
    },
    "complexity": {
      "time": "O(n × W) transitions for n positive-weight items and nonnegative integer capacity W.",
      "space": "O(W) stored values."
    },
    "pitfalls": [
      "One array hides two logical rows; the direction determines which row a read observes.",
      "Descending is for once-only use, not a universal capacity rule.",
      "This example assumes positive weights; zero-weight items need care in explaining the dependency."
    ],
    "challenges": [
      {
        "id": "dp-loop-direction-guided",
        "level": "guided",
        "title": "Protect the old row",
        "kind": "choice",
        "prompt": "Why is capacity processed downward for a once-only positive-weight item?",
        "context": [
          "A take transition reads dp[w-weight].",
          "The previous item row must supply that remainder."
        ],
        "options": [
          {
            "id": "2",
            "label": "A smaller remaining capacity means the item was already used.",
            "feedback": "The entry meaning comes from update order, not capacity size alone."
          },
          {
            "id": "0",
            "label": "The lower entry has not yet been updated with the current item.",
            "feedback": "It still represents earlier items and prevents reuse."
          },
          {
            "id": "1",
            "label": "Descending always makes DP faster than ascending.",
            "feedback": "Both directions perform similar work; correctness is the issue."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The read index is lower than the write index.",
          "Moving downward keeps that lower value from the previous item row until after it is read."
        ],
        "hints": [
          "Locate the read relative to the write index.",
          "Track which entries have already included the current item."
        ],
        "successFeedback": "Moving downward keeps that lower value from the previous item row until after it is read."
      },
      {
        "id": "dp-loop-direction-apply",
        "level": "apply",
        "title": "Diagnose the reused item",
        "kind": "cells",
        "prompt": "There is one item (weight 3, value 5), capacity 6. Give the correct once-only value and the incorrect upward-sweep result.",
        "context": [
          "The upward sweep starts from zeros and reads its own newly updated entries.",
          "There is exactly one copy of the item in the intended problem."
        ],
        "fields": [
          {
            "id": "correct",
            "label": "Correct once-only value",
            "expected": 5,
            "feedback": "One available item contributes value 5 even though more capacity remains."
          },
          {
            "id": "bug",
            "label": "Upward-sweep value",
            "expected": 10,
            "feedback": "At capacity 6 the loop can read the value written at capacity 3."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "The valid subset choices are empty or the single item, so the optimum is 5.",
          "An upward sweep writes dp[3] = 5 and then dp[6] = 5 + dp[3] = 10.",
          "The value 10 exposes reuse that violates the stated item supply."
        ],
        "hints": [
          "Enumerate the intended legal subsets before simulating the loop.",
          "For the buggy loop, inspect the value read at capacity 6."
        ],
        "successFeedback": "The value 10 exposes reuse that violates the stated item supply."
      },
      {
        "id": "dp-loop-direction-transfer",
        "level": "transfer",
        "title": "Unlimited supply changes the read",
        "kind": "choice",
        "prompt": "For an unlimited number of a positive-weight item, which in-place capacity sweep allows reuse?",
        "context": [
          "dp[w] still means the best value within capacity w.",
          "Reusing the current item is now legal."
        ],
        "options": [
          {
            "id": "0",
            "label": "Ascending: the lower capacity may already include this item.",
            "feedback": "That current-row dependency models another copy."
          },
          {
            "id": "1",
            "label": "Descending: the lower capacity must exclude this item.",
            "feedback": "This preserves once-only behavior and can miss legal repeated copies."
          },
          {
            "id": "2",
            "label": "Neither: compression is impossible for unlimited supply.",
            "feedback": "A positive-weight current-row recurrence has a safe ascending order."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The recurrence now deliberately reads a smaller capacity from the current item row.",
          "Ascending order lets earlier updates supply additional copies; the loop direction follows the supply constraint."
        ],
        "hints": [
          "Decide whether the remainder may use the same item again.",
          "Choose whether the read should see the old row or the new row."
        ],
        "successFeedback": "Ascending order lets earlier updates supply additional copies; the loop direction follows the supply constraint."
      }
    ],
    "practiceProblemIds": [
      "zero-one-knapsack",
      "fewest-coins"
    ],
    "sourceIds": [
      "mit-knapsack"
    ]
  },
  {
    "id": "dp-word-boundaries",
    "revision": 1,
    "title": "Which prefixes can end at a word boundary?",
    "summary": "Model segmentation as boolean reachability and avoid greedy prefix selection.",
    "stage": 3,
    "prerequisites": [
      "dp-tabulation"
    ],
    "objectives": [
      "Define an exclusive-prefix state.",
      "Require both a reachable start and a dictionary word.",
      "Explain why a valid local word need not lead to a full segmentation."
    ],
    "recognition": "A string can have several dictionary words ending at the same position. Some are useful only if the preceding prefix is already segmentable.",
    "stateMeaning": "ok[end] is true exactly when text[0:end] can be divided completely into dictionary words. end is an exclusive index, so ok[0] describes the empty prefix.",
    "recurrence": "ok[end] = OR over start < end of (ok[start] AND text[start:end] is a dictionary word). Ignore empty dictionary entries.",
    "baseCases": "ok[0] = true: the empty prefix needs no words. Other prefixes begin false.",
    "evaluationOrder": "Increase end from 1 through text length; every tested start is a smaller completed prefix.",
    "why": "Every valid segmentation ends in one dictionary word. Removing that word leaves a reachable prefix. Conversely, a reachable prefix plus a dictionary word yields a full segmentation of the longer prefix. Trying all boundaries preserves alternatives that greedy can discard.",
    "invariant": "After evaluating end, ok[0] through ok[end] accurately mark complete segmentations, not merely prefixes that contain a word somewhere.",
    "trace": [
      {
        "title": "Start with the empty prefix",
        "explanation": "Original text is \"pinecone\" and dictionary is [\"pin\",\"pine\",\"cone\"]. The empty prefix is segmentable without any words.",
        "board": {
          "caption": "Exclusive prefix lengths of pinecone; null is not evaluated yet",
          "rowLabels": [
            "ok (1=true, 0=false)"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ],
          "cells": [
            [
              1,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              0
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Recognize a complete prefix",
        "explanation": "\"pin\" is a dictionary word starting at reachable index 0, so ok[3] = true. This does not guarantee the remaining suffix can finish.",
        "board": {
          "caption": "Exclusive prefix lengths of pinecone; null is not evaluated yet",
          "rowLabels": [
            "ok (1=true, 0=false)"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ],
          "cells": [
            [
              1,
              0,
              0,
              1,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              3
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ]
          ]
        }
      },
      {
        "title": "Keep an alternative boundary",
        "explanation": "\"pine\" also starts at 0 and is a dictionary word, so ok[4] = true. A greedy choice of \"pin\" alone would leave \"econe\".",
        "board": {
          "caption": "Exclusive prefix lengths of pinecone; null is not evaluated yet",
          "rowLabels": [
            "ok (1=true, 0=false)"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ],
          "cells": [
            [
              1,
              0,
              0,
              1,
              1,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              4
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ]
          ]
        }
      },
      {
        "title": "Require a reachable word start",
        "explanation": "\"cone\" spans indices [4,8), and ok[4] is true. Therefore ok[8] is true via \"pine\" + \"cone\"; the original question is resolved.",
        "board": {
          "caption": "Exclusive prefix lengths of pinecone; null is not evaluated yet",
          "rowLabels": [
            "ok (1=true, 0=false)"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ],
          "cells": [
            [
              1,
              0,
              0,
              1,
              1,
              0,
              0,
              0,
              1
            ]
          ],
          "activeCells": [
            [
              0,
              8
            ]
          ],
          "dependencyCells": [
            [
              0,
              4
            ]
          ]
        }
      }
    ],
    "javascript": "function segmentable(text, words) {\n  const dictionary = new Set(words.filter(word => word.length > 0));\n  const ok = Array(text.length + 1).fill(false);\n  ok[0] = true;\n  for (let end = 1; end <= text.length; end++) {\n    for (let start = 0; start < end; start++) {\n      if (ok[start] && dictionary.has(text.slice(start, end))) {\n        ok[end] = true;\n        break;\n      }\n    }\n  }\n  return ok[text.length];\n}",
    "python": "def segmentable(text, words):\n    dictionary = {word for word in words if word}\n    ok = [False] * (len(text) + 1)\n    ok[0] = True\n    for end in range(1, len(text) + 1):\n        for start in range(end):\n            if ok[start] and text[start:end] in dictionary:\n                ok[end] = True\n                break\n    return ok[len(text)]",
    "example": {
      "functionName": "segmentable",
      "args": [
        "pinecone",
        [
          "pin",
          "pine",
          "cone"
        ]
      ],
      "expected": true
    },
    "complexity": {
      "time": "O(n²) boundary candidates, up to O(n³) character work when each substring copies/hashes O(n) characters, plus dictionary construction.",
      "space": "O(n + D + n) auxiliary storage with D dictionary characters and an O(n) temporary substring; simplifies to O(n + D)."
    },
    "pitfalls": [
      "A dictionary suffix is insufficient if its starting prefix is unreachable.",
      "Greedy longest or shortest word choices can discard a needed alternative.",
      "Length-only transition counting must include substring and membership costs in real implementations."
    ],
    "challenges": [
      {
        "id": "dp-word-boundaries-guided",
        "level": "guided",
        "title": "A word needs a reachable start",
        "kind": "choice",
        "prompt": "The substring text[2:5] is a dictionary word, but ok[2] is false. What can this candidate establish about ok[5]?",
        "context": [
          "ok[end] requires the entire prefix to be segmented.",
          "Another candidate boundary might still work."
        ],
        "options": [
          {
            "id": "0",
            "label": "This candidate cannot establish true; another reachable start may.",
            "feedback": "Its preceding prefix has no valid segmentation."
          },
          {
            "id": "1",
            "label": "ok[5] must be true because the final substring is a word.",
            "feedback": "That leaves the first two characters unsegmented."
          },
          {
            "id": "2",
            "label": "ok[5] must be false regardless of all other candidates.",
            "feedback": "Failure of one boundary does not rule out another successful boundary."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The transition requires both the dictionary test and ok[start].",
          "This boundary fails because ok[2] is false; keep searching other starts before deciding ok[5]."
        ],
        "hints": [
          "Separate the word test from the preceding-prefix test.",
          "A failed candidate is different from every candidate failing."
        ],
        "successFeedback": "This boundary fails because ok[2] is false; keep searching other starts before deciding ok[5]."
      },
      {
        "id": "dp-word-boundaries-apply",
        "level": "apply",
        "title": "Reach a fresh final prefix",
        "kind": "cells",
        "prompt": "For text \"redo\" and dictionary [\"re\",\"red\",\"do\"], give ok[1] and ok[4], using 1 for true and 0 for false.",
        "context": [
          "The state describes complete segmentations of text[0:end].",
          "ok[0] = true and dictionary words are nonempty."
        ],
        "fields": [
          {
            "id": "one",
            "label": "ok[1] (1 or 0)",
            "expected": 0,
            "feedback": "The single-letter prefix \"r\" is not a dictionary word."
          },
          {
            "id": "four",
            "label": "ok[4] (1 or 0)",
            "expected": 1,
            "feedback": "The boundary after \"re\" permits the final word \"do\"."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "ok[1] = false because \"r\" cannot be segmented.",
          "ok[2] = true via \"re\"; then \"do\" spans [2,4), yielding ok[4] = true.",
          "The alternative word \"red\" does not make the final \"o\" segmentable, but the DP retains the successful boundary."
        ],
        "hints": [
          "Test complete prefixes, not whether a word appears somewhere.",
          "Try each possible final word together with its reachable preceding boundary."
        ],
        "successFeedback": "The alternative word \"red\" does not make the final \"o\" segmentable, but the DP retains the successful boundary."
      },
      {
        "id": "dp-word-boundaries-transfer",
        "level": "transfer",
        "title": "Add a maximum-word constraint",
        "kind": "choice",
        "prompt": "Now segmentation may use at most 2 words. What extra information must be preserved?",
        "context": [
          "A reachable prefix can have segmentations using different numbers of words.",
          "The new constraint depends on that number."
        ],
        "options": [
          {
            "id": "1",
            "label": "Keep only the same boolean prefix table.",
            "feedback": "It cannot distinguish a prefix requiring 1 word from one requiring 3."
          },
          {
            "id": "2",
            "label": "Always choose the longest dictionary word greedily.",
            "feedback": "Word length does not prove minimum word count or full feasibility."
          },
          {
            "id": "0",
            "label": "Track word count as a state dimension, or the minimum words needed per prefix.",
            "feedback": "A boolean alone loses the quantity needed to enforce the limit."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Boolean reachability stores whether a segmentation exists, not how many words it uses.",
          "Preserve the minimum count per prefix or include the count in the state, then compare against the limit."
        ],
        "hints": [
          "Identify which fact the new constraint reads.",
          "Ask whether a boolean answer contains that fact."
        ],
        "successFeedback": "Preserve the minimum count per prefix or include the count in the state, then compare against the limit."
      }
    ],
    "practiceProblemIds": [
      "word-segmentation"
    ],
    "sourceIds": [
      "mit-dp-prefixes"
    ]
  },
  {
    "id": "dp-lcs",
    "revision": 1,
    "title": "How do two prefixes share a subsequence?",
    "summary": "Build a two-prefix table that permits gaps but preserves character order.",
    "stage": 3,
    "prerequisites": [
      "dp-word-boundaries"
    ],
    "objectives": [
      "Distinguish subsequence from contiguous substring.",
      "Explain diagonal matching and skip alternatives.",
      "Define table indices as prefix lengths."
    ],
    "recognition": "Two strings can share characters in order while skipping different positions. A single prefix index cannot describe both remaining matching decisions.",
    "stateMeaning": "length[i][j] is the longest common subsequence length of a[0:i] and b[0:j]. These are prefix lengths, not character positions.",
    "recurrence": "If a[i-1] equals b[j-1], length[i][j] = 1 + length[i-1][j-1]. Otherwise take max(length[i-1][j], length[i][j-1]).",
    "baseCases": "length[0][j] = length[i][0] = 0: an empty string shares no characters with another string.",
    "evaluationOrder": "Fill rows i = 1..a.length and columns j = 1..b.length. Above, left, and diagonal states are already complete.",
    "why": "On a mismatch, the final two characters cannot be the same selected subsequence element, so at least one must be skipped. On a match, an optimal common subsequence can include that matching pair, extending the best smaller two-prefix answer by one.",
    "invariant": "Every completed cell is the optimal length for its labelled pair of prefixes, independent of which matching subsequence achieves it.",
    "trace": [
      {
        "title": "Name both empty prefixes",
        "explanation": "Row 0 and column 0 are zero. The answer for one empty prefix is a length, not the count of ways to choose an empty subsequence.",
        "board": {
          "caption": "Original strings a = CAB, b = ACB; labels are prefixes",
          "rowLabels": [
            "∅",
            "C",
            "CA",
            "CAB"
          ],
          "columnLabels": [
            "∅",
            "A",
            "AC",
            "ACB"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0
            ],
            [
              0,
              null,
              null,
              null
            ],
            [
              0,
              null,
              null,
              null
            ],
            [
              0,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              0
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Match or skip in the first row",
        "explanation": "For prefix C versus AC, the final C matches: 1 + length[0][1] = 1. Against ACB, skip B and keep that length.",
        "board": {
          "caption": "Original strings a = CAB, b = ACB; labels are prefixes",
          "rowLabels": [
            "∅",
            "C",
            "CA",
            "CAB"
          ],
          "columnLabels": [
            "∅",
            "A",
            "AC",
            "ACB"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0
            ],
            [
              0,
              0,
              1,
              1
            ],
            [
              0,
              null,
              null,
              null
            ],
            [
              0,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              1,
              2
            ],
            [
              1,
              3
            ]
          ],
          "dependencyCells": [
            [
              0,
              1
            ],
            [
              1,
              2
            ]
          ]
        }
      },
      {
        "title": "Keep order through a mismatch",
        "explanation": "CA versus AC has mismatching final letters A and C. Above and left both give 1, so length[2][2] = 1; matching both out of order is forbidden.",
        "board": {
          "caption": "Original strings a = CAB, b = ACB; labels are prefixes",
          "rowLabels": [
            "∅",
            "C",
            "CA",
            "CAB"
          ],
          "columnLabels": [
            "∅",
            "A",
            "AC",
            "ACB"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0
            ],
            [
              0,
              0,
              1,
              1
            ],
            [
              0,
              1,
              1,
              1
            ],
            [
              0,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              2,
              2
            ]
          ],
          "dependencyCells": [
            [
              1,
              2
            ],
            [
              2,
              1
            ]
          ]
        }
      },
      {
        "title": "Extend the smaller paired prefixes",
        "explanation": "CAB and ACB end in B. The diagonal smaller-prefix value is 1, so the final length is 2. Both AB and CB are valid common subsequences.",
        "board": {
          "caption": "Original strings a = CAB, b = ACB; labels are prefixes",
          "rowLabels": [
            "∅",
            "C",
            "CA",
            "CAB"
          ],
          "columnLabels": [
            "∅",
            "A",
            "AC",
            "ACB"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0
            ],
            [
              0,
              0,
              1,
              1
            ],
            [
              0,
              1,
              1,
              1
            ],
            [
              0,
              1,
              1,
              2
            ]
          ],
          "activeCells": [
            [
              3,
              3
            ]
          ],
          "dependencyCells": [
            [
              2,
              2
            ]
          ]
        }
      }
    ],
    "javascript": "function commonLength(a, b) {\n  const length = Array.from({length: a.length + 1}, () => Array(b.length + 1).fill(0));\n  for (let i = 1; i <= a.length; i++) {\n    for (let j = 1; j <= b.length; j++) {\n      length[i][j] = a[i-1] === b[j-1]\n        ? 1 + length[i-1][j-1]\n        : Math.max(length[i-1][j], length[i][j-1]);\n    }\n  }\n  return length[a.length][b.length];\n}",
    "python": "def commonLength(a, b):\n    length = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]\n    for i in range(1, len(a) + 1):\n        for j in range(1, len(b) + 1):\n            if a[i-1] == b[j-1]:\n                length[i][j] = 1 + length[i-1][j-1]\n            else:\n                length[i][j] = max(length[i-1][j], length[i][j-1])\n    return length[len(a)][len(b)]",
    "example": {
      "functionName": "commonLength",
      "args": [
        "CAB",
        "ACB"
      ],
      "expected": 2
    },
    "complexity": {
      "time": "O(m × n) transitions for string lengths m and n, assuming O(1) character access; teaching cases use ASCII characters.",
      "space": "O((m+1) × (n+1)) stored lengths."
    },
    "pitfalls": [
      "A subsequence permits gaps; a common substring requires contiguous matches and a different state.",
      "Cell indices are prefix lengths, so characters are accessed at i-1 and j-1.",
      "The optimal length may be unique while the actual subsequence is not."
    ],
    "challenges": [
      {
        "id": "dp-lcs-guided",
        "level": "guided",
        "title": "Choose the matching dependency",
        "kind": "choice",
        "prompt": "Two nonempty prefixes end in the same character. Which recurrence gives their LCS length?",
        "context": [
          "The table state is longest common subsequence length of two prefixes.",
          "The chosen final matching pair consumes one character from each string."
        ],
        "options": [
          {
            "id": "2",
            "label": "The count of all characters appearing in either string.",
            "feedback": "Common subsequences must respect both orders and occurrences."
          },
          {
            "id": "0",
            "label": "1 + the diagonally smaller prefix cell.",
            "feedback": "The matching pair extends an optimal answer excluding both final characters."
          },
          {
            "id": "1",
            "label": "1 + the cell directly above.",
            "feedback": "That leaves the final character in the second prefix and can count it twice."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Using the matching pair removes the last character from both prefixes.",
          "Read the diagonal cell and add one for that pair."
        ],
        "hints": [
          "Track how many characters the match consumes from each prefix.",
          "Locate the state after removing both final characters."
        ],
        "successFeedback": "Read the diagonal cell and add one for that pair."
      },
      {
        "id": "dp-lcs-apply",
        "level": "apply",
        "title": "A fresh pair with a gap",
        "kind": "cells",
        "prompt": "For a = \"DOG\" and b = \"DIG\", give length[2][2] and length[3][3].",
        "context": [
          "Prefixes of length 2 are \"DO\" and \"DI\".",
          "A subsequence may skip characters but must preserve order."
        ],
        "fields": [
          {
            "id": "middle",
            "label": "length[2][2]",
            "expected": 1,
            "feedback": "The length-2 prefixes share D but their final letters differ."
          },
          {
            "id": "final",
            "label": "length[3][3]",
            "expected": 2,
            "feedback": "The final G match extends the diagonal smaller-prefix answer."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "\"DO\" and \"DI\" share the subsequence D, so length[2][2] = 1.",
          "The final G characters match, giving 1 + 1 = 2; the common subsequence is DG."
        ],
        "hints": [
          "On a mismatch, compare the skip choices.",
          "On the final match, read the diagonal result for the two shorter prefixes."
        ],
        "successFeedback": "The final G characters match, giving 1 + 1 = 2; the common subsequence is DG."
      },
      {
        "id": "dp-lcs-transfer",
        "level": "transfer",
        "title": "Change to contiguous substring",
        "kind": "choice",
        "prompt": "For longest common substring, what must happen to a state that counts a matching run ending at (i,j) when the characters differ?",
        "context": [
          "A substring cannot skip either mismatching character within the run.",
          "A separate maximum over ending states gives the overall longest run."
        ],
        "options": [
          {
            "id": "2",
            "label": "Subtract one from the overall best.",
            "feedback": "A local mismatch does not erase an earlier valid substring."
          },
          {
            "id": "0",
            "label": "Reset that ending-run length to 0.",
            "feedback": "The mismatch breaks contiguity at this endpoint."
          },
          {
            "id": "1",
            "label": "Keep max(above,left) as in LCS.",
            "feedback": "That permits gaps and therefore answers the subsequence problem."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "A run ending at two mismatching characters cannot contain any final matching character.",
          "Store zero for that endpoint; retain an overall maximum separately to preserve earlier runs."
        ],
        "hints": [
          "Keep the word \"ending\" and the contiguity requirement in the state meaning.",
          "Consider whether skipping a mismatch remains legal."
        ],
        "successFeedback": "Store zero for that endpoint; retain an overall maximum separately to preserve earlier runs."
      }
    ],
    "practiceProblemIds": [
      "common-subsequence"
    ],
    "sourceIds": [
      "mit-dp-prefixes"
    ]
  },
  {
    "id": "dp-edits",
    "revision": 1,
    "title": "Which final edit explains the cheapest transformation?",
    "summary": "Minimize unit-cost insertions, deletions, and replacements over paired prefixes.",
    "stage": 4,
    "prerequisites": [
      "dp-lcs"
    ],
    "objectives": [
      "Interpret all three edit dependencies.",
      "Derive empty-prefix costs from required operations.",
      "Use minimum rather than maximum for transformation cost."
    ],
    "recognition": "You transform one string into another using edits. The final operation tells you which smaller source and target prefixes remain.",
    "stateMeaning": "cost[i][j] is the minimum unit-cost edits to transform source[0:i] into target[0:j]. Insert, delete, and replace each cost 1; matching costs 0.",
    "recurrence": "If final characters match, use cost[i-1][j-1]. Otherwise use 1 + min(cost[i-1][j] for delete, cost[i][j-1] for insert, cost[i-1][j-1] for replace).",
    "baseCases": "cost[i][0] = i deletions; cost[0][j] = j insertions. cost[0][0] = 0.",
    "evaluationOrder": "Fill increasing source-prefix rows and target-prefix columns. Every chosen predecessor is above, left, or diagonal.",
    "why": "The three candidates enumerate the possible final paid operation. Deletion consumes a source character, insertion consumes a target character, and replacement consumes both. Keeping the cheapest candidate gives an optimal transformation; a matching character needs no paid edit.",
    "invariant": "Every completed cost cell is the cheapest transformation for its exact pair of labelled prefixes.",
    "trace": [
      {
        "title": "Explain the boundary costs",
        "explanation": "Transforming empty into cut takes 3 insertions. Transforming cat into empty takes 3 deletions. These are edit costs, not LCS-length zeros.",
        "board": {
          "caption": "Original transformation cat → cut; unit edit costs",
          "rowLabels": [
            "∅",
            "c",
            "ca",
            "cat"
          ],
          "columnLabels": [
            "∅",
            "c",
            "cu",
            "cut"
          ],
          "cells": [
            [
              0,
              1,
              2,
              3
            ],
            [
              1,
              null,
              null,
              null
            ],
            [
              2,
              null,
              null,
              null
            ],
            [
              3,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              3
            ],
            [
              3,
              0
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "A matching character is free",
        "explanation": "c → c uses the diagonal empty-to-empty cost 0. Building cu from c then needs an insertion, giving cost 1.",
        "board": {
          "caption": "Original transformation cat → cut; unit edit costs",
          "rowLabels": [
            "∅",
            "c",
            "ca",
            "cat"
          ],
          "columnLabels": [
            "∅",
            "c",
            "cu",
            "cut"
          ],
          "cells": [
            [
              0,
              1,
              2,
              3
            ],
            [
              1,
              0,
              1,
              2
            ],
            [
              2,
              null,
              null,
              null
            ],
            [
              3,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              1,
              1
            ],
            [
              1,
              2
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              1,
              1
            ]
          ]
        }
      },
      {
        "title": "Choose the best final paid edit",
        "explanation": "ca → cu ends with a mismatch. Delete gives 2, insert gives 2, replace gives 1; the replacement wins.",
        "board": {
          "caption": "Original transformation cat → cut; unit edit costs",
          "rowLabels": [
            "∅",
            "c",
            "ca",
            "cat"
          ],
          "columnLabels": [
            "∅",
            "c",
            "cu",
            "cut"
          ],
          "cells": [
            [
              0,
              1,
              2,
              3
            ],
            [
              1,
              0,
              1,
              2
            ],
            [
              2,
              1,
              1,
              2
            ],
            [
              3,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              2,
              2
            ]
          ],
          "dependencyCells": [
            [
              1,
              2
            ],
            [
              2,
              1
            ],
            [
              1,
              1
            ]
          ]
        }
      },
      {
        "title": "Retain the match after the edit",
        "explanation": "cat and cut end with matching t, so use cost[2][2] = 1 unchanged. One replacement a → u solves the original case.",
        "board": {
          "caption": "Original transformation cat → cut; unit edit costs",
          "rowLabels": [
            "∅",
            "c",
            "ca",
            "cat"
          ],
          "columnLabels": [
            "∅",
            "c",
            "cu",
            "cut"
          ],
          "cells": [
            [
              0,
              1,
              2,
              3
            ],
            [
              1,
              0,
              1,
              2
            ],
            [
              2,
              1,
              1,
              2
            ],
            [
              3,
              2,
              2,
              1
            ]
          ],
          "activeCells": [
            [
              3,
              3
            ]
          ],
          "dependencyCells": [
            [
              2,
              2
            ]
          ]
        }
      }
    ],
    "javascript": "function editCost(source, target) {\n  const cost = Array.from({length: source.length + 1}, () => Array(target.length + 1).fill(0));\n  for (let i = 0; i <= source.length; i++) cost[i][0] = i;\n  for (let j = 0; j <= target.length; j++) cost[0][j] = j;\n  for (let i = 1; i <= source.length; i++) {\n    for (let j = 1; j <= target.length; j++) {\n      cost[i][j] = source[i-1] === target[j-1] ? cost[i-1][j-1]\n        : 1 + Math.min(cost[i-1][j], cost[i][j-1], cost[i-1][j-1]);\n    }\n  }\n  return cost[source.length][target.length];\n}",
    "python": "def editCost(source, target):\n    cost = [[0] * (len(target) + 1) for _ in range(len(source) + 1)]\n    for i in range(len(source) + 1):\n        cost[i][0] = i\n    for j in range(len(target) + 1):\n        cost[0][j] = j\n    for i in range(1, len(source) + 1):\n        for j in range(1, len(target) + 1):\n            if source[i-1] == target[j-1]:\n                cost[i][j] = cost[i-1][j-1]\n            else:\n                cost[i][j] = 1 + min(cost[i-1][j], cost[i][j-1], cost[i-1][j-1])\n    return cost[len(source)][len(target)]",
    "example": {
      "functionName": "editCost",
      "args": [
        "cat",
        "cut"
      ],
      "expected": 1
    },
    "complexity": {
      "time": "O(m × n) transitions for source length m and target length n, plus O(m+n) boundary initialization; ASCII teaching strings.",
      "space": "O((m+1) × (n+1)) costs in the full table."
    },
    "pitfalls": [
      "Edit distance minimizes cost; taking the maximum answers no valid version of this stated objective.",
      "Insertion and deletion consume different prefixes, so keep row/column meanings consistent.",
      "Changing operation costs changes the recurrence and bases; do not retain a blanket +1."
    ],
    "challenges": [
      {
        "id": "dp-edits-guided",
        "level": "guided",
        "title": "A free matching suffix",
        "kind": "choice",
        "prompt": "Two prefixes end in the same character. Which unit-cost edit transition is justified?",
        "context": [
          "The final matching pair can be retained without an operation.",
          "The state returns a minimum transformation cost."
        ],
        "options": [
          {
            "id": "1",
            "label": "Add 1 to the diagonal predecessor.",
            "feedback": "That charges an unnecessary replacement for identical characters."
          },
          {
            "id": "2",
            "label": "Take the maximum of neighboring costs.",
            "feedback": "The objective is the cheapest legal transformation."
          },
          {
            "id": "0",
            "label": "Use the diagonal predecessor with no additional cost.",
            "feedback": "The matching pair consumes both final characters for free."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The final characters already agree.",
          "Transform the two shorter prefixes optimally and retain this matching pair without adding an edit."
        ],
        "hints": [
          "Ask whether the last character must change.",
          "Track which characters are consumed when keeping a match."
        ],
        "successFeedback": "Transform the two shorter prefixes optimally and retain this matching pair without adding an edit."
      },
      {
        "id": "dp-edits-apply",
        "level": "apply",
        "title": "Insert between matching letters",
        "kind": "cells",
        "prompt": "For source \"ab\" and target \"acb\", give cost[1][2] and cost[2][3].",
        "context": [
          "cost[1][2] transforms \"a\" into \"ac\".",
          "Insert, delete, and replace each cost 1."
        ],
        "fields": [
          {
            "id": "prefix",
            "label": "cost[1][2]",
            "expected": 1,
            "feedback": "The source prefix already matches a; insert c."
          },
          {
            "id": "final",
            "label": "cost[2][3]",
            "expected": 1,
            "feedback": "The final matching b carries the diagonal cost forward."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "\"a\" → \"ac\" needs one insertion, so cost[1][2] = 1.",
          "The final b characters match; cost[2][3] reads that diagonal value unchanged.",
          "Inserting c between a and b yields the full target with one edit."
        ],
        "hints": [
          "Identify the exact prefixes named by each cell.",
          "After the insertion, the last pair already agrees."
        ],
        "successFeedback": "Inserting c between a and b yields the full target with one edit."
      },
      {
        "id": "dp-edits-transfer",
        "level": "transfer",
        "title": "Change the operation costs",
        "kind": "cells",
        "prompt": "Transform \"a\" into \"b\" when insertion and deletion cost 1 each but replacement costs 3. What is the minimum cost?",
        "context": [
          "Matching still costs 0.",
          "Any legal sequence of these operations is allowed."
        ],
        "fields": [
          {
            "id": "cost",
            "label": "Minimum weighted edit cost",
            "expected": 2,
            "feedback": "Compare a direct replacement with deleting then inserting."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "A direct replacement costs 3.",
          "Delete a for 1 and insert b for 1, total 2. The minimum is 2.",
          "Use operation-specific costs on each predecessor rather than adding a uniform 1."
        ],
        "hints": [
          "List the direct replacement and the two-operation alternative.",
          "The recurrence compares total cost, not the number of operations."
        ],
        "successFeedback": "Use operation-specific costs on each predecessor rather than adding a uniform 1."
      }
    ],
    "practiceProblemIds": [
      "edit-distance"
    ],
    "sourceIds": [
      "mit-dp-prefixes"
    ]
  },
  {
    "id": "dp-reconstruct",
    "revision": 1,
    "title": "How does a length table recover an actual subsequence?",
    "summary": "Walk backward through optimal dependencies, define a tie rule, and reverse collected characters.",
    "stage": 4,
    "prerequisites": [
      "dp-lcs",
      "dp-rolling"
    ],
    "objectives": [
      "Recover one optimal LCS from a full length table.",
      "Handle ties without claiming the solution is unique.",
      "Explain what information rolling memory loses."
    ],
    "recognition": "The requested output is a sequence rather than its length. A full table or stored parent choices can explain which transitions achieved the optimum.",
    "stateMeaning": "The table still stores optimal LCS prefix lengths. During recovery, cursor (i,j) describes the prefixes whose remaining selected characters are not yet emitted.",
    "recurrence": "On equal final characters, append that character and move diagonally. On a mismatch, move to the larger of above and left; this lesson chooses above on a tie.",
    "baseCases": "Stop when either prefix length reaches zero. The collected characters were found from last to first, so reverse them for the output.",
    "evaluationOrder": "First build the complete length table. Then start at (m,n) and move toward smaller prefixes until a boundary.",
    "why": "Each recovery move follows a dependency that preserves the optimum. A matching diagonal reduces the remaining optimal length by one and supplies a selected character. A skip with equal optimal value discards a character that need not appear. Tie rules select one valid optimum, not necessarily a lexicographically smallest one.",
    "invariant": "Collected characters form the suffix of one optimal common subsequence in reverse order; the cursor cell gives the remaining prefix length to recover.",
    "trace": [
      {
        "title": "Start at the required output",
        "explanation": "The completed final cell (3,3) has length 2. We now recover characters; computing the length alone did not return them.",
        "board": {
          "caption": "Original strings ABC and BAC; full LCS table; choose above on ties",
          "rowLabels": [
            "∅",
            "A",
            "AB",
            "ABC"
          ],
          "columnLabels": [
            "∅",
            "B",
            "BA",
            "BAC"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0
            ],
            [
              0,
              0,
              1,
              1
            ],
            [
              0,
              1,
              1,
              1
            ],
            [
              0,
              1,
              1,
              2
            ]
          ],
          "activeCells": [
            [
              3,
              3
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Take the matching final pair",
        "explanation": "C matches C, so collect C and move diagonally to (2,2), where the remaining optimal length is 1.",
        "board": {
          "caption": "Original strings ABC and BAC; full LCS table; choose above on ties",
          "rowLabels": [
            "∅",
            "A",
            "AB",
            "ABC"
          ],
          "columnLabels": [
            "∅",
            "B",
            "BA",
            "BAC"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0
            ],
            [
              0,
              0,
              1,
              1
            ],
            [
              0,
              1,
              1,
              1
            ],
            [
              0,
              1,
              1,
              2
            ]
          ],
          "activeCells": [
            [
              2,
              2
            ]
          ],
          "dependencyCells": [
            [
              3,
              3
            ]
          ]
        }
      },
      {
        "title": "Resolve an optimal tie explicitly",
        "explanation": "At (2,2), B and A differ. Above and left are both 1; the stated rule chooses above, moving to (1,2) without collecting a character.",
        "board": {
          "caption": "Original strings ABC and BAC; full LCS table; choose above on ties",
          "rowLabels": [
            "∅",
            "A",
            "AB",
            "ABC"
          ],
          "columnLabels": [
            "∅",
            "B",
            "BA",
            "BAC"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0
            ],
            [
              0,
              0,
              1,
              1
            ],
            [
              0,
              1,
              1,
              1
            ],
            [
              0,
              1,
              1,
              2
            ]
          ],
          "activeCells": [
            [
              1,
              2
            ]
          ],
          "dependencyCells": [
            [
              1,
              2
            ],
            [
              2,
              1
            ]
          ]
        }
      },
      {
        "title": "Collect, stop, and reverse",
        "explanation": "At (1,2), A matches A: collect A and move to (0,1). Stop at the empty prefix and reverse [C,A] to obtain AC. BC is another valid optimum under a different tie choice.",
        "board": {
          "caption": "Original strings ABC and BAC; full LCS table; choose above on ties",
          "rowLabels": [
            "∅",
            "A",
            "AB",
            "ABC"
          ],
          "columnLabels": [
            "∅",
            "B",
            "BA",
            "BAC"
          ],
          "cells": [
            [
              0,
              0,
              0,
              0
            ],
            [
              0,
              0,
              1,
              1
            ],
            [
              0,
              1,
              1,
              1
            ],
            [
              0,
              1,
              1,
              2
            ]
          ],
          "activeCells": [
            [
              0,
              1
            ]
          ],
          "dependencyCells": [
            [
              1,
              2
            ]
          ]
        }
      }
    ],
    "javascript": "function oneCommonSequence(a, b) {\n  const length = Array.from({length: a.length + 1}, () => Array(b.length + 1).fill(0));\n  for (let i = 1; i <= a.length; i++) {\n    for (let j = 1; j <= b.length; j++) {\n      length[i][j] = a[i-1] === b[j-1] ? 1 + length[i-1][j-1]\n        : Math.max(length[i-1][j], length[i][j-1]);\n    }\n  }\n  let i = a.length, j = b.length;\n  const reversed = [];\n  while (i > 0 && j > 0) {\n    if (a[i-1] === b[j-1]) { reversed.push(a[i-1]); i--; j--; }\n    else if (length[i-1][j] >= length[i][j-1]) i--;\n    else j--;\n  }\n  return reversed.reverse().join('');\n}",
    "python": "def oneCommonSequence(a, b):\n    length = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]\n    for i in range(1, len(a) + 1):\n        for j in range(1, len(b) + 1):\n            length[i][j] = 1 + length[i-1][j-1] if a[i-1] == b[j-1] else max(length[i-1][j], length[i][j-1])\n    i, j = len(a), len(b)\n    reversed_chars = []\n    while i > 0 and j > 0:\n        if a[i-1] == b[j-1]:\n            reversed_chars.append(a[i-1])\n            i, j = i - 1, j - 1\n        elif length[i-1][j] >= length[i][j-1]:\n            i -= 1\n        else:\n            j -= 1\n    return ''.join(reversed(reversed_chars))",
    "example": {
      "functionName": "oneCommonSequence",
      "args": [
        "ABC",
        "BAC"
      ],
      "expected": "AC"
    },
    "complexity": {
      "time": "O(m × n) table work plus O(m+n) recovery steps and O(L) output construction, where L is the selected LCS length.",
      "space": "O((m+1) × (n+1)) table cells plus O(L) collected characters."
    },
    "pitfalls": [
      "A tie can yield several valid subsequences; specify a rule if an exact output is required.",
      "Characters are recovered backward and must be reversed.",
      "A final rolled row alone does not preserve every predecessor needed for this simple backwalk; other reconstruction algorithms can trade time and memory."
    ],
    "challenges": [
      {
        "id": "dp-reconstruct-guided",
        "level": "guided",
        "title": "Follow an optimal mismatch",
        "kind": "choice",
        "prompt": "At a mismatching recovery cell, the above neighbor has length 3 and the left neighbor has length 2. Which move preserves the optimum?",
        "context": [
          "The current length is 3.",
          "No character is collected on a mismatch skip."
        ],
        "options": [
          {
            "id": "0",
            "label": "Move above without collecting a character.",
            "feedback": "That dependency retains the current optimal length."
          },
          {
            "id": "1",
            "label": "Move left and collect either mismatching character.",
            "feedback": "This drops the optimum and invents a character match."
          },
          {
            "id": "2",
            "label": "Stop because only equal characters allow a move.",
            "feedback": "Mismatch recovery uses a skip dependency to continue toward a match."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The cell’s optimum came from the larger neighboring value.",
          "Move above, preserving length 3, then continue recovery; emit only a matching pair."
        ],
        "hints": [
          "Choose a neighbor whose value equals the current optimum.",
          "A skip removes one candidate character without adding output."
        ],
        "successFeedback": "Move above, preserving length 3, then continue recovery; emit only a matching pair."
      },
      {
        "id": "dp-reconstruct-apply",
        "level": "apply",
        "title": "Reverse a fresh recovery result",
        "kind": "choice",
        "prompt": "A backwalk for a = \"DOG\" and b = \"DIG\" collects [\"G\",\"D\"] in that order. Which final subsequence should it return?",
        "context": [
          "Recovery starts from the end of both strings.",
          "The final output must preserve forward order in both inputs."
        ],
        "options": [
          {
            "id": "2",
            "label": "DIG.",
            "feedback": "I is not present in DOG, so it cannot be common."
          },
          {
            "id": "0",
            "label": "DG.",
            "feedback": "Reversing the backward collection restores the shared input order."
          },
          {
            "id": "1",
            "label": "GD.",
            "feedback": "That keeps the backwalk order and is not a subsequence of either input."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The last selected character was recovered first.",
          "Reverse [G,D] to [D,G], yielding DG in the correct order for both strings."
        ],
        "hints": [
          "Compare the collected order with the position order in each input.",
          "Recovery direction and output direction are opposite."
        ],
        "successFeedback": "Reverse [G,D] to [D,G], yielding DG in the correct order for both strings."
      },
      {
        "id": "dp-reconstruct-transfer",
        "level": "transfer",
        "title": "Choose storage for the output contract",
        "kind": "choice",
        "prompt": "You need one actual LCS and want to use this simple backward recovery. Which storage plan supports it directly?",
        "context": [
          "The planned recovery compares predecessor cells throughout the table.",
          "The requirement is the sequence, not only its length."
        ],
        "options": [
          {
            "id": "0",
            "label": "Keep the full table or enough recorded parent choices.",
            "feedback": "The backwalk needs decisions or predecessor values for earlier cells."
          },
          {
            "id": "1",
            "label": "Keep only the final scalar length and use this same backwalk.",
            "feedback": "The scalar does not identify which earlier skip or match attained it."
          },
          {
            "id": "2",
            "label": "Return any string whose length equals the optimum.",
            "feedback": "A valid output must also occur as a subsequence of both inputs."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The output contract requires evidence about selected transitions.",
          "Preserve the table or parent decisions for this recovery method; if memory must be reduced, choose and prove a different reconstruction algorithm."
        ],
        "hints": [
          "List the values each backwalk step reads.",
          "Check whether the proposed retained storage still contains those values."
        ],
        "successFeedback": "Preserve the table or parent decisions for this recovery method; if memory must be reduced, choose and prove a different reconstruction algorithm."
      }
    ],
    "practiceProblemIds": [
      "common-subsequence"
    ],
    "sourceIds": [
      "mit-dp-reconstruction"
    ]
  },
  {
    "id": "dp-complexity",
    "revision": 1,
    "title": "Why is O(nW) not always polynomial in input length?",
    "summary": "Count states and transition work, then distinguish numeric capacity from its encoded bit length.",
    "stage": 4,
    "prerequisites": [
      "dp-knapsack",
      "dp-loop-direction"
    ],
    "objectives": [
      "Derive work from state count and candidates per state.",
      "Include initialization and substring/arithmetic costs.",
      "Explain pseudo-polynomial capacity dependence."
    ],
    "recognition": "A nested loop is only the beginning of cost analysis. Count the actual states, the work per state, and what the numeric parameter means in the input encoding.",
    "stateMeaning": "The teaching function computes the ordinary once-only at-most knapsack table and also returns [optimalValue, allocatedCells, nonbaseCellsEvaluated].",
    "recurrence": "For n items and capacity W, the table has (n+1)(W+1) cells and evaluates n(W+1) nonbase cells. Each cell tries at most skip and take.",
    "baseCases": "The no-items row is initialized to zero, and every other table cell is allocated before evaluation. Counters record cells, not exact CPU instructions.",
    "evaluationOrder": "Allocate the table, then process item rows in order. Increment the transition-cell counter once for every nonbase capacity cell.",
    "why": "O(nW) is polynomial in the numeric value W, but binary representation uses only about log₂(W) bits for that number. A capacity can therefore make the table huge while adding few input characters. Compression reduces memory to O(W), but does not remove the W factor from time.",
    "invariant": "After i item rows, evaluated = i(W+1) and the first i rows have correct optimal values; allocated remains (n+1)(W+1).",
    "trace": [
      {
        "title": "Count allocation separately",
        "explanation": "There are 3 rows and 7 capacities, so 21 cells are allocated. No nonbase row has yet been evaluated.",
        "board": {
          "caption": "Original n=2, W=6; items (2,3), (4,8)",
          "rowLabels": [
            "accounting"
          ],
          "columnLabels": [
            "rows complete",
            "allocated cells",
            "evaluated nonbase cells",
            "best at W"
          ],
          "cells": [
            [
              0,
              21,
              0,
              0
            ]
          ],
          "activeCells": [
            [
              0,
              2
            ],
            [
              0,
              3
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Count one row of states",
        "explanation": "Processing item (2,3) evaluates capacities 0 through 6, seven cells. Each checks skip and, if legal, take.",
        "board": {
          "caption": "Original n=2, W=6; items (2,3), (4,8)",
          "rowLabels": [
            "accounting"
          ],
          "columnLabels": [
            "rows complete",
            "allocated cells",
            "evaluated nonbase cells",
            "best at W"
          ],
          "cells": [
            [
              1,
              21,
              7,
              3
            ]
          ],
          "activeCells": [
            [
              0,
              2
            ],
            [
              0,
              3
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Count the completed computation",
        "explanation": "Two item rows evaluate 2×7 = 14 cells. Both items fit at total weight 6, giving optimal value 11.",
        "board": {
          "caption": "Original n=2, W=6; items (2,3), (4,8)",
          "rowLabels": [
            "accounting"
          ],
          "columnLabels": [
            "rows complete",
            "allocated cells",
            "evaluated nonbase cells",
            "best at W"
          ],
          "cells": [
            [
              2,
              21,
              14,
              11
            ]
          ],
          "activeCells": [
            [
              0,
              2
            ],
            [
              0,
              3
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "Interpret the bound",
        "explanation": "The returned record is [11,21,14]. These exact counters verify the state dimensions; asymptotic time is O(nW) under constant-cost numeric operations, not O(n log W).",
        "board": {
          "caption": "Original n=2, W=6; items (2,3), (4,8)",
          "rowLabels": [
            "accounting"
          ],
          "columnLabels": [
            "rows complete",
            "allocated cells",
            "evaluated nonbase cells",
            "best at W"
          ],
          "cells": [
            [
              2,
              21,
              14,
              11
            ]
          ],
          "activeCells": [
            [
              0,
              2
            ],
            [
              0,
              3
            ]
          ],
          "dependencyCells": []
        }
      }
    ],
    "javascript": "function knapsackAccounting(weights, values, capacity) {\n  const dp = Array.from({length: weights.length + 1}, () => Array(capacity + 1).fill(0));\n  let evaluated = 0;\n  for (let i = 1; i <= weights.length; i++) {\n    for (let w = 0; w <= capacity; w++) {\n      evaluated++;\n      dp[i][w] = dp[i-1][w];\n      if (weights[i-1] <= w) dp[i][w] = Math.max(dp[i][w], values[i-1] + dp[i-1][w-weights[i-1]]);\n    }\n  }\n  return [dp[weights.length][capacity], (weights.length + 1) * (capacity + 1), evaluated];\n}",
    "python": "def knapsackAccounting(weights, values, capacity):\n    dp = [[0] * (capacity + 1) for _ in range(len(weights) + 1)]\n    evaluated = 0\n    for i in range(1, len(weights) + 1):\n        for w in range(capacity + 1):\n            evaluated += 1\n            dp[i][w] = dp[i-1][w]\n            if weights[i-1] <= w:\n                dp[i][w] = max(dp[i][w], values[i-1] + dp[i-1][w-weights[i-1]])\n    return [dp[len(weights)][capacity], (len(weights) + 1) * (capacity + 1), evaluated]",
    "example": {
      "functionName": "knapsackAccounting",
      "args": [
        [
          2,
          4
        ],
        [
          3,
          8
        ],
        6
      ],
      "expected": [
        11,
        21,
        14
      ]
    },
    "complexity": {
      "time": "O((n+1)(W+1)) allocation and O(n(W+1)) cell evaluation; usually written O(nW) for positive n and W, under bounded numeric operations.",
      "space": "O((n+1)(W+1)) full-table storage; rolling capacity storage can reduce this to O(W)."
    },
    "pitfalls": [
      "State count must include every changing dimension.",
      "A transition scanning W choices per state would add another factor; do not assume constant work without reading it.",
      "Pseudo-polynomial does not mean always unusable; judge the actual numeric bounds and resources."
    ],
    "challenges": [
      {
        "id": "dp-complexity-guided",
        "level": "guided",
        "title": "Count transition work",
        "kind": "choice",
        "prompt": "A DP has n states and tries up to n split positions in each state. Assuming O(1) work per split, what time bound follows?",
        "context": [
          "Each state is evaluated once.",
          "All split candidates may need inspection."
        ],
        "options": [
          {
            "id": "1",
            "label": "O(n) because memoization visits each state once.",
            "feedback": "Visiting once does not make the work inside that visit constant."
          },
          {
            "id": "2",
            "label": "O(2^n) because each state considers choices.",
            "feedback": "A bounded table computation does not recursively duplicate all choice paths."
          },
          {
            "id": "0",
            "label": "O(n²).",
            "feedback": "Multiply n states by up to n candidate transitions per state."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Memoization removes repeated states but retains candidate evaluation inside each state.",
          "n states × O(n) split work gives O(n²)."
        ],
        "hints": [
          "Count both the states and the choices examined per state.",
          "Treat a saved lookup as cheap, but not an entire loop of candidate lookups."
        ],
        "successFeedback": "n states × O(n) split work gives O(n²)."
      },
      {
        "id": "dp-complexity-apply",
        "level": "apply",
        "title": "Compute fresh table counts",
        "kind": "cells",
        "prompt": "For 3 items and capacity 8, give full-table allocated cells and nonbase cells evaluated by this implementation.",
        "context": [
          "Rows are 0 through 3.",
          "Capacities are 0 through 8, including both endpoints."
        ],
        "fields": [
          {
            "id": "allocated",
            "label": "Allocated cells",
            "expected": 36,
            "feedback": "Multiply four item rows by nine capacity columns."
          },
          {
            "id": "evaluated",
            "label": "Evaluated nonbase cells",
            "expected": 27,
            "feedback": "Three item rows each process nine capacities."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "The full table has (3+1)(8+1) = 36 cells.",
          "The evaluation loops process 3(8+1) = 27 nonbase cells.",
          "Allocation and state-transition counts are related but are not identical."
        ],
        "hints": [
          "Include the no-items row in allocation only.",
          "Include capacity zero in every row."
        ],
        "successFeedback": "Allocation and state-transition counts are related but are not identical."
      },
      {
        "id": "dp-complexity-transfer",
        "level": "transfer",
        "title": "Inspect the input encoding",
        "kind": "choice",
        "prompt": "Capacity W is written in binary using b bits. Why is a loop over 0..W pseudo-polynomial?",
        "context": [
          "A b-bit positive number may be as large as 2^b-1.",
          "The loop performs work proportional to the numeric value."
        ],
        "options": [
          {
            "id": "1",
            "label": "Binary input makes every arithmetic operation free.",
            "feedback": "Input encoding does not eliminate iterations or operation costs."
          },
          {
            "id": "2",
            "label": "O(W) is always O(b) because W is one input field.",
            "feedback": "One numeric field can represent a large value using few bits."
          },
          {
            "id": "0",
            "label": "Its iterations can grow exponentially in b even though they are linear in W.",
            "feedback": "The numeric parameter and the number of bits representing it grow differently."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "The largest b-bit capacity is 2^b-1.",
          "A capacity-sized table can therefore require about 2^b entries; its bound is polynomial in W but not necessarily in input bit length."
        ],
        "hints": [
          "Relate the largest representable value to the number of bits.",
          "Compare table entries with the number of symbols used to encode the capacity."
        ],
        "successFeedback": "A capacity-sized table can therefore require about 2^b entries; its bound is polynomial in W but not necessarily in input bit length."
      }
    ],
    "practiceProblemIds": [
      "zero-one-knapsack"
    ],
    "sourceIds": [
      "mit-dp-costs"
    ]
  },
  {
    "id": "dp-capstone",
    "revision": 1,
    "title": "How do you derive the method when the objective changes?",
    "summary": "Turn boolean segmentation into minimum word count, then test the state, recurrence, order, and output contract.",
    "stage": 4,
    "prerequisites": [
      "dp-min-coins",
      "dp-word-boundaries",
      "dp-edits",
      "dp-reconstruct",
      "dp-complexity"
    ],
    "objectives": [
      "Select state information from a changed objective.",
      "Derive a recurrence before optimizing storage.",
      "Recognize when new constraints make an old key incomplete."
    ],
    "recognition": "You can already decide whether segmentation exists. Now ask for the fewest dictionary words. Reachability alone has lost the quantity being minimized.",
    "stateMeaning": "count[end] is the fewest nonempty dictionary words whose concatenation is text[0:end]; infinity means the prefix cannot be segmented.",
    "recurrence": "count[end] = min(1 + count[start]) over reachable start < end for which text[start:end] is a dictionary word.",
    "baseCases": "count[0] = 0 words. Other prefixes start unreachable. Return -1 if the full text remains unreachable.",
    "evaluationOrder": "Increase end so every earlier start is complete. Try all candidate starts, rather than stopping at the first feasible segmentation.",
    "why": "Any segmentation ends with a dictionary word. Removing it leaves a smaller prefix whose minimum word count is reusable. Adding one accounts for the final word, and taking the minimum selects the best boundary. This combines prefix states with exact-target minima; it does not require memorizing a new template.",
    "invariant": "After evaluating end, every processed prefix has its true minimum word count or is correctly unreachable.",
    "trace": [
      {
        "title": "Choose a numeric output state",
        "explanation": "Original text is \"bluebirdblue\" with dictionary [\"blue\",\"bird\",\"bluebird\"]. The empty prefix requires zero words, not the boolean true.",
        "board": {
          "caption": "Minimum words for exclusive prefixes of bluebirdblue",
          "rowLabels": [
            "count"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10",
            "11",
            "12"
          ],
          "cells": [
            [
              0,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              0
            ]
          ],
          "dependencyCells": []
        }
      },
      {
        "title": "First complete dictionary prefix",
        "explanation": "\"blue\" spans [0,4), so count[4] = 1 + count[0] = 1.",
        "board": {
          "caption": "Minimum words for exclusive prefixes of bluebirdblue",
          "rowLabels": [
            "count"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10",
            "11",
            "12"
          ],
          "cells": [
            [
              0,
              "∞",
              "∞",
              "∞",
              1,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              4
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ]
          ]
        }
      },
      {
        "title": "Keep searching after a feasible candidate",
        "explanation": "\"blue\" + \"bird\" uses 2 words, but \"bluebird\" uses 1. Testing all boundaries gives count[8] = 1.",
        "board": {
          "caption": "Minimum words for exclusive prefixes of bluebirdblue",
          "rowLabels": [
            "count"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10",
            "11",
            "12"
          ],
          "cells": [
            [
              0,
              "∞",
              "∞",
              "∞",
              1,
              "∞",
              "∞",
              "∞",
              1,
              null,
              null,
              null,
              null
            ]
          ],
          "activeCells": [
            [
              0,
              8
            ]
          ],
          "dependencyCells": [
            [
              0,
              0
            ],
            [
              0,
              4
            ]
          ]
        }
      },
      {
        "title": "Combine the best earlier prefix",
        "explanation": "The final \"blue\" spans [8,12). It extends count[8] = 1 to count[12] = 2. Return 2 for \"bluebird\" + \"blue\".",
        "board": {
          "caption": "Minimum words for exclusive prefixes of bluebirdblue",
          "rowLabels": [
            "count"
          ],
          "columnLabels": [
            "0",
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8",
            "9",
            "10",
            "11",
            "12"
          ],
          "cells": [
            [
              0,
              "∞",
              "∞",
              "∞",
              1,
              "∞",
              "∞",
              "∞",
              1,
              "∞",
              "∞",
              "∞",
              2
            ]
          ],
          "activeCells": [
            [
              0,
              12
            ]
          ],
          "dependencyCells": [
            [
              0,
              8
            ]
          ]
        }
      }
    ],
    "javascript": "function minimumWords(text, words) {\n  const dictionary = new Set(words.filter(word => word.length > 0));\n  const count = Array(text.length + 1).fill(Infinity);\n  count[0] = 0;\n  for (let end = 1; end <= text.length; end++) {\n    for (let start = 0; start < end; start++) {\n      if (count[start] !== Infinity && dictionary.has(text.slice(start, end))) {\n        count[end] = Math.min(count[end], 1 + count[start]);\n      }\n    }\n  }\n  return count[text.length] === Infinity ? -1 : count[text.length];\n}",
    "python": "def minimumWords(text, words):\n    dictionary = {word for word in words if word}\n    count = [float('inf')] * (len(text) + 1)\n    count[0] = 0\n    for end in range(1, len(text) + 1):\n        for start in range(end):\n            if count[start] != float('inf') and text[start:end] in dictionary:\n                count[end] = min(count[end], 1 + count[start])\n    return -1 if count[len(text)] == float('inf') else count[len(text)]",
    "example": {
      "functionName": "minimumWords",
      "args": [
        "bluebirdblue",
        [
          "blue",
          "bird",
          "bluebird"
        ]
      ],
      "expected": 2
    },
    "complexity": {
      "time": "O(n²) boundary candidates, up to O(n³) character work with substring copying/hashing, plus dictionary construction.",
      "space": "O(n + D) auxiliary storage for counts and dictionary characters D, including an O(n) temporary substring."
    },
    "pitfalls": [
      "A boolean table cannot distinguish one-word and many-word segmentations.",
      "Stopping at the first feasible boundary may miss a better minimum.",
      "If each dictionary word may be used only once, the prefix index alone no longer captures remaining choices."
    ],
    "challenges": [
      {
        "id": "dp-capstone-guided",
        "level": "guided",
        "title": "Match the state to the new question",
        "kind": "choice",
        "prompt": "A learner replaces minimum word counts by boolean reachability. What information is lost?",
        "context": [
          "The required output is the smallest number of words.",
          "A prefix can have both short and long segmentations."
        ],
        "options": [
          {
            "id": "2",
            "label": "The positions of every possible prefix boundary.",
            "feedback": "The table indices can still represent boundaries; it is the values that became insufficient."
          },
          {
            "id": "0",
            "label": "How many words are needed by the best segmentation.",
            "feedback": "True only records existence and cannot compare count quality."
          },
          {
            "id": "1",
            "label": "Whether the text has characters.",
            "feedback": "The input string still supplies that fact."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "Boolean reachability merges every feasible segmentation into true.",
          "A minimum-count state must preserve the quantity used to rank those feasible solutions."
        ],
        "hints": [
          "Compare the output meanings of true and a minimum count.",
          "Consider two feasible segmentations with different word counts."
        ],
        "successFeedback": "A minimum-count state must preserve the quantity used to rank those feasible solutions."
      },
      {
        "id": "dp-capstone-apply",
        "level": "apply",
        "title": "Solve a fresh minimum-word table",
        "kind": "cells",
        "prompt": "For text \"replayre\" and dictionary [\"re\",\"play\",\"replay\",\"playre\"], give count[6] and count[8].",
        "context": [
          "Prefixes use exclusive lengths.",
          "count[0] = 0; a dictionary word can be reused."
        ],
        "fields": [
          {
            "id": "six",
            "label": "count[6]",
            "expected": 1,
            "feedback": "The prefix \"replay\" itself is a dictionary word."
          },
          {
            "id": "eight",
            "label": "count[8]",
            "expected": 2,
            "feedback": "Compare \"replay\"+\"re\" with \"re\"+\"playre\"."
          }
        ],
        "incorrectFeedback": "Use the state meaning and the permitted dependencies, then recompute each requested value.",
        "solution": [
          "The length-6 prefix \"replay\" uses one word, improving on \"re\"+\"play\".",
          "The full text can use \"replay\"+\"re\" or \"re\"+\"playre\", both requiring 2 words.",
          "No dictionary word equals the full text, so a one-word solution is impossible."
        ],
        "hints": [
          "Test the entire prefix as one final word as well as split boundaries.",
          "Keep the least count among every reachable candidate."
        ],
        "successFeedback": "No dictionary word equals the full text, so a one-word solution is impossible."
      },
      {
        "id": "dp-capstone-transfer",
        "level": "transfer",
        "title": "A new constraint invalidates the key",
        "kind": "choice",
        "prompt": "Now each dictionary entry may be used at most once. Two segmentations reach the same prefix using different entries. Is count[end] alone still a complete state?",
        "context": [
          "Future legal words depend on which entries were already used.",
          "A smaller word count does not guarantee a better remaining word supply."
        ],
        "options": [
          {
            "id": "0",
            "label": "No; preserve used-entry information or a state that represents equivalent remaining choices.",
            "feedback": "Equal prefix length can now leave different future legal actions."
          },
          {
            "id": "1",
            "label": "Yes; every earlier minimum is safe regardless of used entries.",
            "feedback": "It may discard a higher-count prefix that retains a word needed later."
          },
          {
            "id": "2",
            "label": "Yes; sorting the dictionary fixes reuse automatically.",
            "feedback": "Iteration order does not encode or enforce the remaining entry supply."
          }
        ],
        "correctOptionId": "0",
        "solution": [
          "A state must contain every fact that changes future choices.",
          "Once-only dictionary supply makes used entries relevant; redesign the state and reassess its potentially exponential size before choosing an implementation."
        ],
        "hints": [
          "Ask whether the two prefix histories permit the same next words.",
          "The state key must distinguish histories only when their future possibilities differ."
        ],
        "successFeedback": "Once-only dictionary supply makes used entries relevant; redesign the state and reassess its potentially exponential size before choosing an implementation."
      }
    ],
    "practiceProblemIds": [
      "word-segmentation",
      "fewest-coins",
      "zero-one-knapsack",
      "common-subsequence",
      "edit-distance"
    ],
    "sourceIds": [
      "mit-dp-prefixes",
      "mit-dp-costs"
    ]
  }
];
