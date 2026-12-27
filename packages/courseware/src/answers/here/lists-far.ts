export const typescript = String.raw`
# four-tickets
function fourTickets(points: number[], target: number): number[][] {
  const list = [...points].sort((a, b) => a - b), out: number[][] = [];
  for (let a = 0; a < list.length - 3; a++) {
    if (a > 0 && list[a] === list[a - 1]) continue;
    for (let b = a + 1; b < list.length - 2; b++) {
      if (b > a + 1 && list[b] === list[b - 1]) continue;
      let left = b + 1, right = list.length - 1;
      while (left < right) {
        const sum = list[a] + list[b] + list[left] + list[right];
        if (sum < target) left++;
        else if (sum > target) right--;
        else {
          out.push([list[a], list[b], list[left], list[right]]);
          left++;
          right--;
          while (left < right && list[left] === list[left - 1]) left++;
        }
      }
    }
  }
  return out;
}

# jumbled-part
function jumbledPart(books: number[]): number[] {
  let first = -1, last = -1;
  let biggest = -Infinity, smallest = Infinity;
  for (let i = 0; i < books.length; i++) {
    if (books[i] < biggest) last = i;
    else biggest = books[i];
  }
  for (let i = books.length - 1; i >= 0; i--) {
    if (books[i] > smallest) first = i;
    else smallest = books[i];
  }
  return last === -1 ? [] : [first, last];
}

# treats-in-a-row
function fewestTreats(scores: number[]): number {
  const treats: number[] = new Array(scores.length).fill(1);
  for (let i = 1; i < scores.length; i++) {
    if (scores[i] > scores[i - 1]) treats[i] = treats[i - 1] + 1;
  }
  for (let i = scores.length - 2; i >= 0; i--) {
    if (scores[i] > scores[i + 1]) treats[i] = Math.max(treats[i], treats[i + 1] + 1);
  }
  let total = 0;
  for (const count of treats) total += count;
  return total;
}

# zigzag-beds
function zigzagBeds(beds: number[][]): number[] {
  const rows = beds.length, columns = beds[0].length, out: number[] = [];
  for (let line = 0; line < rows + columns - 1; line++) {
    const top = Math.max(0, line - columns + 1), bottom = Math.min(rows - 1, line);
    if (line % 2 === 0) {
      for (let row = top; row <= bottom; row++) out.push(beds[row][line - row]);
    } else {
      for (let row = bottom; row >= top; row--) out.push(beds[row][line - row]);
    }
  }
  return out;
}

# exact-rain
function longestExactRain(rain: number[], total: number): number[] {
  let left = 0, sum = 0, from = 0, size = 0;
  for (let right = 0; right < rain.length; right++) {
    sum += rain[right];
    while (sum > total) {
      sum -= rain[left];
      left++;
    }
    if (sum === total && right - left + 1 > size) {
      size = right - left + 1;
      from = left;
    }
  }
  return size === 0 ? [] : [from, from + size - 1];
}

# knights-meet
function turnsToMeet(first: number[], second: number[]): number {
  const jumps = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  // One number for each square, so a set can hold it.
  const square = (across: number, up: number): number => across * 1000 + up;
  const goal = square(second[0], second[1]);
  const seen = new Set<number>([square(first[0], first[1])]);
  let ring: number[][] = [first], moves = 0;
  while (!seen.has(goal)) {
    const next: number[][] = [];
    for (const [across, up] of ring) {
      for (const [x, y] of jumps) {
        const to = square(across + x, up + y);
        if (seen.has(to)) continue;
        seen.add(to);
        next.push([across + x, up + y]);
      }
    }
    ring = next;
    moves++;
  }
  return Math.ceil(moves / 2);
}

# pegboard-squares
function countSquares(pegs: number[][]): number {
  // One number for each place, so a set can hold it.
  const place = (across: number, up: number): number => across * 10000 + up;
  const there = new Set<number>(pegs.map(([across, up]) => place(across, up)));
  let sides = 0;
  for (const [ax, ay] of pegs) {
    for (const [bx, by] of pegs) {
      if (ax === bx && ay === by) continue;
      const x = bx - ax, y = by - ay;
      if (there.has(place(bx - y, by + x)) && there.has(place(ax - y, ay + x))) sides++;
    }
  }
  return sides / 4;
}

# best-pitch
function bestPitch(pitches: string[][], needs: string[]): number {
  const n = pitches.length, longest: number[] = new Array(n).fill(0);
  for (const need of needs) {
    const left: number[] = new Array(n).fill(0);
    let steps = n;
    for (let i = 0; i < n; i++) {
      steps = pitches[i].includes(need) ? 0 : steps + 1;
      left[i] = steps;
    }
    steps = n;
    for (let i = n - 1; i >= 0; i--) {
      steps = pitches[i].includes(need) ? 0 : steps + 1;
      longest[i] = Math.max(longest[i], Math.min(left[i], steps));
    }
  }
  let best = 0;
  for (let i = 1; i < n; i++) {
    if (longest[i] < longest[best]) best = i;
  }
  return best;
}

# both-free
type Span = number[];

function allFree(mine: Span[], myDay: Span, yours: Span[], yourDay: Span, minutes: number): Span[] {
  const closes = Math.min(myDay[1], yourDay[1]), out: Span[] = [];
  let freeFrom = Math.max(myDay[0], yourDay[0]);
  let i = 0, j = 0;
  while (i < mine.length || j < yours.length) {
    let next: Span;
    if (j === yours.length || (i < mine.length && mine[i][0] <= yours[j][0])) {
      next = mine[i];
      i++;
    } else {
      next = yours[j];
      j++;
    }
    const until = Math.min(next[0], closes);
    if (until - freeFrom >= minutes) out.push([freeFrom, until]);
    freeFrom = Math.max(freeFrom, next[1]);
  }
  if (closes - freeFrom >= minutes) out.push([freeFrom, closes]);
  return out;
}

# water-down-ledges
function whereItLands(ledges: number[][], tap: number): number[] {
  const columns = ledges[0].length;
  let water: number[] = new Array(columns).fill(0);
  water[tap] = 100;
  for (const row of ledges) {
    const next: number[] = new Array(columns).fill(0);
    let running = 0;
    for (let i = 0; i < columns; i++) {
      if (row[i] === 1) running += water[i] / 2;
      else {
        next[i] = water[i] + running;
        running = 0;
      }
    }
    running = 0;
    for (let i = columns - 1; i >= 0; i--) {
      if (row[i] === 1) running += water[i] / 2;
      else {
        next[i] += running;
        running = 0;
      }
    }
    water = next;
  }
  return water;
}

# canes-for-a-bed
function smallestBed(canes: number[][]): number {
  // One number for each place, so a set can hold it.
  const place = (across: number, up: number): number => across * 100000 + up;
  const there = new Set<number>(canes.map(([across, up]) => place(across, up)));
  let best = Infinity;
  for (const [left, bottom] of canes) {
    for (const [right, top] of canes) {
      if (right <= left || top <= bottom) continue;
      if (there.has(place(left, top)) && there.has(place(right, bottom))) {
        best = Math.min(best, (right - left) * (top - bottom));
      }
    }
  }
  return best === Infinity ? 0 : best;
}

# trees-in-line
function sharedFactor(a: number, b: number): number {
  while (b !== 0) {
    const rest = a % b;
    a = b;
    b = rest;
  }
  return a;
}

function mostInLine(trees: number[][]): number {
  let best = Math.min(trees.length, 1);
  for (let i = 0; i < trees.length; i++) {
    const counts = new Map<number, number>();
    for (let j = i + 1; j < trees.length; j++) {
      let x = trees[j][0] - trees[i][0], y = trees[j][1] - trees[i][1];
      const factor = sharedFactor(Math.abs(x), Math.abs(y));
      x /= factor;
      y /= factor;
      if (x < 0 || (x === 0 && y < 0)) {
        x = -x;
        y = -y;
      }
      // One number for each direction, so a map can count it.
      const direction = x * 10000 + y;
      const count = (counts.get(direction) ?? 0) + 1;
      counts.set(direction, count);
      best = Math.max(best, count + 1);
    }
  }
  return best;
}

# three-warmest
function threeWarmest(temperatures: number[]): number[] {
  let first = -Infinity, second = -Infinity, third = -Infinity;
  for (const today of temperatures) {
    if (today > first) {
      third = second;
      second = first;
      first = today;
    } else if (today > second) {
      third = second;
      second = today;
    } else if (today > third) {
      third = today;
    }
  }
  return [third, second, first];
}

# price-board
function findPrice(board: number[][], price: number): number[] {
  if (board.length === 0) return [];
  let row = 0, column = board[0].length - 1;
  while (row < board.length && column >= 0) {
    const here = board[row][column];
    if (here === price) return [row, column];
    if (here > price) column--;
    else row++;
  }
  return [];
}

# guest-book
function firstFrom(days: number[], day: number): number {
  // The first place that's this day or later.
  let low = 0, high = days.length;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (days[mid] >= day) high = mid;
    else low = mid + 1;
  }
  return low;
}

function firstAndLast(days: number[], day: number): number[] {
  const first = firstFrom(days, day);
  if (first === days.length || days[first] !== day) return [];
  return [first, firstFrom(days, day + 1) - 1];
}

# own-number
function rightLocker(labels: number[]): number {
  let low = 0, high = labels.length;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (labels[mid] >= mid) high = mid;
    else low = mid + 1;
  }
  return low < labels.length && labels[low] === low ? low : -1;
}

# middle-of-two-lines
function middleHeight(first: number[], second: number[]): number {
  if (first.length > second.length) return middleHeight(second, first);
  const everyone = first.length + second.length, half = Math.floor((everyone + 1) / 2);
  let low = 0, high = first.length;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (first[mid] < second[half - mid - 1]) low = mid + 1;
    else high = mid;
  }
  // This many of the shorter half come from the second line.
  const rest = half - low;
  let tallest = -Infinity, shortest = Infinity;
  if (low > 0) tallest = Math.max(tallest, first[low - 1]);
  if (rest > 0) tallest = Math.max(tallest, second[rest - 1]);
  if (everyone % 2 === 1) return tallest;
  if (low < first.length) shortest = Math.min(shortest, first[low]);
  if (rest < second.length) shortest = Math.min(shortest, second[rest]);
  return (tallest + shortest) / 2;
}
`;
export const java = String.raw`
# four-tickets
public List<List<Integer>> fourTickets(int[] points, int target) {
  int[] list = points.clone();
  Arrays.sort(list);
  List<List<Integer>> out = new ArrayList<>();
  for (int a = 0; a < list.length - 3; a++) {
    if (a > 0 && list[a] == list[a - 1]) continue;
    for (int b = a + 1; b < list.length - 2; b++) {
      if (b > a + 1 && list[b] == list[b - 1]) continue;
      int left = b + 1, right = list.length - 1;
      while (left < right) {
        int sum = list[a] + list[b] + list[left] + list[right];
        if (sum < target) left++;
        else if (sum > target) right--;
        else {
          out.add(List.of(list[a], list[b], list[left], list[right]));
          left++;
          right--;
          while (left < right && list[left] == list[left - 1]) left++;
        }
      }
    }
  }
  return out;
}

# jumbled-part
public int[] jumbledPart(int[] books) {
  int first = -1, last = -1;
  int biggest = Integer.MIN_VALUE, smallest = Integer.MAX_VALUE;
  for (int i = 0; i < books.length; i++) {
    if (books[i] < biggest) last = i;
    else biggest = books[i];
  }
  for (int i = books.length - 1; i >= 0; i--) {
    if (books[i] > smallest) first = i;
    else smallest = books[i];
  }
  return last == -1 ? new int[0] : new int[] {first, last};
}

# treats-in-a-row
public int fewestTreats(int[] scores) {
  int[] treats = new int[scores.length];
  Arrays.fill(treats, 1);
  for (int i = 1; i < scores.length; i++) {
    if (scores[i] > scores[i - 1]) treats[i] = treats[i - 1] + 1;
  }
  for (int i = scores.length - 2; i >= 0; i--) {
    if (scores[i] > scores[i + 1]) treats[i] = Math.max(treats[i], treats[i + 1] + 1);
  }
  int total = 0;
  for (int count : treats) total += count;
  return total;
}

# zigzag-beds
public List<Integer> zigzagBeds(int[][] beds) {
  int rows = beds.length, columns = beds[0].length;
  List<Integer> out = new ArrayList<>();
  for (int line = 0; line < rows + columns - 1; line++) {
    int top = Math.max(0, line - columns + 1), bottom = Math.min(rows - 1, line);
    if (line % 2 == 0) {
      for (int row = top; row <= bottom; row++) out.add(beds[row][line - row]);
    } else {
      for (int row = bottom; row >= top; row--) out.add(beds[row][line - row]);
    }
  }
  return out;
}

# exact-rain
public int[] longestExactRain(int[] rain, int total) {
  int left = 0, sum = 0, from = 0, size = 0;
  for (int right = 0; right < rain.length; right++) {
    sum += rain[right];
    while (sum > total) {
      sum -= rain[left];
      left++;
    }
    if (sum == total && right - left + 1 > size) {
      size = right - left + 1;
      from = left;
    }
  }
  return size == 0 ? new int[0] : new int[] {from, from + size - 1};
}

# knights-meet
private int square(int across, int up) {
  // One number for each square, so a set can hold it.
  return across * 1000 + up;
}

public int turnsToMeet(int[] first, int[] second) {
  int[][] jumps = {{1, 2}, {2, 1}, {2, -1}, {1, -2}, {-1, -2}, {-2, -1}, {-2, 1}, {-1, 2}};
  int goal = square(second[0], second[1]), moves = 0;
  Set<Integer> seen = new HashSet<>();
  seen.add(square(first[0], first[1]));
  List<int[]> ring = new ArrayList<>();
  ring.add(first);
  while (!seen.contains(goal)) {
    List<int[]> next = new ArrayList<>();
    for (int[] here : ring) {
      for (int[] jump : jumps) {
        int across = here[0] + jump[0], up = here[1] + jump[1];
        if (seen.contains(square(across, up))) continue;
        seen.add(square(across, up));
        next.add(new int[] {across, up});
      }
    }
    ring = next;
    moves++;
  }
  return (moves + 1) / 2;
}

# pegboard-squares
private int place(int across, int up) {
  // One number for each place, so a set can hold it.
  return across * 10000 + up;
}

public int countSquares(int[][] pegs) {
  Set<Integer> there = new HashSet<>();
  for (int[] peg : pegs) there.add(place(peg[0], peg[1]));
  int sides = 0;
  for (int[] a : pegs) {
    for (int[] b : pegs) {
      if (a[0] == b[0] && a[1] == b[1]) continue;
      int x = b[0] - a[0], y = b[1] - a[1];
      boolean third = there.contains(place(b[0] - y, b[1] + x));
      boolean fourth = there.contains(place(a[0] - y, a[1] + x));
      if (third && fourth) sides++;
    }
  }
  return sides / 4;
}

# best-pitch
public int bestPitch(List<List<String>> pitches, List<String> needs) {
  int n = pitches.size();
  int[] longest = new int[n];
  for (String need : needs) {
    int[] left = new int[n];
    int steps = n;
    for (int i = 0; i < n; i++) {
      steps = pitches.get(i).contains(need) ? 0 : steps + 1;
      left[i] = steps;
    }
    steps = n;
    for (int i = n - 1; i >= 0; i--) {
      steps = pitches.get(i).contains(need) ? 0 : steps + 1;
      longest[i] = Math.max(longest[i], Math.min(left[i], steps));
    }
  }
  int best = 0;
  for (int i = 1; i < n; i++) {
    if (longest[i] < longest[best]) best = i;
  }
  return best;
}

# both-free
public List<int[]> allFree(int[][] mine, int[] myDay, int[][] yours, int[] yourDay, int minutes) {
  int freeFrom = Math.max(myDay[0], yourDay[0]), closes = Math.min(myDay[1], yourDay[1]);
  List<int[]> out = new ArrayList<>();
  int i = 0, j = 0;
  while (i < mine.length || j < yours.length) {
    int[] next;
    if (j == yours.length || (i < mine.length && mine[i][0] <= yours[j][0])) {
      next = mine[i];
      i++;
    } else {
      next = yours[j];
      j++;
    }
    int until = Math.min(next[0], closes);
    if (until - freeFrom >= minutes) out.add(new int[] {freeFrom, until});
    freeFrom = Math.max(freeFrom, next[1]);
  }
  if (closes - freeFrom >= minutes) out.add(new int[] {freeFrom, closes});
  return out;
}

# water-down-ledges
public double[] whereItLands(int[][] ledges, int tap) {
  int columns = ledges[0].length;
  double[] water = new double[columns];
  water[tap] = 100;
  for (int[] row : ledges) {
    double[] next = new double[columns];
    double running = 0;
    for (int i = 0; i < columns; i++) {
      if (row[i] == 1) running += water[i] / 2;
      else {
        next[i] = water[i] + running;
        running = 0;
      }
    }
    running = 0;
    for (int i = columns - 1; i >= 0; i--) {
      if (row[i] == 1) running += water[i] / 2;
      else {
        next[i] += running;
        running = 0;
      }
    }
    water = next;
  }
  return water;
}

# canes-for-a-bed
private int place(int across, int up) {
  // One number for each place, so a set can hold it.
  return across * 100000 + up;
}

public int smallestBed(int[][] canes) {
  Set<Integer> there = new HashSet<>();
  for (int[] cane : canes) there.add(place(cane[0], cane[1]));
  int best = Integer.MAX_VALUE;
  for (int[] low : canes) {
    for (int[] high : canes) {
      int wide = high[0] - low[0], tall = high[1] - low[1];
      if (wide <= 0 || tall <= 0) continue;
      if (there.contains(place(low[0], high[1])) && there.contains(place(high[0], low[1]))) {
        best = Math.min(best, wide * tall);
      }
    }
  }
  return best == Integer.MAX_VALUE ? 0 : best;
}

# trees-in-line
private int sharedFactor(int a, int b) {
  while (b != 0) {
    int rest = a % b;
    a = b;
    b = rest;
  }
  return a;
}

public int mostInLine(int[][] trees) {
  int best = Math.min(trees.length, 1);
  for (int i = 0; i < trees.length; i++) {
    Map<Integer, Integer> counts = new HashMap<>();
    for (int j = i + 1; j < trees.length; j++) {
      int x = trees[j][0] - trees[i][0], y = trees[j][1] - trees[i][1];
      int factor = sharedFactor(Math.abs(x), Math.abs(y));
      x /= factor;
      y /= factor;
      if (x < 0 || (x == 0 && y < 0)) {
        x = -x;
        y = -y;
      }
      // One number for each direction, so a map can count it.
      int direction = x * 10000 + y;
      int count = counts.getOrDefault(direction, 0) + 1;
      counts.put(direction, count);
      best = Math.max(best, count + 1);
    }
  }
  return best;
}

# three-warmest
public int[] threeWarmest(int[] temperatures) {
  int first = Integer.MIN_VALUE, second = Integer.MIN_VALUE, third = Integer.MIN_VALUE;
  for (int today : temperatures) {
    if (today > first) {
      third = second;
      second = first;
      first = today;
    } else if (today > second) {
      third = second;
      second = today;
    } else if (today > third) {
      third = today;
    }
  }
  return new int[] {third, second, first};
}

# price-board
public int[] findPrice(int[][] board, int price) {
  if (board.length == 0) return new int[0];
  int row = 0, column = board[0].length - 1;
  while (row < board.length && column >= 0) {
    int here = board[row][column];
    if (here == price) return new int[] {row, column};
    if (here > price) column--;
    else row++;
  }
  return new int[0];
}

# guest-book
private int firstFrom(int[] days, int day) {
  // The first place that's this day or later.
  int low = 0, high = days.length;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (days[mid] >= day) high = mid;
    else low = mid + 1;
  }
  return low;
}

public int[] firstAndLast(int[] days, int day) {
  int first = firstFrom(days, day);
  if (first == days.length || days[first] != day) return new int[0];
  return new int[] {first, firstFrom(days, day + 1) - 1};
}

# own-number
public int rightLocker(int[] labels) {
  int low = 0, high = labels.length;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (labels[mid] >= mid) high = mid;
    else low = mid + 1;
  }
  return low < labels.length && labels[low] == low ? low : -1;
}

# middle-of-two-lines
public double middleHeight(int[] first, int[] second) {
  if (first.length > second.length) return middleHeight(second, first);
  int everyone = first.length + second.length, half = (everyone + 1) / 2;
  int low = 0, high = first.length;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (first[mid] < second[half - mid - 1]) low = mid + 1;
    else high = mid;
  }
  // This many of the shorter half come from the second line.
  int rest = half - low;
  int tallest = Integer.MIN_VALUE, shortest = Integer.MAX_VALUE;
  if (low > 0) tallest = Math.max(tallest, first[low - 1]);
  if (rest > 0) tallest = Math.max(tallest, second[rest - 1]);
  if (everyone % 2 == 1) return tallest;
  if (low < first.length) shortest = Math.min(shortest, first[low]);
  if (rest < second.length) shortest = Math.min(shortest, second[rest]);
  return (tallest + shortest) / 2.0;
}
`;
export const cpp = String.raw`
# four-tickets
vector<vector<int>> fourTickets(vector<int> points, int target) {
  sort(points.begin(), points.end());
  vector<vector<int>> out;
  int n = points.size();
  for (int a = 0; a < n - 3; a++) {
    if (a > 0 && points[a] == points[a - 1]) continue;
    for (int b = a + 1; b < n - 2; b++) {
      if (b > a + 1 && points[b] == points[b - 1]) continue;
      int left = b + 1, right = n - 1;
      while (left < right) {
        int sum = points[a] + points[b] + points[left] + points[right];
        if (sum < target) left++;
        else if (sum > target) right--;
        else {
          out.push_back({points[a], points[b], points[left], points[right]});
          left++;
          right--;
          while (left < right && points[left] == points[left - 1]) left++;
        }
      }
    }
  }
  return out;
}

# jumbled-part
vector<int> jumbledPart(const vector<int>& books) {
  int n = books.size(), first = -1, last = -1;
  int biggest = INT_MIN, smallest = INT_MAX;
  for (int i = 0; i < n; i++) {
    if (books[i] < biggest) last = i;
    else biggest = books[i];
  }
  for (int i = n - 1; i >= 0; i--) {
    if (books[i] > smallest) first = i;
    else smallest = books[i];
  }
  if (last == -1) return {};
  return {first, last};
}

# treats-in-a-row
int fewestTreats(const vector<int>& scores) {
  int n = scores.size(), total = 0;
  vector<int> treats(n, 1);
  for (int i = 1; i < n; i++) {
    if (scores[i] > scores[i - 1]) treats[i] = treats[i - 1] + 1;
  }
  for (int i = n - 2; i >= 0; i--) {
    if (scores[i] > scores[i + 1]) treats[i] = max(treats[i], treats[i + 1] + 1);
  }
  for (int count : treats) total += count;
  return total;
}

# zigzag-beds
vector<int> zigzagBeds(const vector<vector<int>>& beds) {
  int rows = beds.size(), columns = beds[0].size();
  vector<int> out;
  for (int line = 0; line < rows + columns - 1; line++) {
    int top = max(0, line - columns + 1), bottom = min(rows - 1, line);
    if (line % 2 == 0) {
      for (int row = top; row <= bottom; row++) out.push_back(beds[row][line - row]);
    } else {
      for (int row = bottom; row >= top; row--) out.push_back(beds[row][line - row]);
    }
  }
  return out;
}

# exact-rain
vector<int> longestExactRain(const vector<int>& rain, int total) {
  int left = 0, sum = 0, from = 0, size = 0;
  for (int right = 0; right < rain.size(); right++) {
    sum += rain[right];
    while (sum > total) {
      sum -= rain[left];
      left++;
    }
    if (sum == total && right - left + 1 > size) {
      size = right - left + 1;
      from = left;
    }
  }
  if (size == 0) return {};
  return {from, from + size - 1};
}

# knights-meet
int square(int across, int up) {
  // One number for each square, so a set can hold it.
  return across * 1000 + up;
}

int turnsToMeet(const vector<int>& first, const vector<int>& second) {
  vector<vector<int>> jumps = {{1, 2}, {2, 1}, {2, -1}, {1, -2},
                               {-1, -2}, {-2, -1}, {-2, 1}, {-1, 2}};
  int goal = square(second[0], second[1]), moves = 0;
  unordered_set<int> seen;
  seen.insert(square(first[0], first[1]));
  vector<vector<int>> ring = {first};
  while (!seen.count(goal)) {
    vector<vector<int>> next;
    for (const vector<int>& here : ring) {
      for (const vector<int>& jump : jumps) {
        int across = here[0] + jump[0], up = here[1] + jump[1];
        if (seen.count(square(across, up))) continue;
        seen.insert(square(across, up));
        next.push_back({across, up});
      }
    }
    ring = next;
    moves++;
  }
  return (moves + 1) / 2;
}

# pegboard-squares
int place(int across, int up) {
  // One number for each place, so a set can hold it.
  return across * 10000 + up;
}

int countSquares(const vector<vector<int>>& pegs) {
  unordered_set<int> there;
  for (const vector<int>& peg : pegs) there.insert(place(peg[0], peg[1]));
  int sides = 0;
  for (const vector<int>& a : pegs) {
    for (const vector<int>& b : pegs) {
      if (a[0] == b[0] && a[1] == b[1]) continue;
      int x = b[0] - a[0], y = b[1] - a[1];
      bool third = there.count(place(b[0] - y, b[1] + x)) > 0;
      bool fourth = there.count(place(a[0] - y, a[1] + x)) > 0;
      if (third && fourth) sides++;
    }
  }
  return sides / 4;
}

# best-pitch
bool has(const vector<string>& pitch, const string& need) {
  for (const string& thing : pitch) {
    if (thing == need) return true;
  }
  return false;
}

int bestPitch(const vector<vector<string>>& pitches, const vector<string>& needs) {
  int n = pitches.size();
  vector<int> longest(n, 0);
  for (const string& need : needs) {
    vector<int> left(n, 0);
    int steps = n;
    for (int i = 0; i < n; i++) {
      steps = has(pitches[i], need) ? 0 : steps + 1;
      left[i] = steps;
    }
    steps = n;
    for (int i = n - 1; i >= 0; i--) {
      steps = has(pitches[i], need) ? 0 : steps + 1;
      longest[i] = max(longest[i], min(left[i], steps));
    }
  }
  int best = 0;
  for (int i = 1; i < n; i++) {
    if (longest[i] < longest[best]) best = i;
  }
  return best;
}

# both-free
vector<vector<int>> allFree(const vector<vector<int>>& mine, const vector<int>& myDay, const vector<vector<int>>& yours, const vector<int>& yourDay, int minutes) {
  int freeFrom = max(myDay[0], yourDay[0]), closes = min(myDay[1], yourDay[1]);
  vector<vector<int>> out;
  int i = 0, j = 0, n = mine.size(), m = yours.size();
  while (i < n || j < m) {
    vector<int> next;
    if (j == m || (i < n && mine[i][0] <= yours[j][0])) {
      next = mine[i];
      i++;
    } else {
      next = yours[j];
      j++;
    }
    int until = min(next[0], closes);
    if (until - freeFrom >= minutes) out.push_back({freeFrom, until});
    freeFrom = max(freeFrom, next[1]);
  }
  if (closes - freeFrom >= minutes) out.push_back({freeFrom, closes});
  return out;
}

# water-down-ledges
vector<double> whereItLands(const vector<vector<int>>& ledges, int tap) {
  int columns = ledges[0].size();
  vector<double> water(columns, 0);
  water[tap] = 100;
  for (const vector<int>& row : ledges) {
    vector<double> next(columns, 0);
    double running = 0;
    for (int i = 0; i < columns; i++) {
      if (row[i] == 1) running += water[i] / 2;
      else {
        next[i] = water[i] + running;
        running = 0;
      }
    }
    running = 0;
    for (int i = columns - 1; i >= 0; i--) {
      if (row[i] == 1) running += water[i] / 2;
      else {
        next[i] += running;
        running = 0;
      }
    }
    water = next;
  }
  return water;
}

# canes-for-a-bed
int place(int across, int up) {
  // One number for each place, so a set can hold it.
  return across * 100000 + up;
}

int smallestBed(const vector<vector<int>>& canes) {
  unordered_set<int> there;
  for (const vector<int>& cane : canes) there.insert(place(cane[0], cane[1]));
  int best = INT_MAX;
  for (const vector<int>& low : canes) {
    for (const vector<int>& high : canes) {
      int wide = high[0] - low[0], tall = high[1] - low[1];
      if (wide <= 0 || tall <= 0) continue;
      if (there.count(place(low[0], high[1])) && there.count(place(high[0], low[1]))) {
        best = min(best, wide * tall);
      }
    }
  }
  return best == INT_MAX ? 0 : best;
}

# trees-in-line
int sharedFactor(int a, int b) {
  while (b != 0) {
    int rest = a % b;
    a = b;
    b = rest;
  }
  return a;
}

int mostInLine(const vector<vector<int>>& trees) {
  int n = trees.size(), best = min(n, 1);
  for (int i = 0; i < n; i++) {
    unordered_map<int, int> counts;
    for (int j = i + 1; j < n; j++) {
      int x = trees[j][0] - trees[i][0], y = trees[j][1] - trees[i][1];
      int factor = sharedFactor(abs(x), abs(y));
      x /= factor;
      y /= factor;
      if (x < 0 || (x == 0 && y < 0)) {
        x = -x;
        y = -y;
      }
      // One number for each direction, so a map can count it.
      int direction = x * 10000 + y;
      counts[direction]++;
      best = max(best, counts[direction] + 1);
    }
  }
  return best;
}

# three-warmest
vector<int> threeWarmest(const vector<int>& temperatures) {
  int first = INT_MIN, second = INT_MIN, third = INT_MIN;
  for (int today : temperatures) {
    if (today > first) {
      third = second;
      second = first;
      first = today;
    } else if (today > second) {
      third = second;
      second = today;
    } else if (today > third) {
      third = today;
    }
  }
  return {third, second, first};
}

# price-board
vector<int> findPrice(const vector<vector<int>>& board, int price) {
  if (board.empty()) return {};
  int rows = board.size(), row = 0, column = (int)board[0].size() - 1;
  while (row < rows && column >= 0) {
    int here = board[row][column];
    if (here == price) return {row, column};
    if (here > price) column--;
    else row++;
  }
  return {};
}

# guest-book
int firstFrom(const vector<int>& days, int day) {
  // The first place that's this day or later.
  int low = 0, high = days.size();
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (days[mid] >= day) high = mid;
    else low = mid + 1;
  }
  return low;
}

vector<int> firstAndLast(const vector<int>& days, int day) {
  int n = days.size(), first = firstFrom(days, day);
  if (first == n || days[first] != day) return {};
  return {first, firstFrom(days, day + 1) - 1};
}

# own-number
int rightLocker(const vector<int>& labels) {
  int n = labels.size(), low = 0, high = n;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (labels[mid] >= mid) high = mid;
    else low = mid + 1;
  }
  return low < n && labels[low] == low ? low : -1;
}

# middle-of-two-lines
double middleHeight(const vector<int>& first, const vector<int>& second) {
  int n = first.size(), m = second.size();
  if (n > m) return middleHeight(second, first);
  int half = (n + m + 1) / 2, low = 0, high = n;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (first[mid] < second[half - mid - 1]) low = mid + 1;
    else high = mid;
  }
  // This many of the shorter half come from the second line.
  int rest = half - low;
  int tallest = INT_MIN, shortest = INT_MAX;
  if (low > 0) tallest = max(tallest, first[low - 1]);
  if (rest > 0) tallest = max(tallest, second[rest - 1]);
  if ((n + m) % 2 == 1) return tallest;
  if (low < n) shortest = min(shortest, first[low]);
  if (rest < m) shortest = min(shortest, second[rest]);
  return (tallest + shortest) / 2.0;
}
`;
export const go = String.raw`
# four-tickets
func fourTickets(points []int, target int) [][]int {
	list := slices.Clone(points)
	slices.Sort(list)
	out := [][]int{}
	for a := 0; a < len(list)-3; a++ {
		if a > 0 && list[a] == list[a-1] {
			continue
		}
		for b := a + 1; b < len(list)-2; b++ {
			if b > a+1 && list[b] == list[b-1] {
				continue
			}
			left, right := b+1, len(list)-1
			for left < right {
				sum := list[a] + list[b] + list[left] + list[right]
				if sum < target {
					left++
				} else if sum > target {
					right--
				} else {
					out = append(out, []int{list[a], list[b], list[left], list[right]})
					left++
					right--
					for left < right && list[left] == list[left-1] {
						left++
					}
				}
			}
		}
	}
	return out
}

# jumbled-part
func jumbledPart(books []int) []int {
	first, last := -1, -1
	biggest, smallest := math.MinInt, math.MaxInt
	for i := 0; i < len(books); i++ {
		if books[i] < biggest {
			last = i
		} else {
			biggest = books[i]
		}
	}
	for i := len(books) - 1; i >= 0; i-- {
		if books[i] > smallest {
			first = i
		} else {
			smallest = books[i]
		}
	}
	if last == -1 {
		return []int{}
	}
	return []int{first, last}
}

# treats-in-a-row
func fewestTreats(scores []int) int {
	treats := make([]int, len(scores))
	for i := range treats {
		treats[i] = 1
	}
	for i := 1; i < len(scores); i++ {
		if scores[i] > scores[i-1] {
			treats[i] = treats[i-1] + 1
		}
	}
	for i := len(scores) - 2; i >= 0; i-- {
		if scores[i] > scores[i+1] {
			treats[i] = max(treats[i], treats[i+1]+1)
		}
	}
	total := 0
	for _, count := range treats {
		total += count
	}
	return total
}

# zigzag-beds
func zigzagBeds(beds [][]int) []int {
	rows, columns := len(beds), len(beds[0])
	out := []int{}
	for line := 0; line < rows+columns-1; line++ {
		top, bottom := max(0, line-columns+1), min(rows-1, line)
		if line%2 == 0 {
			for row := top; row <= bottom; row++ {
				out = append(out, beds[row][line-row])
			}
		} else {
			for row := bottom; row >= top; row-- {
				out = append(out, beds[row][line-row])
			}
		}
	}
	return out
}

# exact-rain
func longestExactRain(rain []int, total int) []int {
	left, sum, from, size := 0, 0, 0, 0
	for right, today := range rain {
		sum += today
		for sum > total {
			sum -= rain[left]
			left++
		}
		if sum == total && right-left+1 > size {
			size = right - left + 1
			from = left
		}
	}
	if size == 0 {
		return []int{}
	}
	return []int{from, from + size - 1}
}

# knights-meet
func square(across, up int) int {
	// One number for each square, so a map can hold it.
	return across*1000 + up
}

func turnsToMeet(first []int, second []int) int {
	jumps := [][]int{{1, 2}, {2, 1}, {2, -1}, {1, -2}, {-1, -2}, {-2, -1}, {-2, 1}, {-1, 2}}
	goal := square(second[0], second[1])
	seen := map[int]bool{square(first[0], first[1]): true}
	ring := [][]int{first}
	moves := 0
	for !seen[goal] {
		next := [][]int{}
		for _, here := range ring {
			for _, jump := range jumps {
				across, up := here[0]+jump[0], here[1]+jump[1]
				if seen[square(across, up)] {
					continue
				}
				seen[square(across, up)] = true
				next = append(next, []int{across, up})
			}
		}
		ring = next
		moves++
	}
	return (moves + 1) / 2
}

# pegboard-squares
func place(across, up int) int {
	// One number for each place, so a map can hold it.
	return across*10000 + up
}

func countSquares(pegs [][]int) int {
	there := map[int]bool{}
	for _, peg := range pegs {
		there[place(peg[0], peg[1])] = true
	}
	sides := 0
	for _, a := range pegs {
		for _, b := range pegs {
			if a[0] == b[0] && a[1] == b[1] {
				continue
			}
			x, y := b[0]-a[0], b[1]-a[1]
			if there[place(b[0]-y, b[1]+x)] && there[place(a[0]-y, a[1]+x)] {
				sides++
			}
		}
	}
	return sides / 4
}

# best-pitch
func bestPitch(pitches [][]string, needs []string) int {
	n := len(pitches)
	longest := make([]int, n)
	for _, need := range needs {
		left := make([]int, n)
		steps := n
		for i := 0; i < n; i++ {
			steps++
			if slices.Contains(pitches[i], need) {
				steps = 0
			}
			left[i] = steps
		}
		steps = n
		for i := n - 1; i >= 0; i-- {
			steps++
			if slices.Contains(pitches[i], need) {
				steps = 0
			}
			longest[i] = max(longest[i], min(left[i], steps))
		}
	}
	best := 0
	for i := 1; i < n; i++ {
		if longest[i] < longest[best] {
			best = i
		}
	}
	return best
}

# both-free
func allFree(mine [][]int, myDay []int, yours [][]int, yourDay []int, minutes int) [][]int {
	freeFrom, closes := max(myDay[0], yourDay[0]), min(myDay[1], yourDay[1])
	out := [][]int{}
	i, j := 0, 0
	for i < len(mine) || j < len(yours) {
		next := []int{}
		if j == len(yours) || (i < len(mine) && mine[i][0] <= yours[j][0]) {
			next = mine[i]
			i++
		} else {
			next = yours[j]
			j++
		}
		until := min(next[0], closes)
		if until-freeFrom >= minutes {
			out = append(out, []int{freeFrom, until})
		}
		freeFrom = max(freeFrom, next[1])
	}
	if closes-freeFrom >= minutes {
		out = append(out, []int{freeFrom, closes})
	}
	return out
}

# water-down-ledges
func whereItLands(ledges [][]int, tap int) []float64 {
	columns := len(ledges[0])
	water := make([]float64, columns)
	water[tap] = 100
	for _, row := range ledges {
		next := make([]float64, columns)
		running := 0.0
		for i := 0; i < columns; i++ {
			if row[i] == 1 {
				running += water[i] / 2
			} else {
				next[i] = water[i] + running
				running = 0
			}
		}
		running = 0
		for i := columns - 1; i >= 0; i-- {
			if row[i] == 1 {
				running += water[i] / 2
			} else {
				next[i] += running
				running = 0
			}
		}
		water = next
	}
	return water
}

# canes-for-a-bed
func place(across, up int) int {
	// One number for each place, so a map can hold it.
	return across*100000 + up
}

func smallestBed(canes [][]int) int {
	there := map[int]bool{}
	for _, cane := range canes {
		there[place(cane[0], cane[1])] = true
	}
	best := math.MaxInt
	for _, low := range canes {
		for _, high := range canes {
			wide, tall := high[0]-low[0], high[1]-low[1]
			if wide <= 0 || tall <= 0 {
				continue
			}
			if there[place(low[0], high[1])] && there[place(high[0], low[1])] {
				best = min(best, wide*tall)
			}
		}
	}
	if best == math.MaxInt {
		return 0
	}
	return best
}

# trees-in-line
func sharedFactor(a, b int) int {
	for b != 0 {
		a, b = b, a%b
	}
	return a
}

func size(a int) int {
	if a < 0 {
		return -a
	}
	return a
}

func mostInLine(trees [][]int) int {
	best := min(len(trees), 1)
	for i := range trees {
		counts := map[int]int{}
		for j := i + 1; j < len(trees); j++ {
			x, y := trees[j][0]-trees[i][0], trees[j][1]-trees[i][1]
			factor := sharedFactor(size(x), size(y))
			x /= factor
			y /= factor
			if x < 0 || (x == 0 && y < 0) {
				x, y = -x, -y
			}
			// One number for each direction, so a map can count it.
			direction := x*10000 + y
			counts[direction]++
			best = max(best, counts[direction]+1)
		}
	}
	return best
}

# three-warmest
func threeWarmest(temperatures []int) []int {
	first, second, third := math.MinInt, math.MinInt, math.MinInt
	for _, today := range temperatures {
		if today > first {
			third = second
			second = first
			first = today
		} else if today > second {
			third = second
			second = today
		} else if today > third {
			third = today
		}
	}
	return []int{third, second, first}
}

# price-board
func findPrice(board [][]int, price int) []int {
	if len(board) == 0 {
		return []int{}
	}
	row, column := 0, len(board[0])-1
	for row < len(board) && column >= 0 {
		here := board[row][column]
		if here == price {
			return []int{row, column}
		}
		if here > price {
			column--
		} else {
			row++
		}
	}
	return []int{}
}

# guest-book
func firstFrom(days []int, day int) int {
	// The first place that's this day or later.
	low, high := 0, len(days)
	for low < high {
		mid := low + (high-low)/2
		if days[mid] >= day {
			high = mid
		} else {
			low = mid + 1
		}
	}
	return low
}

func firstAndLast(days []int, day int) []int {
	first := firstFrom(days, day)
	if first == len(days) || days[first] != day {
		return []int{}
	}
	return []int{first, firstFrom(days, day+1) - 1}
}

# own-number
func rightLocker(labels []int) int {
	low, high := 0, len(labels)
	for low < high {
		mid := low + (high-low)/2
		if labels[mid] >= mid {
			high = mid
		} else {
			low = mid + 1
		}
	}
	if low < len(labels) && labels[low] == low {
		return low
	}
	return -1
}

# middle-of-two-lines
func middleHeight(first []int, second []int) float64 {
	if len(first) > len(second) {
		return middleHeight(second, first)
	}
	everyone := len(first) + len(second)
	half := (everyone + 1) / 2
	low, high := 0, len(first)
	for low < high {
		mid := low + (high-low)/2
		if first[mid] < second[half-mid-1] {
			low = mid + 1
		} else {
			high = mid
		}
	}
	// This many of the shorter half come from the second line.
	rest := half - low
	tallest, shortest := math.MinInt, math.MaxInt
	if low > 0 {
		tallest = max(tallest, first[low-1])
	}
	if rest > 0 {
		tallest = max(tallest, second[rest-1])
	}
	if everyone%2 == 1 {
		return float64(tallest)
	}
	if low < len(first) {
		shortest = min(shortest, first[low])
	}
	if rest < len(second) {
		shortest = min(shortest, second[rest])
	}
	return float64(tallest+shortest) / 2
}
`;
