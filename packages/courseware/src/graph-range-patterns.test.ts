import { spawnSync } from "node:child_process";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { graphRangeTechniques } from "./content/techniques-graph-range";

type Case = { args: unknown[]; expected: unknown };
const graph = graphRangeTechniques.find(item => item.id === "technique-dfs-bfs-choice")!;
const segment = graphRangeTechniques.find(item => item.id === "technique-segment-tree")!;
const clean = (value: unknown): unknown => JSON.parse(JSON.stringify(value));

/** Floyd-Warshall gives an oracle independent of BFS's queue implementation. */
function graphOracle(n: number, edges: number[][], source: number, target: number) {
  const adj = Array.from({length: n}, () => [] as number[]);
  const allDistances = Array.from({length: n}, (_, a) => Array.from({length: n}, (_, b) => a === b ? 0 : Infinity));
  for (const [a,b] of edges) { adj[a].push(b); allDistances[a][b] = Math.min(allDistances[a][b], 1); }
  for (let k = 0; k < n; k++) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++)
    allDistances[a][b] = Math.min(allDistances[a][b], allDistances[a][k]+allDistances[k][b]);
  const distance = allDistances[source].map(value => value === Infinity ? -1 : value);
  const parent = Array(n).fill(-1), marked = Array(n).fill(false), order: number[] = [];
  function visit(v: number) {
    marked[v] = true; order.push(v);
    for (const w of adj[v]) if (!marked[w]) { parent[w] = v; visit(w); }
  }
  visit(source);
  const path: number[] = [];
  if (marked[target]) for (let v = target; v !== -1; v = parent[v]) path.unshift(v);
  return { distance, dfs: {order, parent, path: marked[target] ? path : null}, adj };
}

const graphCases: Case[] = [];
for (let n = 1; n <= 3; n++) {
  // Exhaust every directed adjacency relation, including cycles, loops, and empty graphs.
  for (let mask = 0; mask < 2**(n*n); mask++) {
    const edges: number[][] = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (mask & 2**(a*n+b)) edges.push([a,b]);
    for (let source = 0; source < n; source++) for (let target = 0; target < n; target++) {
      const oracle = graphOracle(n, edges, source, target);
      graphCases.push({args:[n,edges,source,target],expected:{distance:oracle.distance,dfs:oracle.dfs}});
    }
  }
}
for (const args of [
  graph.example.args,
  [7,[[0,2],[0,1],[1,3],[3,4],[4,5],[2,5],[5,1]],0,5],
  [4,[[0,1],[0,1],[1,0],[1,2],[2,2]],0,3],
  [40,Array.from({length:39},(_,i)=>[i,i+1]),0,39],
] as [number, number[][], number, number][]) {
  const oracle = graphOracle(...args);
  graphCases.push({args,expected:{distance:oracle.distance,dfs:oracle.dfs}});
}

type GraphOutput = { bfs: {order:number[];distance:number[];parent:number[];path:number[]|null}; dfs: unknown };
function checkGraphResult(actual: GraphOutput, item: Case) {
  const [n,edges,source,target] = item.args as [number,number[][],number,number];
  const expected = item.expected as {distance:number[];dfs:unknown};
  expect(actual.bfs.distance,JSON.stringify(item.args)).toEqual(expected.distance);
  expect(actual.dfs,JSON.stringify(item.args)).toEqual(expected.dfs);
  expect(new Set(actual.bfs.order).size).toBe(actual.bfs.order.length);
  expect(actual.bfs.order.length).toBe(expected.distance.filter(value=>value !== -1).length);
  expect(actual.bfs.order.map(v=>actual.bfs.distance[v])).toEqual(actual.bfs.order.map(v=>actual.bfs.distance[v]).sort((a,b)=>a-b));
  expect(actual.bfs.parent).toHaveLength(n);
  for (let v = 0; v < n; v++) {
    const p = actual.bfs.parent[v];
    if (v === source || expected.distance[v] === -1) expect(p).toBe(-1);
    else {
      expect(edges.some(([a,b])=>a===p && b===v)).toBe(true);
      expect(actual.bfs.distance[p]+1).toBe(actual.bfs.distance[v]);
    }
  }
  if (expected.distance[target] === -1) expect(actual.bfs.path).toBeNull();
  else {
    const path = actual.bfs.path!;
    expect(path[0]).toBe(source);
    expect(path[path.length-1]).toBe(target);
    expect(path.length-1).toBe(expected.distance[target]);
    for (let i = 1; i < path.length; i++) expect(edges.some(([a,b])=>a===path[i-1] && b===path[i])).toBe(true);
  }
}

