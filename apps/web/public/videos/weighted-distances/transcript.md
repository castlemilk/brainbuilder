# Relax Weighted Routes

Javascript walkthrough. Original narration recorded locally with the installed macOS Samantha synthetic voice.

## 00:00:00.000 — Can more edges produce a cheaper route?

Node zero can reach node one directly for cost eight, or go through node two for costs one and two. The route with more edges is cheaper. That is why this exercise asks for weighted distance rather than hop count. shortestDistances accepts a node count, directed edges, and a valid source. Each edge gives its start, destination, and a nonnegative integer weight. Return one distance for every node; use negative one for unreachable nodes. Zero-weight edges and parallel edges are allowed. We will explain the supplied minimum-scan Dijkstra implementation, rather than quietly replacing it with a heap.

On-screen explanation:
- Directed, nonnegative edges
- Shortest cost, not fewest hops
- Unreachable → −1

Visual state (diagram):
```json
{
  "kind": "graph",
  "nodes": [
    "0",
    "1",
    "2",
    "3"
  ],
  "edges": [
    {
      "to": "1",
      "weight": 8,
      "from": "0"
    },
    {
      "to": "2",
      "weight": 1,
      "from": "0"
    },
    {
      "to": "1",
      "weight": 2,
      "from": "2"
    },
    {
      "to": "3",
      "weight": 1,
      "from": "1"
    }
  ],
  "activeNodes": [
    "0"
  ],
  "note": "Public example: 0\u21922\u21921 costs 3, less than the direct edge of cost 8."
}
```

## 00:00:34.390 — Tentative costs are upper bounds

Breadth-first search treats each edge as one step, so it cannot choose correctly between routes with different weights. Exploring every possible route is also a poor plan: cycles can keep extending a walk. Dijkstra stores the best discovered cost for each node, then repeatedly chooses the cheapest reachable unsettled node. Settling makes that cost final. The nonnegative-weight condition gives us permission to make this commitment.

On-screen explanation:
- BFS counts edges, not weights
- dist stores best discovered cost
- Settle the smallest tentative cost

## 00:00:58.036 — Build independent adjacency lists

The reference creates one adjacency list per node, a distance array filled with Infinity, and a settled array filled with false. Array.from creates a separate empty list for every node; sharing one list would mix unrelated outgoing edges. For each edge, append only to its starting node's list, because the graph is directed. The variable w in this construction is the edge's weight. After building the lists, set the source distance to zero. Infinity means no route has been discovered yet; the source reaches itself without traversing an edge.

On-screen explanation:
- Independent list per node
- Add outgoing edges only
- Source distance starts at 0

```javascript
function shortestDistances(numNodes,edges,source) {
      const adj=Array.from({length:numNodes},()=>[]), dist=Array(numNodes).fill(Infinity), settled=Array(numNodes).fill(false);
      for(const [a,b,w] of edges) adj[a].push([b,w]); dist[source]=0;
```

## 00:01:28.662 — Why the smallest tentative cost is final

Suppose v has the smallest finite unsettled distance. A proposed shorter route would reach its first unsettled node before arriving at v. The already processed prefix would have proposed a cost for that node no greater than the proposed route's total, because the remaining weights cannot be negative. That contradicts v having the smallest tentative cost. So settling v is safe. This is the central invariant. A negative edge could reduce the remaining route's cost and invalidate the argument; such inputs are excluded.

On-screen explanation:
- Select the smallest finite distance
- Nonnegative edges justify settling
- Negative edges violate the contract

## 00:01:57.155 — Read the selection and relaxation loop

The outer loop allows at most one settlement per node. A scan chooses v among unsettled nodes with finite distances. The value negative one means none is reachable, so the loop breaks. Otherwise, mark v settled and inspect its outgoing edges. In this inner loop, w names a destination node and cost names the edge weight. For each unsettled destination, compare its existing distance with dist of v plus cost and keep the smaller value. This relaxation can improve an earlier guess. Equal guesses need no update, and settled destinations can be skipped because their distances are already final.

