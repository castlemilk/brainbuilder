import type { TechniqueLesson } from "../technique-types";

/** Original teaching cases. The executable examples use only public problem contracts. */
export const algorithmTechniques: TechniqueLesson[] = [
  {
    id: "technique-graph-frontiers", title: "Which frontier finds the fewest hops?", group: "Graphs",
    summary: "Represent edges with adjacency lists, then choose a queue for shortest hop counts or a stack for depth-first exploration.",
    prerequisites: ["technique-sequence-cursors", "technique-hash-membership"],
    objectives: ["Build directed adjacency lists without inventing reverse edges.", "Explain why BFS first discovery gives a shortest unweighted distance.", "Trace a deterministic DFS with duplicate pending entries."],
    recognition: "Use graph traversal when objects have arbitrary connections. BFS answers fewest-edge questions when every edge has equal cost; DFS explores reachability and structure without promising a shortest route.",
    why: "An adjacency list stores only actual neighbors, so traversal examines V vertices and E edges rather than every possible pair. A FIFO queue processes distance 0 before 1 before 2: if a shorter route existed, its predecessor would have been processed first. A LIFO stack follows the most recently discovered branch. In the coding questions, [a,b] means a directed a→b edge; an undirected graph requires storing both directions.",
    invariant: "BFS marks a vertex when enqueuing it, once, with its final minimum hop count. This DFS variant marks on removal, ignores later duplicate removals, and reverses neighbor pushes to preserve input-order exploration.",
    steps: [
      { title: "Construct the directed case", body: "Teaching graph: vertices 0–4, edges 0→1, 0→2, 1→3, 2→3, 3→4. Starting at 0, initialize distance [0,-1,-1,-1,-1] and queue [0]. The -1 entries mean unreachable so far." },
      { title: "Discover one layer", body: "Remove 0. Enqueue 1 and 2 and immediately mark their distances 1. Queue [0,1,2] uses a head cursor; removing from the front of a JavaScript array with shift would add avoidable movement." },
      { title: "Prevent duplicate discovery", body: "Remove 1 and discover 3 at distance 2. When 2 later sees 3, skip it: another path of length 2 cannot improve its first discovery. Remove 3 and discover 4 at distance 3." },
      { title: "Compare DFS order", body: "DFS pushes 2 then 1 from 0, so 1 is removed first. It follows 1→3→4 before returning to pending 2, producing [0,1,3,4,2]. Marking on removal requires the seen check before recording output, because a vertex may already be pending through another parent." },
      { title: "Resolve the choice", body: "The checked result is distances [0,1,1,2,3] and DFS order [0,1,3,4,2]. Both discover the same reachable vertices, but only the BFS layer rule proves minimum unweighted hops. Vertices with no source path keep -1." },
    ],
    javascript: `function graphFrontiers(n, edges, source) {
  const adj = Array.from({length: n}, () => []);
  for (const [a, b] of edges) adj[a].push(b);
  const distance = Array(n).fill(-1), queue = [source];
  distance[source] = 0;
  for (let head = 0; head < queue.length; head++) {
    const v = queue[head];
    for (const w of adj[v]) if (distance[w] === -1) {
      distance[w] = distance[v] + 1; queue.push(w);
    }
  }
  const seen = new Set(), stack = [source], order = [];
  while (stack.length) {
    const v = stack.pop();
    if (seen.has(v)) continue;
    seen.add(v); order.push(v);
    for (let i = adj[v].length - 1; i >= 0; i--)
      if (!seen.has(adj[v][i])) stack.push(adj[v][i]);
  }
  return {distance, order};
}`,
    python: `def graphFrontiers(n, edges, source):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
    distance, queue = [-1] * n, [source]
    distance[source] = 0
    head = 0
    while head < len(queue):
        v = queue[head]
        head += 1
        for w in adj[v]:
            if distance[w] == -1:
                distance[w] = distance[v] + 1
                queue.append(w)
    seen, stack, order = set(), [source], []
    while stack:
        v = stack.pop()
        if v in seen:
            continue
        seen.add(v)
        order.append(v)
        for w in reversed(adj[v]):
            if w not in seen:
                stack.append(w)
    return {"distance": distance, "order": order}`,
    example: { functionName: "graphFrontiers", args: [5, [[0,1],[0,2],[1,3],[2,3],[3,4]], 0], expected: {distance:[0,1,1,2,3], order:[0,1,3,4,2]} },
    complexity: { time: "O(V + E) for construction and both traversals", space: "O(V + E), including adjacency and this DFS pending stack" },
    pitfalls: ["A stack traversal is not an unweighted shortest-path algorithm.", "Adding b→a silently changes a directed problem.", "Mark BFS on enqueue; marking only on removal can enqueue a vertex repeatedly."],
    check: { question: "Directed edges are 0→2, 2→1 and 0→1. BFS starts at 0. What distance belongs to vertex 1?", correctOptionId: "one", options: [
      {id:"one", label:"1, because 0 discovers 1 in the first layer", feedback:"The direct edge puts 1 in distance layer 1. The later path through 2 has two hops and cannot improve it."},
      {id:"two", label:"2, because 2 can reach 1", feedback:"A possible path is not necessarily shortest. The direct 0→1 edge has just one hop."},
      {id:"zero", label:"0, because 1 is reachable", feedback:"Distance 0 belongs only to the source. Reachability and distance are different facts."},
    ]}, sourceIds: ["public-catalog", "princeton-graph"],
  },
  {
    id: "technique-grid-components", title: "Why count a region only when its flood starts?", group: "Graphs",
    summary: "Treat each land cell as a vertex and flood its four-neighbor component once.",
    prerequisites: ["technique-graph-frontiers"],
    objectives: ["Translate a grid into an implicit four-neighbor graph.", "Count flood starts rather than individual land cells.", "Separate bounds, land, and visited checks."],
    recognition: "Look for groups of connected cells, islands, infection spread, or reachable pixels. Define connectivity first: four-direction adjacency and diagonal adjacency produce different answers.",
    why: "A full scan finds a starting cell for every component. Flood fill visits every cell connected to that start, so none can start another flood. No adjacency list is necessary: calculate at most four candidate neighbors from coordinates. Encode a coordinate as r×columns+c to give every cell a unique key on a rectangular grid.",
    invariant: "Every marked cell belongs to an already counted region. Each pending cell is marked before it enters the stack, so a region cannot add the same coordinate twice.",
    steps: [
      {title:"State the convention", body:"Teaching grid [[1,1,0],[0,1,0],[1,0,1]] uses 1 for land, 0 for water, and up/down/left/right edges. Diagonal touching does not join regions."},
      {title:"Start the first flood", body:"At (0,0), increment count to 1 and mark it. The flood reaches (0,1) and then (1,1), because each shares a side with a reached cell. It stops at water and outside the grid."},
      {title:"Reuse the visited evidence", body:"The scan later encounters (0,1) and (1,1), but both are already marked. Starting floods there would count the same region repeatedly."},
      {title:"Find the remaining components", body:"Cell (2,0) starts count 2; cell (2,2) starts count 3. Neither has a side-connected land neighbor. The verified answer is 3, although five cells contain land."},
    ],
    javascript: `function gridComponents(grid) {
  const rows = grid.length, cols = rows ? grid[0].length : 0;
  const seen = new Set(); let count = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const key = r * cols + c;
    if (grid[r][c] !== 1 || seen.has(key)) continue;
    count++; seen.add(key); const stack = [[r, c]];
    while (stack.length) {
      const [a, b] = stack.pop();
      for (const [x, y] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]) {
        if (x < 0 || x >= rows || y < 0 || y >= cols) continue;
        const next = x * cols + y;
        if (grid[x][y] === 1 && !seen.has(next)) {
          seen.add(next); stack.push([x, y]);
        }
      }
    }
  }
  return count;
}`,
    python: `def gridComponents(grid):
    rows, cols = len(grid), len(grid[0]) if grid else 0
    seen, count = set(), 0
    for r in range(rows):
        for c in range(cols):
            key = r * cols + c
            if grid[r][c] != 1 or key in seen:
                continue
            count += 1
            seen.add(key)
            stack = [(r, c)]
            while stack:
                a, b = stack.pop()
                for x, y in [(a-1,b),(a+1,b),(a,b-1),(a,b+1)]:
                    if not (0 <= x < rows and 0 <= y < cols):
                        continue
                    next_key = x * cols + y
                    if grid[x][y] == 1 and next_key not in seen:
                        seen.add(next_key)
                        stack.append((x, y))
    return count`,
    example:{functionName:"gridComponents", args:[[[1,1,0],[0,1,0],[1,0,1]]], expected:3},
    complexity:{time:"O(rows × columns), with at most four neighbor checks per reached land cell",space:"O(rows × columns) visited keys and pending cells"},
    pitfalls:["Diagonal contact is irrelevant under the four-neighbor contract.","Check bounds before indexing a candidate neighbor.","A visited set preserves the input; replacing land with water would instead mutate it."],
    check:{question:"For [[1,0],[0,1]], using four-neighbor connectivity, how many floods should start?",correctOptionId:"two",options:[
      {id:"two",label:"2",feedback:"The two land cells touch only diagonally. Each forms its own component and starts one flood."},
      {id:"one",label:"1",feedback:"That answer assumes diagonal edges. With only side neighbors, no path joins the cells."},
      {id:"four",label:"4",feedback:"Water cells do not start floods. Count connected land regions, not every grid location."},
    ]},sourceIds:["public-catalog","princeton-graph"],
  },
  {
    id:"technique-dijkstra-settling",title:"When can a tentative distance become final?",group:"Graphs",
    summary:"Relax weighted directed edges and settle the smallest reachable tentative distance, provided every edge cost is nonnegative.",
    prerequisites:["technique-graph-frontiers"],
    objectives:["Distinguish tentative relaxation from final settlement.","Explain the nonnegative-weight requirement.","Match scan-based and heap-based complexity to their implementations."],
    recognition:"Use Dijkstra for minimum total cost from one source when all edge costs are nonnegative. A BFS queue minimizes edge count, which can disagree with weighted cost.",
    why:"Relaxing v→w asks whether the best known route to v plus that edge improves w. The smallest unsettled tentative vertex can be finalized: any alternative route must pass through a remaining frontier vertex whose tentative distance is no smaller, and nonnegative edges cannot reduce that cost. With negative weights this argument fails. The public exercise uses a scan to select each next vertex, not a heap.",
    invariant:"Settled vertices have final shortest distances. Every finite unsettled distance is the cost of some discovered path, and relaxation only lowers it.",
    steps:[
      {title:"Initialize a weighted case",body:"Teaching edges are 0→1 cost 7, 0→2 cost 2, 2→1 cost 1, 1→3 cost 2, 2→3 cost 9; vertex 4 is isolated. Start distances [0,∞,∞,∞,∞]."},
      {title:"Settle the source",body:"Select 0 at cost 0. Relax its outgoing edges to obtain [0,7,2,∞,∞]. The 7 at vertex 1 is a known route, not a final answer."},
      {title:"Improve before finalizing",body:"Select 2 at cost 2. Route 0→2→1 costs 3, so replace 7 with 3. Route to 3 through 2 costs 11. Distances are [0,3,2,11,∞]."},
      {title:"Finish the reachable frontier",body:"Select 1 at cost 3 and improve 3 to 5. Select 3 at cost 5. No finite unsettled vertex remains, so stop; scanning must not accidentally settle the unreachable vertex 4."},
      {title:"Resolve the representation",body:"Return [0,3,2,5,-1], translating only infinity to the contract's unreachable marker. V scans of V candidates give O(V²+E). An indexed binary min-heap changes selection to O(log V) operations, giving O((V+E) log V); that bound does not describe this code."},
    ],
    javascript:`function settledDistances(n, edges, source) {
  const adj = Array.from({length:n}, () => []);
  for (const [a,b,cost] of edges) adj[a].push([b,cost]);
  const dist = Array(n).fill(Infinity), settled = Array(n).fill(false);
  dist[source] = 0;
  for (let step = 0; step < n; step++) {
    let v = -1;
    for (let i = 0; i < n; i++)
      if (!settled[i] && dist[i] < Infinity && (v === -1 || dist[i] < dist[v])) v = i;
    if (v === -1) break;
    settled[v] = true;
    for (const [w,cost] of adj[v])
      if (!settled[w]) dist[w] = Math.min(dist[w], dist[v] + cost);
  }
  return dist.map(d => d === Infinity ? -1 : d);
}`,
    python:`def settledDistances(n, edges, source):
    adj = [[] for _ in range(n)]
    for a, b, cost in edges:
        adj[a].append((b, cost))
    dist, settled = [float("inf")] * n, [False] * n
    dist[source] = 0
    for _ in range(n):
        v = -1
        for i in range(n):
            if not settled[i] and dist[i] < float("inf") and (v == -1 or dist[i] < dist[v]):
                v = i
        if v == -1:
            break
        settled[v] = True
        for w, cost in adj[v]:
            if not settled[w]:
                dist[w] = min(dist[w], dist[v] + cost)
    return [-1 if d == float("inf") else d for d in dist]`,
    example:{functionName:"settledDistances",args:[5,[[0,1,7],[0,2,2],[2,1,1],[1,3,2],[2,3,9]],0],expected:[0,3,2,5,-1]},
    complexity:{time:"O(V² + E) for adjacency construction, repeated minimum scans, and edge relaxation",space:"O(V + E) adjacency, distances, and settled flags"},
    pitfalls:["A vertex first discovered at cost 7 may improve before settlement.","Negative edge weights invalidate settlement even if there is no negative cycle.","A heap complexity claim requires an actual heap; a linear scan costs O(V) per selection."],
    check:{question:"The only unsettled vertices A and B have distances 4 and 6, with only nonnegative edges. Which can Dijkstra settle next?",correctOptionId:"a",options:[
      {id:"a",label:"A, because its tentative cost is smallest",feedback:"Any remaining route through B or another frontier with cost at least 4 cannot reduce A below 4 using nonnegative edges."},
      {id:"b",label:"B, because it was discovered earlier",feedback:"Discovery time proves BFS hop order, not weighted cost. Choosing B before cheaper A can finalize the wrong value."},
      {id:"both",label:"Both, because their distances are finite",feedback:"Finite means a path is known. Only the minimum tentative frontier cost is justified for immediate settlement."},
    ]},sourceIds:["public-catalog","princeton-shortest-paths","princeton-pq"],
  },
  {
    id:"technique-topological-ready",title:"What makes a dependency safe to run?",group:"Graphs",
    summary:"Count unfinished prerequisites and repeatedly remove zero-indegree vertices; leftover vertices expose a cycle.",
    prerequisites:["technique-graph-frontiers"],
    objectives:["Interpret a→b as a prerequisite of b.","Update remaining indegrees exactly once per processed edge.","Detect a cycle by comparing processed and total vertices."],
    recognition:"Use topological ordering when a task must follow its prerequisites, such as builds, courses, or directed acyclic data flow. Reachability alone does not enforce this order.",
    why:"Indegree counts incoming dependencies. A zero-indegree vertex has no remaining prerequisite, so it is safe to schedule. Removing its outgoing edges can make other vertices ready. If a nonempty remainder has no ready vertex, following prerequisites within the finite remainder eventually repeats a vertex: a directed cycle blocks completion. Different ready-vertex orders can all be valid; deterministic output requires a specified queue policy.",
    invariant:"For every unprocessed vertex, degree equals incoming edges from unprocessed vertices. Queue entries have reached degree zero, and each vertex enters once.",
    steps:[
      {title:"Count incoming edges",body:"Teaching edges 0→2, 1→2, 2→3 over vertices 0–4 give indegrees [0,0,2,1,0]. Vertex 4 is isolated and still belongs in the answer."},
      {title:"Seed a deterministic ready queue",body:"Scanning IDs in ascending order initializes [0,1,4]. Processing 0 lowers degree[2] from 2 to 1, so 2 is not ready yet."},
      {title:"Unlock downstream work",body:"Processing 1 lowers degree[2] to 0 and appends 2. Process isolated 4, then 2; processing 2 unlocks 3. The queue records [0,1,4,2,3]."},
      {title:"Check the stopping proof",body:"Five of five vertices were processed, so the checked answer is [0,1,4,2,3]. With edges 0→1 and 1→0, neither can start; the processed count is smaller than V, so return [] under the exercise contract rather than a partial schedule."},
    ],
    javascript:`function readyOrder(n, edges) {
  const adj = Array.from({length:n}, () => []), degree = Array(n).fill(0), queue = [];
  for (const [a,b] of edges) { adj[a].push(b); degree[b]++; }
  for (let v = 0; v < n; v++) if (degree[v] === 0) queue.push(v);
  for (let head = 0; head < queue.length; head++)
    for (const w of adj[queue[head]]) { degree[w]--; if (degree[w] === 0) queue.push(w); }
  return queue.length === n ? queue : [];
}`,
    python:`def readyOrder(n, edges):
    adj, degree, queue = [[] for _ in range(n)], [0] * n, []
    for a, b in edges:
        adj[a].append(b)
        degree[b] += 1
    for v in range(n):
        if degree[v] == 0:
            queue.append(v)
    head = 0
    while head < len(queue):
        for w in adj[queue[head]]:
            degree[w] -= 1
            if degree[w] == 0:
                queue.append(w)
        head += 1
    return queue if len(queue) == n else []`,
    example:{functionName:"readyOrder",args:[5,[[0,2],[1,2],[2,3]]],expected:[0,1,4,2,3]},
    complexity:{time:"O(V + E): each vertex and outgoing edge is processed once",space:"O(V + E), including adjacency lists"},
    pitfalls:["Add edges prerequisite→dependent, not the reverse.","A task with one satisfied prerequisite and another unfinished one is not ready.","An empty queue proves a cycle only if vertices remain; an empty graph is already complete."],
    check:{question:"Edges are 0→2 and 1→2. Only vertex 0 has been processed. Is vertex 2 ready?",correctOptionId:"no",options:[
      {id:"no",label:"No; it still has prerequisite 1",feedback:"The remaining indegree is 1. Processing 1 must remove the second incoming dependency before 2 enters the ready queue."},
      {id:"yes",label:"Yes; one incoming edge was removed",feedback:"Readiness requires zero remaining incoming edges, not any decrease."},
      {id:"cycle",label:"No; these edges form a cycle",feedback:"Both arrows enter 2 and none return to 0 or 1. This is an acyclic dependency graph; 2 is simply waiting."},
    ]},sourceIds:["public-catalog","princeton-directed"],
  },
  {
    id:"technique-lower-bound",title:"How do you find the first match, including duplicates?",group:"Search & Backtracking",
    summary:"Search a half-open interval for the first position whose value is at least the target; equality is checked after the boundary is found.",
    prerequisites:["technique-sequence-cursors"],
    objectives:["Maintain a lower-bound invariant over [lo,hi).","Return the first duplicate rather than an arbitrary equality.","Choose linear or jump search when their contracts fit."],
    recognition:"Use a boundary search when sorted values divide into a false prefix and a true suffix, such as values < target followed by values ≥ target. Sorting is a precondition, not something the search silently supplies.",
    why:"An equality-first binary search can return any duplicate. Lower bound searches the first true predicate instead: everything before lo is < target, and everything at or after hi is ≥ target. The first true index remains between the boundaries. On a true midpoint keep mid with hi=mid; on a false midpoint discard it with lo=mid+1. The interval shrinks even at length 1. Search need not find an equality: insertion positions are useful too.",
    invariant:"Indices below lo are known too small; indices at or beyond hi are known large enough. The unknown half-open interval is [lo,hi), and hi may equal the array length.",
    steps:[
      {title:"Start with duplicates",body:"Teaching input [2,4,4,4,9], target 4. Set lo=0, hi=5. Mid=2 has value 4, so retain it as a possible first boundary with hi=2."},
      {title:"Keep searching left",body:"Now mid=1 also has value 4, so hi=1. Mid=0 has value 2<4, so lo=1. The boundaries meet at 1: it is the first match, not the previously seen index 2."},
      {title:"Separate boundary from membership",body:"For target 5 the boundary is index 4, whose value is 9. Equality fails, so the matching-index function returns -1. If all values are smaller, lo becomes length; check the bound before indexing."},
      {title:"Compare simpler alternatives",body:"Linear lookup checks indices 0,1,… and returns the first equality in O(n), even if input is unsorted. Jump lookup on sorted input checks block ends with width about √n, stops at the first end ≥ target, then scans that block left to right. For [1,3,3,7,9,12,14,18,20] and target 7, width 3 rejects the first block ending 3 and finds index 3 in the next block. It costs O(√n), so random-access binary search remains faster asymptotically."},
    ],
    javascript:`function firstSortedMatch(values, target) {
  let lo = 0, hi = values.length;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (values[mid] >= target) hi = mid;
    else lo = mid + 1;
  }
  return lo < values.length && values[lo] === target ? lo : -1;
}`,
    python:`def firstSortedMatch(values, target):
    lo, hi = 0, len(values)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if values[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo if lo < len(values) and values[lo] == target else -1`,
    example:{functionName:"firstSortedMatch",args:[[2,4,4,4,9],4],expected:1},
    complexity:{time:"O(log(n + 1)) comparisons for binary search on a sorted random-access array",space:"O(1) auxiliary"},
    pitfalls:["Returning at first midpoint equality does not find the first duplicate.","Using hi=mid-1 with a half-open lower-bound interval can discard the answer.","Jump and binary search require sorted input; linear search does not."],
    check:{question:"For sorted [1,3,3,8] and target 4, lower bound returns index 3. What should a matching-index function return?",correctOptionId:"absent",options:[
      {id:"absent",label:"-1; index 3 contains 8, not 4",feedback:"Lower bound gives an insertion boundary. A match requires both an in-range index and equality to 4."},
      {id:"three",label:"3; lower bound always means equality",feedback:"The first value at least 4 is 8. The boundary exists even when the target does not."},
      {id:"two",label:"2; choose the last smaller value",feedback:"That is a predecessor index, not a match. No value equals 4."},
    ]},sourceIds:["public-catalog","princeton-basics"],
  },
  {
    id:"technique-rotated-search",title:"Which half stays ordered after a rotation?",group:"Search & Backtracking",
    summary:"With distinct values and at most one rotation break, identify an ordered half and keep only the half that can contain the target.",
    prerequisites:["technique-lower-bound"],
    objectives:["Identify a sorted half around the midpoint.","Use inclusive and exclusive target bounds correctly.","Explain why distinct values matter for logarithmic elimination."],
    recognition:"A sorted array shifted cyclically has two ordered runs. Standard value≥target lower bound is no longer globally monotone, but one half of each remaining interval is ordered.",
    why:"With at most one break and distinct values, values[lo]≤values[mid] certifies that the left half is ordered. Keep it only if values[lo]≤target<values[mid]; otherwise discard it. If the left half is not ordered, the right half is, and values[mid]<target≤values[hi] decides whether to keep that side. Midpoint equality is handled before choosing a half. Without distinct values, equal endpoints can hide the break, requiring extra shrinking and sometimes linear time.",
    invariant:"If the target exists, its index remains in the inclusive interval [lo,hi]. Every eliminated half is ruled out by a verified sorted-range comparison.",
    steps:[
      {title:"Inspect a rotated teaching input",body:"Input [9,12,15,2,4,6,8], target 4. Initially lo=0, hi=6, mid=3 has value 2. Left endpoints 9 and 2 are out of order, so the right half [2,4,6,8] is sorted."},
      {title:"Keep the plausible ordered half",body:"Since 2<4≤8, retain indices 4–6 with lo=4. Mid=5 holds 6; the left half [4,6] is ordered and 4≤target<6, so set hi=4."},
      {title:"Resolve equality",body:"Mid=4 holds 4, so return the original rotated-array index 4. The answer is an index in the supplied array, not the index 1 that 4 would have in a sorted copy."},
      {title:"Check failure and duplicates",body:"For absent target 5, ordered bounds still eliminate halves until lo>hi, returning -1. If values were [1,1,1,0,1], equality of endpoints would not identify the break reliably; the exercise's distinct-value condition avoids this ambiguity."},
    ],
    javascript:`function rotatedMatch(values, target) {
  let lo = 0, hi = values.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (values[mid] === target) return mid;
    if (values[lo] <= values[mid]) {
      if (values[lo] <= target && target < values[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (values[mid] < target && target <= values[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    python:`def rotatedMatch(values, target):
    lo, hi = 0, len(values) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if values[mid] == target:
            return mid
        if values[lo] <= values[mid]:
            if values[lo] <= target < values[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if values[mid] < target <= values[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
    example:{functionName:"rotatedMatch",args:[[9,12,15,2,4,6,8],4],expected:4},
    complexity:{time:"O(log(n + 1)) with distinct values and at most one rotation break",space:"O(1) auxiliary"},
    pitfalls:["Do not apply a global lower-bound predicate across a rotation break.","Return the original index; sorting first destroys the required index relationship.","Duplicate values invalidate this ordered-half inference in ambiguous cases."],
    check:{question:"In [8,10,12,1,3,5], lo=0, hi=5 and mid=2. Target is 3. Which interval survives?",correctOptionId:"right",options:[
      {id:"right",label:"Indices 3–5",feedback:"The left half [8,10,12] is ordered, but 3 is outside [8,12). Eliminate it and keep the right half."},
      {id:"left",label:"Indices 0–1",feedback:"That would be correct for a smaller target inside the ordered left range. Target 3 is below that range."},
      {id:"all",label:"Keep everything because the array is rotated",feedback:"The whole array is not ordered, but the left half is. Its bounds safely rule out half the interval."},
    ]},sourceIds:["public-catalog","princeton-basics"],
  },
  {
    id:"technique-sorting-partition",title:"What becomes permanently ordered after a sorting step?",group:"Search & Backtracking",
    summary:"Compare bubble sort's fixed suffix, merge sort's sorted output prefix, and quicksort's partitioned intervals.",
    prerequisites:["technique-sequence-cursors","technique-tree-recursion"],
    objectives:["Explain the progress invariant of bubble, merge, and quick sorting.","Partition around a pivot without requiring the pivot's final index.","Distinguish average and worst-case quicksort costs."],
    recognition:"Sorting turns order-dependent problems into easier scans or searches. Choose an algorithm based on guarantees, storage, stability, and input size rather than assuming every divide-and-conquer method has a logarithmic depth.",
    why:"Bubble sort swaps adjacent inversions; one full pass moves the largest remaining value to the end, fixing a suffix. Merge sort recursively sorts halves, then chooses the smaller exposed head: its emitted prefix is sorted and no unchosen value is smaller. Quicksort instead partitions before sorting children. The two-pointer partition here makes all values in the left child ≤ pivot and all in the right child ≥ pivot; it need not put a particular pivot occurrence in its final position. Recursively sorting those children completes the order.",
    invariant:"During partition, indices before i are ≤ pivot and indices after j are ≥ pivot. When i>j, only the two smaller child intervals need further sorting.",
    steps:[
      {title:"Compare one bubble pass",body:"Teaching input [5,2,4,1,3]. A left-to-right adjacent-swap pass changes it to [2,4,1,3,5]. The 5 suffix is final, while the prefix still needs passes. A pass with no swaps proves the remaining prefix is already sorted."},
      {title:"See what merging promises",body:"Merging sorted runs [2,5] and [1,3,4] emits 1,2,3,4,5 by comparing current heads. Each emission extends a sorted prefix. Merge sort can obtain those runs by recursively splitting until runs have length at most 1."},
      {title:"Partition the original input",body:"For quicksort, choose midpoint value 4 as pivot. The first scans stop at 5 on the left and 3 on the right; swap to [3,2,4,1,5]. Next the left scan stops at 4 and right at 1; swap to [3,2,1,4,5]. The pointers cross at i=3, j=2."},
      {title:"Sort only the child intervals",body:"Partition [0,2] around 2 to obtain [1,2,3]; partition [3,4] around 4 leaves [4,5]. The verified final array is [1,2,3,4,5]. Equal-to-pivot swaps still advance both pointers, so duplicates cannot cause an infinite loop."},
      {title:"Account for guarantees",body:"Bubble is O(n²) worst case and O(n) with an early exit on sorted input. Merge is O(n log(n+1)) with O(n) peak auxiliary storage and is stable when ties choose the left run. Quicksort has O(n log n) expected/average work under suitable input or randomized pivot assumptions, but deterministic midpoint selection still permits O(n²) worst cases. This copied-array implementation also stores pending intervals."},
    ],
    javascript:`function partitionSort(values) {
  const out = values.slice(), pending = [[0, values.length - 1]];
  while (pending.length) {
    const [lo, hi] = pending.pop();
    if (lo >= hi) continue;
    const pivot = out[lo + Math.floor((hi - lo) / 2)];
    let i = lo, j = hi;
    while (i <= j) {
      while (out[i] < pivot) i++;
      while (out[j] > pivot) j--;
      if (i <= j) { [out[i], out[j]] = [out[j], out[i]]; i++; j--; }
    }
    if (lo < j) pending.push([lo, j]);
    if (i < hi) pending.push([i, hi]);
  }
  return out;
}`,
    python:`def partitionSort(values):
    out, pending = values[:], [(0, len(values) - 1)]
    while pending:
        lo, hi = pending.pop()
        if lo >= hi:
            continue
        pivot = out[lo + (hi - lo) // 2]
        i, j = lo, hi
        while i <= j:
            while out[i] < pivot:
                i += 1
            while out[j] > pivot:
                j -= 1
            if i <= j:
                out[i], out[j] = out[j], out[i]
                i += 1
                j -= 1
        if lo < j:
            pending.append((lo, j))
        if i < hi:
            pending.append((i, hi))
    return out`,
    example:{functionName:"partitionSort",args:[[5,2,4,1,3]],expected:[1,2,3,4,5]},
    complexity:{time:"O(n log n) average under suitable input assumptions; O(n²) worst case for this deterministic quicksort",space:"O(n) output copy and at most O(n) pending interval storage"},
    pitfalls:["Partitioned halves are not internally sorted yet.","A deterministic midpoint pivot does not guarantee balanced partitions.","Use numeric comparators with JavaScript sort; default ordering compares strings.","This quicksort is not stable; merge sort needs left-first equality to preserve stability."],
    check:{question:"A quicksort partition ends with left values ≤ pivot and right values ≥ pivot. Is the whole interval necessarily sorted?",correctOptionId:"children",options:[
      {id:"children",label:"No; each child interval still needs sorting",feedback:"Partition establishes the cross-boundary order only. Values inside either child can still be inverted."},
      {id:"done",label:"Yes; pivot comparisons establish every pair's order",feedback:"Two values on the same side were not necessarily compared. A partition is progress, not completion."},
      {id:"pivot",label:"Yes, if the pivot was selected at the midpoint",feedback:"The pivot's starting index does not sort either side or guarantee balanced values."},
    ]},sourceIds:["public-catalog","princeton-sorting"],
  },
  {
    id:"technique-backtracking-undo",title:"How do you explore a choice without leaking it into the next branch?",group:"Search & Backtracking",
    summary:"Define a search state, choose a candidate, recurse, and restore state before considering its sibling.",
    prerequisites:["technique-tree-recursion"],
    objectives:["Trace include and exclude branches for a subset.","Undo mutable path state after recursion.","Justify pruning from positive-value constraints."],
    recognition:"Use backtracking to enumerate valid combinations when choices interact and the answer can contain many possibilities. A recursive call describes a partial solution, not merely an index to visit.",
    why:"For subsets, every item has exactly two choices: include it or exclude it. Advancing the index means each item is used at most once. A shared path avoids copying at every internal node, but each recursive branch must undo its push before its sibling starts. Copy the path only when emitting an answer. With strictly positive values, total>target can never recover, and total===target can stop because adding another value would overshoot. These prunes are invalid if negative or zero values change that reasoning.",
    invariant:"At visit(i,total), path contains only chosen items before index i, its sum is total, and all items from i onward remain undecided. Returning restores exactly the caller's path.",
    steps:[
      {title:"Define a teaching state",body:"Input [1,3,4], target 4. Start visit(0,0) with path []. Include 1, then include 3: path [1,3] reaches total 4 and emits a copy."},
      {title:"Undo and try the sibling",body:"After returning, pop 3 so path is [1]. Excluding 3 permits trying 4, but [1,4] totals 5 and is pruned. Pop 4, and eventually pop 1 before the root's exclude branch."},
      {title:"Find the other answer",body:"Without 1, including 3 cannot combine with 4 because 7 overshoots. Excluding 3 then including 4 emits [4]. Include-first traversal returns [[1,3],[4]]."},
      {title:"Resolve boundaries",body:"At target 0, the empty path is already one valid subset; positivity means it is the only one. At i=n with a nonmatching total, return without emitting. The transferable rule is choose→recurse→undo, with every prune explained by the input contract."},
    ],
    javascript:`function exactSubsets(values, target) {
  const out = [], path = [];
  function visit(i, total) {
    if (total === target) { out.push(path.slice()); return; }
    if (total > target || i === values.length) return;
    path.push(values[i]); visit(i + 1, total + values[i]); path.pop();
    visit(i + 1, total);
  }
  visit(0, 0); return out;
}`,
    python:`def exactSubsets(values, target):
    out, path = [], []
    def visit(i, total):
        if total == target:
            out.append(path[:])
            return
        if total > target or i == len(values):
            return
        path.append(values[i])
        visit(i + 1, total + values[i])
        path.pop()
        visit(i + 1, total)
    visit(0, 0)
    return out`,
    example:{functionName:"exactSubsets",args:[[1,3,4],4],expected:[[1,3],[4]]},
    complexity:{time:"O(n × 2ⁿ) upper bound including copied results; pruning can reduce explored branches",space:"O(n) path and recursive stack, plus output"},
    pitfalls:["Appending the shared path itself makes stored answers change during later pops.","Forgetting undo leaves a previous choice in sibling branches.","Overshoot pruning requires positive values; later negative choices might reduce an oversized total."],
    check:{question:"A subset search has total 8, target 6, and remaining values may be negative. Is total>target alone a safe prune?",correctOptionId:"no",options:[
      {id:"no",label:"No; a later -2 could complete the target",feedback:"Overshoot pruning depends on all remaining additions being positive or nonnegative under a matching contract. With -2 available, 8 can reach 6."},
      {id:"yes",label:"Yes; every overshoot is permanently impossible",feedback:"That reasoning assumes totals can only increase. Negative values invalidate it."},
      {id:"emit",label:"Emit the path because it passed the target",feedback:"The goal is exact equality, so an oversized current path is not a solution."},
    ]},sourceIds:["public-catalog","mit-algorithms"],
  },
  {
    id:"technique-duplicate-permutations",title:"Which equal choice should be skipped at this depth?",group:"Search & Backtracking",
    summary:"Sort values and use index-level visited flags so identical values appear in results without generating the same arrangement repeatedly.",
    prerequisites:["technique-backtracking-undo","technique-sorting-partition"],
    objectives:["Separate repeated values from repeated item indices.","Apply the unused-previous-equal rule at one search depth.","Produce distinct arrangements in numeric lexicographic order."],
    recognition:"Use this pattern when permutations may contain duplicates. A Set of values alone loses multiplicity, while blindly permuting all indices emits duplicate arrangements.",
    why:"Sorting places equal values beside each other. At a given depth, if equal predecessor i-1 is unused, choosing i would duplicate the branch that starts with i-1. Skip that choice. If i-1 is already used in the current path, i is allowed: this is how an arrangement can contain both equal copies. used[i] identifies an input occurrence; path stores its value. Iterating sorted candidates ascending gives deterministic lexicographic output.",
    invariant:"Each input index is used at most once in path. Equal unused candidates at the same depth have one canonical first representative, but their remaining copies remain usable at deeper depths.",
    steps:[
      {title:"Separate identities from values",body:"Teaching input [2,1,1] sorts to [1a,1b,2]. The a/b labels explain positions only; output contains ordinary numbers."},
      {title:"Choose the first equal copy",body:"At depth 0 choose 1a. At depth 1, 1b is allowed because 1a is already used. This branch emits [1,1,2]. After undoing 1b, choose 2 then 1b to emit [1,2,1]."},
      {title:"Skip a duplicate sibling",body:"Back at depth 0, 1a is unused again. Skip 1b because its identical predecessor is unused; starting with 1b would repeat those same value arrangements."},
      {title:"Finish distinct branches",body:"Choose 2 at depth 0, then 1a and 1b, emitting [2,1,1]. The checked result is [[1,1,2],[1,2,1],[2,1,1]]. Empty input has one permutation: the empty path, represented by [[]]."},
    ],
    javascript:`function distinctArrangements(values) {
  const items = values.slice().sort((a,b) => a-b), used = Array(values.length).fill(false);
  const path = [], out = [];
  function visit() {
    if (path.length === items.length) { out.push(path.slice()); return; }
    for (let i = 0; i < items.length; i++) {
      if (used[i] || (i > 0 && items[i] === items[i-1] && !used[i-1])) continue;
      used[i] = true; path.push(items[i]); visit(); path.pop(); used[i] = false;
    }
  }
  visit(); return out;
}`,
    python:`def distinctArrangements(values):
    items, used, path, out = sorted(values), [False] * len(values), [], []
    def visit():
        if len(path) == len(items):
            out.append(path[:])
            return
        for i in range(len(items)):
            if used[i] or (i > 0 and items[i] == items[i-1] and not used[i-1]):
                continue
            used[i] = True
            path.append(items[i])
            visit()
            path.pop()
            used[i] = False
    visit()
    return out`,
    example:{functionName:"distinctArrangements",args:[[2,1,1]],expected:[[1,1,2],[1,2,1],[2,1,1]]},
    complexity:{time:"O(n × n!) worst case including output copies; duplicates reduce the number of arrangements",space:"O(n) used flags, path, and call stack, plus output"},
    pitfalls:["Skipping every repeated value would wrongly forbid [1,1,2].", "The duplicate rule tests !used[i-1], not used[i-1].", "Sorting a copy avoids changing the supplied input."],
    check:{question:"Sorted values are [2a,2b,5]. Current path already uses 2a. May it choose unused 2b next?",correctOptionId:"allow",options:[
      {id:"allow",label:"Yes; 2a is already used in this path",feedback:"The duplicate rule suppresses equal sibling starts. It permits the second equal item after the first has been used, preserving multiplicity."},
      {id:"skip",label:"No; repeated values are always skipped",feedback:"Then valid arrangements containing both 2s could never be built. Values repeat legitimately; duplicate full arrangements must be avoided."},
      {id:"reuse",label:"Choose 2a again instead",feedback:"Each index can be used only once. The remaining equal occurrence is 2b."},
    ]},sourceIds:["public-catalog","mit-algorithms"],
  },
  {
    id:"technique-constraint-queens",title:"How can three small sets reject a queen conflict?",group:"Search & Backtracking",
    summary:"Place one queen per row and maintain occupied columns plus the two diagonal signatures.",
    prerequisites:["technique-backtracking-undo","technique-hash-membership"],
    objectives:["Derive row−column and row+column diagonal identifiers.","Reject conflicts before recursing.","Restore all three constraint sets when undoing a choice."],
    recognition:"Use incremental constraint checking when building an arrangement one slot at a time. A partial placement should carry just enough information to rule out illegal next choices quickly.",
    why:"One queen per recursive row guarantees no shared row. Shared columns have equal column numbers. Moving along one diagonal changes row and column together, so row−column stays constant; along the other, one increases while the other decreases, so row+column stays constant. Store these signatures instead of comparing every new queen against the whole path. A choice adds one key to each set; returning must remove all three.",
    invariant:"Before placing row r, path gives valid columns for rows 0…r−1, and the three sets contain exactly those queens' occupied column and diagonal signatures.",
    steps:[
      {title:"Begin a valid teaching branch",body:"For a 4×4 board, place row 0 at column 1. Its occupied signatures are column 1, row−column -1, and row+column 1."},
      {title:"Filter the next row",body:"At row 1, column 1 shares a column; column 0 has row+column 1; column 2 has row−column -1. All conflict. Column 3 has signatures 3,-2,4 and is allowed."},
      {title:"Complete the branch",body:"With path [1,3], row 2 can use column 0 with signatures 0,2,2; row 3 then uses column 2 with signatures 2,1,5. Thus [1,3,0,2] is one valid placement."},
      {title:"Undo and enumerate",body:"Undo each placement's path and three keys to explore sibling columns. Ascending column choices find exactly [[1,3,0,2],[2,0,3,1]]. Sizes 2 and 3 have no solution. Size 0 has one empty placement [[]], because there are no queens left to place."},
    ],
    javascript:`function constrainedQueens(size) {
  const columns = new Set(), down = new Set(), up = new Set(), path = [], out = [];
  function place(row) {
    if (row === size) { out.push(path.slice()); return; }
    for (let col = 0; col < size; col++) {
      const d = row-col, u = row+col;
      if (columns.has(col) || down.has(d) || up.has(u)) continue;
      columns.add(col); down.add(d); up.add(u); path.push(col);
      place(row+1);
      path.pop(); columns.delete(col); down.delete(d); up.delete(u);
    }
  }
  place(0); return out;
}`,
    python:`def constrainedQueens(size):
    columns, down, up, path, out = set(), set(), set(), [], []
    def place(row):
        if row == size:
            out.append(path[:])
            return
        for col in range(size):
            d, u = row-col, row+col
            if col in columns or d in down or u in up:
                continue
            columns.add(col)
            down.add(d)
            up.add(u)
            path.append(col)
            place(row+1)
            path.pop()
            columns.remove(col)
            down.remove(d)
            up.remove(u)
    place(0)
    return out`,
    example:{functionName:"constrainedQueens",args:[4],expected:[[1,3,0,2],[2,0,3,1]]},
    complexity:{time:"O(n × n!) upper bound for candidate checking with expected constant-time set operations",space:"O(n) constraint sets, path, and call stack, plus output"},
    pitfalls:["Checking columns alone permits diagonal attacks.","Diagonal keys may be negative; sets accept them without an array offset.","Failing to delete a diagonal key during undo incorrectly blocks later branches."],
    check:{question:"A queen is at row 1, column 3. Would row 3, column 1 share one of its diagonals?",correctOptionId:"sum",options:[
      {id:"sum",label:"Yes; both have row+column = 4",feedback:"The shared sum identifies the diagonal along which row rises as column falls. Different columns do not prevent this attack."},
      {id:"none",label:"No; they have different columns",feedback:"Queens also attack diagonally. Check both row−column and row+column."},
      {id:"difference",label:"Yes; both have row−column = -2",feedback:"The differences are -2 and 2, so they differ. The conflict is correctly detected by the equal sums instead."},
    ]},sourceIds:["public-catalog","mit-algorithms"],
  },
  {
    id:"technique-dp-state-design",title:"What must a subproblem remember?",group:"Dynamic Programming",
    summary:"Define a state by its meaning, list legal predecessor states, choose base cases, and evaluate dependencies before compressing storage.",
    prerequisites:["technique-tree-recursion"],
    objectives:["Give a precise meaning to each table entry.","Distinguish memoization from bottom-up evaluation.","Derive a recurrence and base case before writing loops."],
    recognition:"Use dynamic programming when many branches ask the same subproblem and its answer depends only on a smaller state description. Saving every recursive call is not enough if the key omits a fact that changes future choices.",
    why:"DP collapses repeated search-tree nodes into a dependency graph. Memoization computes a state on demand and caches it; bottom-up tabulation computes states in an order where predecessors already exist. Start with a sentence such as ways[i] = number of ways to reach stair i, rather than guessing a table shape. Then derive transitions from the final choice, state impossible and empty boundaries, and only afterward decide which old states can be discarded.",
    invariant:"When ways[i] is computed, all smaller predecessors used by its recurrence are already correct. Each state represents exactly one defined subproblem, including its boundary conditions.",
    steps:[
      {title:"Choose an original teaching problem",body:"Count ordered sequences of 1-step and 2-step moves reaching stair n. Define ways[i] as the number of such sequences ending exactly at stair i. Unlike Fibonacci's F(0)=0, ways[0]=1: doing nothing is one empty sequence."},
      {title:"Derive the last-choice recurrence",body:"Any sequence ending at i ends with either a 1-step move from i−1 or a 2-step move from i−2. Those cases are disjoint, so ways[i]=ways[i−1]+ways[i−2], with nonexistent negative predecessors contributing zero."},
      {title:"Evaluate in dependency order",body:"For n=4: ways[0]=1, ways[1]=1, ways[2]=2, ways[3]=3, ways[4]=5. Each sum uses already computed smaller indices; a top-down memoized function would reach and cache the same states."},
      {title:"Verify the result and generalize",body:"The five sequences are 1111, 112, 121, 211, and 22. Answer 5. For capacity problems the state may need item index and capacity; for paired strings it needs both prefix lengths. Never remove a dimension until you prove it cannot affect future legal choices."},
    ],
    javascript:`function stairWays(n) {
  const ways = Array(n+1).fill(0); ways[0] = 1;
  for (let i = 1; i <= n; i++) {
    ways[i] = ways[i-1];
    if (i >= 2) ways[i] += ways[i-2];
  }
  return ways[n];
}`,
    python:`def stairWays(n):
    ways = [0] * (n+1)
    ways[0] = 1
    for i in range(1, n+1):
        ways[i] = ways[i-1]
        if i >= 2:
            ways[i] += ways[i-2]
    return ways[n]`,
    example:{functionName:"stairWays",args:[4],expected:5},
    complexity:{time:"O(n) arithmetic operations for n+1 states; assumes bounded integer arithmetic",space:"O(n) table; only two previous counts are needed if just the final answer is required"},
    pitfalls:["A table index without a stated meaning makes base cases and transitions guesses.","Two histories can share a memo key only if their remaining subproblem is identical.","Counting uses addition, optimization uses min/max, and feasibility uses OR; these are different state meanings."],
    check:{question:"minToll[i] is the minimum paid toll to reach checkpoint i from checkpoint 0. Tolls are charged only when moving. What is minToll[0]?",correctOptionId:"zero",options:[
      {id:"zero",label:"0, because reaching the starting checkpoint requires no move",feedback:"The state measures paid cost. At the starting checkpoint no toll has been paid, so the minimum is zero."},
      {id:"one",label:"1, because there is one empty route",feedback:"One empty route is a counting fact. This table stores minimum paid cost, so its base value is zero rather than one."},
      {id:"infinity",label:"Infinity, because no move has been made yet",feedback:"The start is already reachable with zero cost. Infinity represents an unreachable destination, not the initial checkpoint."},
    ]},sourceIds:["public-catalog","mit-algorithms"],
  },
  {
    id:"technique-rolling-sequence-dp",title:"Which earlier answers can a linear recurrence forget?",group:"Dynamic Programming",
    summary:"Keep two Fibonacci values or the best subarray ending here, because later transitions depend on those summaries rather than the whole history.",
    prerequisites:["technique-dp-state-design"],
    objectives:["Maintain the adjacent Fibonacci pair without overwriting a needed value.","Distinguish Kadane's ending-here value from its global best.","Handle an all-negative nonempty sequence correctly."],
    recognition:"Use rolling state when each next entry depends on a fixed number of previous summaries. Prove the recurrence before discarding the full table; a final value does not necessarily preserve enough information to reconstruct a chosen path.",
    why:"F(i+1)=F(i)+F(i−1), so store previous/current and update both together. For a maximum contiguous nonempty subarray ending at index i, the final element either starts a new subarray or extends the best subarray ending at i−1. Thus ending=max(value,oldEnding+value). The answer might end earlier, so keep best=max(oldBest,ending) too. Initializing both from the first value preserves all-negative answers; zero is returned only for empty input under this exercise's contract.",
    invariant:"After processing index i, ending is the largest sum of a nonempty subarray ending exactly there, and best is the largest sum ending anywhere through i. In the Fibonacci loop, the pair before step i is (F(i),F(i+1)).",
    steps:[
      {title:"Roll a Fibonacci pair",body:"With n=6, start (0,1). Six simultaneous updates give (1,1),(1,2),(2,3),(3,5),(5,8),(8,13). The first member is F(6)=8. Updating previous before calculating the sum would lose the old previous."},
      {title:"Start a separate contiguous-sum case",body:"For [-4,3,-1,5,-8,2], initialize ending=best=-4. At 3, choose a new start: max(3,-4+3)=3, so best=3."},
      {title:"Extend while the prefix helps",body:"At -1, ending=max(-1,3−1)=2 while best remains 3. At 5, ending=max(5,2+5)=7 and best becomes 7. This represents subarray [3,-1,5]."},
      {title:"Remember a past optimum",body:"At -8, ending=-1 but best stays 7. At 2, restart ending=2; best is still 7. The verified wrapper returns {fibonacci:8,maximum:7}. On [-5,-2], the maximum is -2, not an invented empty sum 0."},
    ],
    javascript:`function rollingAnswers(n, values) {
  let previous = 0, current = 1;
  for (let i = 0; i < n; i++) [previous,current] = [current,previous+current];
  let maximum = 0;
  if (values.length) {
    let ending = values[0]; maximum = ending;
    for (let i = 1; i < values.length; i++) {
      ending = Math.max(values[i], ending+values[i]);
      maximum = Math.max(maximum, ending);
    }
  }
  return {fibonacci:previous, maximum};
}`,
    python:`def rollingAnswers(n, values):
    previous, current = 0, 1
    for _ in range(n):
        previous, current = current, previous+current
    maximum = 0
    if values:
        ending = maximum = values[0]
        for i in range(1, len(values)):
            value = values[i]
            ending = max(value, ending+value)
            maximum = max(maximum, ending)
    return {"fibonacci": previous, "maximum": maximum}`,
    example:{functionName:"rollingAnswers",args:[6,[-4,3,-1,5,-8,2]],expected:{fibonacci:8,maximum:7}},
    complexity:{time:"O(n + m) arithmetic operations for Fibonacci index n and m input values",space:"O(1) auxiliary"},
    pitfalls:["Ending-here and global-best are different quantities.","Initializing maximum to 0 for nonempty input incorrectly allows an empty answer on all-negative arrays.","Rolling storage preserves values, not automatically the full chosen sequence."],
    check:{question:"After processing [4,-7], Kadane's ending=-3 and best=4. The next value is 2. What are the new ending and best?",correctOptionId:"restart",options:[
      {id:"restart",label:"ending=2, best=4",feedback:"Starting at 2 beats extending -3+2=-1. The earlier subarray [4] remains the global best."},
      {id:"extend",label:"ending=-1, best=4",feedback:"That computes only extension and misses the legal option to start a new subarray at 2."},
      {id:"replace",label:"ending=2, best=2",feedback:"Ending resets to 2, but global best must retain the earlier sum 4."},
    ]},sourceIds:["public-catalog","mit-algorithms"],
  },
  {
    id:"technique-capacity-dp",title:"Why does loop direction decide whether an item can be reused?",group:"Dynamic Programming",
    summary:"Separate at-most-once knapsack from unlimited exact-amount coin change through state meanings, unreachable values, and update direction.",
    prerequisites:["technique-dp-state-design"],
    objectives:["Explain descending capacity updates for 0/1 items.","Explain increasing amount dependencies for unlimited coins.","Represent unreachable exact amounts with infinity."],
    recognition:"Look for a resource limit, a chosen subset, or an exact total. First ask whether each option is available once or indefinitely, and whether unused capacity is allowed or exact equality is required.",
    why:"For 0/1 knapsack, dp[c] is the best value using processed items with total weight at most c. The two choices are omit an item or take it once from the previous item row: max(old[c],old[c−weight]+value). Descending capacity preserves that old row in one array. Ascending capacity would read a state already improved by the same item, turning it into an unlimited item. Coin change instead permits reuse: minCoins[a] depends on smaller amount a−coin in the same growing table, with 0 coins for amount 0 and infinity for initially unreachable positive amounts.",
    invariant:"While processing a 0/1 item descending, lower capacities still describe earlier items. While processing exact coin amounts increasing, every smaller predecessor already has its optimal unlimited-coin answer.",
    steps:[
      {title:"Trace at-most-once updates",body:"One teaching item weighs 2 and is worth 3, capacity 4. Start [0,0,0,0,0]. Descending c=4,3,2 sets entries to 3; each reads a still-zero lower entry. Final value is 3, because the one item cannot be reused."},
      {title:"Expose the direction bug",body:"Ascending c=2 first sets dp[2]=3. Then c=4 reads that new dp[2] and becomes 6, using the same item twice. Direction is part of the recurrence, not a stylistic loop preference."},
      {title:"Trace unlimited exact coins",body:"For coins [1,3,4] and amount 6, minCoins[0]=0. Increasing amounts produce [0,1,2,1,1,2,2]. At 6, the predecessor for coin 3 is amount 3 with cost 1, so two 3-coins beat greedy 4+1+1."},
      {title:"Resolve impossible amounts",body:"For coins [2] and amount 3, amount 1 is infinity and amount 3 stays infinity: return -1, not 0. The checked wrapper for the original teaching inputs returns {knapsack:3,coins:2}. Knapsack zeros mean taking nothing is allowed, whereas coin infinity means an exact total is impossible."},
    ],
    javascript:`function capacityAnswers(weights, values, capacity, coins, amount) {
  const best = Array(capacity+1).fill(0);
  for (let i = 0; i < weights.length; i++)
    for (let c = capacity; c >= weights[i]; c--)
      best[c] = Math.max(best[c], best[c-weights[i]]+values[i]);
  const count = Array(amount+1).fill(Infinity); count[0] = 0;
  for (let a = 1; a <= amount; a++)
    for (const coin of coins) if (coin <= a) count[a] = Math.min(count[a], count[a-coin]+1);
  return {knapsack:best[capacity], coins:count[amount] === Infinity ? -1 : count[amount]};
}`,
    python:`def capacityAnswers(weights, values, capacity, coins, amount):
    best = [0] * (capacity+1)
    for weight, value in zip(weights, values):
        for c in range(capacity, weight-1, -1):
            best[c] = max(best[c], best[c-weight]+value)
    count = [float("inf")] * (amount+1)
    count[0] = 0
    for a in range(1, amount+1):
        for coin in coins:
            if coin <= a:
                count[a] = min(count[a], count[a-coin]+1)
    return {"knapsack": best[capacity], "coins": -1 if count[amount] == float("inf") else count[amount]}`,
    example:{functionName:"capacityAnswers",args:[[2],[3],4,[1,3,4],6],expected:{knapsack:3,coins:2}},
    complexity:{time:"O(items × capacity + amount × denomination count); numeric capacity makes this pseudo-polynomial",space:"O(capacity + amount)"},
    pitfalls:["Ascending capacity silently permits reuse of a 0/1 item.","An unreachable positive exact amount cannot start at zero.","Largest-coin-first is not valid for arbitrary denominations.","Zero or negative coin denominations violate the smaller-state dependency."],
    check:{question:"There is one item of weight 3 and value 7, with capacity 6. What should at-most-once knapsack return?",correctOptionId:"seven",options:[
      {id:"seven",label:"7",feedback:"Only one copy exists. A descending capacity update prevents dp[6] from using an entry improved by this same item."},
      {id:"fourteen",label:"14",feedback:"That uses the item twice. It is the result of an ascending update or an unlimited-item problem, not 0/1 knapsack."},
      {id:"zero",label:"0, because the capacity is not filled exactly",feedback:"The state allows total weight at most capacity. An unused 3 units does not disqualify the one item."},
    ]},sourceIds:["public-catalog","mit-algorithms"],
  },
  {
    id:"technique-paired-prefix-dp",title:"Do two prefixes need a shared subsequence or a set of edits?",group:"Dynamic Programming",
    summary:"Align two string prefixes, with different recurrences and borders for longest common subsequence and edit distance.",
    prerequisites:["technique-dp-state-design"],
    objectives:["Interpret state (i,j) as a pair of prefix lengths.","Derive match/mismatch transitions for LCS and edit distance.","Keep old and current rows distinct during compression."],
    recognition:"When comparing two sequences and order matters, ask whether the task preserves selected matching characters (subsequence) or transforms one sequence into the other (edits). Both use a prefix grid, but optimize different quantities.",
    why:"For LCS, matching final characters extend the diagonal answer by 1; mismatching finals let one side be skipped, giving max(up,left). An empty prefix has shared length 0. For unit-cost edit distance, matching finals reuse the diagonal cost, while a mismatch chooses 1+min(diagonal substitution,up deletion,left insertion). Empty-to-length-j costs j insertions and length-i-to-empty costs i deletions. Each current row uses the previous row for up/diagonal and already filled current cells for left, so left-to-right order is required.",
    invariant:"Before current[j] is assigned, previous describes prefixes ending before the current character, and current[j−1] describes the current first-string prefix against a shorter second-string prefix.",
    steps:[
      {title:"Name the prefixes",body:"Teaching strings a='ab', b='acb'. Use columns for b-prefix lengths 0–3 and rows for a-prefix lengths 0–2; cell (1,2) compares 'a' with 'ac', not array elements at indices 1 and 2."},
      {title:"Build LCS rows",body:"Start [0,0,0,0]. Processing 'a' gives [0,1,1,1]; matching 'a' adds 1, then the best shared length carries right. Processing 'b' gives [0,1,1,2], with the final match extending the diagonal. LCS length is 2: 'ab'."},
      {title:"Build edit-cost rows",body:"The empty a-prefix costs [0,1,2,3]. Processing 'a' gives [1,0,1,2]. Processing 'b' gives [2,1,1,1]. The final cost is 1, achieved by inserting 'c' between 'a' and 'b'."},
      {title:"Resolve the distinction",body:"The wrapper returns {lcs:2,edits:1}. These are lengths/costs, not a reconstructed sequence. Full path reconstruction generally needs saved predecessors or another reconstruction algorithm; rolling rows alone do not return the chosen edits."},
    ],
    javascript:`function pairedPrefixes(a, b) {
  let lcs = Array(b.length+1).fill(0), edits = Array.from({length:b.length+1}, (_,j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nextLcs = Array(b.length+1).fill(0), nextEdits = Array(b.length+1).fill(0);
    nextEdits[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const match = a[i-1] === b[j-1];
      nextLcs[j] = match ? lcs[j-1]+1 : Math.max(lcs[j],nextLcs[j-1]);
      nextEdits[j] = match ? edits[j-1] : 1+Math.min(edits[j-1],edits[j],nextEdits[j-1]);
    }
    lcs = nextLcs; edits = nextEdits;
  }
  return {lcs:lcs[b.length], edits:edits[b.length]};
}`,
    python:`def pairedPrefixes(a, b):
    lcs, edits = [0] * (len(b)+1), list(range(len(b)+1))
    for i in range(1, len(a)+1):
        next_lcs, next_edits = [0] * (len(b)+1), [0] * (len(b)+1)
        next_edits[0] = i
        for j in range(1, len(b)+1):
            match = a[i-1] == b[j-1]
            next_lcs[j] = lcs[j-1]+1 if match else max(lcs[j], next_lcs[j-1])
            next_edits[j] = edits[j-1] if match else 1+min(edits[j-1], edits[j], next_edits[j-1])
        lcs, edits = next_lcs, next_edits
    return {"lcs": lcs[len(b)], "edits": edits[len(b)]}`,
    example:{functionName:"pairedPrefixes",args:["ab","acb"],expected:{lcs:2,edits:1}},
    complexity:{time:"O(mn) character comparisons and bounded arithmetic for string lengths m and n",space:"O(n) rolling rows for the second string"},
    pitfalls:["A subsequence may skip characters; a substring must be contiguous.","Edit-distance borders are i and j, not the zero borders used for LCS.","Updating the previous row in place can lose the old diagonal before it is read."],
    check:{question:"Compare empty string '' with 'dog'. What are LCS length and unit-cost edit distance?",correctOptionId:"borders",options:[
      {id:"borders",label:"LCS 0, edit distance 3",feedback:"No character is shared with an empty string. Three insertions are required to construct 'dog'."},
      {id:"zeros",label:"Both 0",feedback:"That uses the LCS border for edit distance. Transforming an empty string still requires inserting each target character."},
      {id:"threes",label:"Both 3",feedback:"Length 3 belongs to the target, not a shared subsequence. Empty input shares no characters."},
    ]},sourceIds:["public-catalog","mit-algorithms"],
  },
  {
    id:"technique-grid-counting-dp",title:"Why does a blocked cell erase every route through it?",group:"Dynamic Programming",
    summary:"Count right/down routes by summing top and left predecessors, resetting blocked cells to zero in a rolling row.",
    prerequisites:["technique-dp-state-design","technique-grid-components"],
    objectives:["Derive route counts from the final move.","Explain the mixed top/left meanings in one rolling array.","Handle a blocked start or destination."],
    recognition:"Use grid DP when allowed moves have a one-way dependency order, such as right/down paths. Four-direction flood fill answers reachability/components; it does not directly count all right/down routes.",
    why:"A route to a free cell arrives either from directly above or directly left. The two final moves are disjoint, so add their counts. A blocked cell admits no route and must become zero even if a top predecessor had paths. In row-major order, dp[c] still contains the top count before assignment, while dp[c−1] contains the updated left count. Seed dp[0]=1 as the empty route at the start; if the start is blocked, its first update correctly clears that seed.",
    invariant:"During a row, entries before c describe the current row; entries at c and after it still describe the previous row. The update combines the correct top and left counts or resets the current blocked cell.",
    steps:[
      {title:"Initialize a teaching grid",body:"Grid [[0,0,0],[0,1,0],[0,0,0]] uses 1 for blocked and permits only right/down moves. Before row 0, dp=[1,0,0]. This convention differs from island grids, where 1 means land."},
      {title:"Fill the first row",body:"Row 0 is free, so left-to-right updates produce [1,1,1]. Each cell has exactly one route along the top edge."},
      {title:"Erase a blocked predecessor",body:"At row 1, column 0 stays 1; blocked column 1 resets to 0; column 2 combines top 1 and left 0, leaving 1. The row is [1,0,1]. Retaining the center's old 1 would count illegal paths."},
      {title:"Reach the destination",body:"The final free row becomes [1,1,2]. There are exactly two routes, around opposite sides of the center. A blocked destination always resets the last count to 0; empty dimensions also return 0."},
    ],
    javascript:`function countedGridRoutes(grid) {
  if (!grid.length || !grid[0].length) return 0;
  const dp = Array(grid[0].length).fill(0); dp[0] = 1;
  for (const row of grid) for (let c = 0; c < row.length; c++) {
    if (row[c] === 1) dp[c] = 0;
    else if (c > 0) dp[c] += dp[c-1];
  }
  return dp[dp.length-1];
}`,
    python:`def countedGridRoutes(grid):
    if not grid or not grid[0]:
        return 0
    dp = [0] * len(grid[0])
    dp[0] = 1
    for row in grid:
        for c in range(len(row)):
            if row[c] == 1:
                dp[c] = 0
            elif c > 0:
                dp[c] += dp[c-1]
    return dp[-1]`,
    example:{functionName:"countedGridRoutes",args:[[[0,0,0],[0,1,0],[0,0,0]]],expected:2},
    complexity:{time:"O(rows × columns) bounded arithmetic updates",space:"O(columns) auxiliary; counts must fit the exercise's safe-integer contract"},
    pitfalls:["Reset blocked cells; skipping their updates would leave stale top counts.","Left-to-right order is essential because the left dependency belongs to the current row.","Obstacle and island grids use opposite meanings for 1; read the contract."],
    check:{question:"Before a free cell is updated, top contributes 2 routes and left contributes 3. If this cell is instead blocked, what count belongs there?",correctOptionId:"zero",options:[
      {id:"zero",label:"0",feedback:"No route may enter a blocked cell. Clear both potential predecessor contributions rather than carrying a stale count."},
      {id:"five",label:"5",feedback:"Summing predecessors is valid only for a free cell. These five potential approaches cannot enter the block."},
      {id:"two",label:"2",feedback:"Leaving the old top count unchanged counts routes through the obstacle. The entry must be reset."},
    ]},sourceIds:["public-catalog","mit-algorithms"],
  },
  {
    id:"technique-boundary-feasibility-dp",title:"Which string boundaries can a complete word chain reach?",group:"Dynamic Programming",
    summary:"Use boolean prefix states and dictionary matches to reach the final boundary without committing to a greedy word choice.",
    prerequisites:["technique-dp-state-design","technique-hash-membership"],
    objectives:["Represent an empty prefix as reachable boundary 0.","Extend only from fully segmentable prefixes.","Distinguish feasibility from counting or returning a segmentation."],
    recognition:"Use prefix feasibility DP when a sequence can be assembled from allowed pieces and different choices can overlap. A longest-first or first-found greedy word can strand a suffix even when another split succeeds.",
    why:"Let reachable[i] mean that text[0…i) can be fully split into dictionary words. At any reachable boundary i, a matching word of length L makes boundary i+L reachable. Words have positive length, so all transitions move forward and the same word may be reused. Unreachable boundaries cannot start valid word chains, even if a local word matches there. Only reachable[text.length] answers the whole problem; reaching some earlier boundary is not enough.",
    invariant:"Every true boundary has a complete dictionary-word chain from 0. Processing boundaries in ascending order ensures all ways to reach a boundary are considered before using it to extend further.",
    steps:[
      {title:"Define a non-greedy teaching case",body:"Text 'cars', dictionary ['car','ca','rs']. Boundary 0 is true because the empty prefix needs no words. Matching 'car' reaches 3; matching 'ca' reaches 2."},
      {title:"Keep alternative prefixes",body:"Boundary 2 represents 'ca'. Word 'rs' matches from there and reaches boundary 4, the end. Boundary 3 represents 'car' but the remaining 's' matches no word."},
      {title:"Resolve feasibility",body:"The true boundaries are 0,2,3,4. Return true because 'ca'|'rs' completes the text. Greedily taking the longest starting word 'car' would incorrectly fail."},
      {title:"Check the full boundary",body:"For text 'carx' with the same dictionary, boundaries 2 and 3 are reachable but 4 is not, so return false. Empty text returns true. A boolean array answers existence; storing predecessors or counts is additional state for a different objective."},
    ],
    javascript:`function reachableWords(text, words) {
  const reachable = Array(text.length+1).fill(false); reachable[0] = true;
  for (let i = 0; i < text.length; i++) if (reachable[i])
    for (const word of words) if (text.startsWith(word, i)) reachable[i+word.length] = true;
  return reachable[text.length];
}`,
    python:`def reachableWords(text, words):
    reachable = [False] * (len(text)+1)
    reachable[0] = True
    for i in range(len(text)):
        if reachable[i]:
            for word in words:
                if text.startswith(word, i):
                    reachable[i+len(word)] = True
    return reachable[len(text)]`,
    example:{functionName:"reachableWords",args:["cars",["car","ca","rs"]],expected:true},
    complexity:{time:"O(n × dictionary count × maximum word length) character work for straightforward prefix matching",space:"O(n) boolean prefix states, excluding the input dictionary"},
    pitfalls:["A word matching at an unreachable boundary does not establish a valid full prefix.","Longest-first word selection has no general greedy guarantee.","Boundary indices are between characters, so the table has n+1 entries.","Dictionary words must be nonempty to guarantee strictly forward dependencies."],
    check:{question:"Text 'abx' has dictionary ['ab','x']. Boundary 2 is reachable. What does matching 'x' there prove?",correctOptionId:"complete",options:[
      {id:"complete",label:"Boundary 3 is reachable, so the full text is segmentable",feedback:"A complete chain reaches 2 using 'ab', and appending 'x' reaches text.length=3."},
      {id:"count",label:"There are exactly three segmentations",feedback:"The boundary number is a character position, not a count of solutions. Boolean state proves existence only."},
      {id:"local",label:"Only that 'x' occurs somewhere",feedback:"The reachable starting boundary supplies a valid entire prefix, so this is stronger than a local substring match."},
    ]},sourceIds:["public-catalog","mit-algorithms"],
  },
  {
    id:"technique-greedy-exchange",title:"Why does the earliest finishing meeting leave the most room?",group:"Greedy & Advanced Structures",
    summary:"Sort unweighted intervals by finish time and justify each accepted choice with an exchange argument.",
    prerequisites:["technique-sorting-partition"],
    objectives:["Apply the half-open meeting compatibility rule.","Explain why earliest finish preserves an optimal remaining schedule.","Recognize when weighted or different scheduling goals require another algorithm."],
    recognition:"Use earliest-finish selection to maximize the number of nonoverlapping meetings when every accepted meeting contributes the same value. Earliest start, shortest duration, and highest reward are different greedy rules without this proof.",
    why:"Let g be the available meeting finishing earliest, and o the first meeting in an optimal schedule. Since end(g)≤end(o), replacing o with g leaves every later optimal meeting compatible and preserves the meeting count. Therefore some optimal schedule begins with g. Repeat the same argument among meetings starting after g ends. This proves a safe local choice for the unweighted count objective; it does not maximize unequal rewards.",
    invariant:"Accepted meetings are compatible and last is their final finish time. There is an optimal full schedule whose accepted prefix matches these greedy choices.",
    steps:[
      {title:"State a teaching contract",body:"Meetings are [0,8], [1,3], [3,5], [5,7]. A meeting starting exactly when the previous ends is compatible: start≥lastFinish. All meetings count equally."},
      {title:"Order by the proven criterion",body:"Finish-time sorting gives [1,3], [3,5], [5,7], [0,8]. Accept [1,3] first. Choosing earliest start [0,8] instead would block the other three."},
      {title:"Continue with the remainder",body:"Accept [3,5] because 3≥3, then [5,7] because 5≥5. Reject [0,8] because 0<7. The checked maximum count is 3."},
      {title:"Resolve the proof's limits",body:"The first optimal choice can be exchanged for the earliest finish without harming later choices, and that proof repeats. If [0,8] were worth 100 and the other meetings worth 1 each, count-maximizing greedy would miss the best reward; weighted interval scheduling needs a different state and recurrence."},
    ],
    javascript:`function compatibleMeetingCount(start, end) {
  const meetings = start.map((s,i) => [s,end[i]]).sort((a,b) => a[1]-b[1] || a[0]-b[0]);
  let last = -Infinity, count = 0;
  for (const [s,e] of meetings) if (s >= last) { count++; last = e; }
  return count;
}`,
    python:`def compatibleMeetingCount(start, end):
    meetings = sorted(zip(start, end), key=lambda item: (item[1], item[0]))
    last, count = float("-inf"), 0
    for s, e in meetings:
        if s >= last:
            count += 1
            last = e
    return count`,
    example:{functionName:"compatibleMeetingCount",args:[[0,1,3,5],[8,3,5,7]],expected:3},
    complexity:{time:"O(n log(n + 1)) for sorting, then O(n) selection",space:"O(n) paired sorted copy"},
    pitfalls:["The proof chooses earliest finish, not earliest start or shortest duration.","Endpoint touching is compatible under start≥end; a strict inequality changes answers.","Maximizing count and maximizing weighted reward are different objectives."],
    check:{question:"Meetings [2,4] and [4,6] both have equal value. Under start≥previousEnd, may a schedule accept both?",correctOptionId:"both",options:[
      {id:"both",label:"Yes; the second starts exactly at finish 4",feedback:"Equality is compatible under the stated rule. Accepting the first leaves the second eligible."},
      {id:"one",label:"No; sharing time 4 always counts as overlap",feedback:"That assumes closed intervals. This contract permits touching endpoints, like half-open [start,end) meetings."},
      {id:"later",label:"Only the later one because it finishes later",feedback:"Later finish offers less room, not more. Both are compatible, so rejecting the first reduces the count unnecessarily."},
    ]},sourceIds:["public-catalog","mit-greedy"],
  },
  {
    id:"technique-greedy-reach",title:"Why can reachability forget which jump reached a position?",group:"Greedy & Advanced Structures",
    summary:"Maintain the farthest index reachable from a continuous prefix; stop when the next index lies beyond that frontier.",
    prerequisites:["technique-sequence-cursors"],
    objectives:["Explain the continuous reachable-prefix invariant.","Extend the frontier only from reachable indices.","Distinguish maximum allowed jump from mandatory jump length."],
    recognition:"Use this scan when each position permits any forward jump length from 0 through its nonnegative value. It answers existence of a route, not the fewest jumps or a route reconstruction.",
    why:"If position i is reachable and its maximum jump is k, every index through i+k is reachable: shorter jumps are allowed. The union of these reachable intervals remains a prefix from 0, so one farthest value summarizes all alternatives. When i>farthest, no previously reachable position can reach i or bridge the gap, and later positions cannot be used to rescue it. Treating the value as a forced exact jump would break this prefix argument.",
    invariant:"Before examining i, every index from 0 through farthest is reachable using processed reachable positions, and no processed position can reach beyond farthest.",
    steps:[
      {title:"Build a teaching frontier",body:"Input [2,0,2,0,1,0]. At index 0, farthest expands from 0 to 2. Both indices 1 and 2 are reachable because a jump of 1 or 2 is allowed."},
      {title:"Ignore harmless zeros",body:"Index 1 has value 0 but i=1≤farthest=2. It cannot extend the frontier, yet it does not block a route through index 2."},
      {title:"Extend from a reachable choice",body:"Index 2 extends farthest to 4. Index 3 adds nothing; index 4 then extends to 5, the final index, so return true. One witness route is 0→2→4→5."},
      {title:"Recognize a permanent gap",body:"For [1,0,3], index 0 reaches only 1. Index 1 cannot extend. At index 2, i>farthest, so return false before inspecting its 3. The empty input is false under the exercise contract; a one-position input is already at its destination."},
    ],
    javascript:`function reachableEnd(jumps) {
  if (!jumps.length) return false;
  let farthest = 0;
  for (let i = 0; i < jumps.length; i++) {
    if (i > farthest) return false;
    farthest = Math.max(farthest, i+jumps[i]);
    if (farthest >= jumps.length-1) return true;
  }
  return false;
}`,
    python:`def reachableEnd(jumps):
    if not jumps:
        return False
    farthest = 0
    for i, jump in enumerate(jumps):
        if i > farthest:
            return False
        farthest = max(farthest, i+jump)
        if farthest >= len(jumps)-1:
            return True
    return False`,
    example:{functionName:"reachableEnd",args:[[2,0,2,0,1,0]],expected:true},
    complexity:{time:"O(n) scan with constant work per position",space:"O(1) auxiliary"},
    pitfalls:["A zero is not automatically failure if another reachable index can jump over it.","Do not extend the frontier from an unreachable index.","The proof relies on allowing every shorter jump, not a mandatory exact length."],
    check:{question:"For [1,0,5], scanning reaches index 2 with farthest=1. May its value 5 extend the frontier?",correctOptionId:"blocked",options:[
      {id:"blocked",label:"No; index 2 is unreachable, so return false",feedback:"Only reachable positions can contribute jumps. The frontier stops at 1 and cannot cross the gap to 2."},
      {id:"extend",label:"Yes; 2+5 reaches well past the end",feedback:"That jump cannot be taken without first reaching index 2. Inspect the reachability guard before using its value."},
      {id:"zero",label:"No; every array containing zero must fail",feedback:"Zero alone is not decisive. In [2,0,1], index 0 can skip the zero and reach the end."},
    ]},sourceIds:["public-catalog","mit-algorithms"],
  },
  {
    id:"technique-union-find",title:"When does an edge merge two components rather than close a cycle?",group:"Greedy & Advanced Structures",
    summary:"Use parent roots, union by size, and path compression to track undirected connectivity across incoming edges.",
    prerequisites:["technique-graph-frontiers"],
    objectives:["Distinguish a parent link from an original graph edge.","Decrease component count only when roots differ.","Detect the first redundant undirected connection."],
    recognition:"Use disjoint-set union when connectivity changes only by adding undirected edges. It efficiently answers whether endpoints already share a component, but it does not preserve an actual route or generally support edge removal.",
    why:"Each component has a representative root. find follows parent links; path halving points a vertex to its grandparent along the way. When two roots differ, attach the smaller tree under the larger and combine sizes. This prevents long chains, while compression shortens repeated searches further. If roots are already equal, an undirected path already joins the endpoints: this edge is redundant and does not reduce the component count. These parent pointers are an internal forest, not the graph's original edges.",
    invariant:"Vertices share a root exactly when processed undirected edges connect them. The component count equals the number of roots; only a successful merge decreases it.",
    steps:[
      {title:"Begin with isolated vertices",body:"Teaching graph has vertices 0–4 and edges processed as [0,1],[1,2],[0,2],[3,4]. Initially parent=[0,1,2,3,4], sizes all 1, count=5."},
      {title:"Merge different roots",body:"Edge [0,1] merges two singleton roots, count=4. Edge [1,2] finds root 0 for 1 and root 2 for 2; attach 2 under the larger root 0, count=3. The component is {0,1,2}."},
      {title:"Detect redundancy without another merge",body:"For [0,2], both endpoints find root 0. Record [0,2] as the first redundant edge, but leave count=3. Decreasing here would count the same component merge twice."},
      {title:"Finish the component evidence",body:"Edge [3,4] creates {3,4}, count=2. The checked wrapper returns {components:2,firstRedundant:[0,2]}. Near-constant amortized complexity requires both size/rank balancing and path compression; an arbitrary uncompressed parent chain has no such guarantee."},
    ],
    javascript:`function componentEvidence(n, edges) {
  const parent = Array.from({length:n}, (_,i) => i), size = Array(n).fill(1);
  let components = n, firstRedundant = [];
  function find(x) {
    while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
  }
  for (const [a,b] of edges) {
    let x = find(a), y = find(b);
    if (x === y) { if (!firstRedundant.length) firstRedundant = [a,b]; continue; }
    if (size[x] < size[y]) [x,y] = [y,x];
    parent[y] = x; size[x] += size[y]; components--;
  }
  return {components, firstRedundant};
}`,
    python:`def componentEvidence(n, edges):
    parent, size = list(range(n)), [1] * n
    components, first_redundant = n, []
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in edges:
        x, y = find(a), find(b)
        if x == y:
            if not first_redundant:
                first_redundant = [a, b]
            continue
        if size[x] < size[y]:
            x, y = y, x
        parent[y] = x
        size[x] += size[y]
        components -= 1
    return {"components": components, "firstRedundant": first_redundant}`,
    example:{functionName:"componentEvidence",args:[5,[[0,1],[1,2],[0,2],[3,4]]],expected:{components:2,firstRedundant:[0,2]}},
    complexity:{time:"O(V + E α(V)) amortized with union by size and path halving; α is inverse Ackermann",space:"O(V) parent and size arrays, excluding input/output"},
    pitfalls:["Decrease the count only when distinct roots merge.","Redundant-edge cycle detection here applies to undirected edges, not arbitrary directed cycles.","A DSU parent link is not necessarily an edge in the original graph.","Path compression alone does not explain the full balancing guarantee used in the bound."],
    check:{question:"Processed edges already connect 0↔1↔2. A new undirected edge [2,0] arrives. What happens to component count?",correctOptionId:"same",options:[
      {id:"same",label:"It stays the same; both endpoints have one root",feedback:"The new edge closes a cycle inside an existing component. It merges no distinct sets."},
      {id:"less",label:"It decreases by one because another edge arrived",feedback:"Only an edge joining different components decreases the count. This one joins endpoints already connected."},
      {id:"more",label:"It increases because a cycle creates a component",feedback:"A cycle is a route property, not a new connected component. The set of connected vertices is unchanged."},
    ]},sourceIds:["public-catalog","princeton-union-find"],
  },
  {
    id:"technique-lru-recency",title:"How do you find a key quickly and move it to most recent?",group:"Greedy & Advanced Structures",
    summary:"Combine a key-to-node hash table with a doubly linked recency list; every hit or write moves one node and eviction removes the tail.",
    prerequisites:["technique-hash-membership","technique-linked-rewiring"],
    objectives:["Separate lookup order from recency order.","Move an existing entry with a constant number of pointer changes.","Evict only the least-recent resident, including capacity zero."],
    recognition:"Use an LRU cache when successful reads and writes refresh recency and a capacity limit requires evicting the oldest resident. A FIFO queue does not account for read refreshes.",
    why:"A hash table locates a node by key; a doubly linked list locates its previous and next neighbors, allowing removal without scanning. Sentinel head and tail nodes simplify boundary updates. Insert immediately after head as most recent; tail.prev is least recent. A hit detaches and reinserts the same node, while a miss changes no recency. The public JavaScript reference uses Map insertion order with delete+set as a concise shortcut. ECMAScript promises average sublinear Map access, not a universal O(1) bound; expected O(1) uses the conventional hash-table model. The explicit list below makes the recency operations themselves O(1).",
    invariant:"Every resident key maps to exactly one linked node; the list and hash table contain the same residents. From head to tail, nodes are ordered most recently touched to least recently touched.",
    steps:[
      {title:"Fill a teaching cache",body:"Capacity 2: put key 4=40, then key 7=70. Recency order is [7,4]. Each put returns null; the list stores nodes while the table finds them by key."},
      {title:"Refresh a successful read",body:"get(4) returns 40. Detach 4 from its old neighbors and place it after head, giving [4,7]. A queue that ignored this read would keep the wrong eviction candidate."},
      {title:"Evict the true least recent",body:"put(9,90) gives [9,4,7], exceeding capacity. Remove tail.prev, key 7, from both structures. get(7) then misses with -1; get(4) returns 40 and refreshes its position."},
      {title:"Resolve special cases",body:"The checked outputs are [null,null,40,null,-1,40]. Updating an existing key refreshes the same resident rather than increasing size. At capacity 0, every inserted node is immediately evicted, and all reads miss."},
    ],
    javascript:`function recentCache(capacity, operations) {
  const nodes = new Map(), head = {}, tail = {}, out = [];
  head.next = tail; tail.prev = head;
  function detach(node) { node.prev.next = node.next; node.next.prev = node.prev; }
  function front(node) {
    node.prev = head; node.next = head.next;
    head.next.prev = node; head.next = node;
  }
  for (const [op,key,value] of operations) {
    let node = nodes.get(key);
    if (op === 'get') {
      if (!node) { out.push(-1); continue; }
      detach(node); front(node); out.push(node.value);
    } else {
      if (node) { detach(node); node.value = value; }
      else { node = {key,value}; nodes.set(key,node); }
      front(node);
      if (nodes.size > capacity) {
        const oldest = tail.prev; detach(oldest); nodes.delete(oldest.key);
      }
      out.push(null);
    }
  }
  return out;
}`,
    python:`def recentCache(capacity, operations):
    nodes, head, tail, out = {}, {}, {}, []
    head["next"], tail["prev"] = tail, head
    def detach(node):
        node["prev"]["next"] = node["next"]
        node["next"]["prev"] = node["prev"]
    def front(node):
        node["prev"], node["next"] = head, head["next"]
        head["next"]["prev"] = node
        head["next"] = node
    for operation in operations:
        op, key = operation[:2]
        node = nodes.get(key)
        if op == 'get':
            if node is None:
                out.append(-1)
                continue
            detach(node)
            front(node)
            out.append(node["value"])
        else:
            value = operation[2]
            if node is not None:
                detach(node)
                node["value"] = value
            else:
                node = {"key": key, "value": value}
                nodes[key] = node
            front(node)
            if len(nodes) > capacity:
                oldest = tail["prev"]
                detach(oldest)
                del nodes[oldest["key"]]
            out.append(None)
    return out`,
    example:{functionName:"recentCache",args:[2,[["put",4,40],["put",7,70],["get",4],["put",9,90],["get",7],["get",4]]],expected:[null,null,40,null,-1,40]},
    complexity:{time:"O(q) expected for q operations under expected O(1) hash lookup; O(1) pointer work per operation",space:"O(capacity) live cache plus O(q) returned operation results"},
    pitfalls:["A successful get refreshes recency; a miss does not.","Remove evicted entries from both the list and the lookup table.","A singly linked list cannot detach an arbitrary located node in O(1) without also finding its predecessor.","Map insertion-order shortcuts need delete before reinserting an existing key to refresh its order."],
    check:{question:"Capacity is 2, recency is most-recent [B,A] least-recent. get(A) succeeds, then put(C) inserts a new key. Which key is evicted?",correctOptionId:"b",options:[
      {id:"b",label:"B",feedback:"Reading A refreshes order to [A,B]. Inserting C gives [C,A,B], so B is the least recent resident."},
      {id:"a",label:"A",feedback:"That would ignore the successful read and behave like insertion-order FIFO. LRU refreshes reads."},
      {id:"c",label:"C",feedback:"The inserted key is the most recent. Capacity removes the tail, not the new head."},
    ]},sourceIds:["public-catalog","princeton-hash","princeton-basics","ecma-map"],
  },
  {
    id:"technique-fenwick-blocks",title:"Which binary blocks change when one value is assigned?",group:"Greedy & Advanced Structures",
    summary:"Store overlapping power-of-two prefix blocks, update ancestors by a delta, and answer inclusive ranges by subtracting two prefixes.",
    prerequisites:["technique-sequence-cursors","technique-prefix-suffix"],
    objectives:["Explain lowbit(i)=i&−i as a block length.","Convert assignment to a change from the old value.","Translate zero-based inclusive ranges into one-based prefix counts."],
    recognition:"Use a Fenwick tree for many point updates mixed with sum queries. A fixed prefix-sum array answers queries quickly but rebuilding after each assignment costs O(n); Fenwick gives logarithmic work for both.",
    why:"Internal indices start at 1. tree[i] stores the sum of the lowbit(i) values ending at i, where lowbit is the least significant set bit. A prefix query subtracts lowbit to remove a covered block and continues until 0; those blocks are disjoint and cover the desired prefix. Updating a position adds its delta while increasing i by lowbit to visit every larger stored block containing that position. A set operation is an assignment, so delta=newValue−oldValue, not the newValue itself.",
    invariant:"Each tree[i] equals the sum of underlying one-based positions i−lowbit(i)+1 through i. prefix(end) returns the sum of the first end zero-based values, excluding index end.",
    steps:[
      {title:"Build a small tree",body:"Teaching values [3,1,4,2] give one-based tree entries [3,4,4,10]. Index 1 covers one value, index 2 covers the first two, index 3 covers only the third, and index 4 covers all four."},
      {title:"Query by disjoint prefixes",body:"Inclusive zero-based range [1,3] is prefix(4)−prefix(1)=10−3=7. prefix(3) reads tree[3]=4, then jumps 3−lowbit(3)=2 and adds tree[2]=4, yielding 8 without overlapping blocks."},
      {title:"Apply an assignment as a delta",body:"Set zero-based index 1 from 1 to 5, so delta=4. Internal update starts at 2, adding 4 to tree[2], then moves to 4 and adds 4 there. The new tree is [3,8,4,14], and the remembered values become [3,5,4,2]."},
      {title:"Verify updated ranges",body:"Range [1,3] now returns 14−3=11; range [0,1] returns prefix(2)−prefix(0)=8. Operation outputs are [7,null,11,8]. Using delta=5 instead would incorrectly count the old 1 a second time."},
      {title:"Explain logarithmic movement",body:"A prefix jump clears one set bit each time, giving O(log(n+1)) blocks. Update jumps move to successively larger containing blocks and also take logarithmic steps. The code builds by n point additions, so its construction is O(n log(n+1)); a specialized linear build is possible but is not used here."},
    ],
    javascript:`function updatedRangeTotals(values, operations) {
  const items = values.slice(), tree = Array(values.length+1).fill(0), out = [];
  function add(index, delta) {
    for (let i = index+1; i < tree.length; i += i & -i) tree[i] += delta;
  }
  function prefix(end) {
    let total = 0;
    for (let i = end; i > 0; i -= i & -i) total += tree[i];
    return total;
  }
  items.forEach((value,index) => add(index,value));
  for (const [op,a,b] of operations) {
    if (op === 'set') { add(a,b-items[a]); items[a] = b; out.push(null); }
    else out.push(prefix(b+1)-prefix(a));
  }
  return out;
}`,
    python:`def updatedRangeTotals(values, operations):
    items, tree, out = values[:], [0] * (len(values)+1), []
    def add(index, delta):
        i = index+1
        while i < len(tree):
            tree[i] += delta
            i += i & -i
    def prefix(end):
        total, i = 0, end
        while i > 0:
            total += tree[i]
            i -= i & -i
        return total
    for index, value in enumerate(items):
        add(index, value)
    for op, a, b in operations:
        if op == 'set':
            add(a, b-items[a])
            items[a] = b
            out.append(None)
        else:
            out.append(prefix(b+1)-prefix(a))
    return out`,
    example:{functionName:"updatedRangeTotals",args:[[3,1,4,2],[["sum",1,3],["set",1,5],["sum",1,3],["sum",0,1]]],expected:[7,null,11,8]},
    complexity:{time:"O((n + q) log(n + 1)) for this point-add build and q operations",space:"O(n) auxiliary plus O(q) returned outputs; JavaScript lowbit uses 32-bit indices, sufficient for the 10,000-value contract"},
    pitfalls:["Internal index 0 has lowbit 0 and would make an update loop stall; start at index+1.","Assignment requires subtracting the remembered old value.","For inclusive [left,right], query prefix(right+1)−prefix(left), not prefix(right)−prefix(left).", "Do not reuse the sum difference trick for aggregates without a suitable inverse, such as arbitrary minimum."],
    check:{question:"A prefix query is at internal index 6 (binary 110). After adding tree[6], which index is next?",correctOptionId:"four",options:[
      {id:"four",label:"4, because lowbit(6)=2 and 6−2=4",feedback:"tree[6] covers internal positions 5–6. Jumping to 4 adds the earlier block without overlapping those positions."},
      {id:"five",label:"5, because queries move left one position",feedback:"A Fenwick jump skips the whole block of length 2. Index 5 would overlap a value already counted in tree[6]."},
      {id:"eight",label:"8, because 6+lowbit(6)=8",feedback:"Adding lowbit follows update ancestors. Prefix queries subtract lowbit to remove a completed block."},
    ]},sourceIds:["public-catalog","fenwick-reference"],
  },
];
