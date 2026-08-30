import {
  audio,
  codeTrace,
  diagram,
  lab,
  lesson,
  project,
  quiz,
  reflection,
  simulation,
  text,
  type CourseLesson
} from "../index";

export const graphsDpLessons: CourseLesson[] = [
  lesson(
    "graph-bfs-dfs",
    "Graph Traversal: BFS & DFS",
    "Review and deepen: recall the queue-versus-stack frontier you met in the Graphs unit, then verify against the trace.",
    [
      "Recall the queue versus stack difference before reading",
      "State what BFS guarantees on unweighted graphs"
    ],
    [
      text("graph-bfs-dfs-read", "What it does", [
        "You met this frontier discipline in the Graphs unit: the container decides the order of discovery. Answer the check below from memory first.",
        "BFS uses a queue and visits nodes by increasing distance from the start; DFS uses a stack or recursion and dives deep before backtracking.",
        "Both need a visited set to avoid revisiting nodes in cycles.",
        "On unweighted graphs BFS finds the fewest-edge path."
      ]),
      audio("graph-bfs-dfs-audio", "Graph BFS and DFS audio", "When a graph must be searched, the container writes the story. A queue tells breadth-first to visit by distance layers, so the first time you reach a node it is by the fewest edges. A stack tells depth-first to chase one branch to its end before backtracking. Both stories need a visited set, or cycles will loop forever.", 60),
      codeTrace(
        "graph-bfs-dfs-trace",
        "BFS and DFS",
        `function bfs(graph: Map<string, string[]>, start: string): string[] {
  const visited = new Set<string>([start]);
  const queue = [start];
  const order: string[] = [];
  while (queue.length) {
    const node = queue.shift()!;
    order.push(node);
    for (const neighbor of graph.get(node) ?? []) {
      if (!visited.has(neighbor)) { visited.add(neighbor); queue.push(neighbor); }
    }
  }
  return order;
}
function dfs(graph: Map<string, string[]>, start: string): string[] {
  const visited = new Set<string>();
  const order: string[] = [];
  function visit(node: string) {
    visited.add(node);
    order.push(node);
    for (const neighbor of graph.get(node) ?? []) {
      if (!visited.has(neighbor)) visit(neighbor);
    }
  }
  visit(start);
  return order;
}`,
        [
          "BFS: enqueue the start",
          "BFS: dequeue, mark visited, enqueue unseen neighbors",
          "DFS: push start onto the call stack",
          "DFS: visit, then recurse into each unseen neighbor",
          "Both use a visited set to avoid cycles"
        ]
      ),
      simulation("graph-bfs-dfs-sim", "Traversal frontier", "svg", "frontier-graph", ["step", "play", "reset"], "Every node is visited once thanks to the visited set."),
      quiz(
        "graph-bfs-dfs-check",
        "Which traversal finds the shortest path in an unweighted graph?",
        "opt-bfs",
        undefined,
        {
          options: [
            { id: "opt-bfs", label: "BFS (queue, by distance)" },
            { id: "opt-dfs", label: "DFS (stack, by depth)" },
            { id: "opt-either", label: "Either — both reach every node eventually" }
          ],
          feedback:
            "Right. Expanding by distance layer guarantees the first time you reach a node is along the fewest edges.",
          incorrectFeedback: "Not yet. Reaching a node eventually is not the bar — which order guarantees the first arrival is already the shortest route?"
        }
      ),
      reflection(
        "graph-bfs-dfs-reflection",
        "Why does a missing visited set turn traversal into infinite loops on cyclic graphs?"
      )
    ]
  ),
  lesson(
    "dijkstra",
    "Dijkstra's Algorithm",
    "Repeatedly relax the cheapest known distance to find shortest weighted paths from a source.",
    [
      "Explain the relaxation step",
      "State when Dijkstra is valid"
    ],
    [
      text("dijkstra-read", "What it does", [
        "Dijkstra finds shortest paths from one source in a graph with non-negative edge weights.",
        "It keeps a distance estimate per node and always expands the unvisited node with the smallest known distance.",
        "Relaxation updates a neighbor's distance when a shorter route is found.",
        "It is invalid with negative edge weights (use Bellman-Ford instead)."
      ]),
      audio("dijkstra-audio", "Dijkstra audio", "Dijkstra is a rumor mill that always believes the nearest source. Every node holds a distance estimate: start is zero, everyone else is infinity. Repeat: take the unvisited node with the smallest estimate, lock it, and relax its edges — if a neighbor can get here cheaper through you, update it. Locked nodes never change again.", 59),
      codeTrace(
        "dijkstra-trace",
        "Dijkstra implementation",
        `function dijkstra(graph: Map<string, { to: string; weight: number }[]>, start: string): Map<string, number> {
  const dist = new Map<string, number>();
  for (const node of graph.keys()) dist.set(node, node === start ? 0 : Infinity);
  const visited = new Set<string>();
  while (visited.size < graph.size) {
    let current: string | null = null;
    let best = Infinity;
    for (const [node, d] of dist) {
      if (!visited.has(node) && d < best) { best = d; current = node; }
    }
    if (current === null) break;
    visited.add(current);
    for (const edge of graph.get(current) ?? []) {
      const alt = dist.get(current)! + edge.weight;
      if (alt < (dist.get(edge.to) ?? Infinity)) dist.set(edge.to, alt);
    }
  }
  return dist;
}`,
        [
          "Initialize all distances to Infinity except the start (0)",
          "Pick the unvisited node with the smallest distance",
          "Mark it visited",
          "Relax each neighbor: dist + weight < known?",
          "Repeat until every node is settled"
        ]
      ),
      simulation("dijkstra-sim", "Relaxation wave", "svg", "frontier-graph", ["step", "play", "reset"], "Settled nodes never improve once chosen."),
      lab(
        "dijkstra-lab",
        "Relax the edges",
        "anime",
        "coding-lab",
        "Implement shortestDistances(numNodes, edges, source) so it returns the cheapest distance per node using Dijkstra, with -1 for unreachable nodes. Each edge is [from, to, weight] and directed.",
        "Returns [0,3,1,4] for the diamond graph and -1 for unreachable nodes.",
        24,
        `function shortestDistances(numNodes, edges, source) {
  // Track the best known distance per node (-1 means not reached yet).
  // Repeatedly settle the cheapest unsettled reached node,
  // then relax its outgoing edges.
  return [];
}`,
        [
          { args: [4, [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1]], 0], expected: [0, 3, 1, 4] },
          { args: [3, [], 0], expected: [0, -1, -1] },
          { args: [2, [[0, 1, 7]], 1], expected: [-1, 0] }
        ],
        [
          "Build an adjacency list of [to, weight] pairs, and keep a settled set separate from the distance array.",
          "Pick the next node: the unsettled node with the smallest non-negative distance.",
          "Relax each outgoing edge with dist + weight, improving the neighbor only when it is unreachable (-1) or more expensive."
        ]
      ),
      quiz(
        "dijkstra-check",
        "Why does Dijkstra fail with negative edge weights?",
        "opt-neg",
        undefined,
        {
          options: [
            { id: "opt-neg", label: "A settled node's distance could later be improved" },
            { id: "opt-slow", label: "It becomes too slow" },
            { id: "opt-cycle", label: "It creates cycles" }
          ],
          feedback:
            "Right. Once a node is marked settled, Dijkstra never revisits it, but a negative edge could reduce its distance afterward.",
          incorrectFeedback: "Not yet. Dijkstra locks a node's distance the moment it settles — what could a negative edge do to a locked distance afterward?"
        }
      ),
      reflection(
        "dijkstra-reflection",
        "How would you adapt the algorithm for a single target (early exit)?"
      )
    ]
  ),
  lesson(
    "dp-fib",
    "DP: Fibonacci & Memoization",
    "Turn repeated recursive subproblems into stored answers to avoid exponential work.",
    [
      "Explain what memoization stores",
      "Contrast naive recursion with memoized cost"
    ],
    [
      text("dp-fib-read", "What it does", [
        "Review: the Recursion to Memo lesson in the DP & Greedy unit named the memo key. Here you watch that key pay off on Fibonacci — predict the cost before reading.",
        "Naive recursive Fibonacci recomputes the same subproblems exponentially; memoization stores each solved subproblem (here, just n) the first time it is computed.",
        "Later calls reuse the stored answer instead of branching again.",
        "Cost drops from exponential to O(n) time and O(n) space."
      ]),
      audio("dp-fib-audio", "Memoized Fibonacci audio", "Fibonacci is the perfect memoization demo because the recursion tree asks the same question everywhere. Naive fib five computes fib three twice and fib two three times. Memoization is a notebook: the first time a value is solved, write it down; every later call reads the notebook instead of respawning the whole branch. Exponential collapses to linear.", 58),
      codeTrace(
        "dp-fib-trace",
        "Memoized Fibonacci",
        `function fib(n: number, memo: Map<number, number> = new Map()): number {
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n)!;
  const value = fib(n - 1, memo) + fib(n - 2, memo);
  memo.set(n, value);
  return value;
}`,
        [
          "Base cases: fib(0)=0, fib(1)=1",
          "Check the memo before recursing",
          "Compute fib(n-1) + fib(n-2)",
          "Store the result under key n",
          "Reuse the stored answer on later calls"
        ]
      ),
      simulation("dp-fib-sim", "Memo table fill", "svg", "dp-grid-fill", ["step", "play", "reset"], "Each subproblem is solved once."),
      quiz(
        "dp-fib-check",
        "What does memoization do to naive Fibonacci's time cost?",
        "opt-on",
        undefined,
        {
          options: [
            { id: "opt-on", label: "Exponential becomes O(n)" },
            { id: "opt-same", label: "Stays exponential" },
            { id: "opt-logn", label: "Becomes O(log n)" }
          ],
          feedback:
            "Right. Each subproblem is solved once, so the work is linear in n.",
          incorrectFeedback: "Not yet. Count how many times each distinct question fib(k) gets answered — with a memo, that count is exactly one."
        }
      ),
      reflection(
        "dp-fib-reflection",
        "Why is n alone a sufficient memo key for Fibonacci?"
      )
    ]
  ),
  lesson(
    "dp-knapsack",
    "DP: 0/1 Knapsack",
    "Fill a table of best value per item and capacity to choose what to pack.",
    [
      "Explain the dp[i][w] state",
      "Write the recurrence in words"
    ],
    [
      text("dp-knapsack-read", "What it does", [
        "Each cell dp[i][w] is the best value using the first i items at capacity w.",
        "For item i you may skip it (dp[i-1][w]) or take it (dp[i-1][w-weight]+value).",
        "You take the max of those two choices.",
        "Filling row by row and reading the last cell gives the optimum."
      ]),
      audio("dp-knapsack-audio", "Knapsack audio", "Knapsack cells are decisions recorded. Every cell asks one question: for this many items and this much capacity, what is the best value? Skip the newest item and copy the row above; or take it and add its value to the best answer in the lighter column. Every cell keeps the better of the two, and the last cell is the answer.", 57),
      codeTrace(
        "dp-knapsack-trace",
        "Knapsack DP",
        `function knapsack(weights: number[], values: number[], capacity: number): number {
  const n = weights.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    const w = weights[i - 1];
    const v = values[i - 1];
    for (let cap = 0; cap <= capacity; cap++) {
      const without = dp[i - 1][cap];
      const withItem = w <= cap ? dp[i - 1][cap - w] + v : 0;
      dp[i][cap] = Math.max(without, withItem);
    }
  }
  return dp[n][capacity];
}`,
        [
          "Build a (n+1) x (capacity+1) table of zeros",
          "For each item i",
          "For each capacity cap",
          "Skip it, or take it if it fits",
          "Store the max and read dp[n][capacity]"
        ]
      ),
      simulation("dp-knapsack-sim", "Knapsack table", "svg", "dp-grid-fill", ["step", "play", "reset"], "The last cell holds the optimum value."),
      lab(
        "dp-knapsack-lab",
        "Fill the knapsack table",
        "anime",
        "coding-lab",
        "Implement knapsack(weights, values, capacity) so it returns the maximum value achievable without exceeding the capacity. Each item may be taken at most once.",
        "Returns 7 for two items that both fit at capacity 5 and 0 when nothing fits.",
        24,
        `function knapsack(weights, values, capacity) {
  // dp[i][w] = best value using the first i items within capacity w.
  // Each item is a take-or-skip decision against the row above.
  return 0;
}`,
        [
          { args: [[2, 3, 4, 5], [3, 4, 5, 6], 5], expected: 7 },
          { args: [[1, 1, 1], [10, 20, 30], 2], expected: 50 },
          { args: [[5], [10], 3], expected: 0 }
        ],
        [
          "Build a (n+1) by (capacity+1) table of zeros; row i means the first i items are considered.",
          "For each cell, skipping reads dp[i-1][w]; taking reads dp[i-1][w - weights[i-1]] + values[i-1] when the item fits.",
          "Take the max of skip and take, and answer with dp[n][capacity]."
        ]
      ),
      quiz(
        "dp-knapsack-check",
        "What does dp[i][w] represent?",
        "opt-state",
        undefined,
        {
          options: [
            { id: "opt-state", label: "Best value using first i items within capacity w" },
            { id: "opt-count", label: "Number of ways to fill capacity w" },
            { id: "opt-weight", label: "Total weight of item i" }
          ],
          feedback:
            "Right. The state is the optimal value for a prefix of items under a capacity bound.",
          incorrectFeedback: "Not yet. The state must pin down both halves of the decision: how many items are on the table and how much room is left."
        }
      ),
      reflection(
        "dp-knapsack-reflection",
        "How would you recover the actual set of chosen items, not just the value?"
      )
    ]
  ),
  lesson(
    "dp-lcs",
    "DP: Longest Common Subsequence",
    "Build a table that grows when characters match and carries forward otherwise.",
    [
      "Explain the match versus mismatch rule",
      "State the recurrence"
    ],
    [
      text("dp-lcs-read", "What it does", [
        "dp[i][j] is the LCS length of the prefixes str1[0..i] and str2[0..j].",
        "If the characters match, dp[i][j] = dp[i-1][j-1] + 1.",
        "If they differ, dp[i][j] = max(dp[i-1][j], dp[i][j-1]).",
        "The final cell holds the length; the sequence is recovered by backtracking."
      ]),
      audio("dp-lcs-audio", "LCS audio", "Longest common subsequence is a match-or-keep-best walk. The cell at row i, column j compares the i-th character of the first string with the j-th of the second. Equal characters finish the smaller prefix and add one. Different characters keep whichever prefix pairing already did better. The table breathes: matches lock, mismatches inherit maxima.", 56),
      codeTrace(
        "dp-lcs-trace",
        "LCS DP",
        `function lcsLength(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}`,
        [
          "Build an (m+1) x (n+1) table of zeros",
          "For each character of a",
          "For each character of b",
          "Match: take the diagonal + 1",
          "Mismatch: take the best of up or left"
        ]
      ),
      simulation("dp-lcs-sim", "LCS table", "svg", "dp-grid-fill", ["step", "play", "reset"], "The final cell holds the LCS length."),
      quiz(
        "dp-lcs-check",
        "When characters match, what is dp[i][j]?",
        "opt-diag",
        undefined,
        {
          options: [
            { id: "opt-diag", label: "dp[i-1][j-1] + 1" },
            { id: "opt-max", label: "max(dp[i-1][j], dp[i][j-1])" },
            { id: "opt-zero", label: "0 — the match resets the count" }
          ],
          feedback:
            "Right. A matching character extends the LCS found in the smaller prefixes by one.",
          incorrectFeedback: "Not yet. On a match, the shared character extends an answer that already exists — which earlier cell holds that shorter common subsequence?"
        }
      ),
      reflection(
        "dp-lcs-reflection",
        "How would you recover the actual common subsequence from the table?"
      )
    ]
  ),
  lesson(
    "coin-change",
    "DP: Coin Change",
    "Feel why greedy coin-picking fails, then fill a one-row table that answers every amount at once.",
    [
      "Show a counterexample to greedy coin selection",
      "State the min-coins recurrence"
    ],
    [
      text("coin-change-read", "What it does", [
        "Coin change asks for the fewest coins that sum to an amount.",
        "Greedy — always take the biggest coin that fits — fails on real coin systems: for coins [1,3,4] and amount 6, greedy commits to 4+1+1 (three coins) while 3+3 needs only two.",
        "The DP state is just the amount: minCoins[a] is the fewest coins making exactly a.",
        "Each amount tries every coin: minCoins[a] = 1 + min(minCoins[a - coin]) over coins that fit, with minCoins[0] = 0."
      ]),
      simulation("coin-change-stage", "Greedy failure to DP fill", "svg", "coin-change", ["step", "play", "reset"], "Every amount reads only smaller amounts, so one left-to-right pass answers all of them."),
      audio("coin-change-audio", "Coin change audio", "Coin change is the friendliest door into dynamic programming. Try greedy first: biggest coin that fits, repeat. Then watch it lose on coins one, three, four making six — four plus one plus one is three coins, but three plus three is two. The fix is a table over amounts: each cell asks every coin what it would cost if spent here, and keeps the cheapest.", 61),
      codeTrace(
        "coin-change-trace",
        "Min-coins DP",
        `function coinChangeMin(coins: number[], amount: number): number {
  const dp: number[] = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a && dp[a - coin] + 1 < dp[a]) dp[a] = dp[a - coin] + 1;
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
        [
          "Unreachable amounts start at Infinity; making 0 costs nothing",
          "For each amount, try every coin that fits",
          "Spending a coin costs one plus the best answer for the remainder",
          "Keep the cheapest option across all coins",
          "Infinity surviving to the end means the amount cannot be made"
        ]
      ),
      quiz(
        "coin-change-check",
        "Why does greedy fail on coins [1,3,4] at amount 6?",
        "opt-commit",
        undefined,
        {
          options: [
            { id: "opt-commit", label: "Taking 4 commits to a remainder where only 1s fit, missing 3+3" },
            { id: "opt-order", label: "The coins must be sorted before greedy can work" },
            { id: "opt-even", label: "Six is even, and even amounts always break greedy" }
          ],
          feedback: "Right. Greedy never reconsiders its first grab; the local best 4 forces three coins when two suffice.",
          incorrectFeedback: "Not yet. Trace greedy's very first move — what remainder does committing to coin 4 leave, and what is the best that remainder allows?",
          optionFeedback: {
            "opt-order": "Sorting changes nothing: 4 still gets taken first and the same remainder appears.",
            "opt-even": "Evenness is a coincidence here; try amount 5 (4+1 vs 3+1+1... both work) — the failure is about the committed remainder, not parity."
          }
        }
      ),
      lab(
        "coin-change-lab",
        "Make the amount with fewest coins",
        "anime",
        "coding-lab",
        "Implement coinChangeMin(coins, amount) so it returns the fewest coins summing exactly to amount, or -1 when impossible.",
        "Returns 2 for [1,3,4] making 6 and -1 when no combination fits.",
        22,
        `function coinChangeMin(coins, amount) {
  // dp[a] = fewest coins making exactly a.
  // Try every coin at every amount; impossible stays Infinity.
  return 0;
}`,
        [
          { args: [[1, 3, 4], 6], expected: 2 },
          { args: [[2], 3], expected: -1 },
          { args: [[1, 5, 10], 18], expected: 5 }
        ],
        [
          "Seed dp[0] = 0 and fill the rest with Infinity so impossible amounts stay marked.",
          "For each amount, each fitting coin offers dp[a - coin] + 1 — keep the minimum.",
          "Translate a surviving Infinity into -1 at the end."
        ]
      ),
      reflection(
        "coin-change-reflection",
        "Which property of a coin system makes greedy safe (think: standard currencies), and why does [1,3,4] lack it?"
      )
    ]
  ),
  lesson(
    "edit-distance",
    "DP: Edit Distance",
    "Line two words up pointer-to-pointer and pay one unit per mismatch you cannot talk your way past.",
    [
      "Explain the three edit operations and their costs",
      "State the recurrence for match versus mismatch"
    ],
    [
      text("edit-distance-read", "What it does", [
        "Edit distance counts the single-character edits — insert, delete, replace — that turn one word into another.",
        "The state is a pair of prefixes: dp[i][j] is the distance between the first i characters of A and the first j characters of B.",
        "When the current characters match, they lock together for free: dp[i][j] = dp[i-1][j-1].",
        "On a mismatch you pay one edit and take the best of three smaller problems: replace (diagonal), delete from A (up), insert into A (left)."
      ]),
      simulation("edit-distance-stage", "Alignment walkthrough", "svg", "edit-distance", ["step", "play", "reset"], "Matching characters lock for free; every mismatch pays exactly one edit."),
      audio("edit-distance-audio", "Edit distance audio", "Edit distance is spell-check's inner logic. Line the words up and walk them together. When characters agree, they lock for free and the cost is whatever the shorter prefixes cost. When they disagree, you pay one edit — replace, delete, or insert — and continue on the best smaller pair. Kitten becomes sitting in three paid moves.", 60),
      codeTrace(
        "edit-distance-trace",
        "Levenshtein DP",
        `function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1];
      else dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}`,
        [
          "Turning a prefix into nothing costs its length (deletions)",
          "Building from nothing costs the other length (insertions)",
          "Matching characters inherit the diagonal unchanged",
          "Mismatches pay one plus the best of replace, delete, insert",
          "The final cell is the full-word distance"
        ]
      ),
      quiz(
        "edit-distance-check",
        "When characters match at i and j, why does dp[i][j] copy the diagonal?",
        "opt-lock",
        undefined,
        {
          options: [
            { id: "opt-lock", label: "The locked pair adds no cost, so the prefixes' cost already stands" },
            { id: "opt-cheap", label: "Matching is cheaper than one, so it saves a fraction of an edit" },
            { id: "opt-reset", label: "A match resets the distance to zero for the whole words" }
          ],
          feedback: "Right. A matching pair never needs an edit, so the answer for the longer prefixes equals the answer for both shorter ones.",
          incorrectFeedback: "Not yet. Ask what the matching pair itself contributes in cost — and what problem remains once the pair is set aside.",
          optionFeedback: {
            "opt-cheap": "Edits cost whole units; a match costs zero, and zero plus the diagonal is just the diagonal.",
            "opt-reset": "Only these two characters lock; the rest of the words keep whatever distance they already had."
          }
        }
      ),
      lab(
        "edit-distance-lab",
        "Count the edits between two words",
        "anime",
        "coding-lab",
        "Implement editDistance(a, b) so it returns the fewest insert, delete, or replace operations turning a into b.",
        "Returns 3 for kitten to sitting and 3 for horse to ros.",
        24,
        `function editDistance(a, b) {
  // dp[i][j] = distance between the first i chars of a and first j of b.
  // Matches copy the diagonal; mismatches pay one plus the best neighbor.
  return 0;
}`,
        [
          { args: ["kitten", "sitting"], expected: 3 },
          { args: ["horse", "ros"], expected: 3 },
          { args: ["", "abc"], expected: 3 }
        ],
        [
          "Seed the borders: turning i characters into nothing costs i, and nothing into j costs j.",
          "On a match, copy dp[i-1][j-1]; never pay for agreeing characters.",
          "On a mismatch, pay 1 plus the minimum of diagonal, up, and left."
        ]
      ),
      reflection(
        "edit-distance-reflection",
        "How would you change the recurrence if replacement cost 2 instead of 1, and which real edit would that model?"
      )
    ]
  )
];
