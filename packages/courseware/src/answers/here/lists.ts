/** Worked answers for `learning-model/src/here/sets/lists.ts`. */
export const typescript = String.raw`
# is-this-your-bus
function callsInOrder(route: number[], wanted: number[]): boolean {
  let next = 0;
  for (const stop of route) {
    if (next < wanted.length && stop === wanted[next]) next++;
  }
  return next === wanted.length;
}

# what-a-miss-costs
function costOfMisses(misses: number[]): number[] {
  const costs: number[] = new Array(misses.length).fill(0);
  let left = 0, right = misses.length - 1;
  for (let place = misses.length - 1; place >= 0; place--) {
    if (Math.abs(misses[left]) > Math.abs(misses[right])) {
      costs[place] = misses[left] * misses[left];
      left++;
    } else {
      costs[place] = misses[right] * misses[right];
      right--;
    }
  }
  return costs;
}

# darts-league
function topTeam(games: string[][], scores: number[][]): string {
  const points = new Map<string, number>();
  for (let i = 0; i < games.length; i++) {
    const [first, second] = games[i], [mine, theirs] = scores[i];
    let forFirst = 1, forSecond = 1;
    if (mine > theirs) [forFirst, forSecond] = [3, 0];
    else if (mine < theirs) [forFirst, forSecond] = [0, 3];
    points.set(first, (points.get(first) ?? 0) + forFirst);
    points.set(second, (points.get(second) ?? 0) + forSecond);
  }
  let top = "", most = -1;
  for (const game of games) {
    for (const team of game) {
      if (points.get(team)! > most) {
        top = team;
        most = points.get(team)!;
      }
    }
  }
  return top;
}

# honesty-box
function firstPriceMissed(coins: number[]): number {
  const inOrder = [...coins].sort((a, b) => a - b);
  let reach = 0;
  for (const coin of inOrder) {
    if (coin > reach + 1) break;
    reach += coin;
  }
  return reach + 1;
}

# eggs-by-day
function eggsByDay(eggs: number[][]): number[][] {
  if (eggs.length === 0) return [];
  const byDay: number[][] = [];
  for (let day = 0; day < eggs[0].length; day++) {
    const row: number[] = [];
    for (let hen = 0; hen < eggs.length; hen++) row.push(eggs[hen][day]);
    byDay.push(row);
  }
  return byDay;
}

# odd-boots
function nearestBoots(lefts: number[], rights: number[]): number[] {
  const left = [...lefts].sort((a, b) => a - b);
  const right = [...rights].sort((a, b) => a - b);
  let best = [left[0], right[0]], i = 0, j = 0;
  while (i < left.length && j < right.length) {
    const gap = Math.abs(left[i] - right[j]);
    if (gap < Math.abs(best[0] - best[1])) best = [left[i], right[j]];
    if (gap === 0) break;
    if (left[i] < right[j]) i++;
    else j++;
  }
  return best;
}

# one-way-hill
function oneWayOnly(heights: number[]): boolean {
  let wentUp = false, wentDown = false;
  for (let i = 1; i < heights.length; i++) {
    if (heights[i] > heights[i - 1]) wentUp = true;
    if (heights[i] < heights[i - 1]) wentDown = true;
  }
  return !(wentUp && wentDown);
}

# mowing-order
function mowingOrder(lawn: number[][]): number[] {
  const order: number[] = [];
  if (lawn.length === 0) return order;
  let top = 0, bottom = lawn.length - 1, left = 0, right = lawn[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let col = left; col <= right; col++) order.push(lawn[top][col]);
    top++;
    for (let row = top; row <= bottom; row++) order.push(lawn[row][right]);
    right--;
    if (top <= bottom) {
      for (let col = right; col >= left; col--) order.push(lawn[bottom][col]);
      bottom--;
    }
    if (left <= right) {
      for (let row = bottom; row >= top; row--) order.push(lawn[row][left]);
      left++;
    }
  }
  return order;
}

# over-the-top
function longestClimb(heights: number[]): number {
  let up = 0, down = 0, best = 0;
  for (let i = 1; i < heights.length; i++) {
    const step = heights[i] - heights[i - 1];
    if (step === 0 || (step > 0 && down > 0)) {
      up = 0;
      down = 0;
    }
    if (step > 0) up++;
    if (step < 0 && up > 0) down++;
    if (up > 0 && down > 0) best = Math.max(best, up + down + 1);
  }
  return best;
}

# locker-taken
function firstLockerTaken(picks: number[]): number {
  const taken: boolean[] = new Array(picks.length + 1).fill(false);
  for (const locker of picks) {
    if (taken[locker]) return locker;
    taken[locker] = true;
  }
  return 0;
}

# room-for-a-towel
function quietestSpot(spots: number[]): number {
  let last = -1, best = -1, most = 0;
  for (let i = 0; i < spots.length; i++) {
    if (spots[i] === 0) continue;
    const spot = last === -1 ? 0 : Math.floor((last + i) / 2);
    const room = last === -1 ? i : spot - last;
    if (room > most) {
      best = spot;
      most = room;
    }
    last = i;
  }
  const end = spots.length - 1;
  if (last === -1 && end >= 0) return 0;
  return end - last > most ? end : best;
}

# two-tickets-short
function missingTickets(tickets: number[]): number[] {
  const last = tickets.length + 2;
  let both = last * (last + 1) / 2;
  for (const ticket of tickets) both -= ticket;
  const half = Math.floor(both / 2);
  let smaller = half * (half + 1) / 2;
  for (const ticket of tickets) {
    if (ticket <= half) smaller -= ticket;
  }
  return [smaller, both - smaller];
}

# more-than-half
function outrightWinner(votes: number[]): number {
  let standing = 0, lead = 0;
  for (const vote of votes) {
    if (lead === 0) standing = vote;
    if (vote === standing) lead++;
    else lead--;
  }
  let count = 0;
  for (const vote of votes) {
    if (vote === standing) count++;
  }
  return count * 2 > votes.length ? standing : 0;
}

# sell-one-buy-one
function sellOneBuyOne(prices: number[], budget: number): number[] {
  const list = [...prices].sort((a, b) => a - b);
  let best: number[] = [], sell = 0, buy = list.length - 1;
  while (sell < buy && list[sell] < 0 && list[buy] > 0) {
    const total = list[sell] + list[buy];
    if (total > budget) {
      buy--;
      continue;
    }
    if (best.length === 0 || total >= best[0] + best[1]) best = [list[sell], list[buy]];
    sell++;
  }
  return best;
}

# hand-of-cards
function arrangeHand(cards: number[]): number[] {
  const hand = [...cards];
  for (let i = 1; i < hand.length; i++) {
    const card = hand[i];
    let place = i;
    while (place > 0 && hand[place - 1] > card) {
      hand[place] = hand[place - 1];
      place--;
    }
    hand[place] = card;
  }
  return hand;
}

# heavy-slabs
function arrangeSlabs(slabs: number[]): number[] {
  const row = [...slabs];
  for (let place = 0; place < row.length - 1; place++) {
    let lightest = place;
    for (let i = place + 1; i < row.length; i++) {
      if (row[i] < row[lightest]) lightest = i;
    }
    if (lightest !== place) [row[place], row[lightest]] = [row[lightest], row[place]];
  }
  return row;
}

# three-crates
function groupBottles(bottles: number[], order: number[]): number[] {
  const row = [...bottles];
  let left = 0, at = 0, right = row.length - 1;
  while (at <= right) {
    if (row[at] === order[0]) {
      [row[left], row[at]] = [row[at], row[left]];
      left++;
      at++;
    } else if (row[at] === order[1]) {
      at++;
    } else {
      [row[right], row[at]] = [row[at], row[right]];
      right--;
    }
  }
  return row;
}

# school-photo
function settle(line: number[], at: number, size: number): void {
  while (2 * at + 1 < size) {
    let below = 2 * at + 1;
    if (below + 1 < size && line[below + 1] > line[below]) below++;
    if (line[at] >= line[below]) return;
    [line[at], line[below]] = [line[below], line[at]];
    at = below;
  }
}

function shortestFirst(heights: number[]): number[] {
  const line = [...heights];
  for (let at = Math.floor(line.length / 2) - 1; at >= 0; at--) settle(line, at, line.length);
  for (let end = line.length - 1; end > 0; end--) {
    [line[0], line[end]] = [line[end], line[0]];
    settle(line, 0, end);
  }
  return line;
}

# ten-pigeonholes
function fileParcels(parcels: number[]): number[] {
  let trolley = [...parcels], biggest = 0;
  for (const parcel of parcels) biggest = Math.max(biggest, parcel);
  for (let place = 1; place <= biggest; place *= 10) {
    const holes: number[][] = Array.from({ length: 10 }, () => []);
    for (const parcel of trolley) {
      const digit = Math.floor(parcel / place) % 10;
      holes[digit].push(parcel);
    }
    trolley = [];
    for (const hole of holes) {
      for (const parcel of hole) trolley.push(parcel);
    }
  }
  return trolley;
}

# wave-overtakes
function countOvertakes(waves: number[]): number {
  let list = [...waves], count = 0;
  for (let size = 1; size < list.length; size *= 2) {
    const joined: number[] = [];
    for (let from = 0; from < list.length; from += 2 * size) {
      const mid = Math.min(from + size, list.length);
      const end = Math.min(from + 2 * size, list.length);
      let i = from, j = mid;
      while (i < mid || j < end) {
        if (j === end || (i < mid && list[i] <= list[j])) {
          joined.push(list[i]);
          i++;
        } else {
          joined.push(list[j]);
          j++;
          count += mid - i;
        }
      }
    }
    list = joined;
  }
  return count;
}
`;
export const java = String.raw`
# is-this-your-bus
public boolean callsInOrder(int[] route, int[] wanted) {
  int next = 0;
  for (int stop : route) {
    if (next < wanted.length && stop == wanted[next]) next++;
  }
  return next == wanted.length;
}

# what-a-miss-costs
public int[] costOfMisses(int[] misses) {
  int[] costs = new int[misses.length];
  int left = 0, right = misses.length - 1;
  for (int place = misses.length - 1; place >= 0; place--) {
    if (Math.abs(misses[left]) > Math.abs(misses[right])) {
      costs[place] = misses[left] * misses[left];
      left++;
    } else {
      costs[place] = misses[right] * misses[right];
      right--;
    }
  }
  return costs;
}

# darts-league
public String topTeam(String[][] games, int[][] scores) {
  Map<String, Integer> points = new HashMap<>();
  for (int i = 0; i < games.length; i++) {
    int mine = scores[i][0], theirs = scores[i][1];
    int forFirst = 1, forSecond = 1;
    if (mine > theirs) {
      forFirst = 3;
      forSecond = 0;
    } else if (mine < theirs) {
      forFirst = 0;
      forSecond = 3;
    }
    points.merge(games[i][0], forFirst, Integer::sum);
    points.merge(games[i][1], forSecond, Integer::sum);
  }
  String top = "";
  int most = -1;
  for (String[] game : games) {
    for (String team : game) {
      if (points.get(team) > most) {
        top = team;
        most = points.get(team);
      }
    }
  }
  return top;
}

# honesty-box
public int firstPriceMissed(int[] coins) {
  int[] inOrder = coins.clone();
  Arrays.sort(inOrder);
  int reach = 0;
  for (int coin : inOrder) {
    if (coin > reach + 1) break;
    reach += coin;
  }
  return reach + 1;
}

# eggs-by-day
public int[][] eggsByDay(int[][] eggs) {
  if (eggs.length == 0) return new int[0][0];
  int[][] byDay = new int[eggs[0].length][eggs.length];
  for (int day = 0; day < eggs[0].length; day++) {
    for (int hen = 0; hen < eggs.length; hen++) byDay[day][hen] = eggs[hen][day];
  }
  return byDay;
}

# odd-boots
public int[] nearestBoots(int[] lefts, int[] rights) {
  int[] left = lefts.clone(), right = rights.clone();
  Arrays.sort(left);
  Arrays.sort(right);
  int[] best = {left[0], right[0]};
  int i = 0, j = 0;
  while (i < left.length && j < right.length) {
    int gap = Math.abs(left[i] - right[j]);
    if (gap < Math.abs(best[0] - best[1])) best = new int[] {left[i], right[j]};
    if (gap == 0) break;
    if (left[i] < right[j]) i++;
    else j++;
  }
  return best;
}

# one-way-hill
public boolean oneWayOnly(int[] heights) {
  boolean wentUp = false, wentDown = false;
  for (int i = 1; i < heights.length; i++) {
    if (heights[i] > heights[i - 1]) wentUp = true;
    if (heights[i] < heights[i - 1]) wentDown = true;
  }
  return !(wentUp && wentDown);
}

# mowing-order
public List<Integer> mowingOrder(int[][] lawn) {
  List<Integer> order = new ArrayList<>();
  if (lawn.length == 0) return order;
  int top = 0, bottom = lawn.length - 1, left = 0, right = lawn[0].length - 1;
  while (top <= bottom && left <= right) {
    for (int col = left; col <= right; col++) order.add(lawn[top][col]);
    top++;
    for (int row = top; row <= bottom; row++) order.add(lawn[row][right]);
    right--;
    if (top <= bottom) {
      for (int col = right; col >= left; col--) order.add(lawn[bottom][col]);
      bottom--;
    }
    if (left <= right) {
      for (int row = bottom; row >= top; row--) order.add(lawn[row][left]);
      left++;
    }
  }
  return order;
}

# over-the-top
public int longestClimb(int[] heights) {
  int up = 0, down = 0, best = 0;
  for (int i = 1; i < heights.length; i++) {
    int step = heights[i] - heights[i - 1];
    if (step == 0 || (step > 0 && down > 0)) {
      up = 0;
      down = 0;
    }
    if (step > 0) up++;
    if (step < 0 && up > 0) down++;
    if (up > 0 && down > 0) best = Math.max(best, up + down + 1);
  }
  return best;
}

# locker-taken
public int firstLockerTaken(int[] picks) {
  boolean[] taken = new boolean[picks.length + 1];
  for (int locker : picks) {
    if (taken[locker]) return locker;
    taken[locker] = true;
  }
  return 0;
}

# room-for-a-towel
public int quietestSpot(int[] spots) {
  int last = -1, best = -1, most = 0;
  for (int i = 0; i < spots.length; i++) {
    if (spots[i] == 0) continue;
    int spot = last == -1 ? 0 : (last + i) / 2;
    int room = last == -1 ? i : spot - last;
    if (room > most) {
      best = spot;
      most = room;
    }
    last = i;
  }
  int end = spots.length - 1;
  if (last == -1 && end >= 0) return 0;
  return end - last > most ? end : best;
}

# two-tickets-short
public int[] missingTickets(int[] tickets) {
  int last = tickets.length + 2;
  int both = last * (last + 1) / 2;
  for (int ticket : tickets) both -= ticket;
  int half = both / 2;
  int smaller = half * (half + 1) / 2;
  for (int ticket : tickets) {
    if (ticket <= half) smaller -= ticket;
  }
  return new int[] {smaller, both - smaller};
}

# more-than-half
public int outrightWinner(int[] votes) {
  int standing = 0, lead = 0;
  for (int vote : votes) {
    if (lead == 0) standing = vote;
    if (vote == standing) lead++;
    else lead--;
  }
  int count = 0;
  for (int vote : votes) {
    if (vote == standing) count++;
  }
  return count * 2 > votes.length ? standing : 0;
}

# sell-one-buy-one
public int[] sellOneBuyOne(int[] prices, int budget) {
  int[] list = prices.clone();
  Arrays.sort(list);
  int[] best = new int[0];
  int sell = 0, buy = list.length - 1;
  while (sell < buy && list[sell] < 0 && list[buy] > 0) {
    int total = list[sell] + list[buy];
    if (total > budget) {
      buy--;
      continue;
    }
    if (best.length == 0 || total >= best[0] + best[1]) best = new int[] {list[sell], list[buy]};
    sell++;
  }
  return best;
}

# hand-of-cards
public int[] arrangeHand(int[] cards) {
  int[] hand = cards.clone();
  for (int i = 1; i < hand.length; i++) {
    int card = hand[i];
    int place = i;
    while (place > 0 && hand[place - 1] > card) {
      hand[place] = hand[place - 1];
      place--;
    }
    hand[place] = card;
  }
  return hand;
}

# heavy-slabs
public int[] arrangeSlabs(int[] slabs) {
  int[] row = slabs.clone();
  for (int place = 0; place < row.length - 1; place++) {
    int lightest = place;
    for (int i = place + 1; i < row.length; i++) {
      if (row[i] < row[lightest]) lightest = i;
    }
    if (lightest != place) {
      int held = row[place];
      row[place] = row[lightest];
      row[lightest] = held;
    }
  }
  return row;
}

# three-crates
private void swap(int[] row, int a, int b) {
  int held = row[a];
  row[a] = row[b];
  row[b] = held;
}

public int[] groupBottles(int[] bottles, int[] order) {
  int[] row = bottles.clone();
  int left = 0, at = 0, right = row.length - 1;
  while (at <= right) {
    if (row[at] == order[0]) {
      swap(row, left, at);
      left++;
      at++;
    } else if (row[at] == order[1]) {
      at++;
    } else {
      swap(row, at, right);
      right--;
    }
  }
  return row;
}

# school-photo
private void swap(int[] line, int a, int b) {
  int held = line[a];
  line[a] = line[b];
  line[b] = held;
}

private void settle(int[] line, int at, int size) {
  while (2 * at + 1 < size) {
    int below = 2 * at + 1;
    if (below + 1 < size && line[below + 1] > line[below]) below++;
    if (line[at] >= line[below]) return;
    swap(line, at, below);
    at = below;
  }
}

public int[] shortestFirst(int[] heights) {
  int[] line = heights.clone();
  for (int at = line.length / 2 - 1; at >= 0; at--) settle(line, at, line.length);
  for (int end = line.length - 1; end > 0; end--) {
    swap(line, 0, end);
    settle(line, 0, end);
  }
  return line;
}

# ten-pigeonholes
public int[] fileParcels(int[] parcels) {
  int[] trolley = parcels.clone();
  int biggest = 0;
  for (int parcel : parcels) biggest = Math.max(biggest, parcel);
  for (int place = 1; place <= biggest; place *= 10) {
    List<List<Integer>> holes = new ArrayList<>();
    for (int digit = 0; digit < 10; digit++) holes.add(new ArrayList<>());
    for (int parcel : trolley) {
      int digit = parcel / place % 10;
      holes.get(digit).add(parcel);
    }
    int at = 0;
    for (List<Integer> hole : holes) {
      for (int parcel : hole) {
        trolley[at] = parcel;
        at++;
      }
    }
  }
  return trolley;
}

# wave-overtakes
public int countOvertakes(int[] waves) {
  int[] list = waves.clone();
  int n = list.length, count = 0;
  for (int size = 1; size < n; size *= 2) {
    int[] joined = new int[n];
    for (int from = 0; from < n; from += 2 * size) {
      int mid = Math.min(from + size, n), end = Math.min(from + 2 * size, n);
      int i = from, j = mid;
      for (int at = from; at < end; at++) {
        if (j == end || (i < mid && list[i] <= list[j])) {
          joined[at] = list[i];
          i++;
        } else {
          joined[at] = list[j];
          j++;
          count += mid - i;
        }
      }
    }
    list = joined;
  }
  return count;
}
`;
export const cpp = String.raw`
# is-this-your-bus
bool callsInOrder(const vector<int>& route, const vector<int>& wanted) {
  int next = 0;
  for (int stop : route) {
    if (next < wanted.size() && stop == wanted[next]) next++;
  }
  return next == wanted.size();
}

# what-a-miss-costs
vector<int> costOfMisses(const vector<int>& misses) {
  int n = misses.size(), left = 0, right = n - 1;
  vector<int> costs(n, 0);
  for (int place = n - 1; place >= 0; place--) {
    if (abs(misses[left]) > abs(misses[right])) {
      costs[place] = misses[left] * misses[left];
      left++;
    } else {
      costs[place] = misses[right] * misses[right];
      right--;
    }
  }
  return costs;
}

# darts-league
string topTeam(const vector<vector<string>>& games, const vector<vector<int>>& scores) {
  unordered_map<string, int> points;
  for (int i = 0; i < games.size(); i++) {
    int mine = scores[i][0], theirs = scores[i][1];
    if (mine > theirs) {
      points[games[i][0]] += 3;
    } else if (mine < theirs) {
      points[games[i][1]] += 3;
    } else {
      points[games[i][0]]++;
      points[games[i][1]]++;
    }
  }
  string top = "";
  int most = -1;
  for (const vector<string>& game : games) {
    for (const string& team : game) {
      if (points[team] > most) {
        top = team;
        most = points[team];
      }
    }
  }
  return top;
}

# honesty-box
int firstPriceMissed(vector<int> coins) {
  sort(coins.begin(), coins.end());
  int reach = 0;
  for (int coin : coins) {
    if (coin > reach + 1) break;
    reach += coin;
  }
  return reach + 1;
}

# eggs-by-day
vector<vector<int>> eggsByDay(const vector<vector<int>>& eggs) {
  if (eggs.empty()) return {};
  vector<vector<int>> byDay;
  for (int day = 0; day < eggs[0].size(); day++) {
    vector<int> row;
    for (int hen = 0; hen < eggs.size(); hen++) row.push_back(eggs[hen][day]);
    byDay.push_back(row);
  }
  return byDay;
}

# odd-boots
vector<int> nearestBoots(vector<int> lefts, vector<int> rights) {
  sort(lefts.begin(), lefts.end());
  sort(rights.begin(), rights.end());
  vector<int> best = {lefts[0], rights[0]};
  int i = 0, j = 0;
  while (i < lefts.size() && j < rights.size()) {
    int gap = abs(lefts[i] - rights[j]);
    if (gap < abs(best[0] - best[1])) best = {lefts[i], rights[j]};
    if (gap == 0) break;
    if (lefts[i] < rights[j]) i++;
    else j++;
  }
  return best;
}

# one-way-hill
bool oneWayOnly(const vector<int>& heights) {
  bool wentUp = false, wentDown = false;
  for (int i = 1; i < heights.size(); i++) {
    if (heights[i] > heights[i - 1]) wentUp = true;
    if (heights[i] < heights[i - 1]) wentDown = true;
  }
  return !(wentUp && wentDown);
}

# mowing-order
vector<int> mowingOrder(const vector<vector<int>>& lawn) {
  vector<int> order;
  if (lawn.empty()) return order;
  int top = 0, bottom = (int)lawn.size() - 1, left = 0, right = (int)lawn[0].size() - 1;
  while (top <= bottom && left <= right) {
    for (int col = left; col <= right; col++) order.push_back(lawn[top][col]);
    top++;
    for (int row = top; row <= bottom; row++) order.push_back(lawn[row][right]);
    right--;
    if (top <= bottom) {
      for (int col = right; col >= left; col--) order.push_back(lawn[bottom][col]);
      bottom--;
    }
    if (left <= right) {
      for (int row = bottom; row >= top; row--) order.push_back(lawn[row][left]);
      left++;
    }
  }
  return order;
}

# over-the-top
int longestClimb(const vector<int>& heights) {
  int up = 0, down = 0, best = 0;
  for (int i = 1; i < heights.size(); i++) {
    int step = heights[i] - heights[i - 1];
    if (step == 0 || (step > 0 && down > 0)) {
      up = 0;
      down = 0;
    }
    if (step > 0) up++;
    if (step < 0 && up > 0) down++;
    if (up > 0 && down > 0) best = max(best, up + down + 1);
  }
  return best;
}

# locker-taken
int firstLockerTaken(const vector<int>& picks) {
  vector<bool> taken(picks.size() + 1, false);
  for (int locker : picks) {
    if (taken[locker]) return locker;
    taken[locker] = true;
  }
  return 0;
}

# room-for-a-towel
int quietestSpot(const vector<int>& spots) {
  int last = -1, best = -1, most = 0;
  for (int i = 0; i < spots.size(); i++) {
    if (spots[i] == 0) continue;
    int spot = last == -1 ? 0 : (last + i) / 2;
    int room = last == -1 ? i : spot - last;
    if (room > most) {
      best = spot;
      most = room;
    }
    last = i;
  }
  int end = (int)spots.size() - 1;
  if (last == -1 && end >= 0) return 0;
  return end - last > most ? end : best;
}

# two-tickets-short
vector<int> missingTickets(const vector<int>& tickets) {
  int last = tickets.size() + 2;
  int both = last * (last + 1) / 2;
  for (int ticket : tickets) both -= ticket;
  int half = both / 2;
  int smaller = half * (half + 1) / 2;
  for (int ticket : tickets) {
    if (ticket <= half) smaller -= ticket;
  }
  return {smaller, both - smaller};
}

# more-than-half
int outrightWinner(const vector<int>& votes) {
  int standing = 0, lead = 0;
  for (int vote : votes) {
    if (lead == 0) standing = vote;
    if (vote == standing) lead++;
    else lead--;
  }
  int count = 0, n = votes.size();
  for (int vote : votes) {
    if (vote == standing) count++;
  }
  return count * 2 > n ? standing : 0;
}

# sell-one-buy-one
vector<int> sellOneBuyOne(vector<int> prices, int budget) {
  sort(prices.begin(), prices.end());
  vector<int> best;
  int sell = 0, buy = (int)prices.size() - 1;
  while (sell < buy && prices[sell] < 0 && prices[buy] > 0) {
    int total = prices[sell] + prices[buy];
    if (total > budget) {
      buy--;
      continue;
    }
    if (best.empty() || total >= best[0] + best[1]) best = {prices[sell], prices[buy]};
    sell++;
  }
  return best;
}

# hand-of-cards
vector<int> arrangeHand(vector<int> hand) {
  for (int i = 1; i < hand.size(); i++) {
    int card = hand[i];
    int place = i;
    while (place > 0 && hand[place - 1] > card) {
      hand[place] = hand[place - 1];
      place--;
    }
    hand[place] = card;
  }
  return hand;
}

# heavy-slabs
vector<int> arrangeSlabs(vector<int> row) {
  int n = row.size();
  for (int place = 0; place < n - 1; place++) {
    int lightest = place;
    for (int i = place + 1; i < n; i++) {
      if (row[i] < row[lightest]) lightest = i;
    }
    if (lightest != place) swap(row[place], row[lightest]);
  }
  return row;
}

# three-crates
vector<int> groupBottles(vector<int> row, const vector<int>& order) {
  int left = 0, at = 0, right = (int)row.size() - 1;
  while (at <= right) {
    if (row[at] == order[0]) {
      swap(row[left], row[at]);
      left++;
      at++;
    } else if (row[at] == order[1]) {
      at++;
    } else {
      swap(row[right], row[at]);
      right--;
    }
  }
  return row;
}

# school-photo
void settle(vector<int>& line, int at, int size) {
  while (2 * at + 1 < size) {
    int below = 2 * at + 1;
    if (below + 1 < size && line[below + 1] > line[below]) below++;
    if (line[at] >= line[below]) return;
    swap(line[at], line[below]);
    at = below;
  }
}

vector<int> shortestFirst(vector<int> line) {
  int n = line.size();
  for (int at = n / 2 - 1; at >= 0; at--) settle(line, at, n);
  for (int end = n - 1; end > 0; end--) {
    swap(line[0], line[end]);
    settle(line, 0, end);
  }
  return line;
}

# ten-pigeonholes
vector<int> fileParcels(vector<int> trolley) {
  int biggest = 0;
  for (int parcel : trolley) biggest = max(biggest, parcel);
  for (int place = 1; place <= biggest; place *= 10) {
    vector<vector<int>> holes(10);
    for (int parcel : trolley) {
      int digit = parcel / place % 10;
      holes[digit].push_back(parcel);
    }
    trolley.clear();
    for (const vector<int>& hole : holes) {
      for (int parcel : hole) trolley.push_back(parcel);
    }
  }
  return trolley;
}

# wave-overtakes
int countOvertakes(vector<int> waves) {
  int n = waves.size(), count = 0;
  for (int size = 1; size < n; size *= 2) {
    vector<int> joined;
    for (int from = 0; from < n; from += 2 * size) {
      int mid = min(from + size, n), end = min(from + 2 * size, n);
      int i = from, j = mid;
      while (i < mid || j < end) {
        if (j == end || (i < mid && waves[i] <= waves[j])) {
          joined.push_back(waves[i]);
          i++;
        } else {
          joined.push_back(waves[j]);
          j++;
          count += mid - i;
        }
      }
    }
    waves = joined;
  }
  return count;
}
`;
export const go = String.raw`
# is-this-your-bus
func callsInOrder(route []int, wanted []int) bool {
	next := 0
	for _, stop := range route {
		if next < len(wanted) && stop == wanted[next] {
			next++
		}
	}
	return next == len(wanted)
}

# what-a-miss-costs
func costOfMisses(misses []int) []int {
	costs := make([]int, len(misses))
	left, right := 0, len(misses)-1
	for place := len(misses) - 1; place >= 0; place-- {
		fromLeft, fromRight := misses[left]*misses[left], misses[right]*misses[right]
		if fromLeft > fromRight {
			costs[place] = fromLeft
			left++
		} else {
			costs[place] = fromRight
			right--
		}
	}
	return costs
}

# darts-league
func topTeam(games [][]string, scores [][]int) string {
	points := map[string]int{}
	for i, game := range games {
		mine, theirs := scores[i][0], scores[i][1]
		if mine > theirs {
			points[game[0]] += 3
		} else if mine < theirs {
			points[game[1]] += 3
		} else {
			points[game[0]]++
			points[game[1]]++
		}
	}
	top, most := "", -1
	for _, game := range games {
		for _, team := range game {
			if points[team] > most {
				top = team
				most = points[team]
			}
		}
	}
	return top
}

# honesty-box
func firstPriceMissed(coins []int) int {
	inOrder := slices.Clone(coins)
	slices.Sort(inOrder)
	reach := 0
	for _, coin := range inOrder {
		if coin > reach+1 {
			break
		}
		reach += coin
	}
	return reach + 1
}

# eggs-by-day
func eggsByDay(eggs [][]int) [][]int {
	if len(eggs) == 0 {
		return [][]int{}
	}
	byDay := [][]int{}
	for day := range eggs[0] {
		row := []int{}
		for hen := range eggs {
			row = append(row, eggs[hen][day])
		}
		byDay = append(byDay, row)
	}
	return byDay
}

# odd-boots
func nearestBoots(lefts []int, rights []int) []int {
	left, right := slices.Clone(lefts), slices.Clone(rights)
	slices.Sort(left)
	slices.Sort(right)
	apart := func(a, b int) int {
		return max(a-b, b-a)
	}
	best := []int{left[0], right[0]}
	i, j := 0, 0
	for i < len(left) && j < len(right) {
		gap := apart(left[i], right[j])
		if gap < apart(best[0], best[1]) {
			best = []int{left[i], right[j]}
		}
		if gap == 0 {
			break
		}
		if left[i] < right[j] {
			i++
		} else {
			j++
		}
	}
	return best
}

# one-way-hill
func oneWayOnly(heights []int) bool {
	wentUp, wentDown := false, false
	for i := 1; i < len(heights); i++ {
		if heights[i] > heights[i-1] {
			wentUp = true
		}
		if heights[i] < heights[i-1] {
			wentDown = true
		}
	}
	return !(wentUp && wentDown)
}

# mowing-order
func mowingOrder(lawn [][]int) []int {
	order := []int{}
	if len(lawn) == 0 {
		return order
	}
	top, bottom := 0, len(lawn)-1
	left, right := 0, len(lawn[0])-1
	for top <= bottom && left <= right {
		for col := left; col <= right; col++ {
			order = append(order, lawn[top][col])
		}
		top++
		for row := top; row <= bottom; row++ {
			order = append(order, lawn[row][right])
		}
		right--
		if top <= bottom {
			for col := right; col >= left; col-- {
				order = append(order, lawn[bottom][col])
			}
			bottom--
		}
		if left <= right {
			for row := bottom; row >= top; row-- {
				order = append(order, lawn[row][left])
			}
			left++
		}
	}
	return order
}

# over-the-top
func longestClimb(heights []int) int {
	up, down, best := 0, 0, 0
	for i := 1; i < len(heights); i++ {
		step := heights[i] - heights[i-1]
		if step == 0 || (step > 0 && down > 0) {
			up = 0
			down = 0
		}
		if step > 0 {
			up++
		}
		if step < 0 && up > 0 {
			down++
		}
		if up > 0 && down > 0 {
			best = max(best, up+down+1)
		}
	}
	return best
}

# locker-taken
func firstLockerTaken(picks []int) int {
	taken := make([]bool, len(picks)+1)
	for _, locker := range picks {
		if taken[locker] {
			return locker
		}
		taken[locker] = true
	}
	return 0
}

# room-for-a-towel
func quietestSpot(spots []int) int {
	last, best, most := -1, -1, 0
	for i, taken := range spots {
		if taken == 0 {
			continue
		}
		spot, room := 0, i
		if last != -1 {
			spot = (last + i) / 2
			room = spot - last
		}
		if room > most {
			best = spot
			most = room
		}
		last = i
	}
	end := len(spots) - 1
	if last == -1 && end >= 0 {
		return 0
	}
	if end-last > most {
		return end
	}
	return best
}

# two-tickets-short
func missingTickets(tickets []int) []int {
	last := len(tickets) + 2
	both := last * (last + 1) / 2
	for _, ticket := range tickets {
		both -= ticket
	}
	half := both / 2
	smaller := half * (half + 1) / 2
	for _, ticket := range tickets {
		if ticket <= half {
			smaller -= ticket
		}
	}
	return []int{smaller, both - smaller}
}

# more-than-half
func outrightWinner(votes []int) int {
	standing, lead := 0, 0
	for _, vote := range votes {
		if lead == 0 {
			standing = vote
		}
		if vote == standing {
			lead++
		} else {
			lead--
		}
	}
	count := 0
	for _, vote := range votes {
		if vote == standing {
			count++
		}
	}
	if count*2 > len(votes) {
		return standing
	}
	return 0
}

# sell-one-buy-one
func sellOneBuyOne(prices []int, budget int) []int {
	list := slices.Clone(prices)
	slices.Sort(list)
	best := []int{}
	sell, buy := 0, len(list)-1
	for sell < buy && list[sell] < 0 && list[buy] > 0 {
		total := list[sell] + list[buy]
		if total > budget {
			buy--
			continue
		}
		if len(best) == 0 || total >= best[0]+best[1] {
			best = []int{list[sell], list[buy]}
		}
		sell++
	}
	return best
}

# hand-of-cards
func arrangeHand(cards []int) []int {
	hand := slices.Clone(cards)
	for i := 1; i < len(hand); i++ {
		card := hand[i]
		place := i
		for place > 0 && hand[place-1] > card {
			hand[place] = hand[place-1]
			place--
		}
		hand[place] = card
	}
	return hand
}

# heavy-slabs
func arrangeSlabs(slabs []int) []int {
	row := slices.Clone(slabs)
	for place := 0; place < len(row)-1; place++ {
		lightest := place
		for i := place + 1; i < len(row); i++ {
			if row[i] < row[lightest] {
				lightest = i
			}
		}
		if lightest != place {
			row[place], row[lightest] = row[lightest], row[place]
		}
	}
	return row
}

# three-crates
func groupBottles(bottles []int, order []int) []int {
	row := slices.Clone(bottles)
	left, at, right := 0, 0, len(row)-1
	for at <= right {
		if row[at] == order[0] {
			row[left], row[at] = row[at], row[left]
			left++
			at++
		} else if row[at] == order[1] {
			at++
		} else {
			row[right], row[at] = row[at], row[right]
			right--
		}
	}
	return row
}

# school-photo
func settle(line []int, at int, size int) {
	for 2*at+1 < size {
		below := 2*at + 1
		if below+1 < size && line[below+1] > line[below] {
			below++
		}
		if line[at] >= line[below] {
			return
		}
		line[at], line[below] = line[below], line[at]
		at = below
	}
}

func shortestFirst(heights []int) []int {
	line := slices.Clone(heights)
	for at := len(line)/2 - 1; at >= 0; at-- {
		settle(line, at, len(line))
	}
	for end := len(line) - 1; end > 0; end-- {
		line[0], line[end] = line[end], line[0]
		settle(line, 0, end)
	}
	return line
}

# ten-pigeonholes
func fileParcels(parcels []int) []int {
	trolley := slices.Clone(parcels)
	biggest := 0
	for _, parcel := range parcels {
		biggest = max(biggest, parcel)
	}
	for place := 1; place <= biggest; place *= 10 {
		holes := make([][]int, 10)
		for _, parcel := range trolley {
			digit := parcel / place % 10
			holes[digit] = append(holes[digit], parcel)
		}
		trolley = []int{}
		for _, hole := range holes {
			for _, parcel := range hole {
				trolley = append(trolley, parcel)
			}
		}
	}
	return trolley
}

# wave-overtakes
func countOvertakes(waves []int) int {
	list := slices.Clone(waves)
	n, count := len(list), 0
	for size := 1; size < n; size *= 2 {
		joined := []int{}
		for from := 0; from < n; from += 2 * size {
			mid, end := min(from+size, n), min(from+2*size, n)
			i, j := from, mid
			for i < mid || j < end {
				if j == end || (i < mid && list[i] <= list[j]) {
					joined = append(joined, list[i])
					i++
				} else {
					joined = append(joined, list[j])
					j++
					count += mid - i
				}
			}
		}
		list = joined
	}
	return count
}
`;
