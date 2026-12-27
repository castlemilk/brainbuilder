export const typescript = String.raw`
# exact-money
function handfulsFor(coins: number[], price: number): number {
  const handfuls = new Array<number>(price + 1).fill(0);
  handfuls[0] = 1;
  for (const coin of coins) {
    for (let amount = coin; amount <= price; amount++) {
      handfuls[amount] += handfuls[amount - coin];
    }
  }
  return handfuls[price];
}

# heavier-each-time
function heaviestPick(weights: number[]): number[] {
  const most: number[] = [], before: number[] = [];
  let end = -1;
  for (let i = 0; i < weights.length; i++) {
    most[i] = weights[i];
    before[i] = -1;
    for (let j = 0; j < i; j++) {
      if (weights[j] < weights[i] && most[j] + weights[i] > most[i]) {
        most[i] = most[j] + weights[i];
        before[i] = j;
      }
    }
    if (end === -1 || most[i] > most[end]) end = i;
  }
  const chosen: number[] = [];
  for (let at = end; at !== -1; at = before[at]) chosen.push(weights[at]);
  return chosen.reverse();
}

# rain-on-the-wall
function waterLeft(heights: number[]): number {
  let left = 0, right = heights.length - 1;
  let leftTall = 0, rightTall = 0, water = 0;
  while (left <= right) {
    if (leftTall <= rightTall) {
      leftTall = Math.max(leftTall, heights[left]);
      water += leftTall - heights[left];
      left++;
    } else {
      rightTall = Math.max(rightTall, heights[right]);
      water += rightTall - heights[right];
      right--;
    }
  }
  return water;
}

# crate-tower
function fitsOn(top: number[], under: number[]): boolean {
  return top[0] < under[0] && top[1] < under[1] && top[2] < under[2];
}

function tallestTower(crates: number[][]): number {
  const order = [...crates].sort((a, b) => b[0] - a[0]);
  const tallest: number[] = [];
  let best = 0;
  for (let i = 0; i < order.length; i++) {
    let under = 0;
    for (let j = 0; j < i; j++) {
      if (fitsOn(order[i], order[j])) under = Math.max(under, tallest[j]);
    }
    tallest[i] = under + order[i][2];
    best = Math.max(best, tallest[i]);
  }
  return best;
}

# lost-spaces
function fewestSpaces(digits: string, known: string[]): number {
  const pieces = new Array<number>(digits.length + 1).fill(Infinity);
  pieces[0] = 0;
  for (let i = 0; i < digits.length; i++) {
    if (pieces[i] === Infinity) continue;
    for (const number of known) {
      if (digits.startsWith(number, i)) {
        const end = i + number.length;
        pieces[end] = Math.min(pieces[end], pieces[i] + 1);
      }
    }
  }
  const fewest = pieces[digits.length];
  return fewest === Infinity ? -1 : fewest - 1;
}

# best-patch
function bestPatch(field: number[][], size: number): number {
  const rows = field.length, cols = field[0].length;
  const total = Array.from({ length: rows + 1 }, () => new Array<number>(cols + 1).fill(0));
  let best = -Infinity;
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const above = total[r - 1][c], beside = total[r][c - 1];
      total[r][c] = field[r - 1][c - 1] + above + beside - total[r - 1][c - 1];
      if (r < size || c < size) continue;
      const over = total[r - size][c], left = total[r][c - size];
      best = Math.max(best, total[r][c] - over - left + total[r - size][c - size]);
    }
  }
  return best;
}

# two-zip-wires
function biggestDrops(heights: number[]): number {
  if (heights.length < 4) return 0;
  let first = -Infinity, wire = -Infinity, third = -Infinity, both = -Infinity;
  for (const height of heights) {
    both = Math.max(both, third - height);
    third = Math.max(third, wire + height);
    wire = Math.max(wire, first - height);
    first = Math.max(first, height);
  }
  return both;
}

# coloured-dice
function waysToRoll(dice: number, sides: number, total: number): number {
  let ways = new Array<number>(total + 1).fill(0);
  ways[0] = 1;
  for (let die = 1; die <= dice; die++) {
    const next = new Array<number>(total + 1).fill(0);
    for (let sum = 1; sum <= total; sum++) {
      for (let shows = 1; shows <= sides && shows <= sum; shows++) {
        next[sum] += ways[sum - shows];
      }
    }
    ways = next;
  }
  return ways[total];
}

# fudge-cuts
function bestCuts(prices: number[], length: number): number[] {
  const most: number[] = [0], first: number[] = [0];
  for (let bar = 1; bar <= length; bar++) {
    most[bar] = -1;
    for (let piece = 1; piece <= prices.length && piece <= bar; piece++) {
      const makes = prices[piece - 1] + most[bar - piece];
      if (makes > most[bar]) {
        most[bar] = makes;
        first[bar] = piece;
      }
    }
  }
  const cuts: number[] = [];
  for (let left = length; left > 0; left -= first[left]) cuts.push(first[left]);
  return cuts;
}

# coffee-round-trips
function mostMade(prices: number[], trips: number): number {
  const holding = new Array<number>(trips + 1).fill(-Infinity);
  const sold = new Array<number>(trips + 1).fill(0);
  for (const price of prices) {
    for (let trip = 1; trip <= trips; trip++) {
      holding[trip] = Math.max(holding[trip], sold[trip - 1] - price);
      sold[trip] = Math.max(sold[trip], holding[trip] + price);
    }
  }
  return sold[trips];
}

# banner-cuts
function fewestCuts(letters: string): number {
  const n = letters.length;
  const pieces: number[] = [];
  for (let i = 0; i <= n; i++) pieces.push(i);
  function grow(left: number, right: number): void {
    while (left >= 0 && right < n && letters[left] === letters[right]) {
      pieces[right + 1] = Math.min(pieces[right + 1], pieces[left] + 1);
      left--;
      right++;
    }
  }
  for (let middle = 0; middle < n; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return Math.max(0, pieces[n] - 1);
}

# one-letter-fewer
function longestRun(words: string[]): string[] {
  const order = [...words].sort((a, b) => a.length - b.length);
  const length = new Map<string, number>([["", 0]]), next = new Map<string, string>();
  function better(a: string, b: string): boolean {
    if (length.get(a) !== length.get(b)) return length.get(a)! > length.get(b)!;
    return a < b;
  }
  let start = "";
  for (const word of order) {
    let best = "";
    for (let i = 0; i < word.length; i++) {
      const shorter = word.slice(0, i) + word.slice(i + 1);
      if (length.has(shorter) && better(shorter, best)) best = shorter;
    }
    length.set(word, length.get(best)! + 1);
    next.set(word, best);
    if (better(word, start)) start = word;
  }
  const run: string[] = [];
  for (let word = start; word !== ""; word = next.get(word)!) run.push(word);
  return run;
}

# clear-loop
function hasClearLoop(garden: number[][]): boolean {
  const rows = garden.length, cols = rows === 0 ? 0 : garden[0].length;
  const right = Array.from({ length: rows + 1 }, () => new Array<number>(cols + 1).fill(0));
  const down = Array.from({ length: rows + 1 }, () => new Array<number>(cols + 1).fill(0));
  for (let r = rows - 1; r >= 0; r--) {
    for (let c = cols - 1; c >= 0; c--) {
      if (garden[r][c] === 1) continue;
      right[r][c] = right[r][c + 1] + 1;
      down[r][c] = down[r + 1][c] + 1;
      const longest = Math.min(right[r][c], down[r][c]);
      for (let size = 2; size <= longest; size++) {
        const far = c + size - 1, low = r + size - 1;
        if (down[r][far] >= size && right[low][c] >= size) return true;
      }
    }
  }
  return false;
}

# up-the-ladder
function waysUp(rungs: number, most: number): number {
  const known: number[] = [1];
  function ways(left: number): number {
    if (known[left] !== undefined) return known[left];
    let count = 0;
    for (let move = 1; move <= most && move <= left; move++) {
      count += ways(left - move);
    }
    known[left] = count;
    return count;
  }
  return ways(rungs);
}

# one-card-too-many
function chanceOver(have: number, target: number, close: number): number {
  const known = new Map<number, number>();
  function chance(total: number): number {
    if (total > target) return 1;
    if (total >= target - close) return 0;
    const before = known.get(total);
    if (before !== undefined) return before;
    let sum = 0;
    for (let card = 1; card <= 10; card++) sum += chance(total + card);
    known.set(total, sum / 10);
    return sum / 10;
  }
  return chance(have);
}

# open-a-square
function openSquare(field: string[], row: number, col: number): string[] {
  const cells: string[][] = field.map((line) => [...line]);
  function around(r: number, c: number): number[][] {
    const out: number[][] = [];
    for (let y = Math.max(0, r - 1); y <= r + 1 && y < cells.length; y++) {
      for (let x = Math.max(0, c - 1); x <= c + 1 && x < cells[0].length; x++) {
        if (y !== r || x !== c) out.push([y, x]);
      }
    }
    return out;
  }
  function open(r: number, c: number): void {
    let mines = 0;
    for (const [y, x] of around(r, c)) {
      if (cells[y][x] === "*") mines++;
    }
    cells[r][c] = String(mines);
    if (mines > 0) return;
    for (const [y, x] of around(r, c)) {
      if (cells[y][x] === ".") open(y, x);
    }
  }
  if (cells[row][col] === "*") cells[row][col] = "X";
  else open(row, col);
  return cells.map((line) => line.join(""));
}

# nine-of-everything
function fillIn(grid: number[][]): number[][] {
  const cells = grid.map((row) => [...row]);
  function allowed(row: number, col: number, number: number): boolean {
    const top = row - (row % 3), left = col - (col % 3);
    for (let i = 0; i < 9; i++) {
      if (cells[row][i] === number || cells[i][col] === number) return false;
      if (cells[top + Math.floor(i / 3)][left + (i % 3)] === number) return false;
    }
    return true;
  }
  function fill(place: number): boolean {
    if (place === 81) return true;
    const row = Math.floor(place / 9), col = place % 9;
    if (cells[row][col] !== 0) return fill(place + 1);
    for (let number = 1; number <= 9; number++) {
      if (!allowed(row, col, number)) continue;
      cells[row][col] = number;
      if (fill(place + 1)) return true;
      cells[row][col] = 0;
    }
    return false;
  }
  fill(0);
  return cells;
}

# shapes-of-tree
function treeShapes(boxes: number): number {
  const known: number[] = [1];
  function shapes(count: number): number {
    if (known[count] !== undefined) return known[count];
    let total = 0;
    for (let left = 0; left < count; left++) {
      const right = count - 1 - left;
      total += shapes(left) * shapes(right);
    }
    known[count] = total;
    return total;
  }
  return shapes(boxes);
}
`;
export const java = String.raw`
# exact-money
public int handfulsFor(int[] coins, int price) {
  int[] handfuls = new int[price + 1];
  handfuls[0] = 1;
  for (int coin : coins) {
    for (int amount = coin; amount <= price; amount++) {
      handfuls[amount] += handfuls[amount - coin];
    }
  }
  return handfuls[price];
}

# heavier-each-time
public List<Integer> heaviestPick(int[] weights) {
  int[] most = new int[weights.length], before = new int[weights.length];
  int end = -1;
  for (int i = 0; i < weights.length; i++) {
    most[i] = weights[i];
    before[i] = -1;
    for (int j = 0; j < i; j++) {
      if (weights[j] < weights[i] && most[j] + weights[i] > most[i]) {
        most[i] = most[j] + weights[i];
        before[i] = j;
      }
    }
    if (end == -1 || most[i] > most[end]) end = i;
  }
  List<Integer> chosen = new ArrayList<>();
  for (int at = end; at != -1; at = before[at]) chosen.add(weights[at]);
  Collections.reverse(chosen);
  return chosen;
}

# rain-on-the-wall
public int waterLeft(int[] heights) {
  int left = 0, right = heights.length - 1;
  int leftTall = 0, rightTall = 0, water = 0;
  while (left <= right) {
    if (leftTall <= rightTall) {
      leftTall = Math.max(leftTall, heights[left]);
      water += leftTall - heights[left];
      left++;
    } else {
      rightTall = Math.max(rightTall, heights[right]);
      water += rightTall - heights[right];
      right--;
    }
  }
  return water;
}

# crate-tower
private boolean fitsOn(int[] top, int[] under) {
  return top[0] < under[0] && top[1] < under[1] && top[2] < under[2];
}

public int tallestTower(int[][] crates) {
  int[][] order = crates.clone();
  Arrays.sort(order, (a, b) -> b[0] - a[0]);
  int[] tallest = new int[order.length];
  int best = 0;
  for (int i = 0; i < order.length; i++) {
    int under = 0;
    for (int j = 0; j < i; j++) {
      if (fitsOn(order[i], order[j])) under = Math.max(under, tallest[j]);
    }
    tallest[i] = under + order[i][2];
    best = Math.max(best, tallest[i]);
  }
  return best;
}

# lost-spaces
public int fewestSpaces(String digits, String[] known) {
  int never = digits.length() + 1;
  int[] pieces = new int[digits.length() + 1];
  Arrays.fill(pieces, never);
  pieces[0] = 0;
  for (int i = 0; i < digits.length(); i++) {
    if (pieces[i] == never) continue;
    for (String number : known) {
      if (digits.startsWith(number, i)) {
        int end = i + number.length();
        pieces[end] = Math.min(pieces[end], pieces[i] + 1);
      }
    }
  }
  int fewest = pieces[digits.length()];
  return fewest == never ? -1 : fewest - 1;
}

# best-patch
public int bestPatch(int[][] field, int size) {
  int rows = field.length, cols = field[0].length;
  int[][] total = new int[rows + 1][cols + 1];
  int best = Integer.MIN_VALUE;
  for (int r = 1; r <= rows; r++) {
    for (int c = 1; c <= cols; c++) {
      int above = total[r - 1][c], beside = total[r][c - 1];
      total[r][c] = field[r - 1][c - 1] + above + beside - total[r - 1][c - 1];
      if (r < size || c < size) continue;
      int over = total[r - size][c], left = total[r][c - size];
      best = Math.max(best, total[r][c] - over - left + total[r - size][c - size]);
    }
  }
  return best;
}

# two-zip-wires
public int biggestDrops(int[] heights) {
  if (heights.length < 4) return 0;
  int none = Integer.MIN_VALUE / 2; // Far below any real answer, with room to take more away
  int first = none, wire = none, third = none, both = none;
  for (int height : heights) {
    both = Math.max(both, third - height);
    third = Math.max(third, wire + height);
    wire = Math.max(wire, first - height);
    first = Math.max(first, height);
  }
  return both;
}

# coloured-dice
public int waysToRoll(int dice, int sides, int total) {
  int[] ways = new int[total + 1];
  ways[0] = 1;
  for (int die = 1; die <= dice; die++) {
    int[] next = new int[total + 1];
    for (int sum = 1; sum <= total; sum++) {
      for (int shows = 1; shows <= sides && shows <= sum; shows++) {
        next[sum] += ways[sum - shows];
      }
    }
    ways = next;
  }
  return ways[total];
}

# fudge-cuts
public List<Integer> bestCuts(int[] prices, int length) {
  int[] most = new int[length + 1], first = new int[length + 1];
  for (int bar = 1; bar <= length; bar++) {
    most[bar] = -1;
    for (int piece = 1; piece <= prices.length && piece <= bar; piece++) {
      int makes = prices[piece - 1] + most[bar - piece];
      if (makes > most[bar]) {
        most[bar] = makes;
        first[bar] = piece;
      }
    }
  }
  List<Integer> cuts = new ArrayList<>();
  for (int left = length; left > 0; left -= first[left]) cuts.add(first[left]);
  return cuts;
}

# coffee-round-trips
public int mostMade(int[] prices, int trips) {
  int[] holding = new int[trips + 1], sold = new int[trips + 1];
  Arrays.fill(holding, Integer.MIN_VALUE);
  for (int price : prices) {
    for (int trip = 1; trip <= trips; trip++) {
      holding[trip] = Math.max(holding[trip], sold[trip - 1] - price);
      sold[trip] = Math.max(sold[trip], holding[trip] + price);
    }
  }
  return sold[trips];
}

# banner-cuts
private void grow(String letters, int[] pieces, int left, int right) {
  while (left >= 0 && right < letters.length() && letters.charAt(left) == letters.charAt(right)) {
    pieces[right + 1] = Math.min(pieces[right + 1], pieces[left] + 1);
    left--;
    right++;
  }
}

public int fewestCuts(String letters) {
  int n = letters.length();
  int[] pieces = new int[n + 1];
  for (int i = 0; i <= n; i++) pieces[i] = i;
  for (int middle = 0; middle < n; middle++) {
    grow(letters, pieces, middle, middle);
    grow(letters, pieces, middle, middle + 1);
  }
  return Math.max(0, pieces[n] - 1);
}

# one-letter-fewer
private boolean better(Map<String, Integer> length, String a, String b) {
  int first = length.get(a), second = length.get(b);
  if (first != second) return first > second;
  return a.compareTo(b) < 0;
}

public List<String> longestRun(String[] words) {
  String[] order = words.clone();
  Arrays.sort(order, (a, b) -> a.length() - b.length());
  Map<String, Integer> length = new HashMap<>();
  Map<String, String> next = new HashMap<>();
  length.put("", 0);
  String start = "";
  for (String word : order) {
    String best = "";
    for (int i = 0; i < word.length(); i++) {
      String shorter = word.substring(0, i) + word.substring(i + 1);
      if (length.containsKey(shorter) && better(length, shorter, best)) best = shorter;
    }
    length.put(word, length.get(best) + 1);
    next.put(word, best);
    if (better(length, word, start)) start = word;
  }
  List<String> run = new ArrayList<>();
  for (String word = start; !word.isEmpty(); word = next.get(word)) run.add(word);
  return run;
}

# clear-loop
public boolean hasClearLoop(int[][] garden) {
  int rows = garden.length, cols = rows == 0 ? 0 : garden[0].length;
  int[][] right = new int[rows + 1][cols + 1], down = new int[rows + 1][cols + 1];
  for (int r = rows - 1; r >= 0; r--) {
    for (int c = cols - 1; c >= 0; c--) {
      if (garden[r][c] == 1) continue;
      right[r][c] = right[r][c + 1] + 1;
      down[r][c] = down[r + 1][c] + 1;
      int longest = Math.min(right[r][c], down[r][c]);
      for (int size = 2; size <= longest; size++) {
        int far = c + size - 1, low = r + size - 1;
        if (down[r][far] >= size && right[low][c] >= size) return true;
      }
    }
  }
  return false;
}

# up-the-ladder
private int ways(int left, int most, int[] known) {
  if (known[left] > 0) return known[left];
  int count = 0;
  for (int move = 1; move <= most && move <= left; move++) {
    count += ways(left - move, most, known);
  }
  known[left] = count;
  return count;
}

public int waysUp(int rungs, int most) {
  int[] known = new int[rungs + 1]; // 0 means not worked out yet
  known[0] = 1;
  return ways(rungs, most, known);
}

# one-card-too-many
private double chance(int total, int target, int close, Map<Integer, Double> known) {
  if (total > target) return 1;
  if (total >= target - close) return 0;
  if (known.containsKey(total)) return known.get(total);
  double sum = 0;
  for (int card = 1; card <= 10; card++) sum += chance(total + card, target, close, known);
  known.put(total, sum / 10);
  return sum / 10;
}

public double chanceOver(int have, int target, int close) {
  return chance(have, target, close, new HashMap<>());
}

# open-a-square
private List<int[]> around(char[][] cells, int r, int c) {
  List<int[]> out = new ArrayList<>();
  for (int y = Math.max(0, r - 1); y <= r + 1 && y < cells.length; y++) {
    for (int x = Math.max(0, c - 1); x <= c + 1 && x < cells[0].length; x++) {
      if (y != r || x != c) out.add(new int[] {y, x});
    }
  }
  return out;
}

private void open(char[][] cells, int r, int c) {
  int mines = 0;
  for (int[] one : around(cells, r, c)) {
    if (cells[one[0]][one[1]] == '*') mines++;
  }
  cells[r][c] = (char) ('0' + mines);
  if (mines > 0) return;
  for (int[] one : around(cells, r, c)) {
    if (cells[one[0]][one[1]] == '.') open(cells, one[0], one[1]);
  }
}

public String[] openSquare(String[] field, int row, int col) {
  char[][] cells = new char[field.length][];
  for (int i = 0; i < field.length; i++) cells[i] = field[i].toCharArray();
  if (cells[row][col] == '*') cells[row][col] = 'X';
  else open(cells, row, col);
  String[] out = new String[field.length];
  for (int i = 0; i < field.length; i++) out[i] = new String(cells[i]);
  return out;
}

# nine-of-everything
private boolean allowed(int[][] cells, int row, int col, int number) {
  int top = row - row % 3, left = col - col % 3;
  for (int i = 0; i < 9; i++) {
    if (cells[row][i] == number || cells[i][col] == number) return false;
    if (cells[top + i / 3][left + i % 3] == number) return false;
  }
  return true;
}

private boolean fill(int[][] cells, int place) {
  if (place == 81) return true;
  int row = place / 9, col = place % 9;
  if (cells[row][col] != 0) return fill(cells, place + 1);
  for (int number = 1; number <= 9; number++) {
    if (!allowed(cells, row, col, number)) continue;
    cells[row][col] = number;
    if (fill(cells, place + 1)) return true;
    cells[row][col] = 0;
  }
  return false;
}

public int[][] fillIn(int[][] grid) {
  int[][] cells = new int[9][];
  for (int row = 0; row < 9; row++) cells[row] = grid[row].clone();
  fill(cells, 0);
  return cells;
}

# shapes-of-tree
private int shapes(int count, int[] known) {
  if (known[count] > 0) return known[count];
  int total = 0;
  for (int left = 0; left < count; left++) {
    int right = count - 1 - left;
    total += shapes(left, known) * shapes(right, known);
  }
  known[count] = total;
  return total;
}

public int treeShapes(int boxes) {
  int[] known = new int[boxes + 1]; // 0 means not worked out yet
  known[0] = 1;
  return shapes(boxes, known);
}
`;
export const cpp = String.raw`
# exact-money
int handfulsFor(const vector<int>& coins, int price) {
  vector<int> handfuls(price + 1, 0);
  handfuls[0] = 1;
  for (int coin : coins) {
    for (int amount = coin; amount <= price; amount++) {
      handfuls[amount] += handfuls[amount - coin];
    }
  }
  return handfuls[price];
}

# heavier-each-time
vector<int> heaviestPick(const vector<int>& weights) {
  int n = weights.size(), end = -1;
  vector<int> most(n), before(n, -1);
  for (int i = 0; i < n; i++) {
    most[i] = weights[i];
    for (int j = 0; j < i; j++) {
      if (weights[j] < weights[i] && most[j] + weights[i] > most[i]) {
        most[i] = most[j] + weights[i];
        before[i] = j;
      }
    }
    if (end == -1 || most[i] > most[end]) end = i;
  }
  vector<int> chosen;
  for (int at = end; at != -1; at = before[at]) chosen.push_back(weights[at]);
  reverse(chosen.begin(), chosen.end());
  return chosen;
}

# rain-on-the-wall
int waterLeft(const vector<int>& heights) {
  int left = 0, right = (int)heights.size() - 1;
  int leftTall = 0, rightTall = 0, water = 0;
  while (left <= right) {
    if (leftTall <= rightTall) {
      leftTall = max(leftTall, heights[left]);
      water += leftTall - heights[left];
      left++;
    } else {
      rightTall = max(rightTall, heights[right]);
      water += rightTall - heights[right];
      right--;
    }
  }
  return water;
}

# crate-tower
bool fitsOn(const vector<int>& top, const vector<int>& under) {
  return top[0] < under[0] && top[1] < under[1] && top[2] < under[2];
}

int tallestTower(vector<vector<int>> crates) {
  sort(crates.begin(), crates.end(), greater<vector<int>>());
  vector<int> tallest(crates.size());
  int best = 0;
  for (int i = 0; i < crates.size(); i++) {
    int under = 0;
    for (int j = 0; j < i; j++) {
      if (fitsOn(crates[i], crates[j])) under = max(under, tallest[j]);
    }
    tallest[i] = under + crates[i][2];
    best = max(best, tallest[i]);
  }
  return best;
}

# lost-spaces
int fewestSpaces(const string& digits, const vector<string>& known) {
  int n = digits.size(), never = n + 1;
  vector<int> pieces(n + 1, never);
  pieces[0] = 0;
  for (int i = 0; i < n; i++) {
    if (pieces[i] == never) continue;
    for (const string& number : known) {
      if (digits.substr(i, number.size()) == number) {
        int end = i + number.size();
        pieces[end] = min(pieces[end], pieces[i] + 1);
      }
    }
  }
  return pieces[n] == never ? -1 : pieces[n] - 1;
}

# best-patch
int bestPatch(const vector<vector<int>>& field, int size) {
  int rows = field.size(), cols = field[0].size(), best = INT_MIN;
  vector<vector<int>> total(rows + 1, vector<int>(cols + 1, 0));
  for (int r = 1; r <= rows; r++) {
    for (int c = 1; c <= cols; c++) {
      int above = total[r - 1][c], beside = total[r][c - 1];
      total[r][c] = field[r - 1][c - 1] + above + beside - total[r - 1][c - 1];
      if (r < size || c < size) continue;
      int over = total[r - size][c], left = total[r][c - size];
      best = max(best, total[r][c] - over - left + total[r - size][c - size]);
    }
  }
  return best;
}

# two-zip-wires
int biggestDrops(const vector<int>& heights) {
  if (heights.size() < 4) return 0;
  int none = INT_MIN / 2; // Far below any real answer, with room to take more away
  int first = none, wire = none, third = none, both = none;
  for (int height : heights) {
    both = max(both, third - height);
    third = max(third, wire + height);
    wire = max(wire, first - height);
    first = max(first, height);
  }
  return both;
}

# coloured-dice
int waysToRoll(int dice, int sides, int total) {
  vector<int> ways(total + 1, 0);
  ways[0] = 1;
  for (int die = 1; die <= dice; die++) {
    vector<int> next(total + 1, 0);
    for (int sum = 1; sum <= total; sum++) {
      for (int shows = 1; shows <= sides && shows <= sum; shows++) {
        next[sum] += ways[sum - shows];
      }
    }
    ways = next;
  }
  return ways[total];
}

# fudge-cuts
vector<int> bestCuts(const vector<int>& prices, int length) {
  int kinds = prices.size();
  vector<int> most(length + 1, 0), first(length + 1, 0);
  for (int bar = 1; bar <= length; bar++) {
    most[bar] = -1;
    for (int piece = 1; piece <= kinds && piece <= bar; piece++) {
      int makes = prices[piece - 1] + most[bar - piece];
      if (makes > most[bar]) {
        most[bar] = makes;
        first[bar] = piece;
      }
    }
  }
  vector<int> cuts;
  for (int left = length; left > 0; left -= first[left]) cuts.push_back(first[left]);
  return cuts;
}

# coffee-round-trips
int mostMade(const vector<int>& prices, int trips) {
  vector<int> holding(trips + 1, INT_MIN), sold(trips + 1, 0);
  for (int price : prices) {
    for (int trip = 1; trip <= trips; trip++) {
      holding[trip] = max(holding[trip], sold[trip - 1] - price);
      sold[trip] = max(sold[trip], holding[trip] + price);
    }
  }
  return sold[trips];
}

# banner-cuts
void grow(const string& letters, vector<int>& pieces, int left, int right) {
  int n = letters.size();
  while (left >= 0 && right < n && letters[left] == letters[right]) {
    pieces[right + 1] = min(pieces[right + 1], pieces[left] + 1);
    left--;
    right++;
  }
}

int fewestCuts(const string& letters) {
  int n = letters.size();
  vector<int> pieces;
  for (int i = 0; i <= n; i++) pieces.push_back(i);
  for (int middle = 0; middle < n; middle++) {
    grow(letters, pieces, middle, middle);
    grow(letters, pieces, middle, middle + 1);
  }
  return max(0, pieces[n] - 1);
}

# one-letter-fewer
bool better(unordered_map<string, int>& length, const string& a, const string& b) {
  if (length[a] != length[b]) return length[a] > length[b];
  return a < b;
}

vector<string> longestRun(vector<string> words) {
  sort(words.begin(), words.end(), [](const string& a, const string& b) { return a.size() < b.size(); });
  unordered_map<string, int> length = {{"", 0}};
  unordered_map<string, string> next;
  string start = "";
  for (const string& word : words) {
    string best = "";
    for (int i = 0; i < word.size(); i++) {
      string shorter = word.substr(0, i) + word.substr(i + 1);
      if (length.count(shorter) && better(length, shorter, best)) best = shorter;
    }
    length[word] = length[best] + 1;
    next[word] = best;
    if (better(length, word, start)) start = word;
  }
  vector<string> run;
  for (string word = start; word != ""; word = next[word]) run.push_back(word);
  return run;
}

# clear-loop
bool hasClearLoop(const vector<vector<int>>& garden) {
  int rows = garden.size(), cols = garden.empty() ? 0 : garden[0].size();
  vector<vector<int>> right(rows + 1, vector<int>(cols + 1, 0));
  vector<vector<int>> down(rows + 1, vector<int>(cols + 1, 0));
  for (int r = rows - 1; r >= 0; r--) {
    for (int c = cols - 1; c >= 0; c--) {
      if (garden[r][c] == 1) continue;
      right[r][c] = right[r][c + 1] + 1;
      down[r][c] = down[r + 1][c] + 1;
      int longest = min(right[r][c], down[r][c]);
      for (int size = 2; size <= longest; size++) {
        int far = c + size - 1, low = r + size - 1;
        if (down[r][far] >= size && right[low][c] >= size) return true;
      }
    }
  }
  return false;
}

# up-the-ladder
int ways(int left, int most, vector<int>& known) {
  if (known[left] > 0) return known[left];
  int count = 0;
  for (int move = 1; move <= most && move <= left; move++) {
    count += ways(left - move, most, known);
  }
  known[left] = count;
  return count;
}

int waysUp(int rungs, int most) {
  vector<int> known(rungs + 1, 0); // 0 means not worked out yet
  known[0] = 1;
  return ways(rungs, most, known);
}

# one-card-too-many
double chance(int total, int target, int close, unordered_map<int, double>& known) {
  if (total > target) return 1;
  if (total >= target - close) return 0;
  if (known.count(total)) return known[total];
  double sum = 0;
  for (int card = 1; card <= 10; card++) sum += chance(total + card, target, close, known);
  known[total] = sum / 10;
  return sum / 10;
}

double chanceOver(int have, int target, int close) {
  unordered_map<int, double> known;
  return chance(have, target, close, known);
}

# open-a-square
vector<vector<int>> around(const vector<string>& cells, int r, int c) {
  int rows = cells.size(), cols = cells[0].size();
  vector<vector<int>> out;
  for (int y = max(0, r - 1); y <= r + 1 && y < rows; y++) {
    for (int x = max(0, c - 1); x <= c + 1 && x < cols; x++) {
      if (y != r || x != c) out.push_back({y, x});
    }
  }
  return out;
}

void open(vector<string>& cells, int r, int c) {
  int mines = 0;
  for (const auto& one : around(cells, r, c)) {
    if (cells[one[0]][one[1]] == '*') mines++;
  }
  cells[r][c] = '0' + mines;
  if (mines > 0) return;
  for (const auto& one : around(cells, r, c)) {
    if (cells[one[0]][one[1]] == '.') open(cells, one[0], one[1]);
  }
}

vector<string> openSquare(vector<string> field, int row, int col) {
  if (field[row][col] == '*') field[row][col] = 'X';
  else open(field, row, col);
  return field;
}

# nine-of-everything
bool allowed(const vector<vector<int>>& cells, int row, int col, int number) {
  int top = row - row % 3, left = col - col % 3;
  for (int i = 0; i < 9; i++) {
    if (cells[row][i] == number || cells[i][col] == number) return false;
    if (cells[top + i / 3][left + i % 3] == number) return false;
  }
  return true;
}

bool fill(vector<vector<int>>& cells, int place) {
  if (place == 81) return true;
  int row = place / 9, col = place % 9;
  if (cells[row][col] != 0) return fill(cells, place + 1);
  for (int number = 1; number <= 9; number++) {
    if (!allowed(cells, row, col, number)) continue;
    cells[row][col] = number;
    if (fill(cells, place + 1)) return true;
    cells[row][col] = 0;
  }
  return false;
}

vector<vector<int>> fillIn(vector<vector<int>> grid) {
  fill(grid, 0);
  return grid;
}

# shapes-of-tree
int shapes(int count, vector<int>& known) {
  if (known[count] > 0) return known[count];
  int total = 0;
  for (int left = 0; left < count; left++) {
    int right = count - 1 - left;
    total += shapes(left, known) * shapes(right, known);
  }
  known[count] = total;
  return total;
}

int treeShapes(int boxes) {
  vector<int> known(boxes + 1, 0); // 0 means not worked out yet
  known[0] = 1;
  return shapes(boxes, known);
}
`;
export const go = String.raw`
# exact-money
func handfulsFor(coins []int, price int) int {
	handfuls := make([]int, price+1)
	handfuls[0] = 1
	for _, coin := range coins {
		for amount := coin; amount <= price; amount++ {
			handfuls[amount] += handfuls[amount-coin]
		}
	}
	return handfuls[price]
}

# heavier-each-time
func heaviestPick(weights []int) []int {
	most, before := make([]int, len(weights)), make([]int, len(weights))
	end := -1
	for i, weight := range weights {
		most[i] = weight
		before[i] = -1
		for j := 0; j < i; j++ {
			if weights[j] < weight && most[j]+weight > most[i] {
				most[i] = most[j] + weight
				before[i] = j
			}
		}
		if end == -1 || most[i] > most[end] {
			end = i
		}
	}
	chosen := []int{}
	for at := end; at != -1; at = before[at] {
		chosen = append(chosen, weights[at])
	}
	slices.Reverse(chosen)
	return chosen
}

# rain-on-the-wall
func waterLeft(heights []int) int {
	left, right := 0, len(heights)-1
	leftTall, rightTall, water := 0, 0, 0
	for left <= right {
		if leftTall <= rightTall {
			leftTall = max(leftTall, heights[left])
			water += leftTall - heights[left]
			left++
		} else {
			rightTall = max(rightTall, heights[right])
			water += rightTall - heights[right]
			right--
		}
	}
	return water
}

# crate-tower
func fitsOn(top, under []int) bool {
	return top[0] < under[0] && top[1] < under[1] && top[2] < under[2]
}

func tallestTower(crates [][]int) int {
	order := slices.Clone(crates)
	sort.Slice(order, func(a, b int) bool { return order[a][0] > order[b][0] })
	tallest := make([]int, len(order))
	best := 0
	for i, crate := range order {
		under := 0
		for j := 0; j < i; j++ {
			if fitsOn(crate, order[j]) {
				under = max(under, tallest[j])
			}
		}
		tallest[i] = under + crate[2]
		best = max(best, tallest[i])
	}
	return best
}

# lost-spaces
func fewestSpaces(digits string, known []string) int {
	never := len(digits) + 1
	pieces := make([]int, len(digits)+1)
	for i := 1; i <= len(digits); i++ {
		pieces[i] = never
	}
	for i := range digits {
		if pieces[i] == never {
			continue
		}
		for _, number := range known {
			if strings.HasPrefix(digits[i:], number) {
				end := i + len(number)
				pieces[end] = min(pieces[end], pieces[i]+1)
			}
		}
	}
	if pieces[len(digits)] == never {
		return -1
	}
	return pieces[len(digits)] - 1
}

# best-patch
func bestPatch(field [][]int, size int) int {
	rows, cols := len(field), len(field[0])
	total := make([][]int, rows+1)
	for r := range total {
		total[r] = make([]int, cols+1)
	}
	best := math.MinInt
	for r := 1; r <= rows; r++ {
		for c := 1; c <= cols; c++ {
			above, beside := total[r-1][c], total[r][c-1]
			total[r][c] = field[r-1][c-1] + above + beside - total[r-1][c-1]
			if r < size || c < size {
				continue
			}
			over, left := total[r-size][c], total[r][c-size]
			best = max(best, total[r][c]-over-left+total[r-size][c-size])
		}
	}
	return best
}

# two-zip-wires
func biggestDrops(heights []int) int {
	if len(heights) < 4 {
		return 0
	}
	none := math.MinInt32 / 2 // Far below any real answer, with room to take more away
	first, wire, third, both := none, none, none, none
	for _, height := range heights {
		both = max(both, third-height)
		third = max(third, wire+height)
		wire = max(wire, first-height)
		first = max(first, height)
	}
	return both
}

# coloured-dice
func waysToRoll(dice, sides, total int) int {
	ways := make([]int, total+1)
	ways[0] = 1
	for die := 1; die <= dice; die++ {
		next := make([]int, total+1)
		for sum := 1; sum <= total; sum++ {
			for shows := 1; shows <= sides && shows <= sum; shows++ {
				next[sum] += ways[sum-shows]
			}
		}
		ways = next
	}
	return ways[total]
}

# fudge-cuts
func bestCuts(prices []int, length int) []int {
	most, first := make([]int, length+1), make([]int, length+1)
	for bar := 1; bar <= length; bar++ {
		most[bar] = -1
		for piece := 1; piece <= len(prices) && piece <= bar; piece++ {
			makes := prices[piece-1] + most[bar-piece]
			if makes > most[bar] {
				most[bar] = makes
				first[bar] = piece
			}
		}
	}
	cuts := []int{}
	for left := length; left > 0; left -= first[left] {
		cuts = append(cuts, first[left])
	}
	return cuts
}

# coffee-round-trips
func mostMade(prices []int, trips int) int {
	holding, sold := make([]int, trips+1), make([]int, trips+1)
	for trip := range holding {
		holding[trip] = math.MinInt32
	}
	for _, price := range prices {
		for trip := 1; trip <= trips; trip++ {
			holding[trip] = max(holding[trip], sold[trip-1]-price)
			sold[trip] = max(sold[trip], holding[trip]+price)
		}
	}
	return sold[trips]
}

# banner-cuts
func fewestCuts(letters string) int {
	n := len(letters)
	pieces := make([]int, n+1)
	for i := range pieces {
		pieces[i] = i
	}
	grow := func(left, right int) {
		for left >= 0 && right < n && letters[left] == letters[right] {
			pieces[right+1] = min(pieces[right+1], pieces[left]+1)
			left--
			right++
		}
	}
	for middle := 0; middle < n; middle++ {
		grow(middle, middle)
		grow(middle, middle+1)
	}
	return max(0, pieces[n]-1)
}

# one-letter-fewer
func longestRun(words []string) []string {
	order := slices.Clone(words)
	sort.Slice(order, func(a, b int) bool { return len(order[a]) < len(order[b]) })
	length, next := map[string]int{"": 0}, map[string]string{}
	better := func(a, b string) bool {
		if length[a] != length[b] {
			return length[a] > length[b]
		}
		return a < b
	}
	start := ""
	for _, word := range order {
		best := ""
		for i := range word {
			shorter := word[:i] + word[i+1:]
			if length[shorter] > 0 && better(shorter, best) {
				best = shorter
			}
		}
		length[word] = length[best] + 1
		next[word] = best
		if better(word, start) {
			start = word
		}
	}
	run := []string{}
	for word := start; word != ""; word = next[word] {
		run = append(run, word)
	}
	return run
}

# clear-loop
func hasClearLoop(garden [][]int) bool {
	rows, cols := len(garden), 0
	if rows > 0 {
		cols = len(garden[0])
	}
	right, down := make([][]int, rows+1), make([][]int, rows+1)
	for r := range right {
		right[r] = make([]int, cols+1)
		down[r] = make([]int, cols+1)
	}
	for r := rows - 1; r >= 0; r-- {
		for c := cols - 1; c >= 0; c-- {
			if garden[r][c] == 1 {
				continue
			}
			right[r][c] = right[r][c+1] + 1
			down[r][c] = down[r+1][c] + 1
			longest := min(right[r][c], down[r][c])
			for size := 2; size <= longest; size++ {
				far, low := c+size-1, r+size-1
				if down[r][far] >= size && right[low][c] >= size {
					return true
				}
			}
		}
	}
	return false
}

# up-the-ladder
func waysUp(rungs, most int) int {
	known := map[int]int{0: 1}
	var ways func(left int) int
	ways = func(left int) int {
		if known[left] > 0 {
			return known[left]
		}
		count := 0
		for move := 1; move <= most && move <= left; move++ {
			count += ways(left - move)
		}
		known[left] = count
		return count
	}
	return ways(rungs)
}

# one-card-too-many
func chanceOver(have, target, close int) float64 {
	known := map[int]float64{}
	var chance func(total int) float64
	chance = func(total int) float64 {
		if total > target {
			return 1
		}
		if total >= target-close {
			return 0
		}
		if before, ok := known[total]; ok {
			return before
		}
		sum := 0.0
		for card := 1; card <= 10; card++ {
			sum += chance(total + card)
		}
		known[total] = sum / 10
		return sum / 10
	}
	return chance(have)
}

# open-a-square
func openSquare(field []string, row, col int) []string {
	cells := make([][]byte, len(field))
	for i, line := range field {
		cells[i] = []byte(line)
	}
	around := func(r, c int) [][]int {
		out := [][]int{}
		for y := max(0, r-1); y <= r+1 && y < len(cells); y++ {
			for x := max(0, c-1); x <= c+1 && x < len(cells[0]); x++ {
				if y != r || x != c {
					out = append(out, []int{y, x})
				}
			}
		}
		return out
	}
	var open func(r, c int)
	open = func(r, c int) {
		mines := 0
		for _, one := range around(r, c) {
			if cells[one[0]][one[1]] == '*' {
				mines++
			}
		}
		cells[r][c] = byte('0' + mines)
		if mines > 0 {
			return
		}
		for _, one := range around(r, c) {
			if cells[one[0]][one[1]] == '.' {
				open(one[0], one[1])
			}
		}
	}
	if cells[row][col] == '*' {
		cells[row][col] = 'X'
	} else {
		open(row, col)
	}
	out := []string{}
	for _, line := range cells {
		out = append(out, string(line))
	}
	return out
}

# nine-of-everything
func fillIn(grid [][]int) [][]int {
	cells := make([][]int, 9)
	for i, row := range grid {
		cells[i] = slices.Clone(row)
	}
	allowed := func(row, col, number int) bool {
		top, left := row-row%3, col-col%3
		for i := 0; i < 9; i++ {
			if cells[row][i] == number || cells[i][col] == number {
				return false
			}
			if cells[top+i/3][left+i%3] == number {
				return false
			}
		}
		return true
	}
	var fill func(place int) bool
	fill = func(place int) bool {
		if place == 81 {
			return true
		}
		row, col := place/9, place%9
		if cells[row][col] != 0 {
			return fill(place + 1)
		}
		for number := 1; number <= 9; number++ {
			if !allowed(row, col, number) {
				continue
			}
			cells[row][col] = number
			if fill(place + 1) {
				return true
			}
			cells[row][col] = 0
		}
		return false
	}
	fill(0)
	return cells
}

# shapes-of-tree
func treeShapes(boxes int) int {
	known := map[int]int{0: 1}
	var shapes func(count int) int
	shapes = func(count int) int {
		if known[count] > 0 {
			return known[count]
		}
		total := 0
		for left := 0; left < count; left++ {
			right := count - 1 - left
			total += shapes(left) * shapes(right)
		}
		known[count] = total
		return total
	}
	return shapes(boxes)
}
`;