function rangeCase(values: number[]): Case {
  const current = values.slice(), operations: unknown[][] = [], expected: (number|null)[] = [];
  const queryEveryInterval = () => {
    for (let left = 0; left <= current.length; left++) for (let right = left; right <= current.length; right++) {
      operations.push(["min",left,right]);
      expected.push(left === right ? null : Math.min(...current.slice(left,right)));
    }
  };
  queryEveryInterval();
  for (let index = 0; index < values.length; index++) for (const replacement of [-5,6,0]) {
    operations.push(["set",index,replacement]); current[index] = replacement; expected.push(null);
    queryEveryInterval();
  }
  return {args:[values,operations],expected};
}
const rangeCases: Case[] = [];
for (let n = 0; n <= 4; n++) for (let encoding = 0; encoding < 3**n; encoding++) {
  let digits = encoding;
  const values = Array.from({length:n},()=> { const value = [-2,0,3][digits%3]; digits = Math.floor(digits/3); return value; });
  rangeCases.push(rangeCase(values));
}
rangeCases.push(rangeCase([8,3,6,2,7]),rangeCase([4,9,1,7,3,8,-6,5,2]),rangeCase([1.25,-0.5,6.75]));

function pythonResults(lesson: typeof graph, cases: Case[]): unknown[] {
  const script = [
    "import json,sys", "payload=json.load(sys.stdin)", "namespace={}", "exec(payload['code'],namespace)",
    "fn=namespace[payload['functionName']]", "print(json.dumps([fn(*case['args']) for case in payload['cases']]))",
  ].join("\n");
  const result = spawnSync("python3",["-c",script],{
    input:JSON.stringify({code:lesson.python,functionName:lesson.example.functionName,cases}),
    encoding:"utf8",timeout:20000,maxBuffer:8*1024*1024,
  });
  expect(result.status,result.stderr).toBe(0);
  return JSON.parse(result.stdout) as unknown[];
}

describe("graph and range patterns against independent small-case oracles",()=> {
  it(`checks JavaScript traversal reachability, shortest hops, parents and exact DFS on ${graphCases.length} cases`,()=> {
    const fn = runInNewContext(`${graph.javascript}\n${graph.example.functionName}`) as (...args:unknown[])=>GraphOutput;
    for (const item of graphCases) checkGraphResult(clean(fn(...structuredClone(item.args))) as GraphOutput,item);
  });
  it(`checks Python traversal against the same ${graphCases.length} independent oracle cases`,()=> {
    const actual = pythonResults(graph,graphCases);
    expect(actual).toHaveLength(graphCases.length);
    actual.forEach((value,index)=>checkGraphResult(value as GraphOutput,graphCases[index]));
  });
  it(`checks JavaScript range minima after increases and decreases for ${rangeCases.length} arrays`,()=> {
    const fn = runInNewContext(`${segment.javascript}\n${segment.example.functionName}`) as (...args:unknown[])=>unknown;
    for (const item of rangeCases) expect(clean(fn(...structuredClone(item.args))),JSON.stringify(item.args[0])).toEqual(item.expected);
  });
  it(`checks Python range minima after increases and decreases for ${rangeCases.length} arrays`,()=> {
    const actual = pythonResults(segment,rangeCases);
    expect(actual).toHaveLength(rangeCases.length);
    actual.forEach((value,index)=>expect(value,JSON.stringify(rangeCases[index].args[0])).toEqual(rangeCases[index].expected));
  });
});
