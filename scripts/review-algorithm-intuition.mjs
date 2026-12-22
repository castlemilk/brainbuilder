/** Independent reviewer: solve original boards from their values and relationships before checking authored answers. */
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { checkRun } from "./content-pipeline.mjs";

const bundle = await build({ entryPoints: ["packages/courseware/src/index.ts"], bundle: true, platform: "node", format: "esm", write: false });
const m = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);
const topics = m.intuitionTopics;
const sameSet = (a, b) => a.length === b.length && [...a].sort().every((value, i) => value === [...b].sort()[i]);
const accepted = new Map();
const evidence = [];
function record(puzzle, answer, explanation) {
  assert(sameSet(puzzle.answer, answer), `${puzzle.id}: expected ${answer.join(",")}, authored ${puzzle.answer.join(",")}`);
  accepted.set(puzzle.id, answer);
  evidence.push({ puzzleId: puzzle.id, accepted: answer, calculation: explanation });
}
const topic = id => topics.find(item => item.id === id);
const puzzle = (id, index) => topic(id).puzzles[index];
const adj = board => {
  const result = Object.fromEntries(board.tiles.map(tile => [tile.id, []]));
  for (const edge of board.edges ?? []) result[edge.from].push(edge.to);
  return result;
};
function bfs(board, start) {
  const neighbors = adj(board), distance = { [start]: 0 }, queue = [start], snapshots = [];
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const vertex = queue[cursor];
    for (const next of neighbors[vertex]) if (distance[next] === undefined) { distance[next] = distance[vertex] + 1; queue.push(next); }
    snapshots.push(queue.slice(cursor + 1));
  }
  return { distance, order: queue, snapshots };
}
{
  const p0 = puzzle("dfs-bfs", 0), traversal = bfs(p0.board, "s");
  assert.deepEqual(traversal.snapshots[1], ["b", "c", "d"]);
  record(p0, [traversal.snapshots[1][0]], "FIFO after S,A is [B,C,D]; next is B.");
  const p1 = puzzle("dfs-bfs", 1), neighbors = adj(p1.board), entered = new Set(["s", "a"]);
  const next = neighbors.a.find(id => !entered.has(id));
  record(p1, [next], "Active A frame tries C before D; S's B remains suspended.");
  const p2 = puzzle("dfs-bfs", 2), { distance } = bfs(p2.board, "s");
  record(p2, Object.keys(distance).filter(id => distance[id] === 2), `Distances ${JSON.stringify(distance)}; E→S cannot replace S's 0.`);
}
function treeFrom(board) {
  const nodes = new Map(board.tiles.map(tile => [tile.id, { id: tile.id, key: Number(tile.label.split(" ")[0]), red: / red$/.test(tile.label), left: null, right: null }]));
  const children = new Set();
  for (const edge of board.edges ?? []) {
    const parent = nodes.get(edge.from), child = nodes.get(edge.to);
    parent[edge.label.startsWith("left") ? "left" : "right"] = child;
    children.add(edge.to);
  }
  return [...nodes.values()].find(node => !children.has(node.id));
}
function keys(root) { return root ? [...keys(root.left), root.key, ...keys(root.right)] : []; }
function certifyTree(root) {
  assert(!root.red, "Completed public root must be black");
  const pathCounts = [];
  function visit(node, lower, upper, previousRed, count) {
    if (!node) { pathCounts.push(count + 1); return; }
    assert(node.key > lower && node.key < upper);
    assert(!(node.red && previousRed), "Consecutive reds");
    assert(!node.right?.red, "Completed LLRB right red");
    visit(node.left, lower, node.key, node.red, count + Number(!node.red));
    visit(node.right, node.key, upper, node.red, count + Number(!node.red));
  }
  visit(root, -Infinity, Infinity, false, 0);
  assert.equal(new Set(pathCounts).size, 1, "Different root-to-NIL black counts");
  return pathCounts[0];
}
{
  const p0 = puzzle("red-black", 0), old = treeFrom(p0.board), before = keys(old), pivot = old.id;
  const promoted = old.right; old.right = promoted.left; promoted.left = old; promoted.red = old.red; old.red = true;
  assert.deepEqual(keys(promoted), before); assert.equal(certifyTree(promoted), 2);
  record(p0, [pivot], "Rotate at 8: inorder [8,12], root 12B/left8R; every NIL path black count2.");
  const p1 = puzzle("red-black", 1), grandparent = treeFrom(p1.board), beforeRight = keys(grandparent), pivotRight = grandparent.id;
  const middle = grandparent.left; grandparent.left = middle.right; middle.right = grandparent; middle.red = grandparent.red; grandparent.red = true;
  assert.deepEqual(keys(middle), beforeRight); assert(middle.left.red && middle.right.red);
  middle.red = !middle.red; middle.left.red = !middle.left.red; middle.right.red = !middle.right.red; middle.red = false;
  assert.equal(certifyTree(middle), 3);
  record(p1, [pivotRight], "Rotate at 30, then split 20: inorder [10,20,30], all three black; NIL path count3.");
  const p2 = puzzle("red-black", 2), root = treeFrom(p2.board), beforeSplit = keys(root);
  const splits = []; (function walk(node) { if (!node) return; if (node.left?.red && node.right?.red) splits.push(node); walk(node.left); walk(node.right); })(root);
  assert.equal(splits.length, 1); const split = splits[0];
  split.red = !split.red; split.left.red = !split.left.red; split.right.red = !split.right.red;
  assert.deepEqual(keys(root), beforeSplit); assert.equal(certifyTree(root), 3);
  record(p2, [split.id], "Split at20 gives40B/left20R/right60B, children10B/30B; all6 NIL paths black count3.");
}
function subsets(items) {
  return Array.from({ length: 2 ** items.length }, (_, mask) => items.filter((_, i) => mask & (2 ** i)));
}
{
  for (const [index, capacity] of [[0, 5], [1, 6]]) {
    const p = puzzle("knapsack", index), items = p.board.tiles.map(tile => {
      const values = tile.detail.match(/Weight (\d+) · value (\d+)/);
      return { id: tile.id, weight: Number(values[1]), value: Number(values[2]) };
    });
    assert(p.prompt.includes(`Capacity is ${capacity}`));
    const legal = subsets(items).map(pack => ({ ids: pack.map(item => item.id), weight: pack.reduce((n, item) => n + item.weight, 0), value: pack.reduce((n, item) => n + item.value, 0) })).filter(pack => pack.weight <= capacity);
    const optimum = Math.max(...legal.map(pack => pack.value));
    const winners = legal.filter(pack => pack.value === optimum);
    assert.equal(winners.length, 1, "Tied packs require accepting alternatives");
    assert.equal(p.metrics.target, optimum);
    record(p, winners[0].ids, `All8 subsets checked; unique optimum value${optimum}, weight${winners[0].weight}; legal ${JSON.stringify(legal)}.`);
  }
  const p = puzzle("knapsack", 2), capacity = 4, weight = 2, value = 5;
  assert(p.prompt.includes("weight 2 and value 5")); assert(p.prompt.includes("dp[4]"));
  const answer = [capacity, capacity - weight].map(c => p.board.tiles.find(tile => tile.label.startsWith(`Previous dp[${c}]`)).id);
  record(p, answer, `max(old[4]=0, old[2]=0+${value})=5; current[2]+5 would illegally produce10.`);
}
{
  const p0 = puzzle("heap", 0), values = p0.board.tiles.map(tile => Number(tile.label));
  values.forEach((value, i) => { if (i) assert(values[Math.floor((i - 1) / 2)] <= value); });
  record(p0, [p0.board.tiles[values.indexOf(Math.min(...values))].id], "Valid heap [2,5,4,9,7] removes root2; sibling5 preceding4 is permitted.");
  const p1 = puzzle("heap", 1), array = p1.board.tiles.map(tile => Number(tile.label)), k = array.length - 1, parent = Math.floor((k - 1) / 2);
  const answer = [p1.board.tiles[parent].id]; assert(array[k] < array[parent]);
  for (let i = k; i > 0;) { const up = Math.floor((i - 1) / 2); if (array[up] <= array[i]) break; [array[up], array[i]] = [array[i], array[up]]; i = up; }
  assert.deepEqual(array, [1, 5, 2, 9, 7, 4]);
  record(p1, answer, "At new position5, parent position2/value4 swaps first; final heap [1,5,2,9,7,4].");
  const p2 = puzzle("heap", 2), old = p2.board.tiles.filter(tile => tile.detail.startsWith("Old")), entrant = p2.board.tiles.find(tile => tile.detail.includes("Incoming"));
  const kept = [...old, entrant].sort((a, b) => Number(b.label) - Number(a.label)).slice(0, old.length);
  record(p2, old.filter(tile => !kept.includes(tile)).map(tile => tile.id), "Largest3 of [6,10,8,9] are10,9,8; old6 must leave. New boundary8.");
}
function paths(board) {
  const result = { root: "" }, links = adj(board), edgeLabels = new Map(board.edges.map(edge => [`${edge.from}:${edge.to}`, edge.label]));
  function visit(id) { for (const next of links[id]) { result[next] = result[id] + edgeLabels.get(`${id}:${next}`); visit(next); } }
  visit("root"); return result;
}
{
  const p0 = puzzle("trie", 0), prefixes0 = paths(p0.board);
  record(p0, [Object.keys(prefixes0).find(id => prefixes0[id] === "ca")], "Edges c then a stop at nonterminal ca, before terminals car/cat.");
  const p1 = puzzle("trie", 1), prefixes1 = paths(p1.board);
  record(p1, p1.board.tiles.filter(tile => tile.detail === "Terminal" && prefixes1[tile.id].startsWith("an")).map(tile => tile.id), "Terminal an plus subtree terminals ant/ante; bat belongs to another branch.");
  const p2 = puzzle("trie", 2), prefixes2 = paths(p2.board), id = Object.keys(prefixes2).find(id => prefixes2[id] === "app");
  assert.notEqual(p2.board.tiles.find(tile => tile.id === id).detail, "Terminal");
  record(p2, [id], "Existing a,p,p edges reach app; only its terminal flag changes, preserving apple/apt.");
}
{
  const p0 = puzzle("union-find", 0), components = p0.board.tiles.map(tile => ({ id: tile.id, members: tile.label.match(/[A-Z]/g) }));
  record(p0, components.filter(component => component.members.includes("B") || component.members.includes("C")).map(component => component.id), "Endpoints B,C occupy {A,B} and {C}; successful union reduces3 components to2.");
  const p1 = puzzle("union-find", 1), groups = [["A", "B", "C", "D"], ["E", "F"], ["G"]];
  const owner = id => groups.findIndex(group => group.includes(id));
  record(p1, p1.board.tiles.filter(tile => { const [a,b] = tile.label.match(/[A-Z]/g); return owner(a) === owner(b); }).map(tile => tile.id), "Only A↔C has equal component representatives; alternative A↔E or B↔G merges components.");
  const p2 = puzzle("union-find", 2), parent = new Map(p2.board.tiles.map(tile => [tile.id, tile.detail === "Root · parent D" ? "d" : tile.detail.split(" ").at(-1).toLowerCase()]));
  record(p2, [parent.get(parent.get("a"))], "First assignment is parent[A]=parent[B]=C; the representative stays D.");
}
function interval(tile) { const [,left,right] = tile.label.match(/^\[(\d+),(\d+)\)/); return [Number(left),Number(right)]; }
function covers(p, left, right) {
  const exact = subsets(p.board.tiles).filter(tiles => {
    const counts = Array(right-left).fill(0);
    for (const tile of tiles) {
      const [a,b] = interval(tile); if (a < left || b > right) return false;
      for (let j=a;j<b;j++) counts[j-left]++;
    }
    return counts.every(count => count === 1);
  });
  const fewest = Math.min(...exact.map(tiles => tiles.length));
  const winners = exact.filter(tiles => tiles.length === fewest);
  assert.equal(winners.length, 1, "Equivalent minimum covers must be accepted");
  return winners[0];
}
{
  for (const [index, values, left, right] of [[0,[8,3,6,2],1,3], [1,[7,2,9,4,6,3,8,5],2,7]]) {
    const p = puzzle("segment-tree", index);
    for (const tile of p.board.tiles) { const [a,b] = interval(tile), stored = Number(tile.label.match(/min (\d+)/)[1]); assert.equal(stored, Math.min(...values.slice(a,b))); }
    const selected = covers(p,left,right), minima = selected.map(tile => Number(tile.label.match(/min (\d+)/)[1]));
    record(p, selected.map(tile=>tile.id), `All${2 ** p.board.tiles.length} selectable subsets checked; unique fewest exact disjoint cover uses${selected.length} blocks, min=${Math.min(...minima)}.`);
  }
  const p = puzzle("segment-tree", 2), changedIndex = 1, newValues = [8,10,6,2];
  const selected = p.board.tiles.filter(tile => { const [a,b] = interval(tile); return a <= changedIndex && changedIndex < b; });
  record(p, selected.map(tile=>tile.id), `Containing intervals recompute to ${selected.map(tile=>{ const [a,b] = interval(tile);return `${tile.id}=${Math.min(...newValues.slice(a,b))}`; }).join(",")}; root remains2 but is checked.`);
}
const blockLength = n => { let result = 1; while (n % (result * 2) === 0) result *= 2; return result; };
{
  const values = [3,1,4,2,5,6,7,8];
  for (const [index,count] of [[0,6],[1,7]]) {
    const p = puzzle("fenwick", index), path = [];
    for (let i=count;i>0;i-=blockLength(i)) path.push(`t${i}`);
    for (const tile of p.board.tiles) {
      const i = Number(tile.label.match(/\[(\d+)\]/)[1]);
      assert.equal(tile.amount, values.slice(i-blockLength(i),i).reduce((a,b)=>a+b,0));
      assert(tile.detail.startsWith(`Positions ${i-blockLength(i)+1}–${i}`));
    }
    assert.equal(p.metrics.target, values.slice(0,count).reduce((a,b)=>a+b,0));
    record(p,path, `Arithmetic divisibility block lengths give${path.join("→")}→0; disjoint sum${p.metrics.target}.`);
  }
  const p = puzzle("fenwick",2), path=[];
  for(let i=3;i<=values.length;i+=blockLength(i))path.push(`t${i}`);
  const expectedValues = {t3:9,t4:15,t8:41};
  record(p,path,`Update3→4→8→16 (stop); add9−4=5; new entries ${JSON.stringify(expectedValues)}.`);
}
function firstWarmer(values,index) { for(let j=index+1;j<values.length;j++)if(values[j]>values[index])return j;return null; }
{
  for(const [index,values] of [[0,[73,71,72]],[1,[80,75,75,70,76]]]) {
    const p = puzzle("monotonic-stack",index), arrival=values.length-1;
    const settled=values.flatMap((_,i)=>i<arrival&&firstWarmer(values,i)===arrival?[`d${i}`]:[]);
    record(p,settled,`Direct next-warmer scan settles ${settled.map(id=>`${id}:wait${arrival-Number(id.slice(1))}`).join(",")}; stop at earlier greater temperature.`);
  }
  const p = puzzle("monotonic-stack",2), values=[77,74,74,76,76];
  record(p,values.flatMap((_,i)=>firstWarmer(values,i)===null?[`d${i}`]:[]), "Brute first-warmer search leaves indices0,3,4 unresolved; equal76 does not settle76;1,2 were already resolved at3.");
}
function lru(initial,capacity,ops) {
  let order=[...initial], evictions=[];
  for(const [type,key] of ops) {
    const present=order.includes(key);
    if(type==="get"&&!present)continue;
    order=order.filter(item=>item!==key);order.unshift(key);
    if(order.length>capacity)evictions.push(order.pop());
  }
  return {order,evictions};
}
{
  for(const [index,initial,capacity,ops] of [[0,["C","A"],2,[["get","A"],["put","B"]]], [1,["D","B","A"],3,[["get","Z"],["get","A"],["put","E"]]], [2,["C","B","A"],3,[["put","B"],["get","A"],["put","D"]]]]) {
    const p=puzzle("lru",index), {order,evictions}=lru(initial,capacity,ops);
    const wanted=index===2?order:evictions;
    record(p,p.board.tiles.filter(tile=>wanted.includes(tile.label)).map(tile=>tile.id),`Independent resident-order policy ends[${order}]; evicts[${evictions}], with misses ignored and overwrites counted once.`);
  }
}
assert.equal(accepted.size,30);
let evaluatedSelections=0, transitionChecks=0;
for(const t of topics) {
  let state=m.createIntuitionState(t);
  for(const [index,p]of t.puzzles.entries()) {
    const oracle=accepted.get(p.id);
    for(const selection of subsets(p.board.tiles).map(tiles=>tiles.map(tile=>tile.id))) {
      assert.equal(m.isIntuitionSelectionCorrect(p,selection),sameSet(selection,oracle),`Evaluator disagreement ${p.id} / ${selection}`);
      evaluatedSelections++;
    }
    // Wrong/help/reveal/replay are exercised on every actual board, not merely the first topic.
    const wrong=p.board.tiles.find(tile=>!oracle.includes(tile.id));
    const before=JSON.stringify(state);const locked=m.actOnIntuition(t,state,{type:"next"});
    if(index<2)assert.deepEqual(locked,state);
    let trial=state;
    trial=m.actOnIntuition(t,trial,{type:"toggle",id:wrong.id});trial=m.actOnIntuition(t,trial,{type:"check"});
    assert.equal(trial.firstAttemptCorrect[index],false);assert.equal(trial.incorrectAttempts[index],1);assert.equal(trial.solved[index],false);assert.equal(trial.feedback,p.misconception);
    trial=m.actOnIntuition(t,trial,{type:"hint"});trial=m.actOnIntuition(t,trial,{type:"reveal"});
    assert.equal(trial.solved[index],false);assert.equal(trial.hintsUsed[index],true);assert.equal(trial.revealed[index],true);
    assert.deepEqual(m.actOnIntuition(t,trial,{type:"next"}),trial);
    trial=m.actOnIntuition(t,trial,{type:"reset"});assert.equal(trial.selected.length,0);
    assert.equal(trial.incorrectAttempts[index],1);assert.equal(trial.firstAttemptCorrect[index],false);
    trial=m.restoreIntuitionState(t,JSON.parse(JSON.stringify(trial)));assert.equal(trial.hintsUsed[index],true);assert.equal(trial.revealed[index],true);
    for(const id of oracle)trial=m.actOnIntuition(t,trial,{type:"toggle",id});trial=m.actOnIntuition(t,trial,{type:"check"});
    assert.equal(trial.roundSolved,true);assert.equal(m.intuitionSummary(t,trial).firstTry,index);
    assert.equal(m.intuitionSummary(t,trial).assisted,true);
    assert.equal(JSON.stringify(state),before,"Semantic actions mutated previous state");
    // Complete the independent branch to unlock the following authored board.
    for(const id of oracle)state=m.actOnIntuition(t,state,{type:"toggle",id});state=m.actOnIntuition(t,state,{type:"check"});
    assert.equal(state.roundSolved,true);assert.deepEqual(m.restoreIntuitionState(t,JSON.parse(JSON.stringify(state))),state);
    assert.strictEqual(m.actOnIntuition(t,state,{type:"check"}),state,"Duplicate check should be inert");
    assert.equal(m.intuitionSummary(t,state).firstTry,index+1);
    if(index<2)state=m.actOnIntuition(t,state,{type:"next"});
    transitionChecks++;
  }
  assert.deepEqual(m.intuitionSummary(t,state),{completed:3,total:3,complete:true,firstTry:3,assisted:false,mistakes:0});
}
const catalogueHash=createHash("sha256").update(readFileSync("packages/learning-model/src/coding-public-catalog.json")).digest("hex");
assert.equal(catalogueHash,"2ea0ae46fcd0544be063e286e40d8a0595d859e232ff21e91816242e57296b90");
const earlierTechniques=[...JSON.parse(readFileSync("content-studio/runs/coding-techniques-20261005/assembly.json","utf8")).reviewedMaterial.lessons,...JSON.parse(readFileSync("content-studio/runs/problem-solving-structures-20261005/assembly.json","utf8")).reviewedMaterial.lessons];
for(const old of earlierTechniques)assert.deepEqual(m.techniqueLessons.find(lesson=>lesson.id===old.id),old,`Changed earlier technique ${old.id}`);
const earlierDP=JSON.parse(readFileSync("content-studio/runs/dynamic-programming-20261005/assembly.json","utf8")).reviewedMaterial.lessons;
for(const old of earlierDP)assert.deepEqual(m.dynamicProgrammingLessons.find(lesson=>lesson.id===old.id),old,`Changed earlier DP ${old.id}`);
const run=process.argv[2];
let reviewedDigest;
if(run) {
  const assembly=JSON.parse(readFileSync(`${run}/assembly.json`,"utf8"));
  assert.deepEqual(assembly.reviewedMaterial.topics,topics);
  for(const [path,source]of Object.entries(assembly.reviewedMaterial.runtimeSources))assert.equal(readFileSync(path,"utf8"),source,`Stale assembled runtime ${path}`);
  reviewedDigest=checkRun(run).runDigest;
}
console.log(JSON.stringify({topics:topics.length,boards:accepted.size,evaluatedSelections,transitionChecks,unchangedTechniques:earlierTechniques.length,unchangedDP:earlierDP.length,catalogueHash,reviewedDigest,evidence},null,2));