On-screen explanation:
- Scan for the next reachable node
- Stop if v remains −1
- Relax: min(old, dist[v] + cost)

```javascript
      for(let step=0;step<numNodes;step++) { let v=-1; for(let i=0;i<numNodes;i++) if(!settled[i] && dist[i]<Infinity && (v===-1||dist[i]<dist[v])) v=i; if(v===-1) break; settled[v]=true; for(const [w,cost] of adj[v]) if(!settled[w]) dist[w]=Math.min(dist[w],dist[v]+cost); }
```

## 00:02:31.450 — Settle source zero, then node two

Initially the distances are zero, Infinity, Infinity, Infinity. Settle source zero first. Its outgoing edges propose eight for node one and one for node two. Node three is still unreachable so far. The next selection compares the finite unsettled distances and chooses node two at cost one, not node one at cost eight. Relaxing the edge from two to one proposes one plus two, which is three. Since three is smaller than eight, node one's tentative distance improves. We have made that node cheaper without having settled it prematurely.

On-screen explanation:
- After 0: [0,8,1,∞]
- Choose node 2 at cost 1
- Improve node 1: 8 → 3

Visual state (diagram):
```json
{
  "kind": "graph",
  "nodes": [
    "0",
    "1",
    "2",
    "3"
  ],
  "edges": [
    {
      "to": "1",
      "weight": 8,
      "from": "0"
    },
    {
      "to": "2",
      "weight": 1,
      "from": "0"
    },
    {
      "to": "1",
      "weight": 2,
      "from": "2"
    },
    {
      "to": "3",
      "weight": 1,
      "from": "1"
    }
  ],
  "activeNodes": [
    "2"
  ],
  "note": "Settle node 2 at cost 1, then relax 2\u21921 to improve node 1 from 8 to 3."
}
```

Visual state (table):
```json
{
  "columns": [
    "After settling",
    "d[0]",
    "d[1]",
    "d[2]",
    "d[3]"
  ],
  "rows": [
    [
      "initial",
      "0",
      "\u221e",
      "\u221e",
      "\u221e"
    ],
    [
      "0",
      "0",
      "8",
      "1",
      "\u221e"
    ],
    [
      "2",
      "0",
      "3",
      "1",
      "\u221e"
    ]
  ]
}
```

## 00:03:02.869 — Complete the route costs

Now settle node one at cost three. Its edge to node three costs one, so the proposed distance is four. Settle node three next, and the final array is zero, three, one, four. The order of the array follows node identifiers, not settlement order. In the other public example, source zero has just an edge to one of cost four, while node two is disconnected. Once zero and one are settled, no reachable unsettled candidate remains. The early break leaves node two at Infinity, and the final map converts that sentinel to negative one.

On-screen explanation:
- Settle node 1 at cost 3
- Node 3 becomes 4
- Return in node-index order

Visual state (diagram):
```json
{
  "kind": "graph",
  "nodes": [
    "0",
    "1",
    "2",
    "3"
  ],
  "edges": [
    {
      "to": "1",
      "weight": 8,
      "from": "0"
    },
    {
      "to": "2",
      "weight": 1,
      "from": "0"
    },
    {
      "to": "1",
      "weight": 2,
      "from": "2"
    },
    {
      "to": "3",
      "weight": 1,
      "from": "1"
    }
  ],
  "activeNodes": [
    "1",
    "3"
  ],
  "note": "The first public example returns [0,3,1,4]."
}
```

Visual state (table):
```json
{
  "columns": [
    "Public case",
    "Expected distances"
  ],
  "rows": [
    [
      "Cheaper multi-edge route",
      "[0,3,1,4]"
    ],
    [
      "Unreachable vertex",
      "[0,4,\u22121]"
    ]
  ]
}
```

## 00:03:35.340 — Equivalent Python and contract edge cases

