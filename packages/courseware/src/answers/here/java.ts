/** Worked answers in Java for the problems the page checks itself. */
export const java = String.raw`
# stretch-totals
public int countStretches(int[] values, int target) {
  Map<Integer, Integer> seen = new HashMap<>();
  seen.put(0, 1);
  int total = 0, count = 0;
  for (int value : values) {
    total += value;
    count += seen.getOrDefault(total - target, 0);
    seen.merge(total, 1, Integer::sum);
  }
  return count;
}

# three-that-cancel
public List<List<Integer>> threeThatCancel(int[] values) {
  int[] list = values.clone();
  Arrays.sort(list);
  List<List<Integer>> out = new ArrayList<>();
  for (int i = 0; i < list.length - 2 && list[i] <= 0; i++) {
    if (i > 0 && list[i] == list[i - 1]) continue;
    int left = i + 1, right = list.length - 1;
    while (left < right) {
      int sum = list[i] + list[left] + list[right];
      if (sum < 0) left++;
      else if (sum > 0) right--;
      else {
        out.add(List.of(list[i], list[left], list[right]));
        left++;
        right--;
        while (left < right && list[left] == list[left - 1]) left++;
      }
    }
  }
  return out;
}

# widest-tank
public int biggestTank(int[] heights) {
  int left = 0, right = heights.length - 1, best = 0;
  while (left < right) {
    int deep = Math.min(heights[left], heights[right]);
    best = Math.max(best, deep * (right - left));
    if (heights[left] < heights[right]) left++;
    else right--;
  }
  return best;
}

# zeroes-last
public int[] zeroesLast(int[] values) {
  int[] list = values.clone();
  int write = 0;
  for (int read = 0; read < list.length; read++) {
    if (list[read] != 0) {
      int held = list[write];
      list[write] = list[read];
      list[read] = held;
      write++;
    }
  }
  return list;
}

# best-days
public int bestDays(int[] takings, int days) {
  int total = 0;
  for (int i = 0; i < days; i++) total += takings[i];
  int best = total;
  for (int i = days; i < takings.length; i++) {
    total += takings[i] - takings[i - days];
    best = Math.max(best, total);
  }
  return best;
}

# shortest-enough
public int shortestEnough(int[] values, int target) {
  int left = 0, total = 0, best = values.length + 1;
  for (int right = 0; right < values.length; right++) {
    total += values[right];
    while (total >= target) {
      best = Math.min(best, right - left + 1);
      total -= values[left];
      left++;
    }
  }
  return best > values.length ? 0 : best;
}

# all-one-letter
public int longestAfterChanges(String text, int changes) {
  Map<Character, Integer> count = new HashMap<>();
  int left = 0, best = 0;
  for (int right = 0; right < text.length(); right++) {
    count.merge(text.charAt(right), 1, Integer::sum);
    while (right - left + 1 - Collections.max(count.values()) > changes) {
      count.merge(text.charAt(left), -1, Integer::sum);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}

# smallest-cover
public String smallestCover(String text, String wanted) {
  Map<Character, Integer> need = new HashMap<>();
  for (char letter : wanted.toCharArray()) need.merge(letter, 1, Integer::sum);
  int missing = wanted.length(), left = 0, from = 0, size = text.length() + 1;
  for (int right = 0; right < text.length(); right++) {
    char letter = text.charAt(right);
    if (need.getOrDefault(letter, 0) > 0) missing--;
    need.put(letter, need.getOrDefault(letter, 0) - 1);
    while (missing == 0) {
      if (right - left + 1 < size) {
        size = right - left + 1;
        from = left;
      }
      char first = text.charAt(left);
      need.put(first, need.get(first) + 1);
      if (need.get(first) > 0) missing++;
      left++;
    }
  }
  return size > text.length() ? "" : text.substring(from, from + size);
}

# backwards-sums
public int workOut(String[] tokens) {
  Deque<Integer> pile = new ArrayDeque<>();
  for (String token : tokens) {
    if (!"+-*/".contains(token)) {
      pile.push(Integer.parseInt(token));
      continue;
    }
    int right = pile.pop(), left = pile.pop();
    if (token.equals("+")) pile.push(left + right);
    else if (token.equals("-")) pile.push(left - right);
    else if (token.equals("*")) pile.push(left * right);
    else pile.push(left / right);
  }
  return pile.pop();
}

# biggest-poster
public int biggestPoster(int[] heights) {
  Deque<Integer> waiting = new ArrayDeque<>();
  int best = 0;
  for (int i = 0; i <= heights.length; i++) {
    int height = i == heights.length ? 0 : heights[i];
    while (!waiting.isEmpty() && heights[waiting.peek()] >= height) {
      int tall = heights[waiting.pop()];
      int left = waiting.isEmpty() ? -1 : waiting.peek();
      best = Math.max(best, tall * (i - left - 1));
    }
    waiting.push(i);
  }
  return best;
}

# smallest-boat
private int daysFor(int[] parcels, int limit) {
  int used = 1, load = 0;
  for (int parcel : parcels) {
    if (load + parcel > limit) {
      used++;
      load = 0;
    }
    load += parcel;
  }
  return used;
}

public int smallestBoat(int[] parcels, int days) {
  int low = 0, high = 0;
  for (int parcel : parcels) {
    low = Math.max(low, parcel);
    high += parcel;
  }
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (daysFor(parcels, mid) <= days) high = mid;
    else low = mid + 1;
  }
  return low;
}

# join-bookings
public List<int[]> joinBookings(int[][] bookings) {
  int[][] inOrder = bookings.clone();
  Arrays.sort(inOrder, (a, b) -> a[0] - b[0]);
  List<int[]> out = new ArrayList<>();
  for (int[] one : inOrder) {
    int[] last = out.isEmpty() ? null : out.get(out.size() - 1);
    if (last != null && one[0] <= last[1]) last[1] = Math.max(last[1], one[1]);
    else out.add(new int[] {one[0], one[1]});
  }
  return out;
}

# rooms-needed
public int roomsNeeded(int[][] meetings) {
  int[] starts = new int[meetings.length], ends = new int[meetings.length];
  for (int i = 0; i < meetings.length; i++) {
    starts[i] = meetings[i][0];
    ends[i] = meetings[i][1];
  }
  Arrays.sort(starts);
  Arrays.sort(ends);
  int ended = 0, most = 0;
  for (int i = 0; i < starts.length; i++) {
    while (ends[ended] <= starts[i]) ended++;
    most = Math.max(most, i + 1 - ended);
  }
  return most;
}

# drop-from-end
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

public Node dropFromEnd(Node first, int place) {
  Node start = new Node(0, first);
  Node front = start, back = start;
  for (int i = 0; i < place; i++) front = front.next;
  while (front.next != null) {
    front = front.next;
    back = back.next;
  }
  back.next = back.next.next;
  return start.next;
}

# longest-way
+Node

private int deep(Node node, int[] best) {
  if (node == null) return 0;
  int left = deep(node.left, best), right = deep(node.right, best);
  best[0] = Math.max(best[0], left + right);
  return 1 + Math.max(left, right);
}

public int longestWay(Node root) {
  int[] best = new int[1];
  deep(root, best);
  return best[0];
}

# shared-boss
+Node

private Node find(Node node, int first, int second) {
  if (node == null || node.value == first || node.value == second) return node;
  Node left = find(node.left, first, second), right = find(node.right, first, second);
  if (left != null && right != null) return node;
  return left != null ? left : right;
}

public int sharedBoss(Node root, int first, int second) {
  return find(root, first, second).value;
}

# tree-rows
+Node

public List<List<Integer>> treeRows(Node root) {
  List<List<Integer>> rows = new ArrayList<>();
  Deque<Node> waiting = new ArrayDeque<>();
  if (root != null) waiting.add(root);
  while (!waiting.isEmpty()) {
    List<Integer> row = new ArrayList<>();
    int size = waiting.size();
    for (int i = 0; i < size; i++) {
      Node node = waiting.poll();
      row.add(node.value);
      if (node.left != null) waiting.add(node.left);
      if (node.right != null) waiting.add(node.right);
    }
    rows.add(row);
  }
  return rows;
}

# most-common
public List<Integer> mostCommon(int[] values, int k) {
  Map<Integer, Integer> counts = new HashMap<>();
  for (int value : values) counts.put(value, counts.getOrDefault(value, 0) + 1);
  PriorityQueue<int[]> best = new PriorityQueue<>((a, b) -> a[1] != b[1] ? a[1] - b[1] : b[0] - a[0]);
  for (int value : counts.keySet()) {
    best.offer(new int[] {value, counts.get(value)});
    if (best.size() > k) best.poll();
  }
  List<Integer> out = new ArrayList<>();
  while (!best.isEmpty()) out.add(best.poll()[0]);
  Collections.reverse(out);
  return out;
}

# running-middle
public double[] runningMiddle(int[] values) {
  PriorityQueue<Integer> small = new PriorityQueue<>((a, b) -> b - a), big = new PriorityQueue<>();
  double[] out = new double[values.length];
  for (int i = 0; i < values.length; i++) {
    small.offer(values[i]);
    big.offer(small.poll());
    if (big.size() > small.size()) small.offer(big.poll());
    out[i] = small.size() > big.size() ? small.peek() : (small.peek() + big.peek()) / 2.0;
  }
  return out;
}

# damp-spreads
public int daysToSpread(int[][] wall) {
  int rows = wall.length, cols = rows == 0 ? 0 : wall[0].length, dry = 0, days = 0;
  int[][] grid = new int[rows][cols];
  Deque<int[]> fresh = new ArrayDeque<>();
  for (int row = 0; row < rows; row++) {
    for (int col = 0; col < cols; col++) {
      grid[row][col] = wall[row][col];
      if (grid[row][col] == 1) dry++;
      if (grid[row][col] == 2) fresh.add(new int[] {row, col});
    }
  }
  int[][] ways = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
  while (!fresh.isEmpty() && dry > 0) {
    int today = fresh.size();
    for (int i = 0; i < today; i++) {
      int[] brick = fresh.poll();
      for (int[] way : ways) {
        int r = brick[0] + way[0], c = brick[1] + way[1];
        if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] != 1) continue;
        grid[r][c] = 2;
        dry--;
        fresh.add(new int[] {r, c});
      }
    }
    days++;
  }
  return dry == 0 ? days : -1;
}

# two-teams
public boolean canSplit(int people, int[][] rows) {
  List<List<Integer>> rivals = new ArrayList<>();
  for (int i = 0; i < people; i++) rivals.add(new ArrayList<>());
  for (int[] row : rows) {
    rivals.get(row[0]).add(row[1]);
    rivals.get(row[1]).add(row[0]);
  }
  int[] team = new int[people];
  for (int first = 0; first < people; first++) {
    if (team[first] != 0) continue;
    team[first] = 1;
    Deque<Integer> waiting = new ArrayDeque<>();
    waiting.push(first);
    while (!waiting.isEmpty()) {
      int one = waiting.pop();
      for (int rival : rivals.get(one)) {
        if (team[rival] == team[one]) return false;
        if (team[rival] != 0) continue;
        team[rival] = -team[one];
        waiting.push(rival);
      }
    }
  }
  return true;
}

# every-topping
private void choose(int[] toppings, int i, List<Integer> chosen, List<List<Integer>> out) {
  if (i == toppings.length) {
    out.add(new ArrayList<>(chosen));
    return;
  }
  chosen.add(toppings[i]);
  choose(toppings, i + 1, chosen, out);
  chosen.remove(chosen.size() - 1);
  choose(toppings, i + 1, chosen, out);
}

public List<List<Integer>> everyPizza(int[] toppings) {
  List<List<Integer>> out = new ArrayList<>();
  choose(toppings, 0, new ArrayList<>(), out);
  return out;
}

# word-in-grid
private boolean spell(String[] grid, String word, boolean[][] used, int row, int col, int at) {
  if (at == word.length()) return true;
  if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length()) return false;
  if (used[row][col] || grid[row].charAt(col) != word.charAt(at)) return false;
  used[row][col] = true;
  boolean found = spell(grid, word, used, row + 1, col, at + 1)
      || spell(grid, word, used, row - 1, col, at + 1)
      || spell(grid, word, used, row, col + 1, at + 1)
      || spell(grid, word, used, row, col - 1, at + 1);
  used[row][col] = false;
  return found;
}

public boolean canTrace(String[] grid, String word) {
  boolean[][] used = new boolean[grid.length][grid[0].length()];
  for (int row = 0; row < grid.length; row++) {
    for (int col = 0; col < grid[0].length(); col++) {
      if (spell(grid, word, used, row, col, 0)) return true;
    }
  }
  return false;
}

# no-two-neighbours
public int bestPitches(int[] takings) {
  int twoBack = 0, best = 0;
  for (int pitch : takings) {
    int next = Math.max(best, twoBack + pitch);
    twoBack = best;
    best = next;
  }
  return best;
}

# longest-climb
public int longestClimb(int[] heights) {
  int[] ending = new int[heights.length];
  int best = 0;
  for (int i = 0; i < heights.length; i++) {
    ending[i] = 1;
    for (int j = 0; j < i; j++) {
      if (heights[j] < heights[i]) ending[i] = Math.max(ending[i], ending[j] + 1);
    }
    best = Math.max(best, ending[i]);
  }
  return best;
}

# equal-split
public boolean canShare(int[] weights) {
  int total = 0;
  for (int weight : weights) total += weight;
  if (total % 2 == 1) return false;
  int half = total / 2;
  boolean[] can = new boolean[half + 1];
  can[0] = true;
  for (int weight : weights) {
    for (int w = half; w >= weight; w--) {
      if (can[w - weight]) can[w] = true;
    }
  }
  return can[half];
}

# one-trade
public int bestTrade(int[] prices) {
  int cheapest = Integer.MAX_VALUE, best = 0;
  for (int price : prices) {
    cheapest = Math.min(cheapest, price);
    best = Math.max(best, price - cheapest);
  }
  return best;
}

# fewest-jumps
public int fewestHops(int[] springs) {
  int hops = 0, end = 0, furthest = 0;
  for (int i = 0; i < springs.length - 1; i++) {
    furthest = Math.max(furthest, i + springs[i]);
    if (i == end) {
      hops++;
      end = furthest;
    }
  }
  return hops;
}
`;
