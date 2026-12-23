/** Worked answers in TypeScript. Every one is type-checked and run against the examples by `scripts/check-answers.mjs`. */
export const typescript = String.raw`
# pair-indices
function twoSum(values: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let j = 0; j < values.length; j++) {
    const i = seen.get(target - values[j]);
    if (i !== undefined) return [i, j];
    if (!seen.has(values[j])) seen.set(values[j], j);
  }
  return [];
}

# merge-runs
function mergeSortedArrays(left: number[], right: number[]): number[] {
  const out: number[] = [];
  let i = 0, j = 0;
  while (i < left.length || j < right.length) {
    if (j === right.length || (i < left.length && left[i] <= right[j])) out.push(left[i++]);
    else out.push(right[j++]);
  }
  return out;
}

# deduplicate-run
function deduplicateRun(values: number[]): number[] {
  const out: number[] = [];
  for (const value of values) {
    if (out.at(-1) !== value) out.push(value);
  }
  return out;
}

# rotate-array
function reverse(list: number[], from: number, to: number): void {
  while (from < to) {
    [list[from], list[to]] = [list[to], list[from]];
    from++;
    to--;
  }
}

function rotateArray(values: number[], steps: number): number[] {
  const n = values.length;
  if (n === 0) return values;
  const k = steps % n;
  reverse(values, 0, n - 1);
  reverse(values, 0, k - 1);
  reverse(values, k, n - 1);
  return values;
}

# maximum-subarray
function maximumSubarray(values: number[]): number {
  if (values.length === 0) return 0;
  let ending = values[0], best = values[0];
  for (let i = 1; i < values.length; i++) {
    ending = Math.max(values[i], ending + values[i]);
    best = Math.max(best, ending);
  }
  return best;
}

# products-without-self
function productsWithoutSelf(values: number[]): number[] {
  const out = new Array<number>(values.length).fill(1);
  let before = 1, after = 1;
  for (let i = 0; i < values.length; i++) {
    out[i] = before;
    before *= values[i];
  }
  for (let i = values.length - 1; i >= 0; i--) {
    out[i] *= after;
    after *= values[i];
  }
  return out;
}

# consecutive-span
function consecutiveSpan(values: number[]): number {
  const have = new Set<number>(values);
  let best = 0;
  for (const start of have) {
    if (have.has(start - 1)) continue;
    let end = start;
    while (have.has(end)) end++;
    best = Math.max(best, end - start);
  }
  return best;
}

# clean-palindrome
function cleanPalindrome(text: string): boolean {
  const clean: string = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  let a = 0, b = clean.length - 1;
  while (a < b) {
    if (clean[a++] !== clean[b--]) return false;
  }
  return true;
}

# first-unique
function firstUnique(text: string): number {
  const count = new Map<string, number>();
  for (const letter of text) count.set(letter, (count.get(letter) ?? 0) + 1);
  for (let i = 0; i < text.length; i++) {
    if (count.get(text[i]) === 1) return i;
  }
  return -1;
}

# distinct-window
function distinctWindow(text: string): number {
  const last = new Map<string, number>();
  let left = 0, best = 0;
  for (let right = 0; right < text.length; right++) {
    const at = last.get(text[right]);
    if (at !== undefined) left = Math.max(left, at + 1);
    last.set(text[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}

# run-encoding
type Run = [letter: string, count: number];

function runEncoding(text: string): Run[] {
  const out: Run[] = [];
  for (const letter of text) {
    const last = out.at(-1);
    if (last && last[0] === letter) last[1]++;
    else out.push([letter, 1]);
  }
  return out;
}

# anagram-groups
function anagramGroups(words: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const word of words) {
    const key = [...word].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(word);
  }
  return [...groups.values()];
}

# balanced-brackets
function balancedBrackets(text: string): boolean {
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const open: string[] = [];
  for (const one of text) {
    if (!(one in pairs)) open.push(one);
    else if (open.pop() !== pairs[one]) return false;
  }
  return open.length === 0;
}

# warmer-days
function warmerDays(readings: number[]): number[] {
  const out = new Array<number>(readings.length).fill(0);
  const waiting: number[] = [];
  for (let day = 0; day < readings.length; day++) {
    while (waiting.length > 0 && readings[day] > readings[waiting.at(-1)!]) {
      const cold = waiting.pop()!;
      out[cold] = day - cold;
    }
    waiting.push(day);
  }
  return out;
}

# queue-from-stacks
+Op

function queueFromStacks(operations: Op[]): (number | null)[] {
  const incoming: number[] = [], outgoing: number[] = [];
  const out: (number | null)[] = [];
  for (const [name, value] of operations) {
    if (name === "enqueue") {
      incoming.push(value);
      out.push(null);
      continue;
    }
    if (outgoing.length === 0) {
      while (incoming.length > 0) outgoing.push(incoming.pop()!);
    }
    out.push((name === "peek" ? outgoing.at(-1) : outgoing.pop()) ?? null);
  }
  return out;
}

# minimum-stack
+Op

function minimumStack(operations: Op[]): (number | null)[] {
  const values: number[] = [], least: number[] = [];
  const out: (number | null)[] = [];
  for (const [name, value] of operations) {
    if (name === "push") {
      least.push(Math.min(value, least.at(-1) ?? value));
      values.push(value);
      out.push(null);
    } else if (name === "min") {
      out.push(least.at(-1) ?? null);
    } else if (name === "top") {
      out.push(values.at(-1) ?? null);
    } else {
      least.pop();
      out.push(values.pop() ?? null);
    }
  }
  return out;
}

# reverse-links
+Links

function reverseLinks(list: Links): Links {
  let previous: number | null = null, current = list.head;
  while (current !== null) {
    const after: number | null = list.next[current];
    list.next[current] = previous;
    previous = current;
    current = after;
  }
  list.head = previous;
  return list;
}

# middle-link
+Links

function middleLink(list: Links): number | null {
  let slow = list.head, fast = list.head;
  while (fast !== null && list.next[fast] !== null) {
    slow = list.next[slow!];
    fast = list.next[list.next[fast]!];
  }
  return slow;
}

# cycle-entry
+Links

function cycleEntry(list: Links): number | null {
  let slow = list.head, fast = list.head;
  while (fast !== null && list.next[fast] !== null) {
    slow = list.next[slow!];
    fast = list.next[list.next[fast]!];
    if (slow === fast) {
      let entry = list.head;
      while (entry !== slow) {
        entry = list.next[entry!];
        slow = list.next[slow!];
      }
      return entry;
    }
  }
  return null;
}

# tree-orders
+Node

function treeOrders(root: Node | null): Record<string, number[]> {
  const preorder: number[] = [], inorder: number[] = [], postorder: number[] = [];
  function visit(node: Node | null): void {
    if (node === null) return;
    preorder.push(node.value);
    visit(node.left);
    inorder.push(node.value);
    visit(node.right);
    postorder.push(node.value);
  }
  visit(root);
  return { preorder, inorder, postorder };
}

# tree-height
+Node

function treeHeight(root: Node | null): number {
  if (root === null) return 0;
  return 1 + Math.max(treeHeight(root.left), treeHeight(root.right));
}

# mirror-tree
+Node

function mirrorTree(root: Node | null): Node | null {
  if (root === null) return null;
  return { value: root.value, left: mirrorTree(root.right), right: mirrorTree(root.left) };
}

# validate-search-tree
+Node

function fits(node: Node | null, low: number, high: number): boolean {
  if (node === null) return true;
  if (node.value <= low || node.value >= high) return false;
  return fits(node.left, low, node.value) && fits(node.right, node.value, high);
}

function validateSearchTree(root: Node | null): boolean {
  return fits(root, -Infinity, Infinity);
}

# closest-search-value
+Node

function closestSearchValue(root: Node | null, target: number): number | null {
  if (root === null) return null;
  let best = root.value;
  let node: Node | null = root;
  while (node !== null) {
    const gap = Math.abs(node.value - target), least = Math.abs(best - target);
    if (gap < least || (gap === least && node.value < best)) best = node.value;
    if (node.value === target) break;
    node = target < node.value ? node.left : node.right;
  }
  return best;
}

# insert-search-value
+Node

function insertSearchValue(root: Node | null, value: number): Node {
  if (root === null) return { value, left: null, right: null };
  if (value < root.value) root.left = insertSearchValue(root.left, value);
  else if (value > root.value) root.right = insertSearchValue(root.right, value);
  return root;
}

# left-rotation
+Node

function leftRotation(root: Node | null): Node | null {
  if (root === null || root.right === null) return root;
  const pivot = root.right;
  root.right = pivot.left;
  pivot.left = root;
  return pivot;
}

# kth-largest
function push(heap: number[], value: number): void {
  heap.push(value);
  let i = heap.length - 1;
  while (i > 0) {
    const up = (i - 1) >> 1;
    if (heap[up] <= heap[i]) break;
    [heap[up], heap[i]] = [heap[i], heap[up]];
    i = up;
  }
}

function dropSmallest(heap: number[]): void {
  heap[0] = heap.pop()!;
  let i = 0;
  while (true) {
    let least = i;
    for (const down of [2 * i + 1, 2 * i + 2]) {
      if (down < heap.length && heap[down] < heap[least]) least = down;
    }
    if (least === i) return;
    [heap[i], heap[least]] = [heap[least], heap[i]];
    i = least;
  }
}

function kthLargest(values: number[], k: number): number {
  const heap: number[] = [];
  for (const value of values) {
    push(heap, value);
    if (heap.length > k) dropSmallest(heap);
  }
  return heap[0];
}

# merge-streams
function mergeTwo(a: number[], b: number[]): number[] {
  const out: number[] = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (j === b.length || (i < a.length && a[i] <= b[j])) out.push(a[i++]);
    else out.push(b[j++]);
  }
  return out;
}

function mergeStreams(streams: number[][]): number[] {
  let round = streams;
  while (round.length > 1) {
    const next: number[][] = [];
    for (let i = 0; i < round.length; i += 2) next.push(mergeTwo(round[i], round[i + 1] ?? []));
    round = next;
  }
  return round[0] ?? [];
}

# hop-distances
function hopDistances(numNodes: number, edges: number[][], source: number): number[] {
  const next: number[][] = Array.from({ length: numNodes }, () => []);
  for (const [from, to] of edges) next[from].push(to);
  const distances = new Array<number>(numNodes).fill(-1);
  distances[source] = 0;
  const queue: number[] = [source];
  while (queue.length > 0) {
    const here = queue.shift()!;
    for (const there of next[here]) {
      if (distances[there] !== -1) continue;
      distances[there] = distances[here] + 1;
      queue.push(there);
    }
  }
  return distances;
}

# depth-first-order
function depthFirstOrder(numNodes: number, edges: number[][], source: number): number[] {
  const next: number[][] = Array.from({ length: numNodes }, () => []);
  for (const [from, to] of edges) next[from].push(to);
  const seen = new Set<number>();
  function visit(here: number): void {
    if (seen.has(here)) return;
    seen.add(here);
    for (const there of next[here]) visit(there);
  }
  visit(source);
  return [...seen];
}

# count-islands
function countIslands(grid: number[][]): number {
  function sink(row: number, col: number): void {
    if (!grid[row]?.[col]) return;
    grid[row][col] = 0;
    sink(row - 1, col);
    sink(row + 1, col);
    sink(row, col - 1);
    sink(row, col + 1);
  }
  let count = 0;
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      if (grid[row][col] === 0) continue;
      count++;
      sink(row, col);
    }
  }
  return count;
}

# weighted-distances
type Road = { to: number; length: number };

function shortestDistances(numNodes: number, edges: number[][], source: number): number[] {
  const roads: Road[][] = Array.from({ length: numNodes }, () => []);
  for (const [from, to, length] of edges) roads[from].push({ to, length });
  const distances = new Array<number>(numNodes).fill(Infinity);
  distances[source] = 0;
  const waiting = new Set<number>([source]);
  while (waiting.size > 0) {
    let here = -1;
    for (const one of waiting) {
      if (here === -1 || distances[one] < distances[here]) here = one;
    }
    waiting.delete(here);
    for (const { to, length } of roads[here]) {
      if (distances[here] + length >= distances[to]) continue;
      distances[to] = distances[here] + length;
      waiting.add(to);
    }
  }
  return distances.map((far) => (far === Infinity ? -1 : far));
}

# dependency-order
function topoOrder(numNodes: number, edges: number[][]): number[] {
  const next: number[][] = Array.from({ length: numNodes }, () => []);
  const waiting = new Array<number>(numNodes).fill(0);
  for (const [before, after] of edges) {
    next[before].push(after);
    waiting[after]++;
  }
  const order: number[] = [];
  for (let i = 0; i < numNodes; i++) {
    if (waiting[i] === 0) order.push(i);
  }
  for (const here of order) {
    for (const there of next[here]) {
      waiting[there]--;
      if (waiting[there] === 0) order.push(there);
    }
  }
  return order.length === numNodes ? order : [];
}

# linear-lookup
function linearLookup(values: number[], target: number): number {
  for (let i = 0; i < values.length; i++) {
    if (values[i] === target) return i;
  }
  return -1;
}

# binary-first
function binaryFirst(values: number[], target: number): number {
  let low = 0, high = values.length;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (values[mid] >= target) high = mid;
    else low = mid + 1;
  }
  return values[low] === target ? low : -1;
}

# jump-lookup
function jumpLookup(values: number[], target: number): number {
  const n = values.length;
  if (n === 0) return -1;
  const width = Math.floor(Math.sqrt(n));
  let start = 0;
  while (start + width < n && values[start + width - 1] < target) start += width;
  for (let i = start; i < n && values[i] <= target; i++) {
    if (values[i] === target) return i;
  }
  return -1;
}

# rotated-lookup
function rotatedLookup(values: number[], target: number): number {
  let low = 0, high = values.length - 1;
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (values[mid] === target) return mid;
    if (values[low] <= values[mid]) {
      if (values[low] <= target && target < values[mid]) high = mid - 1;
      else low = mid + 1;
    } else {
      if (values[mid] < target && target <= values[high]) low = mid + 1;
      else high = mid - 1;
    }
  }
  return -1;
}

# bubble-sort
function bubbleSort(values: number[]): number[] {
  for (let end = values.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (values[i] <= values[i + 1]) continue;
      [values[i], values[i + 1]] = [values[i + 1], values[i]];
      swapped = true;
    }
    if (!swapped) break;
  }
  return values;
}

# merge-sort
function mergeSort(values: number[]): number[] {
  if (values.length < 2) return values;
  const mid = Math.floor(values.length / 2);
  const left = mergeSort(values.slice(0, mid)), right = mergeSort(values.slice(mid));
  const out: number[] = [];
  let i = 0, j = 0;
  while (i < left.length || j < right.length) {
    if (j === right.length || (i < left.length && left[i] <= right[j])) out.push(left[i++]);
    else out.push(right[j++]);
  }
  return out;
}

# quick-sort
function sortPart(list: number[], low: number, high: number): void {
  if (low >= high) return;
  const pivot = list[low + Math.floor((high - low) / 2)];
  let i = low, j = high;
  while (i <= j) {
    while (list[i] < pivot) i++;
    while (list[j] > pivot) j--;
    if (i > j) break;
    [list[i], list[j]] = [list[j], list[i]];
    i++;
    j--;
  }
  sortPart(list, low, j);
  sortPart(list, i, high);
}

function quickSort(values: number[]): number[] {
  sortPart(values, 0, values.length - 1);
  return values;
}

# target-subsets
function subsetsWithSum(nums: number[], target: number): number[][] {
  const out: number[][] = [], picks: number[] = [];
  function visit(i: number, left: number): void {
    if (left === 0) {
      out.push([...picks]);
      return;
    }
    if (left < 0 || i === nums.length) return;
    picks.push(nums[i]);
    visit(i + 1, left - nums[i]);
    picks.pop();
    visit(i + 1, left);
  }
  visit(0, target);
  return out;
}

# unique-permutations
function uniquePermutations(values: number[]): number[][] {
  values.sort((a, b) => a - b);
  const used = new Array<boolean>(values.length).fill(false);
  const path: number[] = [], out: number[][] = [];
  function visit(): void {
    if (path.length === values.length) {
      out.push([...path]);
      return;
    }
    for (let i = 0; i < values.length; i++) {
      if (used[i] || (i > 0 && values[i] === values[i - 1] && !used[i - 1])) continue;
      used[i] = true;
      path.push(values[i]);
      visit();
      path.pop();
      used[i] = false;
    }
  }
  visit();
  return out;
}

# queen-placements
function safe(path: number[], col: number): boolean {
  for (let row = 0; row < path.length; row++) {
    const gap = Math.abs(path[row] - col);
    if (gap === 0 || gap === path.length - row) return false;
  }
  return true;
}

function queenPlacements(size: number): number[][] {
  const path: number[] = [], out: number[][] = [];
  function place(): void {
    if (path.length === size) {
      out.push([...path]);
      return;
    }
    for (let col = 0; col < size; col++) {
      if (!safe(path, col)) continue;
      path.push(col);
      place();
      path.pop();
    }
  }
  place();
  return out;
}

# fibonacci-value
function fibonacciValue(n: number): number {
  let previous = 0, current = 1;
  for (let i = 0; i < n; i++) {
    [previous, current] = [current, previous + current];
  }
  return previous;
}

# zero-one-knapsack
function knapsack(weights: number[], values: number[], capacity: number): number {
  const best = new Array<number>(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    for (let room = capacity; room >= weights[i]; room--) {
      best[room] = Math.max(best[room], best[room - weights[i]] + values[i]);
    }
  }
  return best[capacity];
}

# common-subsequence
function commonSubsequence(a: string, b: string): number {
  const best: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) best[i][j] = best[i - 1][j - 1] + 1;
      else best[i][j] = Math.max(best[i - 1][j], best[i][j - 1]);
    }
  }
  return best[a.length][b.length];
}

# fewest-coins
function coinChangeMin(coins: number[], amount: number): number {
  const fewest = new Array<number>(amount + 1).fill(Infinity);
  fewest[0] = 0;
  for (let total = 1; total <= amount; total++) {
    for (const coin of coins) {
      if (coin <= total) fewest[total] = Math.min(fewest[total], fewest[total - coin] + 1);
    }
  }
  return fewest[amount] === Infinity ? -1 : fewest[amount];
}

# edit-distance
function editDistance(a: string, b: string): number {
  const steps: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) {
    for (let j = 0; j <= b.length; j++) {
      if (i === 0 || j === 0) steps[i][j] = i + j;
      else if (a[i - 1] === b[j - 1]) steps[i][j] = steps[i - 1][j - 1];
      else steps[i][j] = 1 + Math.min(steps[i - 1][j - 1], steps[i - 1][j], steps[i][j - 1]);
    }
  }
  return steps[a.length][b.length];
}

# obstacle-paths
function obstaclePaths(grid: number[][]): number {
  if (grid.length === 0 || grid[0].length === 0) return 0;
  const ways = new Array<number>(grid[0].length).fill(0);
  ways[0] = 1;
  for (const row of grid) {
    for (let col = 0; col < row.length; col++) {
      if (row[col] === 1) ways[col] = 0;
      else if (col > 0) ways[col] += ways[col - 1];
    }
  }
  return ways[ways.length - 1];
}

# word-segmentation
function wordSegmentation(text: string, words: string[]): boolean {
  const reach = new Array<boolean>(text.length + 1).fill(false);
  reach[0] = true;
  for (let i = 0; i < text.length; i++) {
    if (!reach[i]) continue;
    for (const word of words) {
      if (text.startsWith(word, i)) reach[i + word.length] = true;
    }
  }
  return reach[text.length];
}

# meeting-schedule
type Meeting = { start: number; end: number };

function maxMeetings(start: number[], end: number[]): number {
  const meetings: Meeting[] = start.map((one, i) => ({ start: one, end: end[i] }));
  meetings.sort((a, b) => a.end - b.end || a.start - b.start);
  let count = 0, last = -Infinity;
  for (const meeting of meetings) {
    if (meeting.start < last) continue;
    count++;
    last = meeting.end;
  }
  return count;
}

# jump-reachability
function jumpReachability(jumps: number[]): boolean {
  let farthest = 0;
  for (let i = 0; i < jumps.length; i++) {
    if (i > farthest) return false;
    farthest = Math.max(farthest, i + jumps[i]);
  }
  return jumps.length > 0;
}

# prefix-suggestions
class Letter {
  ends = false;
  next = new Map<string, Letter>();
}

function prefixSuggestions(words: string[], prefix: string, limit: number): string[] {
  const root = new Letter();
  for (const word of words) {
    let node = root;
    for (const letter of word) {
      if (!node.next.has(letter)) node.next.set(letter, new Letter());
      node = node.next.get(letter)!;
    }
    node.ends = true;
  }
  const out: string[] = [];
  function collect(node: Letter, text: string): void {
    if (out.length >= limit) return;
    if (node.ends) out.push(text);
    for (const letter of [...node.next.keys()].sort()) collect(node.next.get(letter)!, text + letter);
  }
  let node: Letter | undefined = root;
  for (const letter of prefix) node = node?.next.get(letter);
  if (node) collect(node, prefix);
  return out;
}

# connected-components
function find(parent: number[], one: number): number {
  while (parent[one] !== one) {
    parent[one] = parent[parent[one]];
    one = parent[one];
  }
  return one;
}

function countComponents(n: number, edges: number[][]): number {
  const parent: number[] = Array.from({ length: n }, (_, i) => i);
  let count = n;
  for (const [from, to] of edges) {
    const a = find(parent, from), b = find(parent, to);
    if (a === b) continue;
    parent[b] = a;
    count--;
  }
  return count;
}

# first-redundant-edge
function find(parent: number[], one: number): number {
  while (parent[one] !== one) {
    parent[one] = parent[parent[one]];
    one = parent[one];
  }
  return one;
}

function firstRedundantEdge(n: number, edges: number[][]): number[] {
  const parent: number[] = Array.from({ length: n }, (_, i) => i);
  for (const edge of edges) {
    const a = find(parent, edge[0]), b = find(parent, edge[1]);
    if (a === b) return edge;
    parent[b] = a;
  }
  return [];
}

# least-recent-cache
+Op

function leastRecentCache(capacity: number, operations: Op[]): (number | null)[] {
  const cache = new Map<number, number>();
  const out: (number | null)[] = [];
  for (const [name, key, value] of operations) {
    const held = cache.get(key);
    cache.delete(key);
    if (name === "get") {
      if (held !== undefined) cache.set(key, held);
      out.push(held ?? -1);
      continue;
    }
    cache.set(key, value);
    if (cache.size > capacity) {
      const [oldest] = cache.keys();
      cache.delete(oldest);
    }
    out.push(null);
  }
  return out;
}

# mutable-range-sums
+Op

function add(tree: number[], index: number, change: number): void {
  for (let i = index + 1; i < tree.length; i += i & -i) tree[i] += change;
}

function before(tree: number[], end: number): number {
  let total = 0;
  for (let i = end; i > 0; i -= i & -i) total += tree[i];
  return total;
}

function mutableRangeSums(values: number[], operations: Op[]): (number | null)[] {
  const tree = new Array<number>(values.length + 1).fill(0);
  values.forEach((value, i) => add(tree, i, value));
  const out: (number | null)[] = [];
  for (const [name, a, b] of operations) {
    if (name === "set") {
      add(tree, a, b - values[a]);
      values[a] = b;
      out.push(null);
    } else {
      out.push(before(tree, b + 1) - before(tree, a));
    }
  }
  return out;
}

# search-path
+Node

function insert(node: Node | null, value: number): Node {
  if (node === null) return { value, left: null, right: null };
  if (value < node.value) node.left = insert(node.left, value);
  else if (value > node.value) node.right = insert(node.right, value);
  return node;
}

function searchPath(values: number[], target: number): number[] {
  let root: Node | null = null;
  for (const value of values) root = insert(root, value);
  const out: number[] = [];
  let node: Node | null = root;
  while (node !== null) {
    out.push(node.value);
    if (node.value === target) break;
    node = target < node.value ? node.left : node.right;
  }
  return out;
}
`;