Python builds separate adjacency lists with a comprehension. It gathers finite unsettled candidates, chooses the minimum by distance, and applies the same relaxation. This version still scans nodes each round; its candidate list is not a priority queue. Zero-cost edges work because they cannot lower a settled distance. Parallel edges are all examined, so a cheaper alternative can win. A graph with one node returns zero for its source. The contract already promises valid endpoints, valid source, and nonnegative weights, so the reference does not add input-validation branches for excluded inputs.

On-screen explanation:
- Python uses a minimum scan too
- Zero weights and parallel edges work
- Inputs satisfy the stated contract

```javascript
def shortestDistances(numNodes,edges,source):
        adj = [[] for _ in range(numNodes)]; dist = [float('inf')]*numNodes; settled = [False]*numNodes
        for a,b,w in edges:
            adj[a].append((b,w))
        dist[source] = 0
        for _ in range(numNodes):
            candidates = [i for i in range(numNodes) if not settled[i] and dist[i] < float('inf')]
            if not candidates:
                break
            v = min(candidates,key=lambda i: dist[i]); settled[v] = True
            for w,cost in adj[v]:
                if not settled[w]:
                    dist[w] = min(dist[w],dist[v]+cost)
        return [-1 if value == float('inf') else value for value in dist]

```

## 00:04:11.373 — Separate a trace from test execution

Check the visible examples' exact arrays, especially the cheaper multi-edge route and the unreachable sentinel. Also reason about source distance, directed edges, zero weights, and parallel edges. This video's arithmetic explains the algorithm; it does not certify a run. Inspect the editor's actual Run and Submit responses. A passing response applies to that exact submitted code, and changing it removes that evidence for the new version.

On-screen explanation:
- Compare every output distance
- Check −1 for unreachable nodes
- Execution evidence comes from the runner

## 00:04:37.155 — Count the work in this implementation

Building adjacency lists costs linear time in the number of nodes plus edges. Selecting a node scans all V nodes, at most V times, giving V squared selection work. Each settled node's outgoing edges are examined once, so relaxation adds E work. Total runtime is O of V squared plus E, and auxiliary space is O of V plus E. Python's temporary candidate list fits within that bound. A priority heap can improve sparse-graph selection, but that is a different implementation. Pause and explain why node one must wait while node two is cheaper; that decision is Dijkstra's guarantee in action.

On-screen explanation:
- Time: O(V² + E)
- Space: O(V + E)
- Minimum scan; no heap

Visual state (table):
```json
{
  "columns": [
    "Work",
    "Bound"
  ],
  "rows": [
    [
      "Build graph",
      "O(V + E)"
    ],
    [
      "Minimum scans",
      "O(V\u00b2)"
    ],
    [
      "Relax edges",
      "O(E)"
    ]
  ]
}
```

## 00:05:12.267 — A cheap tentative route becomes a final route

Remember three responsibilities: represent outgoing directed edges, settle only the smallest finite tentative distance, and relax neighbors before the next selection. Nonnegative weights make settling safe. Infinity marks undiscovered nodes internally; negative one marks unreachable nodes in the output. In our opening example, the route through node two wins because total cost, rather than edge count, is what we minimize.

On-screen explanation:
- Choose, settle, relax
- Nonnegative weights are essential
- Return costs in node order

```javascript
function shortestDistances(numNodes,edges,source) {
      const adj=Array.from({length:numNodes},()=>[]), dist=Array(numNodes).fill(Infinity), settled=Array(numNodes).fill(false);
      for(const [a,b,w] of edges) adj[a].push([b,w]); dist[source]=0;
      for(let step=0;step<numNodes;step++) { let v=-1; for(let i=0;i<numNodes;i++) if(!settled[i] && dist[i]<Infinity && (v===-1||dist[i]<dist[v])) v=i; if(v===-1) break; settled[v]=true; for(const [w,cost] of adj[v]) if(!settled[w]) dist[w]=Math.min(dist[w],dist[v]+cost); }
      return dist.map(v=>v===Infinity ? -1 : v);
    }

```
