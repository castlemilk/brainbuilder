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
`;
