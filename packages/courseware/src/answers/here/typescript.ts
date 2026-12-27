/** Worked answers in TypeScript for the problems the page checks itself. */
export const typescript = String.raw`
# stretch-totals
function countStretches(values: number[], target: number): number {
  const seen = new Map<number, number>([[0, 1]]);
  let total = 0, count = 0;
  for (const value of values) {
    total += value;
    count += seen.get(total - target) ?? 0;
    seen.set(total, (seen.get(total) ?? 0) + 1);
  }
  return count;
}

# three-that-cancel
function threeThatCancel(values: number[]): number[][] {
  const list = [...values].sort((a, b) => a - b), out: number[][] = [];
  for (let i = 0; i < list.length - 2 && list[i] <= 0; i++) {
    if (i > 0 && list[i] === list[i - 1]) continue;
    let left = i + 1, right = list.length - 1;
    while (left < right) {
      const sum = list[i] + list[left] + list[right];
      if (sum < 0) left++;
      else if (sum > 0) right--;
      else {
        out.push([list[i], list[left], list[right]]);
        left++;
        right--;
        while (left < right && list[left] === list[left - 1]) left++;
      }
    }
  }
  return out;
}

# widest-tank
function biggestTank(heights: number[]): number {
  let left = 0, right = heights.length - 1, best = 0;
  while (left < right) {
    const deep = Math.min(heights[left], heights[right]);
    best = Math.max(best, deep * (right - left));
    if (heights[left] < heights[right]) left++;
    else right--;
  }
  return best;
}

# zeroes-last
function zeroesLast(values: number[]): number[] {
  const list = [...values];
  let write = 0;
  for (let read = 0; read < list.length; read++) {
    if (list[read] !== 0) {
      [list[write], list[read]] = [list[read], list[write]];
      write++;
    }
  }
  return list;
}

# best-days
function bestDays(takings: number[], days: number): number {
  let total = 0;
  for (let i = 0; i < days; i++) total += takings[i];
  let best = total;
  for (let i = days; i < takings.length; i++) {
    total += takings[i] - takings[i - days];
    best = Math.max(best, total);
  }
  return best;
}

# shortest-enough
function shortestEnough(values: number[], target: number): number {
  let left = 0, total = 0, best = Infinity;
  for (let right = 0; right < values.length; right++) {
    total += values[right];
    while (total >= target) {
      best = Math.min(best, right - left + 1);
      total -= values[left];
      left++;
    }
  }
  return best === Infinity ? 0 : best;
}

# all-one-letter
function longestAfterChanges(text: string, changes: number): number {
  const count = new Map<string, number>();
  let left = 0, best = 0;
  for (let right = 0; right < text.length; right++) {
    count.set(text[right], (count.get(text[right]) ?? 0) + 1);
    while (right - left + 1 - Math.max(...count.values()) > changes) {
      count.set(text[left], count.get(text[left])! - 1);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}

# smallest-cover
function smallestCover(text: string, wanted: string): string {
  const need = new Map<string, number>();
  for (const letter of wanted) need.set(letter, (need.get(letter) ?? 0) + 1);
  let missing = wanted.length, left = 0, from = 0, size = Infinity;
  for (let right = 0; right < text.length; right++) {
    const letter = text[right];
    if ((need.get(letter) ?? 0) > 0) missing--;
    need.set(letter, (need.get(letter) ?? 0) - 1);
    while (missing === 0) {
      if (right - left + 1 < size) {
        size = right - left + 1;
        from = left;
      }
      need.set(text[left], need.get(text[left])! + 1);
      if (need.get(text[left])! > 0) missing++;
      left++;
    }
  }
  return size === Infinity ? "" : text.slice(from, from + size);
}

# backwards-sums
function workOut(tokens: string[]): number {
  const pile: number[] = [];
  for (const token of tokens) {
    if (!["+", "-", "*", "/"].includes(token)) {
      pile.push(Number(token));
      continue;
    }
    const right = pile.pop()!, left = pile.pop()!;
    if (token === "+") pile.push(left + right);
    else if (token === "-") pile.push(left - right);
    else if (token === "*") pile.push(left * right);
    else pile.push(Math.trunc(left / right));
  }
  return pile[0];
}

# biggest-poster
function biggestPoster(heights: number[]): number {
  const waiting: number[] = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const height = i === heights.length ? 0 : heights[i];
    while (waiting.length > 0 && heights[waiting.at(-1)!] >= height) {
      const tall = heights[waiting.pop()!];
      const left = waiting.length > 0 ? waiting.at(-1)! : -1;
      best = Math.max(best, tall * (i - left - 1));
    }
    waiting.push(i);
  }
  return best;
}

# smallest-boat
function smallestBoat(parcels: number[], days: number): number {
  function daysFor(limit: number): number {
    let used = 1, load = 0;
    for (const parcel of parcels) {
      if (load + parcel > limit) {
        used++;
        load = 0;
      }
      load += parcel;
    }
    return used;
  }
  let low = 0, high = 0;
  for (const parcel of parcels) {
    low = Math.max(low, parcel);
    high += parcel;
  }
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (daysFor(mid) <= days) high = mid;
    else low = mid + 1;
  }
  return low;
}

# join-bookings
function joinBookings(bookings: number[][]): number[][] {
  const inOrder = [...bookings].sort((a, b) => a[0] - b[0]), out: number[][] = [];
  for (const [start, end] of inOrder) {
    const last = out.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}

# rooms-needed
function roomsNeeded(meetings: number[][]): number {
  const starts = meetings.map((one) => one[0]).sort((a, b) => a - b);
  const ends = meetings.map((one) => one[1]).sort((a, b) => a - b);
  let ended = 0, most = 0;
  for (let i = 0; i < starts.length; i++) {
    while (ends[ended] <= starts[i]) ended++;
    most = Math.max(most, i + 1 - ended);
  }
  return most;
}

# drop-from-end
type Node = { value: number; next: Node | null };

function dropFromEnd(first: Node | null, place: number): Node | null {
  const start: Node = { value: 0, next: first };
  let front = start, back = start;
  for (let i = 0; i < place; i++) front = front.next!;
  while (front.next !== null) {
    front = front.next;
    back = back.next!;
  }
  back.next = back.next!.next;
  return start.next;
}

# longest-way
+Node

function longestWay(root: Node | null): number {
  let best = 0;
  function deep(node: Node | null): number {
    if (node === null) return 0;
    const left = deep(node.left), right = deep(node.right);
    best = Math.max(best, left + right);
    return 1 + Math.max(left, right);
  }
  deep(root);
  return best;
}

# shared-boss
+Node

function find(node: Node | null, first: number, second: number): Node | null {
  if (node === null || node.value === first || node.value === second) return node;
  const left = find(node.left, first, second), right = find(node.right, first, second);
  if (left !== null && right !== null) return node;
  return left !== null ? left : right;
}

function sharedBoss(root: Node | null, first: number, second: number): number {
  return find(root, first, second)!.value;
}

# tree-rows
+Node

function treeRows(root: Node | null): number[][] {
  const rows: number[][] = [];
  let waiting: Node[] = root === null ? [] : [root];
  while (waiting.length > 0) {
    const row: number[] = [], next: Node[] = [];
    for (const node of waiting) {
      row.push(node.value);
      if (node.left !== null) next.push(node.left);
      if (node.right !== null) next.push(node.right);
    }
    rows.push(row);
    waiting = next;
  }
  return rows;
}

# most-common
type Entry = { value: number; count: number };

function worse(a: Entry, b: Entry): boolean {
  return a.count !== b.count ? a.count < b.count : a.value > b.value;
}

function push(heap: Entry[], entry: Entry): void {
  heap.push(entry);
  let i = heap.length - 1;
  while (i > 0) {
    const up = (i - 1) >> 1;
    if (!worse(heap[i], heap[up])) break;
    [heap[up], heap[i]] = [heap[i], heap[up]];
    i = up;
  }
}

function pop(heap: Entry[]): Entry {
  const top = heap[0], last = heap.pop()!;
  if (heap.length === 0) return top;
  heap[0] = last;
  let i = 0;
  while (true) {
    let worst = i;
    for (const down of [2 * i + 1, 2 * i + 2]) {
      if (down < heap.length && worse(heap[down], heap[worst])) worst = down;
    }
    if (worst === i) return top;
    [heap[i], heap[worst]] = [heap[worst], heap[i]];
    i = worst;
  }
}

function mostCommon(values: number[], k: number): number[] {
  const counts = new Map<number, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  const best: Entry[] = [];
  for (const [value, count] of counts) {
    push(best, { value, count });
    if (best.length > k) pop(best);
  }
  const out: number[] = [];
  while (best.length > 0) out.push(pop(best).value);
  return out.reverse();
}

# running-middle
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

function pop(heap: number[]): number {
  const top = heap[0], last = heap.pop()!;
  if (heap.length === 0) return top;
  heap[0] = last;
  let i = 0;
  while (true) {
    let least = i;
    for (const down of [2 * i + 1, 2 * i + 2]) {
      if (down < heap.length && heap[down] < heap[least]) least = down;
    }
    if (least === i) return top;
    [heap[i], heap[least]] = [heap[least], heap[i]];
    i = least;
  }
}

function runningMiddle(values: number[]): number[] {
  // The small half is kept as minuses, so its biggest is on top.
  const small: number[] = [], big: number[] = [], out: number[] = [];
  for (const value of values) {
    push(small, -value);
    push(big, -pop(small));
    if (big.length > small.length) push(small, -pop(big));
    out.push(small.length > big.length ? 0 - small[0] : (big[0] - small[0]) / 2);
  }
  return out;
}

# damp-spreads
function daysToSpread(wall: number[][]): number {
  const grid = wall.map((row) => [...row]);
  let dry = 0, days = 0, fresh: number[][] = [];
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      if (grid[row][col] === 1) dry++;
      if (grid[row][col] === 2) fresh.push([row, col]);
    }
  }
  while (fresh.length > 0 && dry > 0) {
    const next: number[][] = [];
    for (const [row, col] of fresh) {
      for (const [down, along] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const r = row + down, c = col + along;
        if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] !== 1) continue;
        grid[r][c] = 2;
        dry--;
        next.push([r, c]);
      }
    }
    fresh = next;
    days++;
  }
  return dry === 0 ? days : -1;
}

# two-teams
function canSplit(people: number, rows: number[][]): boolean {
  const rivals: number[][] = Array.from({ length: people }, () => []);
  for (const [a, b] of rows) {
    rivals[a].push(b);
    rivals[b].push(a);
  }
  const team = new Array<number>(people).fill(0);
  for (let first = 0; first < people; first++) {
    if (team[first] !== 0) continue;
    team[first] = 1;
    const waiting = [first];
    while (waiting.length > 0) {
      const one = waiting.pop()!;
      for (const rival of rivals[one]) {
        if (team[rival] === team[one]) return false;
        if (team[rival] !== 0) continue;
        team[rival] = -team[one];
        waiting.push(rival);
      }
    }
  }
  return true;
}

# every-topping
function everyPizza(toppings: number[]): number[][] {
  const out: number[][] = [], chosen: number[] = [];
  function choose(i: number): void {
    if (i === toppings.length) {
      out.push([...chosen]);
      return;
    }
    chosen.push(toppings[i]);
    choose(i + 1);
    chosen.pop();
    choose(i + 1);
  }
  choose(0);
  return out;
}

# word-in-grid
function canTrace(grid: string[], word: string): boolean {
  const used: boolean[][] = grid.map((row) => new Array<boolean>(row.length).fill(false));
  function spell(row: number, col: number, at: number): boolean {
    if (at === word.length) return true;
    if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length) return false;
    if (used[row][col] || grid[row][col] !== word[at]) return false;
    used[row][col] = true;
    const found = spell(row + 1, col, at + 1) || spell(row - 1, col, at + 1)
      || spell(row, col + 1, at + 1) || spell(row, col - 1, at + 1);
    used[row][col] = false;
    return found;
  }
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      if (spell(row, col, 0)) return true;
    }
  }
  return false;
}

# no-two-neighbours
function bestPitches(takings: number[]): number {
  let twoBack = 0, best = 0;
  for (const pitch of takings) {
    const next = Math.max(best, twoBack + pitch);
    twoBack = best;
    best = next;
  }
  return best;
}

# longest-climb
function longestClimb(heights: number[]): number {
  const ending: number[] = [];
  let best = 0;
  for (let i = 0; i < heights.length; i++) {
    ending[i] = 1;
    for (let j = 0; j < i; j++) {
      if (heights[j] < heights[i]) ending[i] = Math.max(ending[i], ending[j] + 1);
    }
    best = Math.max(best, ending[i]);
  }
  return best;
}

# equal-split
function canShare(weights: number[]): boolean {
  let total = 0;
  for (const weight of weights) total += weight;
  if (total % 2 === 1) return false;
  const half = total / 2, can = new Array<boolean>(half + 1).fill(false);
  can[0] = true;
  for (const weight of weights) {
    for (let w = half; w >= weight; w--) {
      if (can[w - weight]) can[w] = true;
    }
  }
  return can[half];
}

# one-trade
function bestTrade(prices: number[]): number {
  let cheapest = Infinity, best = 0;
  for (const price of prices) {
    cheapest = Math.min(cheapest, price);
    best = Math.max(best, price - cheapest);
  }
  return best;
}

# fewest-jumps
function fewestHops(springs: number[]): number {
  let hops = 0, end = 0, furthest = 0;
  for (let i = 0; i < springs.length - 1; i++) {
    furthest = Math.max(furthest, i + springs[i]);
    if (i === end) {
      hops++;
      end = furthest;
    }
  }
  return hops;
}
`;
