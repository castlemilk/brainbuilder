import {
  audio,
  codeTrace,
  lab,
  lesson,
  quiz,
  reflection,
  simulation,
  text,
  type CourseLesson
} from "../index";

export const advancedLessons: CourseLesson[] = [
  lesson(
    "greedy-intervals",
    "Greedy Interval Scheduling",
    "Commit to the earliest-finishing option each round and prove the exchange keeps the whole schedule optimal.",
    [
      "Prove the earliest-finish exchange",
      "Schedule compatible intervals greedily"
    ],
    [
      text("greedy-intervals-read", "Pick by finish time", [
        "Interval scheduling asks for the largest set of meetings that never overlap.",
        "Sorting by start time fails: an early, long meeting can crowd out two short ones.",
        "Sorting by finish time works: the meeting that ends first leaves the most room for everything still to come.",
        "The exchange proof: any optimal schedule can be rewritten to include the earliest-finishing meeting without losing a single slot."
      ]),
      simulation("greedy-intervals-rail", "Interval rail walkthrough", "svg", "interval-rail", ["step", "play", "reset"], "Every committed interval stays compatible with the rest of the schedule."),
      audio("greedy-intervals-audio", "Greedy intervals audio", "Interval scheduling is a proof you can hear: commit the meeting that finishes earliest, because whatever room is left after it is at least as big as the room left by any other choice. Sort by finish, walk the rail, and let the boundary time do the arguing.", 58),
      codeTrace(
        "greedy-intervals-trace",
        "Earliest-finish greedy",
        `function maxMeetings(start: number[], end: number[]): number {
  const meetings = start.map((s, i) => [s, end[i]]);
  meetings.sort((a, b) => a[1] - b[1]);
  let count = 0;
  let lastEnd = 0;
  for (const [s, e] of meetings) {
    if (s >= lastEnd) { count++; lastEnd = e; }
  }
  return count;
}`,
        [
          "Pair each start with its finish time",
          "Sort meetings by finish time",
          "Take the first meeting and remember when it ends",
          "Take any meeting that starts at or after lastEnd",
          "The count of committed meetings is the answer"
        ]
      ),
      quiz(
        "greedy-intervals-check",
        "Why does sorting by finish time produce an optimal schedule?",
        "opt-earliest",
        undefined,
        {
          options: [
            { id: "opt-earliest", label: "The earliest finish leaves the most room for future picks" },
            { id: "opt-start", label: "Early starts always belong in the schedule" },
            { id: "opt-short", label: "Short meetings are always safe to drop" }
          ],
          feedback:
            "Right. The exchange argument shows the earliest-finishing meeting can replace the first meeting of any optimal schedule without shrinking it.",
          incorrectFeedback: "Not yet. Which ordering leaves the largest compatible remainder after the first pick?"
        }
      ),
      lab(
        "greedy-intervals-lab",
        "Schedule the meetings",
        "anime",
        "coding-lab",
        "Implement maxMeetings(start, end) so it returns the maximum number of non-overlapping meetings using the earliest-finish greedy.",
        "Returns 3 for the lesson rail and 2 when only two meetings fit.",
        20,
        `function maxMeetings(start, end) {
  // Pair starts with ends, sort by finish time,
  // then commit every meeting that starts at or after the last committed end.
  return 0;
}`,
        [
          { args: [[1, 2, 3, 5, 8], [4, 6, 7, 8, 10]], expected: 3 },
          { args: [[10, 12, 20], [20, 25, 30]], expected: 2 },
          { args: [[5, 1, 9], [10, 100, 11]], expected: 1 }
        ],
        [
          "Build pairs first: map each start to its end so the sort can compare finishes.",
          "Sort the pairs by their end value, then walk them in that order.",
          "Commit a meeting only when its start is at or after the boundary you last committed."
        ]
      ),
      reflection(
        "greedy-intervals-reflection",
        "Where would sorting by start time lose a meeting that the finish-time schedule keeps?"
      )
    ]
  ),
  lesson(
    "backtracking-prune",
    "Backtracking & Pruning",
    "Explore choices depth-first, undo dead ends, and cut branches the constraints have already ruled out.",
    [
      "Name the choose-explore-unchoose loop",
      "Prune branches that cannot succeed"
    ],
    [
      text("backtracking-prune-read", "Choose, explore, unchoose", [
        "Backtracking walks a decision tree depth-first: choose an option, explore what it makes possible, then undo the choice.",
        "The undo step is what separates backtracking from brute force: the shared state is restored for the next branch.",
        "Pruning is the speedup: if the partial sum already overshoots the target, no descendant can recover.",
        "Good backtracking states answer two questions: what has been chosen so far, and what choices remain."
      ]),
      simulation("backtrack-decision-tree", "Subset-sum decision walkthrough", "svg", "backtrack-tree", ["step", "play", "reset"], "Every pruned branch was already impossible, so nothing valid is lost."),
      audio("backtracking-prune-audio", "Backtracking audio", "Backtracking in one breath: choose, explore, unchoose. The choose step pushes a candidate onto the shared picks; explore recurses with the updated sum; unchoose pops it so the next branch starts clean. Pruning is the accelerator — when the partial sum already overshoots, no deeper choice can recover, so the branch dies unexplored.", 62),
      codeTrace(
        "backtracking-prune-trace",
        "Subset sum with pruning",
        `function subsetsWithSum(nums: number[], target: number): number[][] {
  const results: number[][] = [];
  const current: number[] = [];
  function backtrack(index: number, sum: number): void {
    if (sum === target) { results.push([...current]); return; }
    if (index >= nums.length || sum > target) return;
    current.push(nums[index]);
    backtrack(index + 1, sum + nums[index]);
    current.pop();
    backtrack(index + 1, sum);
  }
  backtrack(0, 0);
  return results;
}`,
        [
          "Record the current picks when the sum hits the target",
          "Prune when the index runs out or the sum overshoots",
          "Choose: push the candidate and recurse with the new sum",
          "Unchoose: pop the candidate to restore shared state",
          "Explore the branch where the candidate is excluded"
        ]
      ),
      quiz(
        "backtracking-prune-check",
        "What turns exhaustive search into backtracking?",
        "opt-undo",
        undefined,
        {
          options: [
            { id: "opt-undo", label: "Undoing choices and pruning impossible branches" },
            { id: "opt-table", label: "Storing every answer in a table" },
            { id: "opt-random", label: "Visiting branches in a random order" }
          ],
          feedback:
            "Right. The unchoose step restores shared state, and pruning discards branches the constraints already rule out.",
          incorrectFeedback: "Not yet. What must happen to the shared state before the next branch is explored?"
        }
      ),
      lab(
        "backtracking-prune-lab",
        "Collect the valid subsets",
        "anime",
        "coding-lab",
        "Implement subsetsWithSum(nums, target) so it returns every subset that sums to the target, using choose-explore-unchoose with an overshoot prune.",
        "Returns [[1,2],[3]] for [1,2,3] with target 3 and [] when nothing fits.",
        22,
        `function subsetsWithSum(nums, target) {
  // Record a copy of the current picks when the sum equals the target.
  // Prune when the sum overshoots; otherwise choose, recurse, unchoose, skip.
  return [];
}`,
        [
          { args: [[1, 2, 3], 3], expected: [[1, 2], [3]] },
          { args: [[1, 2, 3], 7], expected: [] },
          { args: [[4, 5, 9], 9], expected: [[4, 5], [9]] }
        ],
        [
          "Record a copy of the picks with slice or spread — storing the live list captures later mutations.",
          "Prune before recursing when the running sum is already greater than the target.",
          "After the include branch returns, pop the candidate before exploring the exclude branch."
        ]
      ),
      reflection(
        "backtracking-prune-reflection",
        "Which shared state did the pop step restore, and what would break without it?"
      )
    ]
  ),
  lesson(
    "union-find-components",
    "Union-Find Components",
    "Merge disjoint sets with union by rank and path compression so connectivity questions stay cheap.",
    [
      "Track components through their roots",
      "Explain why compression keeps finds fast"
    ],
    [
      text("union-find-components-read", "Roots represent components", [
        "Every element starts as its own component with itself as the root.",
        "Union points one root at another, so two components become one.",
        "Find walks parent pointers to a root; two elements are connected exactly when their roots match.",
        "Union by rank keeps trees shallow and path compression flattens chains, making later finds nearly constant time."
      ]),
      simulation("union-find-merge", "Component merge walkthrough", "svg", "union-find", ["step", "play", "reset"], "Each union merges two roots, and the component count drops by one."),
      audio("union-find-components-audio", "Union-find audio", "Union-find keeps a forest of parent pointers. Every element starts as its own root. Find walks pointers until it lands on a root; union compares the two roots and points one at the other. Path compression shortens every path it walks, so the more you query, the flatter the forest gets.", 60),
      codeTrace(
        "union-find-components-trace",
        "Union-Find with compression",
        `class UnionFind {
  private parent: number[];
  private rank: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = Array(n).fill(0);
  }
  find(x: number): number {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];
      x = this.parent[x];
    }
    return x;
  }
  union(a: number, b: number): boolean {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;
    if (this.rank[ra] < this.rank[rb]) { this.parent[ra] = rb; }
    else if (this.rank[ra] > this.rank[rb]) { this.parent[rb] = ra; }
    else { this.parent[rb] = ra; this.rank[ra]++; }
    return true;
  }
}`,
        [
          "Every element starts as its own root",
          "Find halves the path by pointing at grandparents",
          "Union compares roots, not the elements themselves",
          "The lower-ranked root attaches to the higher-ranked root",
          "A union that finds equal roots reports a redundant edge"
        ]
      ),
      quiz(
        "union-find-components-check",
        "What does path compression do to a chain of parent pointers?",
        "opt-flatten",
        undefined,
        {
          options: [
            { id: "opt-flatten", label: "Flattens nodes toward the root so later finds are shorter" },
            { id: "opt-sort", label: "Sorts the component by element value" },
            { id: "opt-split", label: "Splits one component into two" }
          ],
          feedback:
            "Right. Pointing nodes at their grandparents shortens every future find along the same path.",
          incorrectFeedback: "Not yet. What happens to a visited chain after one find walks it?"
        }
      ),
      lab(
        "union-find-components-lab",
        "Count the components",
        "anime",
        "coding-lab",
        "Implement countComponents(n, edges) so it returns the number of connected groups after every edge is unioned.",
        "Returns 2 for five nodes with two merged pairs and 1 when everything connects.",
        22,
        `function countComponents(n, edges) {
  // Start with n components, each node its own root.
  // Union the ends of every edge and decrease the count when roots differ.
  return 0;
}`,
        [
          { args: [5, [[0, 1], [1, 2], [3, 4]]], expected: 2 },
          { args: [4, [[0, 1], [2, 3], [1, 2]]], expected: 1 },
          { args: [6, []], expected: 6 }
        ],
        [
          "Start every node as its own parent and count components as n.",
          "Write find with the grandparent hop so paths compress as you go.",
          "Union by changing one root's parent to the other root — never the element's parent alone."
        ]
      ),
      reflection(
        "union-find-components-reflection",
        "Why does a union that finds equal roots tell you the graph has a redundant edge?"
      )
    ]
  ),
  lesson(
    "topological-order",
    "Topological Order",
    "Peel zero in-degree nodes layer by layer so every prerequisite lands before its dependents.",
    [
      "Peel zero in-degree nodes in order",
      "Detect cycles when the peel stalls"
    ]
  , [
      text("topological-order-read", "Prerequisites peel first", [
        "A topological order lists nodes so every edge points forward: prerequisites before dependents.",
        "A node is safe to output exactly when its in-degree is zero — nothing unpaid remains.",
        "Kahn's algorithm keeps a queue of zero in-degree nodes, outputs them, and subtracts their outgoing edges.",
        "If the queue empties before every node is output, the leftover nodes form a cycle: no valid order exists."
      ]),
      simulation("topo-peel-layers", "In-degree peel walkthrough", "svg", "topo-peel", ["step", "play", "reset"], "Only zero in-degree nodes are peeled, so every prerequisite is respected."),
      audio("topological-order-audio", "Topological order audio", "Kahn's algorithm reads a dependency graph as a set of countdowns. Each node's in-degree counts its unpaid prerequisites. Seed a queue with every zero, output a node, and subtract its outgoing edges — any dependent that reaches zero joins the queue. If the queue dies early, the leftovers are a cycle.", 63),
      codeTrace(
        "topological-order-trace",
        "Kahn's algorithm",
        `function topoOrder(numNodes: number, edges: number[][]): number[] {
  const indegree = Array(numNodes).fill(0);
  const adjacency: number[][] = Array.from({ length: numNodes }, () => []);
  for (const [from, to] of edges) { adjacency[from].push(to); indegree[to]++; }
  const queue: number[] = [];
  for (let node = 0; node < numNodes; node++) {
    if (indegree[node] === 0) queue.push(node);
  }
  const order: number[] = [];
  while (queue.length) {
    const node = queue.shift()!;
    order.push(node);
    for (const next of adjacency[node]) {
      indegree[next]--;
      if (indegree[next] === 0) queue.push(next);
    }
  }
  return order.length === numNodes ? order : [];
}`,
        [
          "Count incoming edges and build adjacency lists",
          "Seed the queue with zero in-degree nodes",
          "Output a node, then subtract its outgoing edges",
          "Enqueue any dependent whose in-degree just hit zero",
          "A leftover node means a cycle blocked the order"
        ]
      ),
      quiz(
        "topological-order-check",
        "When is a node safe to output in Kahn's algorithm?",
        "opt-indegree",
        undefined,
        {
          options: [
            { id: "opt-indegree", label: "When its in-degree has dropped to zero" },
            { id: "opt-visited", label: "As soon as it has been visited once" },
            { id: "opt-value", label: "When it holds the smallest value in the graph" }
          ],
          feedback:
            "Right. Zero in-degree means every prerequisite has already been output, so the node cannot be needed earlier.",
          incorrectFeedback: "Not yet. What does the in-degree count say about unpaid prerequisites?"
        }
      ),
      lab(
        "topological-order-lab",
        "Line up the prerequisites",
        "anime",
        "coding-lab",
        "Implement topoOrder(numNodes, edges) so it returns a valid topological order, or [] when a cycle makes ordering impossible.",
        "Returns [0,1,2,3] for the diamond graph and [] when edges form a cycle.",
        24,
        `function topoOrder(numNodes, edges) {
  // Count in-degrees, seed a queue with zeros,
  // then peel nodes and unlock their dependents.
  return [];
}`,
        [
          { args: [4, [[0, 1], [0, 2], [1, 3], [2, 3]]], expected: [0, 1, 2, 3] },
          { args: [2, [[0, 1], [1, 0]]], expected: [] },
          { args: [3, []], expected: [0, 1, 2] }
        ],
        [
          "Build an adjacency list and an in-degree array in one pass over the edges.",
          "Seed the queue with every node whose in-degree is already zero.",
          "Peel with shift, decrement each dependent, and enqueue the moment a dependent hits zero — a final length check catches cycles."
        ]
      ),
      reflection(
        "topological-order-reflection",
        "Which leftover nodes formed the cycle in the stalled peel, and how would you report them?"
      )
    ]
  )
];
