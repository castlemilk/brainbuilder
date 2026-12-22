import type { TechniqueLesson } from "../technique-types";

/** Original constructed cases; graph neighbors retain input order. No private grader data. */
export const graphRangeTechniques: TechniqueLesson[] = [
  {
    id: "technique-dfs-bfs-choice",
    title: "DFS versus BFS: which first route is shortest?",
    group: "Graphs",
    summary: "Compare the same graph through a BFS queue and a DFS frame stack; reconstruct each route and choose by the required guarantee.",
    prerequisites: ["technique-graph-frontiers"],
    objectives: [
      "Explain why BFS's first parent gives a fewest-edge route when edges have equal cost.",
      "Resume the next neighbor after a DFS branch finishes, preserving a real depth-first parent tree.",
      "Handle a directed cycle and an unreachable target without inventing a route.",
    ],
    recognition: "Ask what the result must mean. Fewest moves through equal-cost links suggests BFS. Exploring a branch fully before returning suggests DFS. Both find reachable vertices; a DFS discovery route need not minimize its edge count. Weighted costs require another proof and algorithm, such as Dijkstra with nonnegative weights.",
    why: "BFS finishes expanding earlier distance layers before later ones. Discovering a vertex from layer d fixes its distance at d+1: a shorter route would already have discovered it. DFS instead pauses a parent's unfinished neighbor scan, follows one child, then resumes the parent. Recording the first discovery parent in either traversal gives a valid route, but only BFS's layer order proves it is shortest in hops. The code below stores a DFS frame [vertex,nextNeighbor] to express that pause explicitly; merely changing a queue into a stack while premarking all its neighbors does not reproduce this parent tree.",
    invariant: "BFS marks when enqueuing and sets distance and parent once. Its pending queue has nondecreasing distances. DFS marks when entering a child frame; each frame remembers the next unexplored adjacency index, and stack frames form the active source-to-current path. A marked vertex is never entered again.",
    resolution: "BFS's first route [0,2,5] is shortest in this graph: two edges, compared with the four-edge first DFS route [0,1,3,4,5]. FIFO distance layers prove the minimum hop count when every edge has equal cost. DFS's parent route proves reachability without that guarantee; differing edge costs require a weighted-path algorithm.",
    diagram: {
      alt: "Directed graph: 0 points to 1 and 2; 1 to 3; 3 to 4; 4 to 5; 2 to 5; 5 to 1. Vertex 6 is isolated. BFS's route to 5 is 0→2→5; ordered DFS's first route is 0→1→3→4→5.",
      caption: "The same directed graph gives a two-edge BFS route and a four-edge first DFS route. Arrows labeled BFS and DFS show the reconstructed routes; the cycle arrow returns from 5 to 1.",
      nodes: [
        {id:"v0",label:"0 start",x:70,y:160},
        {id:"v1",label:"1",x:200,y:60},
        {id:"v2",label:"2",x:200,y:240},
        {id:"v3",label:"3",x:320,y:60},
        {id:"v4",label:"4",x:450,y:60},
        {id:"v5",label:"5 target",x:450,y:240},
        {id:"v6",label:"6 isolated",x:75,y:300},
      ],
      edges: [
        {from:"v0",to:"v1",label:"DFS"}, {from:"v0",to:"v2",label:"BFS"},
        {from:"v1",to:"v3",label:"DFS"}, {from:"v3",to:"v4",label:"DFS"},
        {from:"v4",to:"v5",label:"DFS"}, {from:"v2",to:"v5",label:"BFS"},
        {from:"v5",to:"v1",label:"cycle"},
      ],
    },
    comparison: {
      question: "Which traversal matches the required route and exploration behavior?",
      steps: [
        {title:"Guarantee: fewest hops versus a reachable route",body:"BFS's FIFO distance layers prove a first-discovery route uses fewest edges when every edge costs the same. DFS's first-discovery route proves reachability; branch order can make it longer. Neither layer order nor depth-first order alone proves minimum weighted cost."},
        {title:"Exploration and parents on the same graph",body:"BFS records parent[5]=2 and expands [0,1,2,3,5,4]. Frame-based DFS records parent[5]=4 and enters [0,1,3,4,5,2]. Both ignore the 5→1 cycle after 1 is marked, and both leave vertex 6 unreachable. Input neighbor order determines which equal-distance parent BFS picks and which DFS branch is first."},
        {title:"Memory: compare the actual state",body:"A tree with a broad layer can need many pending BFS vertices; a long chain can need many DFS frames. In a general graph, either frontier can grow to O(V), and visited/parent arrays already use O(V). This queue implementation retains processed entries too. DFS is not automatically cheaper in memory; iterative frames avoid a language call-stack limit but still store the current depth."},
      ],
      answer: "Choose BFS for fewest equal-cost moves. Choose DFS when full branch exploration supplies the needed structure or reachability. State neighbor order, mark timing, and the meaning of parents before treating a traversal's first route as the required answer.",
    },
    steps: [
      { title: "Use one graph and one neighbor order", body: "Original directed graph, vertices 0–6: 0→1, 0→2, 1→3, 3→4, 4→5, 2→5, 5→1. Adjacency of 0 is [1,2]; other neighbors follow this edge order. Vertex 6 is isolated. We seek a route from 0 to 5. There is a cycle 1→3→4→5→1." },
      { title: "Trace BFS's pending queue", body: "Start pending [0], distance[0]=0. Expanding 0 leaves [1,2], both at distance 1 with parent 0. Expanding 1 leaves [2,3], with parent[3]=1 and distance[3]=2. Expanding 2 leaves [3,5], with parent[5]=2 and distance[5]=2. These are the unprocessed entries, not the already-consumed prefix of the code's array." },
      { title: "Finish BFS and reconstruct", body: "Expanding 3 discovers 4, leaving [5,4]. Expanding 5 sees already-marked 1 and leaves [4]; expanding 4 skips already-marked 5. Removal order is [0,1,2,3,5,4]. Final distances are [0,1,1,2,3,2,-1]; parents are [-1,0,0,1,3,2,-1]. Follow 5's parents backward: 5←2←0; reverse to obtain [0,2,5], two edges." },
      { title: "Trace DFS's suspended frames", body: "Start frame stack [[0,0]]. Enter 1, then 3, then 4, then 5 before returning to 0's neighbor 2. At first entry to 5 the frames are [[0,1],[1,1],[3,1],[4,1],[5,0]], with the top at the right. Each ancestor's 1 means its first adjacency entry has been examined. Parents[1]=0, parents[3]=1, parents[4]=3, parents[5]=4, so the first DFS route is [0,1,3,4,5], four edges." },
      { title: "Skip the cycle and resume the branch", body: "At 5, skip neighbor 1 because it is marked. Pop exhausted frames 5,4,3,1, then resume frame [0,1] and enter 2. At 2, skip already-marked 5. DFS order is [0,1,3,4,5,2], with parents [-1,0,0,1,3,4,-1]. The parent of 5 stays 4; finding another incoming edge does not rewrite a first-discovery tree." },
      { title: "Choose the guarantee and the boundary", body: "BFS returns [0,2,5]; DFS returns [0,1,3,4,5]. If the target is 6, both return null; a source-only traversal does not cover disconnected vertices. If target equals source, both routes are [source], with zero edges. Reordering neighbors can change discovery order and chosen parents; it cannot change BFS's minimum hop count. To traverse every vertex, start another traversal from each remaining unmarked vertex." },
    ],
    javascript: `function compareTraversalRoutes(n, edges, source, target) {
  // Preconditions: n >= 1; vertices are integers in [0,n).
  const adj = Array.from({length: n}, () => []);
  for (const [a,b] of edges) adj[a].push(b);
  const distance = Array(n).fill(-1), bfsParent = Array(n).fill(-1);
  const queue = [source], bfsOrder = [];
  distance[source] = 0;
  for (let head = 0; head < queue.length; head++) {
    const v = queue[head]; bfsOrder.push(v);
    for (const w of adj[v]) if (distance[w] === -1) {
      distance[w] = distance[v] + 1; bfsParent[w] = v;
      queue.push(w);
    }
  }
  const seen = Array(n).fill(false), dfsParent = Array(n).fill(-1);
  const stack = [[source,0]], dfsOrder = [source]; seen[source] = true;
  while (stack.length) {
    const frame = stack[stack.length-1], v = frame[0];
    if (frame[1] === adj[v].length) { stack.pop(); continue; }
    const w = adj[v][frame[1]++];
    if (seen[w]) continue;
    seen[w] = true; dfsParent[w] = v; dfsOrder.push(w);
    stack.push([w,0]);
  }
  function route(parent, reachable) {
    if (!reachable) return null;
    const path = [];
    for (let v = target; v !== -1; v = parent[v]) path.push(v);
    return path.reverse();
  }
  return {
    bfs: {order:bfsOrder, distance, parent:bfsParent, path:route(bfsParent,distance[target] !== -1)},
    dfs: {order:dfsOrder, parent:dfsParent, path:route(dfsParent,seen[target])}
  };
}`,
    python: `def compareTraversalRoutes(n, edges, source, target):
    # Preconditions: n >= 1; vertices are integers in [0,n).
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
    distance, bfs_parent = [-1] * n, [-1] * n
    queue, bfs_order, head = [source], [], 0
    distance[source] = 0
    while head < len(queue):
        v = queue[head]
        head += 1
        bfs_order.append(v)
        for w in adj[v]:
            if distance[w] == -1:
                distance[w] = distance[v] + 1
                bfs_parent[w] = v
                queue.append(w)
    seen, dfs_parent = [False] * n, [-1] * n
    stack, dfs_order = [[source, 0]], [source]
    seen[source] = True
    while stack:
        frame = stack[-1]
        v = frame[0]
        if frame[1] == len(adj[v]):
            stack.pop()
            continue
        w = adj[v][frame[1]]
        frame[1] += 1
        if seen[w]:
            continue
        seen[w] = True
        dfs_parent[w] = v
        dfs_order.append(w)
        stack.append([w, 0])
    def route(parent, reachable):
        if not reachable:
            return None
        path, v = [], target
        while v != -1:
            path.append(v)
            v = parent[v]
        return path[::-1]
    return {
        "bfs": {"order": bfs_order, "distance": distance, "parent": bfs_parent,
                "path": route(bfs_parent, distance[target] != -1)},
        "dfs": {"order": dfs_order, "parent": dfs_parent,
                "path": route(dfs_parent, seen[target])}
    }`,
    example: {
      functionName: "compareTraversalRoutes",
      args: [7, [[0,1],[0,2],[1,3],[3,4],[4,5],[2,5],[5,1]], 0, 5],
      expected: {
        bfs: { order: [0,1,2,3,5,4], distance: [0,1,1,2,3,2,-1], parent: [-1,0,0,1,3,2,-1], path: [0,2,5] },
        dfs: { order: [0,1,3,4,5,2], parent: [-1,0,0,1,3,4,-1], path: [0,1,3,4,5] },
      },
    },
    complexity: {
      time: "O(V + E) to build adjacency and run both traversals; reconstructing two routes adds O(V) worst case",
      space: "O(V + E) including adjacency and results; O(V) traversal arrays, retained queue entries, and DFS frames. On a tree, the pending BFS frontier can reflect width and DFS frames depth, but visited storage still matters.",
    },
    pitfalls: [
      "The first DFS route is a reachability witness, not a minimum-hop guarantee.",
      "Mark BFS on enqueue, and DFS on frame entry; this prevents repeated discovery through cycles and parallel edges.",
      "A vertex stack that marks all neighbors immediately can change DFS parents; keep a next-neighbor frame if recursive DFS behavior matters.",
      "Equal hop counts imply equal cost only when edge costs are equal; a cheapest weighted route can have more edges.",
      "A directed edge is not automatically traversable backward, and a source-only run leaves disconnected vertices unvisited.",
    ],
    check: {
      question: "Guided check: in the worked graph, BFS has just expanded 0 then 1. Which pending queue and parent of 3 follow?",
      correctOptionId: "fifo",
      options: [
        { id: "fifo", label: "Pending [2,3]; parent[3]=1", feedback: "Vertex 2 was already waiting when 1 discovered 3. FIFO keeps 2 ahead of 3, and discovery records 1 as 3's parent." },
        { id: "branch", label: "Pending [3,2]; parent[3]=1", feedback: "Putting the newly discovered 3 ahead of waiting 2 follows the branch immediately. A BFS queue appends 3 behind 2." },
        { id: "source", label: "Pending [2,3]; parent[3]=0", feedback: "The pending queue is right, but there is no 0→3 edge. A parent records the actual vertex that discovered 3: vertex 1." },
      ],
    },
    challenges: [
      {
        question: "Apply: ordered directed edges are 0→1, 0→2, 1→3, 3→2. Starting at 0, which routes to 2 does this BFS and frame-based DFS record?",
        correctOptionId: "different",
        options: [
          { id: "different", label: "BFS [0,2]; DFS [0,1,3,2]", feedback: "BFS discovers both direct neighbors of 0 before expanding 1. Frame-based DFS suspends 0's scan after entering 1, so it first discovers 2 through 3." },
          { id: "both-direct", label: "Both [0,2]", feedback: "That would premark 2 while entering 1. These DFS frames first finish the 1→3 branch, reaching 2 there before resuming 0's second neighbor." },
          { id: "both-long", label: "Both [0,1,3,2]", feedback: "DFS takes that branch, but BFS already discovers 2 by the direct edge. It never rewrites 2's parent through a longer route." },
        ],
      },
      {
        question: "Transfer: route 0→2 costs 9. Route 0→1→2 costs 1+1. All costs are nonnegative. Which guarantee selects the cheapest route?",
        correctOptionId: "weighted",
        options: [
          { id: "weighted", label: "A weighted shortest-path method, such as Dijkstra", feedback: "The two-edge route costs 2, less than the direct edge's 9. Dijkstra's nonnegative-weight relaxation proof targets cost; BFS's layer proof targets edge count." },
          { id: "bfs", label: "BFS, because one edge is always cheapest", feedback: "One edge is fewest hops, but costs differ. BFS would choose the edge costing 9 rather than the two edges totaling 2." },
          { id: "dfs", label: "DFS, because its first route always minimizes cost", feedback: "This neighbor order might happen to visit the cheaper branch first. Changing the order defeats that coincidence; DFS supplies no minimum-cost guarantee." },
        ],
      },
    ],
    sourceIds: ["princeton-graph", "princeton-bfs-paths", "princeton-dfs-frames", "princeton-shortest-paths"],
  },
  {
    id: "technique-segment-tree",
    title: "Segment trees: what if a range needs a minimum?",
    group: "Greedy & Advanced Structures",
    summary: "Combine disjoint interval minima, repair one root path after an assignment, and distinguish associative aggregation from prefix subtraction.",
    prerequisites: ["technique-fenwick-blocks"],
    objectives: [
      "State what every internal node summarizes and rebuild its ancestors after either an increase or a decrease.",
      "Trace a half-open query [left,right) using disjoint blocks and an identity value.",
      "Choose between fixed prefixes, a sum Fenwick tree, and a segment tree based on operations and aggregate.",
    ],
    recognition: "Many point assignments interleaved with interval min, max, or other associative aggregates suggest a segment tree. For only static sums, prefix sums already give constant-time range answers after a linear build. For dynamic sums, the Fenwick pattern you learned is compact and suitable. Arbitrary dynamic minimum cannot be recovered by subtracting two prefix minima.",
    why: "Store each interval's minimum above the minima of its two halves. min(min(A),min(B)) equals the minimum of their union; regrouping is safe because min is associative. A point assignment changes only its leaf and ancestors. A query combines a small disjoint cover of the requested interval, so it needs no inverse. For example, [1,9,4] and [1,9,7] both have prefix minima 1 through position 0 and through position 2, yet their minima on [1,3) differ: 4 versus 7. Those identical prefix summaries have discarded the information a subtraction trick would need.",
    invariant: "Every internal node is the minimum of its two children over a fixed interval. Query accumulator best summarizes already-selected disjoint blocks; the moving bounds enclose exactly the unselected part. Positive infinity is the identity for min, including padded leaves and an empty query.",
    resolution: "A segment-tree parent stores the minimum of its two child intervals. A range query combines disjoint blocks that cover exactly the requested interval, so associativity preserves its minimum without prefix subtraction. Point assignments recompute every affected ancestor; this works for both increases and decreases. Use this pattern for dynamic range minima, prefix sums for fixed sums, and the taught Fenwick tree for dynamic sums.",
    diagram: {
      alt: "A smaller four-value range-minimum tree for [8,3,6,2]. Leaves are index 0 value 8, index 1 value 3, index 2 value 6, index 3 value 2. The left parent covers [0,2) with minimum 3, the right parent covers [2,4) with minimum 2, and the root covers [0,4) with minimum 2.",
      caption: "A four-leaf illustration of the same rule: each parent stores its interval's minimum. The worked five-value case adds padding to eight leaves; the meaning of every parent remains the same.",
      nodes: [
        {id:"root",label:"min=2 [0,4)",x:300,y:45},
        {id:"left",label:"min=3 [0,2)",x:150,y:135},
        {id:"right",label:"min=2 [2,4)",x:450,y:135},
        {id:"a0",label:"i=0: 8",x:75,y:245},
        {id:"a1",label:"i=1: 3",x:225,y:245},
        {id:"a2",label:"i=2: 6",x:375,y:245},
        {id:"a3",label:"i=3: 2",x:525,y:245},
      ],
      edges: [
        {from:"root",to:"left"},{from:"root",to:"right"},
        {from:"left",to:"a0"},{from:"left",to:"a1"},
        {from:"right",to:"a2"},{from:"right",to:"a3"},
      ],
    },
    comparison: {
      question: "Which structure fits many interval queries, and what changes when values are assigned?",
      steps: [
        {title:"Shared operations: what needs to stay current?",body:"All three candidates store summaries over the same numeric sequence. A fixed prefix array is good when assignments are absent. Both Fenwick and segment trees avoid a full rebuild after a point changes. The relevant aggregate is part of the choice, not just the update frequency."},
        {title:"Aggregate and inverse",body:"A sum Fenwick query subtracts two prefix sums; addition permits that inverse. Minimum has no equivalent prefix subtraction: two identical prefix minima can hide different values inside the requested range. A segment tree combines disjoint blocks using associativity; min works with identity ∞ and needs no subtraction. Specialized Fenwick variants exist, but the sum pattern from the preceding lesson does not implement arbitrary minimum assignments."},
        {title:"Costs under the taught implementations",body:"Static prefix sums build in O(n), use O(n) space, answer sums in O(1), and need O(n) work in the worst case to refresh after assignment. The preceding Fenwick code builds by n additions in O(n log(n+1)); assignments and sums take O(log(n+1)), using O(n) space. This segment tree builds in O(n+1), uses O(n+1) padded space, and handles assignments and minima in O(1+log(n+1)). A specialized linear Fenwick build is possible; it is not the code being compared."},
      ],
      answer: "For a fixed array of sums, use prefix sums. For dynamic point assignments and sums, the taught Fenwick tree fits. For arbitrary point assignments and minimum queries, use an associative range structure such as this segment tree; its point-update API does not by itself provide efficient range updates.",
    },
    practiceNote: "The three checks here practice range minimum and structure choice. The related mutable-range-sums coding exercise grades sums; its Fenwick operations transfer the dynamic-query idea, but it does not grade this minimum API. A full range-update or lazy-propagation implementation is a further extension.",
    steps: [
      { title: "Define the contract and pad leaves", body: "Original values [8,3,6,2,7], zero-based. Operations are set(index,value) or min(left,right) over [left,right), including left and excluding right. Inputs are finite numbers, with valid integer bounds 0≤left≤right≤n and 0≤index<n. Leaf capacity is the next power of two, size=8. Nodes 8–15 hold [8,3,6,2,7,∞,∞,∞]. Node 0 is unused." },
      { title: "Build bottom-up", body: "Nodes 4,5,6,7 hold [3,2,7,∞]; nodes 2,3 hold [2,7]; root 1 holds 2. Each value is the minimum of the two children, so the root covers all eight leaves while padding cannot lower a real answer." },
      { title: "Select disjoint query blocks", body: "Query [1,5): start l=9,r=13,best=∞. Odd l selects node 9, interval [1,2), value 3, then l=10. Odd r first decrements to 12 and selects [4,5), value 7. Move parents to l=5,r=6. Odd l selects node 5, interval [2,4), value 2, then l=6. Move to l=3,r=3 and stop. The selected [1,2),[4,5),[2,4) cover exactly [1,5); minimum is 2." },
      { title: "Repair an increased minimum", body: "Assign index 3 from 2 to 9. Leaf 11 becomes 9, node 5=min(6,9)=6, node 2=min(3,6)=3, root 1=min(3,7)=3. Query [1,5) now returns 3; query [2,4) returns 6. Keeping an ancestor's old minimum 2 would be wrong: increases can remove the previous winning value." },
      { title: "Repair a decrease and handle no elements", body: "Assign index 1 from 3 to -4. Leaf 9=-4, node 4=-4, node 2=-4, root 1=-4. Query [0,5) returns -4. Query [2,2) selects no block, so its internal result is ∞; this wrapper returns null to express an empty interval in portable JSON. A valid nonempty interval always returns a finite minimum. An empty input permits only min(0,0), also null." },
      { title: "Resolve the structure choice", body: "The complete operations return [2,null,3,6,null,-4,null]. Null on set means no query result; null on an empty min means there is no element to minimize. Build costs linear space and time; each assignment repairs one logarithmic path and each query selects at most two blocks per level. This pattern supports point assignment and range minimum only; range updates need an additional design such as lazy propagation." },
    ],
    javascript: `function updatedRangeMinima(values, operations) {
  // Finite numbers; valid integer indices and half-open bounds.
  let size = 1;
  while (size < values.length) size *= 2;
  const tree = Array(2*size).fill(Infinity), out = [];
  values.forEach((value,index) => { tree[size+index] = value; });
  for (let p = size-1; p >= 1; p--)
    tree[p] = Math.min(tree[2*p], tree[2*p+1]);
  for (const [op,a,b] of operations) {
    if (op === 'set') {
      let p = size+a; tree[p] = b;
      while (p > 1) {
        p = Math.floor(p/2);
        tree[p] = Math.min(tree[2*p], tree[2*p+1]);
      }
      out.push(null);
    } else {
      let l = size+a, r = size+b, best = Infinity;
      while (l < r) {
        if (l % 2 === 1) best = Math.min(best, tree[l++]);
        if (r % 2 === 1) best = Math.min(best, tree[--r]);
        l = Math.floor(l/2); r = Math.floor(r/2);
      }
      out.push(a === b ? null : best);
    }
  }
  return out;
}`,
    python: `def updatedRangeMinima(values, operations):
    # Finite numbers; valid integer indices and half-open bounds.
    size = 1
    while size < len(values):
        size *= 2
    tree, out = [float("inf")] * (2*size), []
    for index, value in enumerate(values):
        tree[size+index] = value
    for p in range(size-1, 0, -1):
        tree[p] = min(tree[2*p], tree[2*p+1])
    for op, a, b in operations:
        if op == "set":
            p = size+a
            tree[p] = b
            while p > 1:
                p //= 2
                tree[p] = min(tree[2*p], tree[2*p+1])
            out.append(None)
        else:
            l, r, best = size+a, size+b, float("inf")
            while l < r:
                if l % 2 == 1:
                    best = min(best, tree[l])
                    l += 1
                if r % 2 == 1:
                    r -= 1
                    best = min(best, tree[r])
                l //= 2
                r //= 2
            out.append(None if a == b else best)
    return out`,
    example: {
      functionName: "updatedRangeMinima",
      args: [[8,3,6,2,7], [["min",1,5],["set",3,9],["min",1,5],["min",2,4],["set",1,-4],["min",0,5],["min",2,2]]],
      expected: [2,null,3,6,null,-4,null],
    },
    complexity: {
      time: "O(n + 1) build; O(1 + log(n + 1)) per point assignment or query; O(n + 1 + q(1 + log(n + 1))) overall, including empty-array queries",
      space: "O(n + 1) tree plus O(q) returned outputs; next-power-of-two padding is less than twice n for n>0. Numeric parent division avoids JavaScript's 32-bit bitwise index coercion.",
    },
    pitfalls: [
      "This lesson uses half-open [left,right); the previous Fenwick exercise used inclusive endpoints. Translate the contract deliberately.",
      "Prefix minima cannot be subtracted to obtain arbitrary range minima; min has no inverse that restores discarded values.",
      "After an assignment, recompute ancestors from both children. Merely taking min(old,new) fails when the previous minimum increases.",
      "Use ∞, not 0, for empty/padded min blocks; zero would corrupt a positive-valued answer.",
      "This tree returns minimum values, not their indices. Finding an index requires storing a (value,index) pair and defining tie handling.",
    ],
    check: {
      question: "Guided check: after assigning index 3 from 2 to 9 in [8,3,6,2,7], what are node 5 over [2,4) and root 1?",
      correctOptionId: "repair",
      options: [
        { id: "repair", label: "Node 5=6; root=3", feedback: "Node 5 recomputes min(6,9)=6. Node 2 then becomes min(3,6)=3, and root min(3,7)=3; the old winner 2 was removed." },
        { id: "keep", label: "Node 5=2; root=2", feedback: "The old value 2 no longer exists at index 3. Keeping old minima after an increase violates each node's current-interval summary." },
        { id: "replace", label: "Node 5=9; root=9", feedback: "An ancestor covers more than the changed leaf. The sibling value 6 keeps node 5 at 6, and value 3 keeps the root lower still." },
      ],
    },
    challenges: [
      {
        question: "Apply: values are [5,-2,4,8]. Set index 1 to 6, then query min(1,3). What is returned under this lesson's half-open contract?",
        correctOptionId: "four",
        options: [
          { id: "four", label: "4", feedback: "The update makes the values [5,6,4,8]. Half-open [1,3) includes indices 1 and 2, so min(6,4)=4. Index 3 is excluded." },
          { id: "old", label: "-2", feedback: "That was the removed leaf value. A point assignment must rebuild affected ancestor minima, including when the new value is larger." },
          { id: "six", label: "6", feedback: "The range includes both index 1 and index 2. Taking only the updated element misses the smaller current value 4." },
        ],
      },
      {
        question: "Transfer: a fixed array needs many range-sum queries and never changes. Which of these approaches gives O(n) preprocessing and O(1) per query?",
        correctOptionId: "prefix",
        options: [
          { id: "prefix", label: "Prefix sums with prefix(right)−prefix(left)", feedback: "With no assignments, one prefix-sum build remains valid. Subtracting two sums gives the requested interval in constant time; dynamic machinery buys no update benefit here." },
          { id: "segment", label: "This segment-tree query loop", feedback: "A sum version would work, but its query loop still takes logarithmic work. The fixed input permits the simpler constant-time prefix difference." },
          { id: "min", label: "Prefix minima with prefix(right)−prefix(left)", feedback: "The requested aggregate is sum, and minima discard values. Subtraction recovers a range from sums; it does not turn prefix minima into sums or arbitrary minima." },
        ],
      },
    ],
    sourceIds: ["cmu-range-queries"],
  },
];
