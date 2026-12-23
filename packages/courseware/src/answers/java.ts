/** Worked answers in Java. Every one is compiled and run against the examples by `scripts/check-answers.mjs`. */
export const java = String.raw`
# pair-indices
public int[] twoSum(int[] values, int target) {
  Map<Integer, Integer> seen = new HashMap<>();
  for (int j = 0; j < values.length; j++) {
    int need = target - values[j];
    if (seen.containsKey(need)) return new int[] {seen.get(need), j};
    seen.putIfAbsent(values[j], j);
  }
  return new int[0];
}

# merge-runs
public int[] mergeSortedArrays(int[] left, int[] right) {
  int[] out = new int[left.length + right.length];
  int i = 0, j = 0;
  for (int at = 0; at < out.length; at++) {
    if (j == right.length || (i < left.length && left[i] <= right[j])) out[at] = left[i++];
    else out[at] = right[j++];
  }
  return out;
}

# deduplicate-run
public List<Integer> deduplicateRun(int[] values) {
  List<Integer> out = new ArrayList<>();
  for (int value : values) {
    if (out.isEmpty() || out.get(out.size() - 1) != value) out.add(value);
  }
  return out;
}

# rotate-array
private void reverse(int[] list, int from, int to) {
  while (from < to) {
    int held = list[from];
    list[from++] = list[to];
    list[to--] = held;
  }
}

public int[] rotateArray(int[] values, int steps) {
  int n = values.length;
  if (n == 0) return values;
  int k = steps % n;
  reverse(values, 0, n - 1);
  reverse(values, 0, k - 1);
  reverse(values, k, n - 1);
  return values;
}

# maximum-subarray
public int maximumSubarray(int[] values) {
  if (values.length == 0) return 0;
  int ending = values[0], best = values[0];
  for (int i = 1; i < values.length; i++) {
    ending = Math.max(values[i], ending + values[i]);
    best = Math.max(best, ending);
  }
  return best;
}

# products-without-self
public long[] productsWithoutSelf(int[] values) {
  long[] out = new long[values.length];
  long before = 1, after = 1;
  for (int i = 0; i < values.length; i++) {
    out[i] = before;
    before *= values[i];
  }
  for (int i = values.length - 1; i >= 0; i--) {
    out[i] *= after;
    after *= values[i];
  }
  return out;
}

# consecutive-span
public int consecutiveSpan(int[] values) {
  Set<Integer> have = new HashSet<>();
  for (int value : values) have.add(value);
  int best = 0;
  for (int start : have) {
    if (have.contains(start - 1)) continue;
    int end = start;
    while (have.contains(end)) end++;
    best = Math.max(best, end - start);
  }
  return best;
}

# clean-palindrome
public boolean cleanPalindrome(String text) {
  int a = 0, b = text.length() - 1;
  while (a < b) {
    if (!Character.isLetterOrDigit(text.charAt(a))) a++;
    else if (!Character.isLetterOrDigit(text.charAt(b))) b--;
    else if (Character.toLowerCase(text.charAt(a++)) != Character.toLowerCase(text.charAt(b--))) return false;
  }
  return true;
}

# first-unique
public int firstUnique(String text) {
  Map<Character, Integer> count = new HashMap<>();
  for (char letter : text.toCharArray()) count.merge(letter, 1, Integer::sum);
  for (int i = 0; i < text.length(); i++) {
    if (count.get(text.charAt(i)) == 1) return i;
  }
  return -1;
}

# distinct-window
public int distinctWindow(String text) {
  Map<Character, Integer> last = new HashMap<>();
  int left = 0, best = 0;
  for (int right = 0; right < text.length(); right++) {
    char letter = text.charAt(right);
    if (last.containsKey(letter)) left = Math.max(left, last.get(letter) + 1);
    last.put(letter, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}

# run-encoding
record Run(char letter, int count) {}

public List<Run> runEncoding(String text) {
  List<Run> out = new ArrayList<>();
  int i = 0;
  while (i < text.length()) {
    int end = i;
    while (end < text.length() && text.charAt(end) == text.charAt(i)) end++;
    out.add(new Run(text.charAt(i), end - i));
    i = end;
  }
  return out;
}

# anagram-groups
public List<List<String>> anagramGroups(String[] words) {
  Map<String, List<String>> groups = new LinkedHashMap<>();
  for (String word : words) {
    char[] letters = word.toCharArray();
    Arrays.sort(letters);
    String key = new String(letters);
    groups.computeIfAbsent(key, start -> new ArrayList<>()).add(word);
  }
  return new ArrayList<>(groups.values());
}

# balanced-brackets
public boolean balancedBrackets(String text) {
  Map<Character, Character> pairs = Map.of(')', '(', ']', '[', '}', '{');
  Deque<Character> open = new ArrayDeque<>();
  for (char one : text.toCharArray()) {
    if (!pairs.containsKey(one)) open.push(one);
    else if (open.isEmpty() || open.pop() != pairs.get(one)) return false;
  }
  return open.isEmpty();
}

# warmer-days
public int[] warmerDays(int[] readings) {
  int[] out = new int[readings.length];
  Deque<Integer> waiting = new ArrayDeque<>();
  for (int day = 0; day < readings.length; day++) {
    while (!waiting.isEmpty() && readings[day] > readings[waiting.peek()]) {
      int cold = waiting.pop();
      out[cold] = day - cold;
    }
    waiting.push(day);
  }
  return out;
}

# queue-from-stacks
+Op

public List<Integer> queueFromStacks(List<Op> operations) {
  Deque<Integer> incoming = new ArrayDeque<>(), outgoing = new ArrayDeque<>();
  List<Integer> out = new ArrayList<>();
  for (Op op : operations) {
    if (op.name().equals("enqueue")) {
      incoming.push(op.values()[0]);
      out.add(null);
      continue;
    }
    if (outgoing.isEmpty()) {
      while (!incoming.isEmpty()) outgoing.push(incoming.pop());
    }
    if (op.name().equals("peek")) out.add(outgoing.peek());
    else out.add(outgoing.poll());
  }
  return out;
}

# minimum-stack
+Op

public List<Integer> minimumStack(List<Op> operations) {
  Deque<Integer> stack = new ArrayDeque<>(), least = new ArrayDeque<>();
  List<Integer> out = new ArrayList<>();
  for (Op op : operations) {
    if (op.name().equals("push")) {
      int value = op.values()[0];
      stack.push(value);
      least.push(least.isEmpty() ? value : Math.min(value, least.peek()));
      out.add(null);
    } else if (stack.isEmpty()) {
      out.add(null);
    } else if (op.name().equals("pop")) {
      least.pop();
      out.add(stack.pop());
    } else {
      out.add(op.name().equals("min") ? least.peek() : stack.peek());
    }
  }
  return out;
}

# reverse-links
+Links

public Links reverseLinks(Links list) {
  int previous = -1, current = list.head;
  while (current != -1) {
    int after = list.next[current];
    list.next[current] = previous;
    previous = current;
    current = after;
  }
  list.head = previous;
  return list;
}

# middle-link
+Links

public Integer middleLink(Links list) {
  int slow = list.head, fast = list.head;
  while (fast != -1 && list.next[fast] != -1) {
    slow = list.next[slow];
    fast = list.next[list.next[fast]];
  }
  return slow == -1 ? null : slow;
}

# cycle-entry
+Links

public Integer cycleEntry(Links list) {
  int slow = list.head, fast = list.head;
  while (fast != -1 && list.next[fast] != -1) {
    slow = list.next[slow];
    fast = list.next[list.next[fast]];
    if (slow == fast) {
      int entry = list.head;
      while (entry != slow) {
        entry = list.next[entry];
        slow = list.next[slow];
      }
      return entry;
    }
  }
  return null;
}

# tree-orders
+Node

private void visit(Node node, Map<String, List<Integer>> orders) {
  if (node == null) return;
  orders.get("preorder").add(node.value);
  visit(node.left, orders);
  orders.get("inorder").add(node.value);
  visit(node.right, orders);
  orders.get("postorder").add(node.value);
}

public Map<String, List<Integer>> treeOrders(Node root) {
  Map<String, List<Integer>> orders = new HashMap<>();
  orders.put("preorder", new ArrayList<>());
  orders.put("inorder", new ArrayList<>());
  orders.put("postorder", new ArrayList<>());
  visit(root, orders);
  return orders;
}

# tree-height
+Node

public int treeHeight(Node root) {
  if (root == null) return 0;
  return 1 + Math.max(treeHeight(root.left), treeHeight(root.right));
}

# mirror-tree
+Node

public Node mirrorTree(Node root) {
  if (root == null) return null;
  return new Node(root.value, mirrorTree(root.right), mirrorTree(root.left));
}

# validate-search-tree
+Node

private boolean fits(Node node, long low, long high) {
  if (node == null) return true;
  if (node.value <= low || node.value >= high) return false;
  return fits(node.left, low, node.value) && fits(node.right, node.value, high);
}

public boolean validateSearchTree(Node root) {
  return fits(root, Long.MIN_VALUE, Long.MAX_VALUE);
}

# closest-search-value
+Node

public Integer closestSearchValue(Node root, double target) {
  Integer best = null;
  Node node = root;
  while (node != null) {
    double gap = Math.abs(node.value - target);
    if (best == null || gap < Math.abs(best - target) || (gap == Math.abs(best - target) && node.value < best)) best = node.value;
    if (node.value == target) break;
    node = target < node.value ? node.left : node.right;
  }
  return best;
}

# insert-search-value
+Node

public Node insertSearchValue(Node root, int value) {
  if (root == null) return new Node(value, null, null);
  if (value < root.value) root.left = insertSearchValue(root.left, value);
  else if (value > root.value) root.right = insertSearchValue(root.right, value);
  return root;
}

# left-rotation
+Node

public Node leftRotation(Node root) {
  if (root == null || root.right == null) return root;
  Node pivot = root.right;
  root.right = pivot.left;
  pivot.left = root;
  return pivot;
}

# kth-largest
public int kthLargest(int[] values, int k) {
  PriorityQueue<Integer> biggest = new PriorityQueue<>();
  for (int value : values) {
    biggest.offer(value);
    if (biggest.size() > k) biggest.poll();
  }
  return biggest.peek();
}

# merge-streams
public List<Integer> mergeStreams(int[][] streams) {
  PriorityQueue<int[]> fronts = new PriorityQueue<>((a, b) -> streams[a[0]][a[1]] - streams[b[0]][b[1]]);
  for (int i = 0; i < streams.length; i++) {
    if (streams[i].length > 0) fronts.offer(new int[] {i, 0});
  }
  List<Integer> out = new ArrayList<>();
  while (!fronts.isEmpty()) {
    int[] front = fronts.poll();
    out.add(streams[front[0]][front[1]]);
    if (front[1] + 1 < streams[front[0]].length) fronts.offer(new int[] {front[0], front[1] + 1});
  }
  return out;
}

# hop-distances
public int[] hopDistances(int numNodes, int[][] edges, int source) {
  List<List<Integer>> next = new ArrayList<>();
  for (int i = 0; i < numNodes; i++) next.add(new ArrayList<>());
  for (int[] edge : edges) next.get(edge[0]).add(edge[1]);
  int[] distances = new int[numNodes];
  Arrays.fill(distances, -1);
  distances[source] = 0;
  Queue<Integer> queue = new ArrayDeque<>();
  queue.add(source);
  while (!queue.isEmpty()) {
    int here = queue.poll();
    for (int there : next.get(here)) {
      if (distances[there] != -1) continue;
      distances[there] = distances[here] + 1;
      queue.add(there);
    }
  }
  return distances;
}

# depth-first-order
private void visit(int here, List<List<Integer>> next, boolean[] seen, List<Integer> out) {
  if (seen[here]) return;
  seen[here] = true;
  out.add(here);
  for (int there : next.get(here)) visit(there, next, seen, out);
}

public List<Integer> depthFirstOrder(int numNodes, int[][] edges, int source) {
  List<List<Integer>> next = new ArrayList<>();
  for (int i = 0; i < numNodes; i++) next.add(new ArrayList<>());
  for (int[] edge : edges) next.get(edge[0]).add(edge[1]);
  List<Integer> out = new ArrayList<>();
  visit(source, next, new boolean[numNodes], out);
  return out;
}

# count-islands
private void sink(int[][] grid, int row, int col) {
  if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length || grid[row][col] == 0) return;
  grid[row][col] = 0;
  sink(grid, row - 1, col);
  sink(grid, row + 1, col);
  sink(grid, row, col - 1);
  sink(grid, row, col + 1);
}

public int countIslands(int[][] grid) {
  int count = 0;
  for (int row = 0; row < grid.length; row++) {
    for (int col = 0; col < grid[0].length; col++) {
      if (grid[row][col] == 0) continue;
      count++;
      sink(grid, row, col);
    }
  }
  return count;
}

# weighted-distances
public int[] shortestDistances(int numNodes, int[][] edges, int source) {
  List<List<int[]>> roads = new ArrayList<>();
  for (int i = 0; i < numNodes; i++) roads.add(new ArrayList<>());
  for (int[] edge : edges) roads.get(edge[0]).add(new int[] {edge[1], edge[2]});
  int[] distances = new int[numNodes];
  Arrays.fill(distances, -1);
  PriorityQueue<int[]> nearest = new PriorityQueue<>((a, b) -> a[1] - b[1]);
  nearest.offer(new int[] {source, 0});
  while (!nearest.isEmpty()) {
    int[] stop = nearest.poll();
    if (distances[stop[0]] != -1) continue;
    distances[stop[0]] = stop[1];
    for (int[] road : roads.get(stop[0])) {
      if (distances[road[0]] == -1) nearest.offer(new int[] {road[0], stop[1] + road[1]});
    }
  }
  return distances;
}

# dependency-order
public List<Integer> topoOrder(int numNodes, int[][] edges) {
  List<List<Integer>> next = new ArrayList<>();
  for (int i = 0; i < numNodes; i++) next.add(new ArrayList<>());
  int[] waiting = new int[numNodes];
  for (int[] edge : edges) {
    next.get(edge[0]).add(edge[1]);
    waiting[edge[1]]++;
  }
  List<Integer> order = new ArrayList<>();
  for (int i = 0; i < numNodes; i++) {
    if (waiting[i] == 0) order.add(i);
  }
  for (int at = 0; at < order.size(); at++) {
    for (int there : next.get(order.get(at))) {
      waiting[there]--;
      if (waiting[there] == 0) order.add(there);
    }
  }
  return order.size() == numNodes ? order : new ArrayList<>();
}

# linear-lookup
public int linearLookup(int[] values, int target) {
  for (int i = 0; i < values.length; i++) {
    if (values[i] == target) return i;
  }
  return -1;
}

# binary-first
public int binaryFirst(int[] values, int target) {
  int low = 0, high = values.length;
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (values[mid] >= target) high = mid;
    else low = mid + 1;
  }
  return low < values.length && values[low] == target ? low : -1;
}

# jump-lookup
public int jumpLookup(int[] values, int target) {
  int n = values.length;
  if (n == 0) return -1;
  int width = (int) Math.sqrt(n), start = 0;
  while (start + width < n && values[start + width - 1] < target) start += width;
  for (int i = start; i < n && values[i] <= target; i++) {
    if (values[i] == target) return i;
  }
  return -1;
}

# rotated-lookup
public int rotatedLookup(int[] values, int target) {
  int low = 0, high = values.length - 1;
  while (low <= high) {
    int mid = low + (high - low) / 2;
    if (values[mid] == target) return mid;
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
public int[] bubbleSort(int[] values) {
  for (int end = values.length - 1; end > 0; end--) {
    boolean swapped = false;
    for (int i = 0; i < end; i++) {
      if (values[i] <= values[i + 1]) continue;
      int held = values[i];
      values[i] = values[i + 1];
      values[i + 1] = held;
      swapped = true;
    }
    if (!swapped) break;
  }
  return values;
}

# merge-sort
public int[] mergeSort(int[] values) {
  if (values.length < 2) return values;
  int mid = values.length / 2;
  int[] left = mergeSort(Arrays.copyOfRange(values, 0, mid));
  int[] right = mergeSort(Arrays.copyOfRange(values, mid, values.length));
  int[] out = new int[values.length];
  int i = 0, j = 0;
  for (int at = 0; at < out.length; at++) {
    if (j == right.length || (i < left.length && left[i] <= right[j])) out[at] = left[i++];
    else out[at] = right[j++];
  }
  return out;
}

# quick-sort
private void sort(int[] list, int low, int high) {
  if (low >= high) return;
  int pivot = list[low + (high - low) / 2], i = low, j = high;
  while (i <= j) {
    while (list[i] < pivot) i++;
    while (list[j] > pivot) j--;
    if (i > j) break;
    int held = list[i];
    list[i++] = list[j];
    list[j--] = held;
  }
  sort(list, low, j);
  sort(list, i, high);
}

public int[] quickSort(int[] values) {
  sort(values, 0, values.length - 1);
  return values;
}

# target-subsets
private void visit(int[] nums, int i, int left, List<Integer> picks, List<List<Integer>> out) {
  if (left == 0) {
    out.add(new ArrayList<>(picks));
    return;
  }
  if (left < 0 || i == nums.length) return;
  picks.add(nums[i]);
  visit(nums, i + 1, left - nums[i], picks, out);
  picks.remove(picks.size() - 1);
  visit(nums, i + 1, left, picks, out);
}

public List<List<Integer>> subsetsWithSum(int[] nums, int target) {
  List<List<Integer>> out = new ArrayList<>();
  visit(nums, 0, target, new ArrayList<>(), out);
  return out;
}

# unique-permutations
private void visit(int[] items, boolean[] used, List<Integer> path, List<List<Integer>> out) {
  if (path.size() == items.length) {
    out.add(new ArrayList<>(path));
    return;
  }
  for (int i = 0; i < items.length; i++) {
    if (used[i] || (i > 0 && items[i] == items[i - 1] && !used[i - 1])) continue;
    used[i] = true;
    path.add(items[i]);
    visit(items, used, path, out);
    path.remove(path.size() - 1);
    used[i] = false;
  }
}

public List<List<Integer>> uniquePermutations(int[] values) {
  Arrays.sort(values);
  List<List<Integer>> out = new ArrayList<>();
  visit(values, new boolean[values.length], new ArrayList<>(), out);
  return out;
}

# queen-placements
private boolean safe(List<Integer> path, int col) {
  int row = path.size();
  for (int above = 0; above < row; above++) {
    int gap = Math.abs(path.get(above) - col);
    if (gap == 0 || gap == row - above) return false;
  }
  return true;
}

private void place(int size, List<Integer> path, List<List<Integer>> out) {
  if (path.size() == size) {
    out.add(new ArrayList<>(path));
    return;
  }
  for (int col = 0; col < size; col++) {
    if (!safe(path, col)) continue;
    path.add(col);
    place(size, path, out);
    path.remove(path.size() - 1);
  }
}

public List<List<Integer>> queenPlacements(int size) {
  List<List<Integer>> out = new ArrayList<>();
  place(size, new ArrayList<>(), out);
  return out;
}

# fibonacci-value
public long fibonacciValue(int n) {
  long previous = 0, current = 1;
  for (int i = 0; i < n; i++) {
    long next = previous + current;
    previous = current;
    current = next;
  }
  return previous;
}

# zero-one-knapsack
public int knapsack(int[] weights, int[] values, int capacity) {
  int[] best = new int[capacity + 1];
  for (int i = 0; i < weights.length; i++) {
    for (int room = capacity; room >= weights[i]; room--) {
      best[room] = Math.max(best[room], best[room - weights[i]] + values[i]);
    }
  }
  return best[capacity];
}

# common-subsequence
public int commonSubsequence(String a, String b) {
  int[][] best = new int[a.length() + 1][b.length() + 1];
  for (int i = 1; i <= a.length(); i++) {
    for (int j = 1; j <= b.length(); j++) {
      if (a.charAt(i - 1) == b.charAt(j - 1)) best[i][j] = best[i - 1][j - 1] + 1;
      else best[i][j] = Math.max(best[i - 1][j], best[i][j - 1]);
    }
  }
  return best[a.length()][b.length()];
}

# fewest-coins
public int coinChangeMin(int[] coins, int amount) {
  int[] fewest = new int[amount + 1];
  Arrays.fill(fewest, amount + 1);
  fewest[0] = 0;
  for (int total = 1; total <= amount; total++) {
    for (int coin : coins) {
      if (coin <= total) fewest[total] = Math.min(fewest[total], fewest[total - coin] + 1);
    }
  }
  return fewest[amount] > amount ? -1 : fewest[amount];
}

# edit-distance
public int editDistance(String a, String b) {
  int[][] steps = new int[a.length() + 1][b.length() + 1];
  for (int i = 0; i <= a.length(); i++) {
    for (int j = 0; j <= b.length(); j++) {
      if (i == 0 || j == 0) steps[i][j] = i + j;
      else if (a.charAt(i - 1) == b.charAt(j - 1)) steps[i][j] = steps[i - 1][j - 1];
      else steps[i][j] = 1 + Math.min(steps[i - 1][j - 1], Math.min(steps[i - 1][j], steps[i][j - 1]));
    }
  }
  return steps[a.length()][b.length()];
}

# obstacle-paths
public long obstaclePaths(int[][] grid) {
  if (grid.length == 0 || grid[0].length == 0) return 0;
  long[] ways = new long[grid[0].length];
  ways[0] = 1;
  for (int[] row : grid) {
    for (int col = 0; col < row.length; col++) {
      if (row[col] == 1) ways[col] = 0;
      else if (col > 0) ways[col] += ways[col - 1];
    }
  }
  return ways[ways.length - 1];
}

# word-segmentation
public boolean wordSegmentation(String text, String[] words) {
  boolean[] reach = new boolean[text.length() + 1];
  reach[0] = true;
  for (int i = 0; i < text.length(); i++) {
    if (!reach[i]) continue;
    for (String word : words) {
      if (text.startsWith(word, i)) reach[i + word.length()] = true;
    }
  }
  return reach[text.length()];
}

# meeting-schedule
public int maxMeetings(int[] start, int[] end) {
  List<int[]> meetings = new ArrayList<>();
  for (int i = 0; i < start.length; i++) meetings.add(new int[] {start[i], end[i]});
  meetings.sort((a, b) -> a[1] != b[1] ? a[1] - b[1] : a[0] - b[0]);
  int count = 0, last = Integer.MIN_VALUE;
  for (int[] meeting : meetings) {
    if (meeting[0] < last) continue;
    count++;
    last = meeting[1];
  }
  return count;
}

# jump-reachability
public boolean jumpReachability(int[] jumps) {
  if (jumps.length == 0) return false;
  int farthest = 0;
  for (int i = 0; i <= farthest; i++) {
    farthest = Math.max(farthest, i + jumps[i]);
    if (farthest >= jumps.length - 1) return true;
  }
  return false;
}

# prefix-suggestions
class Letter {
  boolean ends;
  Map<Character, Letter> next = new TreeMap<>();
}

private void collect(Letter node, String text, int limit, List<String> out) {
  if (out.size() >= limit) return;
  if (node.ends) out.add(text);
  for (char letter : node.next.keySet()) collect(node.next.get(letter), text + letter, limit, out);
}

public List<String> prefixSuggestions(String[] words, String prefix, int limit) {
  Letter root = new Letter();
  for (String word : words) {
    Letter node = root;
    for (char letter : word.toCharArray()) node = node.next.computeIfAbsent(letter, start -> new Letter());
    node.ends = true;
  }
  List<String> out = new ArrayList<>();
  Letter node = root;
  for (char letter : prefix.toCharArray()) {
    node = node.next.get(letter);
    if (node == null) return out;
  }
  collect(node, prefix, limit, out);
  return out;
}

# connected-components
private int find(int[] parent, int one) {
  while (parent[one] != one) {
    parent[one] = parent[parent[one]];
    one = parent[one];
  }
  return one;
}

public int countComponents(int n, int[][] edges) {
  int[] parent = new int[n];
  for (int i = 0; i < n; i++) parent[i] = i;
  int count = n;
  for (int[] edge : edges) {
    int a = find(parent, edge[0]), b = find(parent, edge[1]);
    if (a == b) continue;
    parent[b] = a;
    count--;
  }
  return count;
}

# first-redundant-edge
private int find(int[] parent, int one) {
  while (parent[one] != one) {
    parent[one] = parent[parent[one]];
    one = parent[one];
  }
  return one;
}

public int[] firstRedundantEdge(int n, int[][] edges) {
  int[] parent = new int[n];
  for (int i = 0; i < n; i++) parent[i] = i;
  for (int[] edge : edges) {
    int a = find(parent, edge[0]), b = find(parent, edge[1]);
    if (a == b) return edge;
    parent[b] = a;
  }
  return new int[0];
}

# least-recent-cache
+Op

public List<Integer> leastRecentCache(int capacity, List<Op> operations) {
  Map<Integer, Integer> cache = new LinkedHashMap<>();
  List<Integer> out = new ArrayList<>();
  for (Op op : operations) {
    int key = op.values()[0];
    Integer held = cache.remove(key);
    if (op.name().equals("get")) {
      if (held != null) cache.put(key, held);
      out.add(held == null ? -1 : held);
      continue;
    }
    cache.put(key, op.values()[1]);
    if (cache.size() > capacity) {
      for (int oldest : cache.keySet()) {
        cache.remove(oldest);
        break;
      }
    }
    out.add(null);
  }
  return out;
}

# mutable-range-sums
+Op

private void add(long[] tree, int index, int change) {
  for (int i = index + 1; i < tree.length; i += i & -i) tree[i] += change;
}

private long before(long[] tree, int end) {
  long total = 0;
  for (int i = end; i > 0; i -= i & -i) total += tree[i];
  return total;
}

public List<Long> mutableRangeSums(int[] values, List<Op> operations) {
  long[] tree = new long[values.length + 1];
  for (int i = 0; i < values.length; i++) add(tree, i, values[i]);
  List<Long> out = new ArrayList<>();
  for (Op op : operations) {
    int a = op.values()[0], b = op.values()[1];
    if (op.name().equals("set")) {
      add(tree, a, b - values[a]);
      values[a] = b;
      out.add(null);
    } else {
      out.add(before(tree, b + 1) - before(tree, a));
    }
  }
  return out;
}

# search-path
+Node

private Node insert(Node node, int value) {
  if (node == null) return new Node(value, null, null);
  if (value < node.value) node.left = insert(node.left, value);
  else if (value > node.value) node.right = insert(node.right, value);
  return node;
}

public List<Integer> searchPath(int[] values, int target) {
  Node root = null;
  for (int value : values) root = insert(root, value);
  List<Integer> out = new ArrayList<>();
  Node node = root;
  while (node != null) {
    out.add(node.value);
    if (node.value == target) break;
    node = target < node.value ? node.left : node.right;
  }
  return out;
}
`;
