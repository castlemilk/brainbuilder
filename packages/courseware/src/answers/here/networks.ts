export const typescript = String.raw`
# round-the-pond
function landsOnAll(hops: number[]): boolean {
  const n = hops.length;
  let at = 0;
  for (let hop = 1; hop <= n; hop++) {
    const next = (at + hops[at]) % n;
    at = (next + n) % n;
    if (at === 0) return hop === n;
  }
  return false;
}

# where-streams-meet
function stepsToEnd(into: number[], stream: number): number {
  let steps = 0;
  while (into[stream] !== -1) {
    stream = into[stream];
    steps++;
  }
  return steps;
}

function meetingStream(into: number[], first: number, second: number): number {
  let extra = stepsToEnd(into, first) - stepsToEnd(into, second);
  while (extra > 0) {
    first = into[first];
    extra--;
  }
  while (extra < 0) {
    second = into[second];
    extra++;
  }
  while (first !== second) {
    first = into[first];
    second = into[second];
  }
  return first;
}

# clumps-adrift
function clearAdrift(pond: number[][]): number[][] {
  const rows = pond.length, cols = rows === 0 ? 0 : pond[0].length;
  const kept: number[][] = pond.map((row) => row.map(() => 0));
  const waiting: number[][] = [];
  function keep(row: number, col: number): void {
    if (row < 0 || row >= rows || col < 0 || col >= cols) return;
    if (pond[row][col] === 0 || kept[row][col] === 1) return;
    kept[row][col] = 1;
    waiting.push([row, col]);
  }
  for (let row = 0; row < rows; row++) {
    keep(row, 0);
    keep(row, cols - 1);
  }
  for (let col = 0; col < cols; col++) {
    keep(0, col);
    keep(rows - 1, col);
  }
  while (waiting.length > 0) {
    const [row, col] = waiting.pop()!;
    keep(row - 1, col);
    keep(row + 1, col);
    keep(row, col - 1);
    keep(row, col + 1);
  }
  return kept;
}

# walk-for-ever
function canWalkForEver(paths: number[][]): boolean {
  // 0 is new, 1 is on this walk, and 2 is finished.
  const state: number[] = paths.map(() => 0);
  function goesRound(here: number): boolean {
    state[here] = 1;
    for (const there of paths[here]) {
      if (state[there] === 1) return true;
      if (state[there] === 0 && goesRound(there)) return true;
    }
    state[here] = 2;
    return false;
  }
  for (let start = 0; start < paths.length; start++) {
    if (state[start] === 0 && goesRound(start)) return true;
  }
  return false;
}

# alphabet-biscuits
class Spot {
  next = new Map<string, Spot>();
  word = -1;
}

function wordsOnTray(tray: string[], words: string[]): string[] {
  const rows = tray.length, cols = tray[0].length;
  const top = new Spot();
  for (let i = 0; i < words.length; i++) {
    let spot = top;
    for (const letter of words[i]) {
      if (!spot.next.has(letter)) spot.next.set(letter, new Spot());
      spot = spot.next.get(letter)!;
    }
    spot.word = i;
  }
  const found: boolean[] = words.map(() => false);
  const used: boolean[][] = tray.map((row) => [...row].map(() => false));
  function trace(row: number, col: number, above: Spot): void {
    if (row < 0 || row >= rows || col < 0 || col >= cols || used[row][col]) return;
    const spot = above.next.get(tray[row][col]);
    if (spot === undefined) return;
    if (spot.word !== -1) found[spot.word] = true;
    used[row][col] = true;
    trace(row - 1, col, spot);
    trace(row + 1, col, spot);
    trace(row, col - 1, spot);
    trace(row, col + 1, spot);
    used[row][col] = false;
  }
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) trace(row, col, top);
  }
  return words.filter((_, i) => found[i]);
}

# one-slab-left
const sides = [[-1, 0], [1, 0], [0, -1], [0, 1]];

function biggestPatio(yard: number[][]): number {
  const rows = yard.length, cols = rows === 0 ? 0 : yard[0].length;
  const patio: number[][] = yard.map((row) => row.map(() => -1));
  const sizes: number[] = [];
  function inside(row: number, col: number): boolean {
    return row >= 0 && row < rows && col >= 0 && col < cols;
  }
  function measure(startRow: number, startCol: number, number: number): number {
    const waiting: number[][] = [[startRow, startCol]];
    patio[startRow][startCol] = number;
    let size = 0;
    while (waiting.length > 0) {
      const [row, col] = waiting.pop()!;
      size++;
      for (const [down, across] of sides) {
        const r = row + down, c = col + across;
        if (!inside(r, c) || yard[r][c] === 0 || patio[r][c] !== -1) continue;
        patio[r][c] = number;
        waiting.push([r, c]);
      }
    }
    return size;
  }
  let best = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (yard[row][col] === 0 || patio[row][col] !== -1) continue;
      const size = measure(row, col, sizes.length);
      sizes.push(size);
      best = Math.max(best, size);
    }
  }
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (yard[row][col] === 1) continue;
      const touching = new Set<number>();
      for (const [down, across] of sides) {
        const r = row + down, c = col + across;
        if (inside(r, c) && patio[r][c] !== -1) touching.add(patio[r][c]);
      }
      let size = 1;
      for (const number of touching) size += sizes[number];
      best = Math.max(best, size);
    }
  }
  return best;
}

# rubber-bands
function countBands(pegs: number[][]): number {
  // One number for each place. No two places share one.
  const nameOf = (across: number, up: number): number => across * 10001 + up;
  const there = new Set<number>();
  for (const [across, up] of pegs) there.add(nameOf(across, up));
  let count = 0;
  for (const [left, bottom] of pegs) {
    for (const [right, top] of pegs) {
      if (right <= left || top <= bottom) continue;
      if (there.has(nameOf(left, top)) && there.has(nameOf(right, bottom))) count++;
    }
  }
  return count;
}

# round-the-swap-stalls
function canComeOutAhead(rates: number[][]): boolean {
  const n = rates.length, tiny = 1e-9;
  const gain: number[][] = rates.map((row) => row.map((rate) => Math.log(rate)));
  const best = new Array<number>(n).fill(0);
  for (let round = 1; round <= n; round++) {
    let changed = false;
    for (let from = 0; from < n; from++) {
      for (let to = 0; to < n; to++) {
        const total = best[from] + gain[from][to];
        if (total > best[to] + tiny) {
          best[to] = total;
          changed = true;
        }
      }
    }
    if (!changed) return false;
  }
  return n > 0;
}

# one-cable-from-dark
type Way = { to: number; id: number };

function hasWeakCable(houses: number, cables: number[][]): boolean {
  const from: Way[][] = Array.from({ length: houses }, () => []);
  for (let i = 0; i < cables.length; i++) {
    const [a, b] = cables[i];
    from[a].push({ to: b, id: i });
    from[b].push({ to: a, id: i });
  }
  const depth = new Array<number>(houses).fill(-1);
  let weak = false;
  // The shallowest depth you can get back to from here on, without the cable you came by.
  function furthestBack(house: number, cameBy: number, steps: number): number {
    depth[house] = steps;
    let back = steps;
    for (const { to, id } of from[house]) {
      if (id === cameBy) continue;
      if (depth[to] !== -1) {
        back = Math.min(back, depth[to]);
        continue;
      }
      const theirs = furthestBack(to, id, steps + 1);
      if (theirs > steps) weak = true;
      back = Math.min(back, theirs);
    }
    return back;
  }
  furthestBack(0, -1, 0);
  return weak;
}

# one-way-doors
function explore(next: number[][], room: number, seen: boolean[], finished: number[]): void {
  seen[room] = true;
  for (const there of next[room]) {
    if (!seen[there]) explore(next, there, seen, finished);
  }
  finished.push(room);
}

function doorsToAdd(rooms: number, doors: number[][], entrance: number): number {
  const next: number[][] = Array.from({ length: rooms }, () => []);
  for (const [from, to] of doors) next[from].push(to);
  const seen = new Array<boolean>(rooms).fill(false), order: number[] = [];
  for (let room = 0; room < rooms; room++) {
    if (!seen[room]) explore(next, room, seen, order);
  }
  const reached = new Array<boolean>(rooms).fill(false);
  explore(next, entrance, reached, []);
  let added = 0;
  for (const room of order.reverse()) {
    if (reached[room]) continue;
    explore(next, room, reached, []);
    added++;
  }
  return added;
}

# nobody-wants-to-swap
function matchPuppies(families: number[][], puppies: number[][]): number[] {
  const n = families.length;
  // Where each family comes in each puppy's list. A smaller place is a better one.
  const place: number[][] = puppies.map(() => new Array<number>(n).fill(0));
  for (let puppy = 0; puppy < n; puppy++) {
    for (let i = 0; i < n; i++) place[puppy][puppies[puppy][i]] = i;
  }
  const owner = new Array<number>(n).fill(-1);
  const asked = new Array<number>(n).fill(0);
  const waiting: number[] = families.map((_, family) => family);
  while (waiting.length > 0) {
    const family = waiting.pop()!;
    const puppy = families[family][asked[family]];
    asked[family]++;
    const current = owner[puppy];
    if (current === -1) {
      owner[puppy] = family;
    } else if (place[puppy][family] < place[puppy][current]) {
      owner[puppy] = family;
      waiting.push(current);
    } else {
      waiting.push(family);
    }
  }
  const out = new Array<number>(n).fill(-1);
  for (let puppy = 0; puppy < n; puppy++) out[owner[puppy]] = puppy;
  return out;
}

# water-for-every-cottage
function cheapestPipes(cottages: number, pipes: number[][]): number {
  const above: number[] = Array.from({ length: cottages }, (_, i) => i);
  function headOf(cottage: number): number {
    while (above[cottage] !== cottage) {
      above[cottage] = above[above[cottage]];
      cottage = above[cottage];
    }
    return cottage;
  }
  const inOrder = [...pipes].sort((a, b) => a[2] - b[2]);
  let total = 0, laid = 0;
  for (const [from, to, price] of inOrder) {
    const a = headOf(from), b = headOf(to);
    if (a === b) continue;
    above[b] = a;
    total += price;
    laid++;
  }
  return laid === cottages - 1 ? total : -1;
}

# lanterns-on-the-lawn
function cableForLanterns(lanterns: number[][]): number {
  const n = lanterns.length;
  const lit = new Array<boolean>(n).fill(false);
  const nearest = new Array<number>(n).fill(Infinity);
  let total = 0, now = 0;
  for (let count = 1; count < n; count++) {
    lit[now] = true;
    let next = -1;
    for (let i = 0; i < n; i++) {
      if (lit[i]) continue;
      const across = Math.abs(lanterns[i][0] - lanterns[now][0]);
      const up = Math.abs(lanterns[i][1] - lanterns[now][1]);
      nearest[i] = Math.min(nearest[i], across + up);
      if (next === -1 || nearest[i] < nearest[next]) next = i;
    }
    total += nearest[next];
    now = next;
  }
  return total;
}

# across-the-warehouse
type Entry = { sum: number; moves: number; row: number; col: number };

function push(heap: Entry[], entry: Entry): void {
  heap.push(entry);
  let i = heap.length - 1;
  while (i > 0) {
    const up = (i - 1) >> 1;
    if (heap[up].sum <= heap[i].sum) break;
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
    let least = i;
    for (const down of [2 * i + 1, 2 * i + 2]) {
      if (down < heap.length && heap[down].sum < heap[least].sum) least = down;
    }
    if (least === i) return top;
    [heap[i], heap[least]] = [heap[least], heap[i]];
    i = least;
  }
}

function fewestMoves(floor: number[][], start: number[], goal: number[]): number {
  const rows = floor.length, cols = floor[0].length;
  const [goalRow, goalCol] = goal;
  const heap: Entry[] = [], done = new Set<number>();
  function add(row: number, col: number, moves: number): void {
    if (row < 0 || row >= rows || col < 0 || col >= cols) return;
    if (floor[row][col] === 1 || done.has(row * cols + col)) return;
    const left = Math.abs(row - goalRow) + Math.abs(col - goalCol);
    push(heap, { sum: moves + left, moves, row, col });
  }
  add(start[0], start[1], 0);
  while (heap.length > 0) {
    const { moves, row, col } = pop(heap);
    if (row === goalRow && col === goalCol) return moves;
    if (done.has(row * cols + col)) continue;
    done.add(row * cols + col);
    add(row - 1, col, moves + 1);
    add(row + 1, col, moves + 1);
    add(row, col - 1, moves + 1);
    add(row, col + 1, moves + 1);
  }
  return -1;
}

# never-look-back
function findMessage(text: string, message: string): number {
  if (message.length === 0) return 0;
  // How much you can keep: the longest end of what's matched that's also how the message starts.
  const keep = new Array<number>(message.length).fill(0);
  let same = 0;
  for (let i = 1; i < message.length; i++) {
    while (same > 0 && message[i] !== message[same]) same = keep[same - 1];
    if (message[i] === message[same]) same++;
    keep[i] = same;
  }
  let matched = 0;
  for (let i = 0; i < text.length; i++) {
    while (matched > 0 && text[i] !== message[matched]) matched = keep[matched - 1];
    if (text[i] === message[matched]) matched++;
    if (matched === message.length) return i + 1 - matched;
  }
  return -1;
}

# vets-waiting-room
function leastWaiting(visits: number[]): number {
  const inOrder = [...visits].sort((a, b) => a - b);
  let soFar = 0, total = 0;
  for (const visit of inOrder) {
    total += soFar;
    soFar += visit;
  }
  return total;
}

# two-rows-of-sunflowers
function fitsTwoRows(first: number[], second: number[]): boolean {
  const a = [...first].sort((x, y) => x - y);
  const b = [...second].sort((x, y) => x - y);
  const firstBehind = a[a.length - 1] > b[b.length - 1];
  const back = firstBehind ? a : b;
  const front = firstBehind ? b : a;
  for (let i = 0; i < back.length; i++) {
    if (back[i] <= front[i]) return false;
  }
  return true;
}

# pedalo-pairs
function totalSpeed(left: number[], right: number[], greatest: boolean): number {
  const a = [...left].sort((x, y) => x - y);
  const b = [...right].sort((x, y) => x - y);
  if (greatest) b.reverse();
  let total = 0;
  for (let i = 0; i < a.length; i++) total += Math.max(a[i], b[i]);
  return total;
}

# a-week-of-odd-jobs
function mostInAWeek(jobs: number[][]): number {
  const bestFirst = [...jobs].sort((a, b) => b[1] - a[1]);
  // Days 1 to 7. Place 0 isn't used.
  const taken = new Array<boolean>(8).fill(false);
  let total = 0;
  for (const [lastDay, pay] of bestFirst) {
    let day = Math.min(lastDay, 7);
    while (day > 0 && taken[day]) day--;
    if (day === 0) continue;
    taken[day] = true;
    total += pay;
  }
  return total;
}

# two-chores-each
function soonestDone(chores: number[]): number {
  const inOrder = [...chores].sort((a, b) => a - b);
  let left = 0, right = inOrder.length - 1, longest = 0;
  while (left < right) {
    longest = Math.max(longest, inOrder[left] + inOrder[right]);
    left++;
    right--;
  }
  return longest;
}

# round-the-coast
function firstTown(charge: number[], needed: number[]): number {
  let start = 0, battery = 0, spare = 0;
  for (let town = 0; town < charge.length; town++) {
    const change = charge[town] - needed[town];
    battery += change;
    spare += change;
    if (battery < 0) {
      start = town + 1;
      battery = 0;
    }
  }
  return spare < 0 ? -1 : start;
}
`;
export const java = String.raw`
# round-the-pond
public boolean landsOnAll(int[] hops) {
  int n = hops.length, at = 0;
  for (int hop = 1; hop <= n; hop++) {
    int next = (at + hops[at]) % n;
    at = (next + n) % n;
    if (at == 0) return hop == n;
  }
  return false;
}

# where-streams-meet
private int stepsToEnd(int[] into, int stream) {
  int steps = 0;
  while (into[stream] != -1) {
    stream = into[stream];
    steps++;
  }
  return steps;
}

public int meetingStream(int[] into, int first, int second) {
  int extra = stepsToEnd(into, first) - stepsToEnd(into, second);
  while (extra > 0) {
    first = into[first];
    extra--;
  }
  while (extra < 0) {
    second = into[second];
    extra++;
  }
  while (first != second) {
    first = into[first];
    second = into[second];
  }
  return first;
}

# clumps-adrift
private void keep(int[][] pond, int[][] kept, Deque<int[]> waiting, int row, int col) {
  if (row < 0 || row >= pond.length || col < 0 || col >= pond[0].length) return;
  if (pond[row][col] == 0 || kept[row][col] == 1) return;
  kept[row][col] = 1;
  waiting.push(new int[] {row, col});
}

public int[][] clearAdrift(int[][] pond) {
  int rows = pond.length, cols = rows == 0 ? 0 : pond[0].length;
  int[][] kept = new int[rows][cols];
  Deque<int[]> waiting = new ArrayDeque<>();
  for (int row = 0; row < rows; row++) {
    keep(pond, kept, waiting, row, 0);
    keep(pond, kept, waiting, row, cols - 1);
  }
  for (int col = 0; col < cols; col++) {
    keep(pond, kept, waiting, 0, col);
    keep(pond, kept, waiting, rows - 1, col);
  }
  while (!waiting.isEmpty()) {
    int[] square = waiting.pop();
    int row = square[0], col = square[1];
    keep(pond, kept, waiting, row - 1, col);
    keep(pond, kept, waiting, row + 1, col);
    keep(pond, kept, waiting, row, col - 1);
    keep(pond, kept, waiting, row, col + 1);
  }
  return kept;
}

# walk-for-ever
private boolean goesRound(int[][] paths, int[] state, int here) {
  state[here] = 1;
  for (int there : paths[here]) {
    if (state[there] == 1) return true;
    if (state[there] == 0 && goesRound(paths, state, there)) return true;
  }
  state[here] = 2;
  return false;
}

public boolean canWalkForEver(int[][] paths) {
  // 0 is new, 1 is on this walk, and 2 is finished.
  int[] state = new int[paths.length];
  for (int start = 0; start < paths.length; start++) {
    if (state[start] == 0 && goesRound(paths, state, start)) return true;
  }
  return false;
}

# alphabet-biscuits
class Spot {
  Map<Character, Spot> next = new HashMap<>();
  int word = -1;
}

private void trace(
    String[] tray, int row, int col, Spot above, boolean[][] used, boolean[] found) {
  if (row < 0 || row >= tray.length || col < 0 || col >= tray[0].length()) return;
  if (used[row][col]) return;
  Spot spot = above.next.get(tray[row].charAt(col));
  if (spot == null) return;
  if (spot.word != -1) found[spot.word] = true;
  used[row][col] = true;
  trace(tray, row - 1, col, spot, used, found);
  trace(tray, row + 1, col, spot, used, found);
  trace(tray, row, col - 1, spot, used, found);
  trace(tray, row, col + 1, spot, used, found);
  used[row][col] = false;
}

public List<String> wordsOnTray(String[] tray, String[] words) {
  int rows = tray.length, cols = tray[0].length();
  Spot top = new Spot();
  for (int i = 0; i < words.length; i++) {
    Spot spot = top;
    for (char letter : words[i].toCharArray()) {
      if (!spot.next.containsKey(letter)) spot.next.put(letter, new Spot());
      spot = spot.next.get(letter);
    }
    spot.word = i;
  }
  boolean[] found = new boolean[words.length];
  boolean[][] used = new boolean[rows][cols];
  for (int row = 0; row < rows; row++) {
    for (int col = 0; col < cols; col++) trace(tray, row, col, top, used, found);
  }
  List<String> out = new ArrayList<>();
  for (int i = 0; i < words.length; i++) {
    if (found[i]) out.add(words[i]);
  }
  return out;
}

# one-slab-left
private boolean inside(int[][] yard, int row, int col) {
  return row >= 0 && row < yard.length && col >= 0 && col < yard[0].length;
}

private int measure(
    int[][] yard, int[][] patio, int[][] sides, int startRow, int startCol, int number) {
  Deque<int[]> waiting = new ArrayDeque<>();
  waiting.push(new int[] {startRow, startCol});
  patio[startRow][startCol] = number;
  int size = 0;
  while (!waiting.isEmpty()) {
    int[] square = waiting.pop();
    size++;
    for (int[] side : sides) {
      int row = square[0] + side[0], col = square[1] + side[1];
      if (!inside(yard, row, col) || yard[row][col] == 0 || patio[row][col] != -1) continue;
      patio[row][col] = number;
      waiting.push(new int[] {row, col});
    }
  }
  return size;
}

public int biggestPatio(int[][] yard) {
  int rows = yard.length, cols = rows == 0 ? 0 : yard[0].length, best = 0;
  int[][] sides = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
  int[][] patio = new int[rows][cols];
  for (int[] line : patio) Arrays.fill(line, -1);
  List<Integer> sizes = new ArrayList<>();
  for (int row = 0; row < rows; row++) {
    for (int col = 0; col < cols; col++) {
      if (yard[row][col] == 0 || patio[row][col] != -1) continue;
      int size = measure(yard, patio, sides, row, col, sizes.size());
      sizes.add(size);
      best = Math.max(best, size);
    }
  }
  for (int row = 0; row < rows; row++) {
    for (int col = 0; col < cols; col++) {
      if (yard[row][col] == 1) continue;
      Set<Integer> touching = new HashSet<>();
      for (int[] side : sides) {
        int r = row + side[0], c = col + side[1];
        if (inside(yard, r, c) && patio[r][c] != -1) touching.add(patio[r][c]);
      }
      int size = 1;
      for (int number : touching) size += sizes.get(number);
      best = Math.max(best, size);
    }
  }
  return best;
}

# rubber-bands
// One number for each place. No two places share one.
private int nameOf(int across, int up) {
  return across * 10001 + up;
}

public int countBands(int[][] pegs) {
  Set<Integer> there = new HashSet<>();
  for (int[] peg : pegs) there.add(nameOf(peg[0], peg[1]));
  int count = 0;
  for (int[] low : pegs) {
    for (int[] high : pegs) {
      int left = low[0], bottom = low[1], right = high[0], top = high[1];
      if (right <= left || top <= bottom) continue;
      if (there.contains(nameOf(left, top)) && there.contains(nameOf(right, bottom))) count++;
    }
  }
  return count;
}

# round-the-swap-stalls
public boolean canComeOutAhead(double[][] rates) {
  int n = rates.length;
  double tiny = 1e-9;
  double[][] gain = new double[n][n];
  for (int from = 0; from < n; from++) {
    for (int to = 0; to < n; to++) gain[from][to] = Math.log(rates[from][to]);
  }
  double[] best = new double[n];
  for (int round = 1; round <= n; round++) {
    boolean changed = false;
    for (int from = 0; from < n; from++) {
      for (int to = 0; to < n; to++) {
        double total = best[from] + gain[from][to];
        if (total > best[to] + tiny) {
          best[to] = total;
          changed = true;
        }
      }
    }
    if (!changed) return false;
  }
  return n > 0;
}

# one-cable-from-dark
// The shallowest depth you can get back to from here on, without the cable you came by.
private int furthestBack(
    List<List<int[]>> from, int[] depth, boolean[] weak, int house, int cameBy, int steps) {
  depth[house] = steps;
  int back = steps;
  for (int[] cable : from.get(house)) {
    int there = cable[0];
    if (cable[1] == cameBy) continue;
    if (depth[there] != -1) {
      back = Math.min(back, depth[there]);
      continue;
    }
    int theirs = furthestBack(from, depth, weak, there, cable[1], steps + 1);
    if (theirs > steps) weak[0] = true;
    back = Math.min(back, theirs);
  }
  return back;
}

public boolean hasWeakCable(int houses, int[][] cables) {
  List<List<int[]>> from = new ArrayList<>();
  for (int i = 0; i < houses; i++) from.add(new ArrayList<>());
  for (int i = 0; i < cables.length; i++) {
    int a = cables[i][0], b = cables[i][1];
    from.get(a).add(new int[] {b, i});
    from.get(b).add(new int[] {a, i});
  }
  int[] depth = new int[houses];
  Arrays.fill(depth, -1);
  boolean[] weak = new boolean[1];
  furthestBack(from, depth, weak, 0, -1, 0);
  return weak[0];
}

# one-way-doors
private void explore(List<List<Integer>> next, int room, boolean[] seen, List<Integer> finished) {
  seen[room] = true;
  for (int there : next.get(room)) {
    if (!seen[there]) explore(next, there, seen, finished);
  }
  finished.add(room);
}

public int doorsToAdd(int rooms, int[][] doors, int entrance) {
  List<List<Integer>> next = new ArrayList<>();
  for (int i = 0; i < rooms; i++) next.add(new ArrayList<>());
  for (int[] door : doors) next.get(door[0]).add(door[1]);
  boolean[] seen = new boolean[rooms];
  List<Integer> order = new ArrayList<>();
  for (int room = 0; room < rooms; room++) {
    if (!seen[room]) explore(next, room, seen, order);
  }
  boolean[] reached = new boolean[rooms];
  explore(next, entrance, reached, new ArrayList<>());
  int added = 0;
  Collections.reverse(order);
  for (int room : order) {
    if (reached[room]) continue;
    explore(next, room, reached, new ArrayList<>());
    added++;
  }
  return added;
}

# nobody-wants-to-swap
public int[] matchPuppies(int[][] families, int[][] puppies) {
  int n = families.length;
  // Where each family comes in each puppy's list. A smaller place is a better one.
  int[][] place = new int[n][n];
  for (int puppy = 0; puppy < n; puppy++) {
    for (int i = 0; i < n; i++) place[puppy][puppies[puppy][i]] = i;
  }
  int[] owner = new int[n], asked = new int[n];
  Arrays.fill(owner, -1);
  Deque<Integer> waiting = new ArrayDeque<>();
  for (int family = 0; family < n; family++) waiting.push(family);
  while (!waiting.isEmpty()) {
    int family = waiting.pop();
    int puppy = families[family][asked[family]];
    asked[family]++;
    int current = owner[puppy];
    if (current == -1) {
      owner[puppy] = family;
    } else if (place[puppy][family] < place[puppy][current]) {
      owner[puppy] = family;
      waiting.push(current);
    } else {
      waiting.push(family);
    }
  }
  int[] out = new int[n];
  for (int puppy = 0; puppy < n; puppy++) out[owner[puppy]] = puppy;
  return out;
}

# water-for-every-cottage
private int headOf(int[] above, int cottage) {
  while (above[cottage] != cottage) {
    above[cottage] = above[above[cottage]];
    cottage = above[cottage];
  }
  return cottage;
}

public int cheapestPipes(int cottages, int[][] pipes) {
  int[] above = new int[cottages];
  for (int i = 0; i < cottages; i++) above[i] = i;
  int[][] inOrder = pipes.clone();
  Arrays.sort(inOrder, (a, b) -> a[2] - b[2]);
  int total = 0, laid = 0;
  for (int[] pipe : inOrder) {
    int a = headOf(above, pipe[0]), b = headOf(above, pipe[1]);
    if (a == b) continue;
    above[b] = a;
    total += pipe[2];
    laid++;
  }
  return laid == cottages - 1 ? total : -1;
}

# lanterns-on-the-lawn
public int cableForLanterns(int[][] lanterns) {
  int n = lanterns.length, total = 0, now = 0;
  boolean[] lit = new boolean[n];
  int[] nearest = new int[n];
  Arrays.fill(nearest, Integer.MAX_VALUE);
  for (int count = 1; count < n; count++) {
    lit[now] = true;
    int next = -1;
    for (int i = 0; i < n; i++) {
      if (lit[i]) continue;
      int across = Math.abs(lanterns[i][0] - lanterns[now][0]);
      int up = Math.abs(lanterns[i][1] - lanterns[now][1]);
      nearest[i] = Math.min(nearest[i], across + up);
      if (next == -1 || nearest[i] < nearest[next]) next = i;
    }
    total += nearest[next];
    now = next;
  }
  return total;
}

# across-the-warehouse
record Spot(int sum, int moves, int row, int col) {}

public int fewestMoves(int[][] floor, int[] start, int[] goal) {
  int rows = floor.length, cols = floor[0].length;
  int[][] sides = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
  PriorityQueue<Spot> waiting = new PriorityQueue<>((a, b) -> a.sum() - b.sum());
  Set<Integer> done = new HashSet<>();
  int first = Math.abs(start[0] - goal[0]) + Math.abs(start[1] - goal[1]);
  waiting.offer(new Spot(first, 0, start[0], start[1]));
  while (!waiting.isEmpty()) {
    Spot here = waiting.poll();
    if (here.row() == goal[0] && here.col() == goal[1]) return here.moves();
    if (done.contains(here.row() * cols + here.col())) continue;
    done.add(here.row() * cols + here.col());
    for (int[] side : sides) {
      int row = here.row() + side[0], col = here.col() + side[1], moves = here.moves() + 1;
      if (row < 0 || row >= rows || col < 0 || col >= cols) continue;
      if (floor[row][col] == 1 || done.contains(row * cols + col)) continue;
      int left = Math.abs(row - goal[0]) + Math.abs(col - goal[1]);
      waiting.offer(new Spot(moves + left, moves, row, col));
    }
  }
  return -1;
}

# never-look-back
public int findMessage(String text, String message) {
  if (message.isEmpty()) return 0;
  // How much you can keep: the longest end of what's matched that's also how the message starts.
  int[] keep = new int[message.length()];
  int same = 0;
  for (int i = 1; i < message.length(); i++) {
    char letter = message.charAt(i);
    while (same > 0 && letter != message.charAt(same)) same = keep[same - 1];
    if (letter == message.charAt(same)) same++;
    keep[i] = same;
  }
  int matched = 0;
  for (int i = 0; i < text.length(); i++) {
    char letter = text.charAt(i);
    while (matched > 0 && letter != message.charAt(matched)) matched = keep[matched - 1];
    if (letter == message.charAt(matched)) matched++;
    if (matched == message.length()) return i + 1 - matched;
  }
  return -1;
}

# vets-waiting-room
public int leastWaiting(int[] visits) {
  int[] inOrder = visits.clone();
  Arrays.sort(inOrder);
  int soFar = 0, total = 0;
  for (int visit : inOrder) {
    total += soFar;
    soFar += visit;
  }
  return total;
}

# two-rows-of-sunflowers
public boolean fitsTwoRows(int[] first, int[] second) {
  int n = first.length;
  int[] a = first.clone(), b = second.clone();
  Arrays.sort(a);
  Arrays.sort(b);
  boolean firstBehind = a[n - 1] > b[n - 1];
  int[] back = firstBehind ? a : b;
  int[] front = firstBehind ? b : a;
  for (int i = 0; i < n; i++) {
    if (back[i] <= front[i]) return false;
  }
  return true;
}

# pedalo-pairs
public int totalSpeed(int[] left, int[] right, boolean greatest) {
  int n = left.length, total = 0;
  int[] a = left.clone(), b = right.clone();
  Arrays.sort(a);
  Arrays.sort(b);
  for (int i = 0; i < n; i++) {
    int other = greatest ? b[n - 1 - i] : b[i];
    total += Math.max(a[i], other);
  }
  return total;
}

# a-week-of-odd-jobs
public int mostInAWeek(int[][] jobs) {
  int[][] bestFirst = jobs.clone();
  Arrays.sort(bestFirst, (a, b) -> b[1] - a[1]);
  // Days 1 to 7. Place 0 isn't used.
  boolean[] taken = new boolean[8];
  int total = 0;
  for (int[] job : bestFirst) {
    int day = Math.min(job[0], 7);
    while (day > 0 && taken[day]) day--;
    if (day == 0) continue;
    taken[day] = true;
    total += job[1];
  }
  return total;
}

# two-chores-each
public int soonestDone(int[] chores) {
  int[] inOrder = chores.clone();
  Arrays.sort(inOrder);
  int left = 0, right = inOrder.length - 1, longest = 0;
  while (left < right) {
    longest = Math.max(longest, inOrder[left] + inOrder[right]);
    left++;
    right--;
  }
  return longest;
}

# round-the-coast
public int firstTown(int[] charge, int[] needed) {
  int start = 0, battery = 0, spare = 0;
  for (int town = 0; town < charge.length; town++) {
    int change = charge[town] - needed[town];
    battery += change;
    spare += change;
    if (battery < 0) {
      start = town + 1;
      battery = 0;
    }
  }
  return spare < 0 ? -1 : start;
}
`;
export const cpp = String.raw`
# round-the-pond
bool landsOnAll(const vector<int>& hops) {
  int n = hops.size(), at = 0;
  for (int hop = 1; hop <= n; hop++) {
    int next = (at + hops[at]) % n;
    at = (next + n) % n;
    if (at == 0) return hop == n;
  }
  return false;
}

# where-streams-meet
int stepsToEnd(const vector<int>& into, int stream) {
  int steps = 0;
  while (into[stream] != -1) {
    stream = into[stream];
    steps++;
  }
  return steps;
}

int meetingStream(const vector<int>& into, int first, int second) {
  int extra = stepsToEnd(into, first) - stepsToEnd(into, second);
  while (extra > 0) {
    first = into[first];
    extra--;
  }
  while (extra < 0) {
    second = into[second];
    extra++;
  }
  while (first != second) {
    first = into[first];
    second = into[second];
  }
  return first;
}

# clumps-adrift
vector<vector<int>> clearAdrift(const vector<vector<int>>& pond) {
  int rows = pond.size(), cols = rows == 0 ? 0 : pond[0].size();
  vector<vector<int>> kept(rows, vector<int>(cols, 0));
  vector<pair<int, int>> waiting;
  auto keep = [&](int row, int col) {
    if (row < 0 || row >= rows || col < 0 || col >= cols) return;
    if (pond[row][col] == 0 || kept[row][col] == 1) return;
    kept[row][col] = 1;
    waiting.push_back({row, col});
  };
  for (int row = 0; row < rows; row++) {
    keep(row, 0);
    keep(row, cols - 1);
  }
  for (int col = 0; col < cols; col++) {
    keep(0, col);
    keep(rows - 1, col);
  }
  while (!waiting.empty()) {
    auto [row, col] = waiting.back();
    waiting.pop_back();
    keep(row - 1, col);
    keep(row + 1, col);
    keep(row, col - 1);
    keep(row, col + 1);
  }
  return kept;
}

# walk-for-ever
bool goesRound(const vector<vector<int>>& paths, vector<int>& state, int here) {
  state[here] = 1;
  for (int there : paths[here]) {
    if (state[there] == 1) return true;
    if (state[there] == 0 && goesRound(paths, state, there)) return true;
  }
  state[here] = 2;
  return false;
}

bool canWalkForEver(const vector<vector<int>>& paths) {
  // 0 is new, 1 is on this walk, and 2 is finished.
  int n = paths.size();
  vector<int> state(n, 0);
  for (int start = 0; start < n; start++) {
    if (state[start] == 0 && goesRound(paths, state, start)) return true;
  }
  return false;
}

# alphabet-biscuits
struct Spot {
  map<char, Spot*> next;
  int word = -1;
};

vector<string> wordsOnTray(const vector<string>& tray, const vector<string>& words) {
  int rows = tray.size(), cols = tray[0].size(), count = words.size();
  Spot* top = new Spot();
  for (int i = 0; i < count; i++) {
    Spot* spot = top;
    for (char letter : words[i]) {
      if (!spot->next.count(letter)) spot->next[letter] = new Spot();
      spot = spot->next[letter];
    }
    spot->word = i;
  }
  vector<bool> found(count, false);
  vector<vector<bool>> used(rows, vector<bool>(cols, false));
  function<void(int, int, Spot*)> trace = [&](int row, int col, Spot* above) {
    if (row < 0 || row >= rows || col < 0 || col >= cols || used[row][col]) return;
    if (!above->next.count(tray[row][col])) return;
    Spot* spot = above->next[tray[row][col]];
    if (spot->word != -1) found[spot->word] = true;
    used[row][col] = true;
    trace(row - 1, col, spot);
    trace(row + 1, col, spot);
    trace(row, col - 1, spot);
    trace(row, col + 1, spot);
    used[row][col] = false;
  };
  for (int row = 0; row < rows; row++) {
    for (int col = 0; col < cols; col++) trace(row, col, top);
  }
  vector<string> out;
  for (int i = 0; i < count; i++) {
    if (found[i]) out.push_back(words[i]);
  }
  return out;
}

# one-slab-left
int biggestPatio(const vector<vector<int>>& yard) {
  int rows = yard.size(), cols = rows == 0 ? 0 : yard[0].size(), best = 0;
  vector<vector<int>> sides = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
  vector<vector<int>> patio(rows, vector<int>(cols, -1));
  vector<int> sizes;
  auto inside = [&](int row, int col) {
    return row >= 0 && row < rows && col >= 0 && col < cols;
  };
  auto measure = [&](int startRow, int startCol, int number) {
    vector<pair<int, int>> waiting = {{startRow, startCol}};
    patio[startRow][startCol] = number;
    int size = 0;
    while (!waiting.empty()) {
      auto [row, col] = waiting.back();
      waiting.pop_back();
      size++;
      for (const vector<int>& side : sides) {
        int r = row + side[0], c = col + side[1];
        if (!inside(r, c) || yard[r][c] == 0 || patio[r][c] != -1) continue;
        patio[r][c] = number;
        waiting.push_back({r, c});
      }
    }
    return size;
  };
  for (int row = 0; row < rows; row++) {
    for (int col = 0; col < cols; col++) {
      if (yard[row][col] == 0 || patio[row][col] != -1) continue;
      int size = measure(row, col, sizes.size());
      sizes.push_back(size);
      best = max(best, size);
    }
  }
  for (int row = 0; row < rows; row++) {
    for (int col = 0; col < cols; col++) {
      if (yard[row][col] == 1) continue;
      set<int> touching;
      for (const vector<int>& side : sides) {
        int r = row + side[0], c = col + side[1];
        if (inside(r, c) && patio[r][c] != -1) touching.insert(patio[r][c]);
      }
      int size = 1;
      for (int number : touching) size += sizes[number];
      best = max(best, size);
    }
  }
  return best;
}

# rubber-bands
// One number for each place. No two places share one.
int nameOf(int across, int up) {
  return across * 10001 + up;
}

int countBands(const vector<vector<int>>& pegs) {
  unordered_set<int> there;
  for (const vector<int>& peg : pegs) there.insert(nameOf(peg[0], peg[1]));
  int count = 0;
  for (const vector<int>& low : pegs) {
    for (const vector<int>& high : pegs) {
      int left = low[0], bottom = low[1], right = high[0], top = high[1];
      if (right <= left || top <= bottom) continue;
      if (there.count(nameOf(left, top)) && there.count(nameOf(right, bottom))) count++;
    }
  }
  return count;
}

# round-the-swap-stalls
bool canComeOutAhead(const vector<vector<double>>& rates) {
  int n = rates.size();
  double tiny = 1e-9;
  vector<vector<double>> gain(n, vector<double>(n, 0));
  for (int from = 0; from < n; from++) {
    for (int to = 0; to < n; to++) gain[from][to] = log(rates[from][to]);
  }
  vector<double> best(n, 0);
  for (int round = 1; round <= n; round++) {
    bool changed = false;
    for (int from = 0; from < n; from++) {
      for (int to = 0; to < n; to++) {
        double total = best[from] + gain[from][to];
        if (total > best[to] + tiny) {
          best[to] = total;
          changed = true;
        }
      }
    }
    if (!changed) return false;
  }
  return n > 0;
}

# one-cable-from-dark
bool hasWeakCable(int houses, const vector<vector<int>>& cables) {
  vector<vector<pair<int, int>>> from(houses);
  int count = cables.size();
  for (int i = 0; i < count; i++) {
    int a = cables[i][0], b = cables[i][1];
    from[a].push_back({b, i});
    from[b].push_back({a, i});
  }
  vector<int> depth(houses, -1);
  bool weak = false;
  // The shallowest depth you can get back to from here on, without the cable you came by.
  function<int(int, int, int)> furthestBack = [&](int house, int cameBy, int steps) {
    depth[house] = steps;
    int back = steps;
    for (auto [there, cable] : from[house]) {
      if (cable == cameBy) continue;
      if (depth[there] != -1) {
        back = min(back, depth[there]);
        continue;
      }
      int theirs = furthestBack(there, cable, steps + 1);
      if (theirs > steps) weak = true;
      back = min(back, theirs);
    }
    return back;
  };
  furthestBack(0, -1, 0);
  return weak;
}

# one-way-doors
void explore(const vector<vector<int>>& next, int room, vector<bool>& seen, vector<int>& finished) {
  seen[room] = true;
  for (int there : next[room]) {
    if (!seen[there]) explore(next, there, seen, finished);
  }
  finished.push_back(room);
}

int doorsToAdd(int rooms, const vector<vector<int>>& doors, int entrance) {
  vector<vector<int>> next(rooms);
  for (const vector<int>& door : doors) next[door[0]].push_back(door[1]);
  vector<bool> seen(rooms, false), reached(rooms, false);
  vector<int> order, ignored;
  for (int room = 0; room < rooms; room++) {
    if (!seen[room]) explore(next, room, seen, order);
  }
  explore(next, entrance, reached, ignored);
  int added = 0;
  reverse(order.begin(), order.end());
  for (int room : order) {
    if (reached[room]) continue;
    explore(next, room, reached, ignored);
    added++;
  }
  return added;
}

# nobody-wants-to-swap
vector<int> matchPuppies(const vector<vector<int>>& families, const vector<vector<int>>& puppies) {
  int n = families.size();
  // Where each family comes in each puppy's list. A smaller place is a better one.
  vector<vector<int>> place(n, vector<int>(n, 0));
  for (int puppy = 0; puppy < n; puppy++) {
    for (int i = 0; i < n; i++) place[puppy][puppies[puppy][i]] = i;
  }
  vector<int> owner(n, -1), asked(n, 0), waiting;
  for (int family = 0; family < n; family++) waiting.push_back(family);
  while (!waiting.empty()) {
    int family = waiting.back();
    waiting.pop_back();
    int puppy = families[family][asked[family]];
    asked[family]++;
    int current = owner[puppy];
    if (current == -1) {
      owner[puppy] = family;
    } else if (place[puppy][family] < place[puppy][current]) {
      owner[puppy] = family;
      waiting.push_back(current);
    } else {
      waiting.push_back(family);
    }
  }
  vector<int> out(n, -1);
  for (int puppy = 0; puppy < n; puppy++) out[owner[puppy]] = puppy;
  return out;
}

# water-for-every-cottage
int headOf(vector<int>& above, int cottage) {
  while (above[cottage] != cottage) {
    above[cottage] = above[above[cottage]];
    cottage = above[cottage];
  }
  return cottage;
}

int cheapestPipes(int cottages, vector<vector<int>> pipes) {
  vector<int> above(cottages);
  for (int i = 0; i < cottages; i++) above[i] = i;
  sort(pipes.begin(), pipes.end(), [](const vector<int>& a, const vector<int>& b) {
    return a[2] < b[2];
  });
  int total = 0, laid = 0;
  for (const vector<int>& pipe : pipes) {
    int a = headOf(above, pipe[0]), b = headOf(above, pipe[1]);
    if (a == b) continue;
    above[b] = a;
    total += pipe[2];
    laid++;
  }
  return laid == cottages - 1 ? total : -1;
}

# lanterns-on-the-lawn
int cableForLanterns(const vector<vector<int>>& lanterns) {
  int n = lanterns.size(), total = 0, now = 0;
  vector<bool> lit(n, false);
  vector<int> nearest(n, INT_MAX);
  for (int count = 1; count < n; count++) {
    lit[now] = true;
    int next = -1;
    for (int i = 0; i < n; i++) {
      if (lit[i]) continue;
      int across = abs(lanterns[i][0] - lanterns[now][0]);
      int up = abs(lanterns[i][1] - lanterns[now][1]);
      nearest[i] = min(nearest[i], across + up);
      if (next == -1 || nearest[i] < nearest[next]) next = i;
    }
    total += nearest[next];
    now = next;
  }
  return total;
}

# across-the-warehouse
struct Entry {
  int sum, moves, row, col;
};

struct Later {
  bool operator()(const Entry& a, const Entry& b) const {
    return a.sum > b.sum;
  }
};

int fewestMoves(const vector<vector<int>>& floor, vector<int> start, vector<int> goal) {
  int rows = floor.size(), cols = floor[0].size();
  priority_queue<Entry, vector<Entry>, Later> waiting;
  unordered_set<int> done;
  auto add = [&](int row, int col, int moves) {
    if (row < 0 || row >= rows || col < 0 || col >= cols) return;
    if (floor[row][col] == 1 || done.count(row * cols + col)) return;
    int left = abs(row - goal[0]) + abs(col - goal[1]);
    waiting.push({moves + left, moves, row, col});
  };
  add(start[0], start[1], 0);
  while (!waiting.empty()) {
    auto [sum, moves, row, col] = waiting.top();
    waiting.pop();
    if (row == goal[0] && col == goal[1]) return moves;
    if (done.count(row * cols + col)) continue;
    done.insert(row * cols + col);
    add(row - 1, col, moves + 1);
    add(row + 1, col, moves + 1);
    add(row, col - 1, moves + 1);
    add(row, col + 1, moves + 1);
  }
  return -1;
}

# never-look-back
int findMessage(const string& text, const string& message) {
  int size = message.size(), length = text.size();
  if (size == 0) return 0;
  // How much you can keep: the longest end of what's matched that's also how the message starts.
  vector<int> keep(size, 0);
  int same = 0;
  for (int i = 1; i < size; i++) {
    while (same > 0 && message[i] != message[same]) same = keep[same - 1];
    if (message[i] == message[same]) same++;
    keep[i] = same;
  }
  int matched = 0;
  for (int i = 0; i < length; i++) {
    while (matched > 0 && text[i] != message[matched]) matched = keep[matched - 1];
    if (text[i] == message[matched]) matched++;
    if (matched == size) return i + 1 - matched;
  }
  return -1;
}

# vets-waiting-room
int leastWaiting(vector<int> visits) {
  sort(visits.begin(), visits.end());
  int soFar = 0, total = 0;
  for (int visit : visits) {
    total += soFar;
    soFar += visit;
  }
  return total;
}

# two-rows-of-sunflowers
bool fitsTwoRows(vector<int> first, vector<int> second) {
  sort(first.begin(), first.end());
  sort(second.begin(), second.end());
  bool firstBehind = first.back() > second.back();
  const vector<int>& back = firstBehind ? first : second;
  const vector<int>& front = firstBehind ? second : first;
  int n = back.size();
  for (int i = 0; i < n; i++) {
    if (back[i] <= front[i]) return false;
  }
  return true;
}

# pedalo-pairs
int totalSpeed(vector<int> left, vector<int> right, bool greatest) {
  sort(left.begin(), left.end());
  sort(right.begin(), right.end());
  if (greatest) reverse(right.begin(), right.end());
  int n = left.size(), total = 0;
  for (int i = 0; i < n; i++) total += max(left[i], right[i]);
  return total;
}

# a-week-of-odd-jobs
int mostInAWeek(vector<vector<int>> jobs) {
  sort(jobs.begin(), jobs.end(), [](const vector<int>& a, const vector<int>& b) {
    return a[1] > b[1];
  });
  // Days 1 to 7. Place 0 isn't used.
  vector<bool> taken(8, false);
  int total = 0;
  for (const vector<int>& job : jobs) {
    int day = min(job[0], 7);
    while (day > 0 && taken[day]) day--;
    if (day == 0) continue;
    taken[day] = true;
    total += job[1];
  }
  return total;
}

# two-chores-each
int soonestDone(vector<int> chores) {
  sort(chores.begin(), chores.end());
  int left = 0, right = (int)chores.size() - 1, longest = 0;
  while (left < right) {
    longest = max(longest, chores[left] + chores[right]);
    left++;
    right--;
  }
  return longest;
}

# round-the-coast
int firstTown(const vector<int>& charge, const vector<int>& needed) {
  int n = charge.size(), start = 0, battery = 0, spare = 0;
  for (int town = 0; town < n; town++) {
    int change = charge[town] - needed[town];
    battery += change;
    spare += change;
    if (battery < 0) {
      start = town + 1;
      battery = 0;
    }
  }
  return spare < 0 ? -1 : start;
}
`;
export const go = String.raw`
# round-the-pond
func landsOnAll(hops []int) bool {
	n, at := len(hops), 0
	for hop := 1; hop <= n; hop++ {
		next := (at + hops[at]) % n
		at = (next + n) % n
		if at == 0 {
			return hop == n
		}
	}
	return false
}

# where-streams-meet
func stepsToEnd(into []int, stream int) int {
	steps := 0
	for into[stream] != -1 {
		stream = into[stream]
		steps++
	}
	return steps
}

func meetingStream(into []int, first, second int) int {
	extra := stepsToEnd(into, first) - stepsToEnd(into, second)
	for extra > 0 {
		first = into[first]
		extra--
	}
	for extra < 0 {
		second = into[second]
		extra++
	}
	for first != second {
		first = into[first]
		second = into[second]
	}
	return first
}

# clumps-adrift
func clearAdrift(pond [][]int) [][]int {
	kept := make([][]int, len(pond))
	for row := range pond {
		kept[row] = make([]int, len(pond[row]))
	}
	waiting := [][]int{}
	keep := func(row, col int) {
		if row < 0 || row >= len(pond) || col < 0 || col >= len(pond[0]) {
			return
		}
		if pond[row][col] == 0 || kept[row][col] == 1 {
			return
		}
		kept[row][col] = 1
		waiting = append(waiting, []int{row, col})
	}
	for row := range pond {
		keep(row, 0)
		keep(row, len(pond[row])-1)
	}
	if len(pond) > 0 {
		for col := range pond[0] {
			keep(0, col)
			keep(len(pond)-1, col)
		}
	}
	for len(waiting) > 0 {
		row, col := waiting[len(waiting)-1][0], waiting[len(waiting)-1][1]
		waiting = waiting[:len(waiting)-1]
		keep(row-1, col)
		keep(row+1, col)
		keep(row, col-1)
		keep(row, col+1)
	}
	return kept
}

# walk-for-ever
func canWalkForEver(paths [][]int) bool {
	// 0 is new, 1 is on this walk, and 2 is finished.
	state := make([]int, len(paths))
	var goesRound func(here int) bool
	goesRound = func(here int) bool {
		state[here] = 1
		for _, there := range paths[here] {
			if state[there] == 1 {
				return true
			}
			if state[there] == 0 && goesRound(there) {
				return true
			}
		}
		state[here] = 2
		return false
	}
	for start := range paths {
		if state[start] == 0 && goesRound(start) {
			return true
		}
	}
	return false
}

# alphabet-biscuits
type Spot struct {
	next map[byte]*Spot
	word int
}

func newSpot() *Spot {
	return &Spot{next: map[byte]*Spot{}, word: -1}
}

func wordsOnTray(tray []string, words []string) []string {
	top := newSpot()
	for i, word := range words {
		spot := top
		for k := 0; k < len(word); k++ {
			if spot.next[word[k]] == nil {
				spot.next[word[k]] = newSpot()
			}
			spot = spot.next[word[k]]
		}
		spot.word = i
	}
	found := make([]bool, len(words))
	used := make([][]bool, len(tray))
	for row := range tray {
		used[row] = make([]bool, len(tray[row]))
	}
	var trace func(row, col int, above *Spot)
	trace = func(row, col int, above *Spot) {
		if row < 0 || row >= len(tray) || col < 0 || col >= len(tray[0]) || used[row][col] {
			return
		}
		spot := above.next[tray[row][col]]
		if spot == nil {
			return
		}
		if spot.word != -1 {
			found[spot.word] = true
		}
		used[row][col] = true
		trace(row-1, col, spot)
		trace(row+1, col, spot)
		trace(row, col-1, spot)
		trace(row, col+1, spot)
		used[row][col] = false
	}
	for row := range tray {
		for col := range tray[row] {
			trace(row, col, top)
		}
	}
	out := []string{}
	for i, word := range words {
		if found[i] {
			out = append(out, word)
		}
	}
	return out
}

# one-slab-left
func biggestPatio(yard [][]int) int {
	sides := [][]int{{-1, 0}, {1, 0}, {0, -1}, {0, 1}}
	patio := make([][]int, len(yard))
	for row := range yard {
		patio[row] = make([]int, len(yard[row]))
		for col := range patio[row] {
			patio[row][col] = -1
		}
	}
	inside := func(row, col int) bool {
		return row >= 0 && row < len(yard) && col >= 0 && col < len(yard[0])
	}
	measure := func(startRow, startCol, number int) int {
		waiting := [][]int{{startRow, startCol}}
		patio[startRow][startCol] = number
		size := 0
		for len(waiting) > 0 {
			square := waiting[len(waiting)-1]
			waiting = waiting[:len(waiting)-1]
			size++
			for _, side := range sides {
				row, col := square[0]+side[0], square[1]+side[1]
				if !inside(row, col) || yard[row][col] == 0 || patio[row][col] != -1 {
					continue
				}
				patio[row][col] = number
				waiting = append(waiting, []int{row, col})
			}
		}
		return size
	}
	best := 0
	sizes := []int{}
	for row := range yard {
		for col := range yard[row] {
			if yard[row][col] == 0 || patio[row][col] != -1 {
				continue
			}
			size := measure(row, col, len(sizes))
			sizes = append(sizes, size)
			best = max(best, size)
		}
	}
	for row := range yard {
		for col := range yard[row] {
			if yard[row][col] == 1 {
				continue
			}
			touching := map[int]bool{}
			for _, side := range sides {
				r, c := row+side[0], col+side[1]
				if inside(r, c) && patio[r][c] != -1 {
					touching[patio[r][c]] = true
				}
			}
			size := 1
			for number := range touching {
				size += sizes[number]
			}
			best = max(best, size)
		}
	}
	return best
}

# rubber-bands
// One number for each place. No two places share one.
func nameOf(across, up int) int {
	return across*10001 + up
}

func countBands(pegs [][]int) int {
	there := map[int]bool{}
	for _, peg := range pegs {
		there[nameOf(peg[0], peg[1])] = true
	}
	count := 0
	for _, low := range pegs {
		for _, high := range pegs {
			left, bottom, right, top := low[0], low[1], high[0], high[1]
			if right <= left || top <= bottom {
				continue
			}
			if there[nameOf(left, top)] && there[nameOf(right, bottom)] {
				count++
			}
		}
	}
	return count
}

# round-the-swap-stalls
func canComeOutAhead(rates [][]float64) bool {
	n, tiny := len(rates), 1e-9
	gain := make([][]float64, n)
	for from, row := range rates {
		gain[from] = make([]float64, n)
		for to, rate := range row {
			gain[from][to] = math.Log(rate)
		}
	}
	best := make([]float64, n)
	for round := 1; round <= n; round++ {
		changed := false
		for from := range gain {
			for to := range gain[from] {
				total := best[from] + gain[from][to]
				if total > best[to]+tiny {
					best[to] = total
					changed = true
				}
			}
		}
		if !changed {
			return false
		}
	}
	return n > 0
}

# one-cable-from-dark
type Way struct{ to, id int }

func hasWeakCable(houses int, cables [][]int) bool {
	from := make([][]Way, houses)
	for i, pair := range cables {
		a, b := pair[0], pair[1]
		from[a] = append(from[a], Way{b, i})
		from[b] = append(from[b], Way{a, i})
	}
	depth := make([]int, houses)
	for i := range depth {
		depth[i] = -1
	}
	weak := false
	// The shallowest depth you can get back to from here on, without the cable you came by.
	var furthestBack func(house, cameBy, steps int) int
	furthestBack = func(house, cameBy, steps int) int {
		depth[house] = steps
		back := steps
		for _, cable := range from[house] {
			if cable.id == cameBy {
				continue
			}
			if depth[cable.to] != -1 {
				back = min(back, depth[cable.to])
				continue
			}
			theirs := furthestBack(cable.to, cable.id, steps+1)
			if theirs > steps {
				weak = true
			}
			back = min(back, theirs)
		}
		return back
	}
	furthestBack(0, -1, 0)
	return weak
}

# one-way-doors
func explore(next [][]int, room int, seen []bool, finished *[]int) {
	seen[room] = true
	for _, there := range next[room] {
		if !seen[there] {
			explore(next, there, seen, finished)
		}
	}
	*finished = append(*finished, room)
}

func doorsToAdd(rooms int, doors [][]int, entrance int) int {
	next := make([][]int, rooms)
	for _, door := range doors {
		next[door[0]] = append(next[door[0]], door[1])
	}
	seen, reached := make([]bool, rooms), make([]bool, rooms)
	order, ignored := []int{}, []int{}
	for room := range next {
		if !seen[room] {
			explore(next, room, seen, &order)
		}
	}
	explore(next, entrance, reached, &ignored)
	added := 0
	slices.Reverse(order)
	for _, room := range order {
		if reached[room] {
			continue
		}
		explore(next, room, reached, &ignored)
		added++
	}
	return added
}

# nobody-wants-to-swap
func matchPuppies(families [][]int, puppies [][]int) []int {
	n := len(families)
	// Where each family comes in each puppy's list. A smaller place is a better one.
	place := make([][]int, n)
	for puppy, list := range puppies {
		place[puppy] = make([]int, n)
		for i, family := range list {
			place[puppy][family] = i
		}
	}
	owner, asked, waiting := make([]int, n), make([]int, n), []int{}
	for i := 0; i < n; i++ {
		owner[i] = -1
		waiting = append(waiting, i)
	}
	for len(waiting) > 0 {
		family := waiting[len(waiting)-1]
		waiting = waiting[:len(waiting)-1]
		puppy := families[family][asked[family]]
		asked[family]++
		current := owner[puppy]
		if current == -1 {
			owner[puppy] = family
		} else if place[puppy][family] < place[puppy][current] {
			owner[puppy] = family
			waiting = append(waiting, current)
		} else {
			waiting = append(waiting, family)
		}
	}
	out := make([]int, n)
	for puppy, family := range owner {
		out[family] = puppy
	}
	return out
}

# water-for-every-cottage
func headOf(above []int, cottage int) int {
	for above[cottage] != cottage {
		above[cottage] = above[above[cottage]]
		cottage = above[cottage]
	}
	return cottage
}

func cheapestPipes(cottages int, pipes [][]int) int {
	above := make([]int, cottages)
	for i := range above {
		above[i] = i
	}
	inOrder := slices.Clone(pipes)
	slices.SortFunc(inOrder, func(a, b []int) int { return a[2] - b[2] })
	total, laid := 0, 0
	for _, pipe := range inOrder {
		a, b := headOf(above, pipe[0]), headOf(above, pipe[1])
		if a == b {
			continue
		}
		above[b] = a
		total += pipe[2]
		laid++
	}
	if laid != cottages-1 {
		return -1
	}
	return total
}

# lanterns-on-the-lawn
func apart(a, b int) int {
	return max(a-b, b-a)
}

func cableForLanterns(lanterns [][]int) int {
	n, total, now := len(lanterns), 0, 0
	lit, nearest := make([]bool, n), make([]int, n)
	for i := range nearest {
		nearest[i] = math.MaxInt
	}
	for count := 1; count < n; count++ {
		lit[now] = true
		next := -1
		for i, lantern := range lanterns {
			if lit[i] {
				continue
			}
			gap := apart(lantern[0], lanterns[now][0]) + apart(lantern[1], lanterns[now][1])
			nearest[i] = min(nearest[i], gap)
			if next == -1 || nearest[i] < nearest[next] {
				next = i
			}
		}
		total += nearest[next]
		now = next
	}
	return total
}

# across-the-warehouse
type Entry struct{ sum, moves, row, col int }
type Entries []Entry

func (h Entries) Len() int           { return len(h) }
func (h Entries) Less(i, j int) bool { return h[i].sum < h[j].sum }
func (h Entries) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *Entries) Push(entry any)    { *h = append(*h, entry.(Entry)) }
func (h *Entries) Pop() any {
	last := (*h)[len(*h)-1]
	*h = (*h)[:len(*h)-1]
	return last
}

func apart(a, b int) int {
	return max(a-b, b-a)
}

func fewestMoves(floor [][]int, start []int, goal []int) int {
	rows, cols := len(floor), len(floor[0])
	waiting, done := &Entries{}, map[int]bool{}
	add := func(row, col, moves int) {
		if row < 0 || row >= rows || col < 0 || col >= cols {
			return
		}
		if floor[row][col] == 1 || done[row*cols+col] {
			return
		}
		left := apart(row, goal[0]) + apart(col, goal[1])
		heap.Push(waiting, Entry{moves + left, moves, row, col})
	}
	add(start[0], start[1], 0)
	for waiting.Len() > 0 {
		here := heap.Pop(waiting).(Entry)
		row, col, moves := here.row, here.col, here.moves
		if row == goal[0] && col == goal[1] {
			return moves
		}
		if done[row*cols+col] {
			continue
		}
		done[row*cols+col] = true
		add(row-1, col, moves+1)
		add(row+1, col, moves+1)
		add(row, col-1, moves+1)
		add(row, col+1, moves+1)
	}
	return -1
}

# never-look-back
func findMessage(text string, message string) int {
	if message == "" {
		return 0
	}
	// How much you can keep: the longest end of what's matched that's also how the message starts.
	keep := make([]int, len(message))
	same := 0
	for i := 1; i < len(message); i++ {
		for same > 0 && message[i] != message[same] {
			same = keep[same-1]
		}
		if message[i] == message[same] {
			same++
		}
		keep[i] = same
	}
	matched := 0
	for i := 0; i < len(text); i++ {
		for matched > 0 && text[i] != message[matched] {
			matched = keep[matched-1]
		}
		if text[i] == message[matched] {
			matched++
		}
		if matched == len(message) {
			return i + 1 - matched
		}
	}
	return -1
}

# vets-waiting-room
func leastWaiting(visits []int) int {
	inOrder := slices.Clone(visits)
	slices.Sort(inOrder)
	soFar, total := 0, 0
	for _, visit := range inOrder {
		total += soFar
		soFar += visit
	}
	return total
}

# two-rows-of-sunflowers
func fitsTwoRows(first []int, second []int) bool {
	back, front := slices.Clone(first), slices.Clone(second)
	slices.Sort(back)
	slices.Sort(front)
	if front[len(front)-1] > back[len(back)-1] {
		back, front = front, back
	}
	for i := range back {
		if back[i] <= front[i] {
			return false
		}
	}
	return true
}

# pedalo-pairs
func totalSpeed(left []int, right []int, greatest bool) int {
	a, b := slices.Clone(left), slices.Clone(right)
	slices.Sort(a)
	slices.Sort(b)
	if greatest {
		slices.Reverse(b)
	}
	total := 0
	for i := range a {
		total += max(a[i], b[i])
	}
	return total
}

# a-week-of-odd-jobs
func mostInAWeek(jobs [][]int) int {
	bestFirst := slices.Clone(jobs)
	slices.SortFunc(bestFirst, func(a, b []int) int { return b[1] - a[1] })
	// Days 1 to 7. Place 0 isn't used.
	taken := make([]bool, 8)
	total := 0
	for _, job := range bestFirst {
		day := min(job[0], 7)
		for day > 0 && taken[day] {
			day--
		}
		if day == 0 {
			continue
		}
		taken[day] = true
		total += job[1]
	}
	return total
}

# two-chores-each
func soonestDone(chores []int) int {
	inOrder := slices.Clone(chores)
	slices.Sort(inOrder)
	left, right, longest := 0, len(inOrder)-1, 0
	for left < right {
		longest = max(longest, inOrder[left]+inOrder[right])
		left++
		right--
	}
	return longest
}

# round-the-coast
func firstTown(charge []int, needed []int) int {
	start, battery, spare := 0, 0, 0
	for town := range charge {
		change := charge[town] - needed[town]
		battery += change
		spare += change
		if battery < 0 {
			start = town + 1
			battery = 0
		}
	}
	if spare < 0 {
		return -1
	}
	return start
}
`;
