/** Worked answers in C++. Every one is compiled and run against the examples by `scripts/check-answers.mjs`. */
export const cpp = String.raw`
# pair-indices
vector<int> twoSum(const vector<int>& values, int target) {
  unordered_map<int, int> seen;
  for (int j = 0; j < values.size(); j++) {
    int need = target - values[j];
    if (seen.count(need)) return {seen[need], j};
    if (!seen.count(values[j])) seen[values[j]] = j;
  }
  return {};
}

# merge-runs
vector<int> mergeSortedArrays(const vector<int>& left, const vector<int>& right) {
  vector<int> out;
  int i = 0, j = 0;
  while (i < left.size() || j < right.size()) {
    if (j == right.size() || (i < left.size() && left[i] <= right[j])) out.push_back(left[i++]);
    else out.push_back(right[j++]);
  }
  return out;
}

# deduplicate-run
vector<int> deduplicateRun(const vector<int>& values) {
  vector<int> out;
  for (int value : values) {
    if (out.empty() || out.back() != value) out.push_back(value);
  }
  return out;
}

# rotate-array
vector<int> rotateArray(vector<int> values, int steps) {
  int n = values.size();
  if (n == 0) return values;
  int k = steps % n;
  reverse(values.begin(), values.end());
  reverse(values.begin(), values.begin() + k);
  reverse(values.begin() + k, values.end());
  return values;
}

# maximum-subarray
int maximumSubarray(const vector<int>& values) {
  if (values.empty()) return 0;
  int ending = values[0], best = values[0];
  for (int i = 1; i < values.size(); i++) {
    ending = max(values[i], ending + values[i]);
    best = max(best, ending);
  }
  return best;
}

# products-without-self
vector<long long> productsWithoutSelf(const vector<int>& values) {
  int n = values.size();
  long long before = 1, after = 1;
  vector<long long> out(n);
  for (int i = 0; i < n; i++) {
    out[i] = before;
    before *= values[i];
  }
  for (int i = n - 1; i >= 0; i--) {
    out[i] *= after;
    after *= values[i];
  }
  return out;
}

# consecutive-span
int consecutiveSpan(const vector<int>& values) {
  unordered_set<int> have(values.begin(), values.end());
  int best = 0;
  for (int start : have) {
    if (have.count(start - 1)) continue;
    int end = start;
    while (have.count(end)) end++;
    best = max(best, end - start);
  }
  return best;
}

# clean-palindrome
bool cleanPalindrome(const string& text) {
  int a = 0, b = text.size() - 1;
  while (a < b) {
    if (!isalnum(text[a])) a++;
    else if (!isalnum(text[b])) b--;
    else if (tolower(text[a++]) != tolower(text[b--])) return false;
  }
  return true;
}

# first-unique
int firstUnique(const string& text) {
  unordered_map<char, int> count;
  for (char letter : text) count[letter]++;
  for (int i = 0; i < text.size(); i++) {
    if (count[text[i]] == 1) return i;
  }
  return -1;
}

# distinct-window
int distinctWindow(const string& text) {
  unordered_map<char, int> last;
  int left = 0, best = 0;
  for (int right = 0; right < text.size(); right++) {
    char letter = text[right];
    if (last.count(letter)) left = max(left, last[letter] + 1);
    last[letter] = right;
    best = max(best, right - left + 1);
  }
  return best;
}

# run-encoding
struct Run {
  char letter;
  int count;
};

vector<Run> runEncoding(const string& text) {
  vector<Run> out;
  for (char letter : text) {
    if (!out.empty() && out.back().letter == letter) out.back().count++;
    else out.push_back({letter, 1});
  }
  return out;
}

# anagram-groups
vector<vector<string>> anagramGroups(const vector<string>& words) {
  vector<vector<string>> groups;
  unordered_map<string, int> index;
  for (const string& word : words) {
    string key = word;
    sort(key.begin(), key.end());
    if (!index.count(key)) {
      index[key] = groups.size();
      groups.push_back({});
    }
    groups[index[key]].push_back(word);
  }
  return groups;
}

# balanced-brackets
bool balancedBrackets(const string& text) {
  unordered_map<char, char> pairs = {{')', '('}, {']', '['}, {'}', '{'}};
  stack<char> open;
  for (char one : text) {
    if (!pairs.count(one)) {
      open.push(one);
      continue;
    }
    if (open.empty() || open.top() != pairs[one]) return false;
    open.pop();
  }
  return open.empty();
}

# warmer-days
vector<int> warmerDays(const vector<int>& readings) {
  vector<int> out(readings.size(), 0);
  stack<int> waiting;
  for (int day = 0; day < readings.size(); day++) {
    while (!waiting.empty() && readings[day] > readings[waiting.top()]) {
      out[waiting.top()] = day - waiting.top();
      waiting.pop();
    }
    waiting.push(day);
  }
  return out;
}

# queue-from-stacks
+Op

vector<optional<int>> queueFromStacks(const vector<Op>& operations) {
  stack<int> incoming, outgoing;
  vector<optional<int>> out;
  for (const Op& op : operations) {
    if (op.name == "enqueue") {
      incoming.push(op.values[0]);
      out.push_back(nullopt);
      continue;
    }
    if (outgoing.empty()) {
      while (!incoming.empty()) {
        outgoing.push(incoming.top());
        incoming.pop();
      }
    }
    if (outgoing.empty()) {
      out.push_back(nullopt);
      continue;
    }
    out.push_back(outgoing.top());
    if (op.name == "dequeue") outgoing.pop();
  }
  return out;
}

# minimum-stack
+Op

vector<optional<int>> minimumStack(const vector<Op>& operations) {
  stack<int> values, least;
  vector<optional<int>> out;
  for (const Op& op : operations) {
    if (op.name == "push") {
      int value = op.values[0];
      least.push(least.empty() ? value : min(value, least.top()));
      values.push(value);
      out.push_back(nullopt);
    } else if (values.empty()) {
      out.push_back(nullopt);
    } else if (op.name == "min") {
      out.push_back(least.top());
    } else {
      out.push_back(values.top());
      if (op.name == "pop") {
        values.pop();
        least.pop();
      }
    }
  }
  return out;
}

# reverse-links
+Links

Links reverseLinks(Links list) {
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

optional<int> middleLink(const Links& list) {
  int slow = list.head, fast = list.head;
  while (fast != -1 && list.next[fast] != -1) {
    slow = list.next[slow];
    fast = list.next[list.next[fast]];
  }
  if (slow == -1) return nullopt;
  return slow;
}

# cycle-entry
+Links

optional<int> cycleEntry(const Links& list) {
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
  return nullopt;
}

# tree-orders
+Node

void visit(Node* node, map<string, vector<int>>& orders) {
  if (node == nullptr) return;
  orders["preorder"].push_back(node->value);
  visit(node->left, orders);
  orders["inorder"].push_back(node->value);
  visit(node->right, orders);
  orders["postorder"].push_back(node->value);
}

map<string, vector<int>> treeOrders(Node* root) {
  map<string, vector<int>> orders = {{"preorder", {}}, {"inorder", {}}, {"postorder", {}}};
  visit(root, orders);
  return orders;
}

# tree-height
+Node

int treeHeight(Node* root) {
  if (root == nullptr) return 0;
  return 1 + max(treeHeight(root->left), treeHeight(root->right));
}

# mirror-tree
+Node

Node* mirrorTree(Node* root) {
  if (root == nullptr) return nullptr;
  return new Node{root->value, mirrorTree(root->right), mirrorTree(root->left)};
}

# validate-search-tree
+Node

bool fits(Node* node, long low, long high) {
  if (node == nullptr) return true;
  if (node->value <= low || node->value >= high) return false;
  return fits(node->left, low, node->value) && fits(node->right, node->value, high);
}

bool validateSearchTree(Node* root) {
  return fits(root, LONG_MIN, LONG_MAX);
}

# closest-search-value
+Node

optional<int> closestSearchValue(Node* root, double target) {
  optional<int> best;
  for (Node* node = root; node != nullptr;) {
    double gap = abs(node->value - target);
    if (!best || gap < abs(*best - target) || (gap == abs(*best - target) && node->value < *best)) best = node->value;
    if (node->value == target) break;
    node = target < node->value ? node->left : node->right;
  }
  return best;
}

# insert-search-value
+Node

Node* insertSearchValue(Node* root, int value) {
  if (root == nullptr) return new Node{value};
  if (value < root->value) root->left = insertSearchValue(root->left, value);
  else if (value > root->value) root->right = insertSearchValue(root->right, value);
  return root;
}

# left-rotation
+Node

Node* leftRotation(Node* root) {
  if (root == nullptr || root->right == nullptr) return root;
  Node* pivot = root->right;
  root->right = pivot->left;
  pivot->left = root;
  return pivot;
}

# kth-largest
int kthLargest(const vector<int>& values, int k) {
  priority_queue<int, vector<int>, greater<int>> biggest;
  for (int value : values) {
    biggest.push(value);
    if (biggest.size() > k) biggest.pop();
  }
  return biggest.top();
}

# merge-streams
vector<int> mergeStreams(const vector<vector<int>>& streams) {
  using Front = tuple<int, int, int>;
  priority_queue<Front, vector<Front>, greater<Front>> fronts;
  for (int i = 0; i < streams.size(); i++) {
    if (!streams[i].empty()) fronts.push({streams[i][0], i, 0});
  }
  vector<int> out;
  while (!fronts.empty()) {
    auto [value, from, at] = fronts.top();
    fronts.pop();
    out.push_back(value);
    if (at + 1 < streams[from].size()) fronts.push({streams[from][at + 1], from, at + 1});
  }
  return out;
}

# hop-distances
vector<int> hopDistances(int numNodes, const vector<vector<int>>& edges, int source) {
  vector<vector<int>> next(numNodes);
  for (const auto& edge : edges) next[edge[0]].push_back(edge[1]);
  vector<int> distances(numNodes, -1);
  distances[source] = 0;
  queue<int> waiting;
  waiting.push(source);
  while (!waiting.empty()) {
    int here = waiting.front();
    waiting.pop();
    for (int there : next[here]) {
      if (distances[there] != -1) continue;
      distances[there] = distances[here] + 1;
      waiting.push(there);
    }
  }
  return distances;
}

# depth-first-order
void visit(int here, const vector<vector<int>>& next, vector<bool>& seen, vector<int>& out) {
  if (seen[here]) return;
  seen[here] = true;
  out.push_back(here);
  for (int there : next[here]) visit(there, next, seen, out);
}

vector<int> depthFirstOrder(int numNodes, const vector<vector<int>>& edges, int source) {
  vector<vector<int>> next(numNodes);
  for (const auto& edge : edges) next[edge[0]].push_back(edge[1]);
  vector<bool> seen(numNodes, false);
  vector<int> out;
  visit(source, next, seen, out);
  return out;
}

# count-islands
void sink(vector<vector<int>>& grid, int row, int col) {
  if (row < 0 || row >= grid.size() || col < 0 || col >= grid[0].size() || grid[row][col] == 0) return;
  grid[row][col] = 0;
  sink(grid, row - 1, col);
  sink(grid, row + 1, col);
  sink(grid, row, col - 1);
  sink(grid, row, col + 1);
}

int countIslands(vector<vector<int>> grid) {
  int count = 0;
  for (int row = 0; row < grid.size(); row++) {
    for (int col = 0; col < grid[0].size(); col++) {
      if (grid[row][col] == 0) continue;
      count++;
      sink(grid, row, col);
    }
  }
  return count;
}

# weighted-distances
vector<int> shortestDistances(int numNodes, const vector<vector<int>>& edges, int source) {
  vector<vector<pair<int, int>>> roads(numNodes);
  for (const auto& edge : edges) roads[edge[0]].push_back({edge[1], edge[2]});
  vector<int> distances(numNodes, -1);
  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> nearest;
  nearest.push({0, source});
  while (!nearest.empty()) {
    auto [far, here] = nearest.top();
    nearest.pop();
    if (distances[here] != -1) continue;
    distances[here] = far;
    for (auto [there, length] : roads[here]) {
      if (distances[there] == -1) nearest.push({far + length, there});
    }
  }
  return distances;
}

# dependency-order
vector<int> topoOrder(int numNodes, const vector<vector<int>>& edges) {
  vector<vector<int>> next(numNodes);
  vector<int> waiting(numNodes, 0), order;
  for (const auto& edge : edges) {
    next[edge[0]].push_back(edge[1]);
    waiting[edge[1]]++;
  }
  for (int i = 0; i < numNodes; i++) {
    if (waiting[i] == 0) order.push_back(i);
  }
  for (int at = 0; at < order.size(); at++) {
    for (int there : next[order[at]]) {
      waiting[there]--;
      if (waiting[there] == 0) order.push_back(there);
    }
  }
  if (order.size() != numNodes) return {};
  return order;
}

# linear-lookup
int linearLookup(const vector<int>& values, int target) {
  for (int i = 0; i < values.size(); i++) {
    if (values[i] == target) return i;
  }
  return -1;
}

# binary-first
int binaryFirst(const vector<int>& values, int target) {
  int low = 0, high = values.size();
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (values[mid] >= target) high = mid;
    else low = mid + 1;
  }
  return low < values.size() && values[low] == target ? low : -1;
}

# jump-lookup
int jumpLookup(const vector<int>& values, int target) {
  int n = values.size();
  if (n == 0) return -1;
  int width = sqrt(n), start = 0;
  while (start + width < n && values[start + width - 1] < target) start += width;
  for (int i = start; i < n && values[i] <= target; i++) {
    if (values[i] == target) return i;
  }
  return -1;
}

# rotated-lookup
int rotatedLookup(const vector<int>& values, int target) {
  int low = 0, high = (int)values.size() - 1;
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
vector<int> bubbleSort(vector<int> values) {
  for (int end = (int)values.size() - 1; end > 0; end--) {
    bool swapped = false;
    for (int i = 0; i < end; i++) {
      if (values[i] <= values[i + 1]) continue;
      swap(values[i], values[i + 1]);
      swapped = true;
    }
    if (!swapped) break;
  }
  return values;
}

# merge-sort
vector<int> mergeSort(vector<int> values) {
  if (values.size() < 2) return values;
  int mid = values.size() / 2;
  vector<int> left = mergeSort(vector<int>(values.begin(), values.begin() + mid));
  vector<int> right = mergeSort(vector<int>(values.begin() + mid, values.end()));
  vector<int> out;
  int i = 0, j = 0;
  while (i < left.size() || j < right.size()) {
    if (j == right.size() || (i < left.size() && left[i] <= right[j])) out.push_back(left[i++]);
    else out.push_back(right[j++]);
  }
  return out;
}

# quick-sort
void sortPart(vector<int>& list, int low, int high) {
  if (low >= high) return;
  int pivot = list[low + (high - low) / 2], i = low, j = high;
  while (i <= j) {
    while (list[i] < pivot) i++;
    while (list[j] > pivot) j--;
    if (i > j) break;
    swap(list[i], list[j]);
    i++;
    j--;
  }
  sortPart(list, low, j);
  sortPart(list, i, high);
}

vector<int> quickSort(vector<int> values) {
  sortPart(values, 0, (int)values.size() - 1);
  return values;
}

# target-subsets
void visit(const vector<int>& nums, int i, int left, vector<int>& picks, vector<vector<int>>& out) {
  if (left == 0) {
    out.push_back(picks);
    return;
  }
  if (left < 0 || i == nums.size()) return;
  picks.push_back(nums[i]);
  visit(nums, i + 1, left - nums[i], picks, out);
  picks.pop_back();
  visit(nums, i + 1, left, picks, out);
}

vector<vector<int>> subsetsWithSum(const vector<int>& nums, int target) {
  vector<vector<int>> out;
  vector<int> picks;
  visit(nums, 0, target, picks, out);
  return out;
}

# unique-permutations
void visit(const vector<int>& items, vector<bool>& used, vector<int>& path, vector<vector<int>>& out) {
  if (path.size() == items.size()) {
    out.push_back(path);
    return;
  }
  for (int i = 0; i < items.size(); i++) {
    if (used[i] || (i > 0 && items[i] == items[i - 1] && !used[i - 1])) continue;
    used[i] = true;
    path.push_back(items[i]);
    visit(items, used, path, out);
    path.pop_back();
    used[i] = false;
  }
}

vector<vector<int>> uniquePermutations(vector<int> values) {
  sort(values.begin(), values.end());
  vector<bool> used(values.size(), false);
  vector<int> path;
  vector<vector<int>> out;
  visit(values, used, path, out);
  return out;
}

# queen-placements
bool safe(const vector<int>& path, int col) {
  int row = path.size();
  for (int above = 0; above < row; above++) {
    int gap = abs(path[above] - col);
    if (gap == 0 || gap == row - above) return false;
  }
  return true;
}

void place(int size, vector<int>& path, vector<vector<int>>& out) {
  if (path.size() == size) {
    out.push_back(path);
    return;
  }
  for (int col = 0; col < size; col++) {
    if (!safe(path, col)) continue;
    path.push_back(col);
    place(size, path, out);
    path.pop_back();
  }
}

vector<vector<int>> queenPlacements(int size) {
  vector<int> path;
  vector<vector<int>> out;
  place(size, path, out);
  return out;
}

# fibonacci-value
long long fibonacciValue(int n) {
  long long previous = 0, current = 1;
  for (int i = 0; i < n; i++) {
    long long next = previous + current;
    previous = current;
    current = next;
  }
  return previous;
}

# zero-one-knapsack
int knapsack(const vector<int>& weights, const vector<int>& values, int capacity) {
  vector<int> best(capacity + 1, 0);
  for (int i = 0; i < weights.size(); i++) {
    for (int room = capacity; room >= weights[i]; room--) {
      best[room] = max(best[room], best[room - weights[i]] + values[i]);
    }
  }
  return best[capacity];
}

# common-subsequence
int commonSubsequence(const string& a, const string& b) {
  vector<vector<int>> best(a.size() + 1, vector<int>(b.size() + 1, 0));
  for (int i = 1; i <= a.size(); i++) {
    for (int j = 1; j <= b.size(); j++) {
      if (a[i - 1] == b[j - 1]) best[i][j] = best[i - 1][j - 1] + 1;
      else best[i][j] = max(best[i - 1][j], best[i][j - 1]);
    }
  }
  return best[a.size()][b.size()];
}

# fewest-coins
int coinChangeMin(const vector<int>& coins, int amount) {
  vector<int> fewest(amount + 1, amount + 1);
  fewest[0] = 0;
  for (int total = 1; total <= amount; total++) {
    for (int coin : coins) {
      if (coin <= total) fewest[total] = min(fewest[total], fewest[total - coin] + 1);
    }
  }
  return fewest[amount] > amount ? -1 : fewest[amount];
}

# edit-distance
int editDistance(const string& a, const string& b) {
  vector<vector<int>> steps(a.size() + 1, vector<int>(b.size() + 1));
  for (int i = 0; i <= a.size(); i++) {
    for (int j = 0; j <= b.size(); j++) {
      if (i == 0 || j == 0) steps[i][j] = i + j;
      else if (a[i - 1] == b[j - 1]) steps[i][j] = steps[i - 1][j - 1];
      else steps[i][j] = 1 + min({steps[i - 1][j - 1], steps[i - 1][j], steps[i][j - 1]});
    }
  }
  return steps[a.size()][b.size()];
}

# obstacle-paths
long long obstaclePaths(const vector<vector<int>>& grid) {
  if (grid.empty() || grid[0].empty()) return 0;
  vector<long long> ways(grid[0].size(), 0);
  ways[0] = 1;
  for (const auto& row : grid) {
    for (int col = 0; col < row.size(); col++) {
      if (row[col] == 1) ways[col] = 0;
      else if (col > 0) ways[col] += ways[col - 1];
    }
  }
  return ways.back();
}

# word-segmentation
bool wordSegmentation(const string& text, const vector<string>& words) {
  vector<bool> reach(text.size() + 1, false);
  reach[0] = true;
  for (int i = 0; i < text.size(); i++) {
    if (!reach[i]) continue;
    for (const string& word : words) {
      if (text.substr(i, word.size()) == word) reach[i + word.size()] = true;
    }
  }
  return reach[text.size()];
}

# meeting-schedule
int maxMeetings(const vector<int>& start, const vector<int>& end) {
  vector<pair<int, int>> meetings;
  for (int i = 0; i < start.size(); i++) meetings.push_back({end[i], start[i]});
  sort(meetings.begin(), meetings.end());
  int count = 0, last = INT_MIN;
  for (auto [finish, begin] : meetings) {
    if (begin < last) continue;
    count++;
    last = finish;
  }
  return count;
}

# jump-reachability
bool jumpReachability(const vector<int>& jumps) {
  if (jumps.empty()) return false;
  int farthest = 0, last = jumps.size() - 1;
  for (int i = 0; i <= farthest; i++) {
    farthest = max(farthest, i + jumps[i]);
    if (farthest >= last) return true;
  }
  return false;
}

# prefix-suggestions
struct Letter {
  bool ends = false;
  map<char, Letter*> next;
};

void collect(Letter* node, const string& text, int limit, vector<string>& out) {
  if (out.size() >= limit) return;
  if (node->ends) out.push_back(text);
  for (auto [letter, child] : node->next) collect(child, text + letter, limit, out);
}

vector<string> prefixSuggestions(const vector<string>& words, const string& prefix, int limit) {
  Letter* root = new Letter();
  for (const string& word : words) {
    Letter* node = root;
    for (char letter : word) {
      if (!node->next.count(letter)) node->next[letter] = new Letter();
      node = node->next[letter];
    }
    node->ends = true;
  }
  Letter* node = root;
  for (char letter : prefix) {
    if (!node->next.count(letter)) return {};
    node = node->next[letter];
  }
  vector<string> out;
  collect(node, prefix, limit, out);
  return out;
}

# connected-components
int findTop(vector<int>& parent, int one) {
  while (parent[one] != one) {
    parent[one] = parent[parent[one]];
    one = parent[one];
  }
  return one;
}

int countComponents(int n, const vector<vector<int>>& edges) {
  vector<int> parent(n);
  for (int i = 0; i < n; i++) parent[i] = i;
  int count = n;
  for (const auto& edge : edges) {
    int a = findTop(parent, edge[0]), b = findTop(parent, edge[1]);
    if (a == b) continue;
    parent[b] = a;
    count--;
  }
  return count;
}

# first-redundant-edge
int findTop(vector<int>& parent, int one) {
  while (parent[one] != one) {
    parent[one] = parent[parent[one]];
    one = parent[one];
  }
  return one;
}

vector<int> firstRedundantEdge(int n, const vector<vector<int>>& edges) {
  vector<int> parent(n);
  for (int i = 0; i < n; i++) parent[i] = i;
  for (const auto& edge : edges) {
    int a = findTop(parent, edge[0]), b = findTop(parent, edge[1]);
    if (a == b) return edge;
    parent[b] = a;
  }
  return {};
}

# least-recent-cache
+Op

vector<optional<int>> leastRecentCache(int capacity, const vector<Op>& operations) {
  unordered_map<int, int> cache, used;
  vector<optional<int>> out;
  for (int time = 0; time < operations.size(); time++) {
    const Op& op = operations[time];
    int key = op.values[0];
    if (op.name == "get") {
      if (cache.count(key)) used[key] = time;
      out.push_back(cache.count(key) ? cache[key] : -1);
      continue;
    }
    cache[key] = op.values[1];
    used[key] = time;
    if (cache.size() > capacity) {
      int oldest = key;
      for (auto [other, when] : used) {
        if (when < used[oldest]) oldest = other;
      }
      cache.erase(oldest);
      used.erase(oldest);
    }
    out.push_back(nullopt);
  }
  return out;
}

# mutable-range-sums
+Op

void add(vector<long long>& tree, int index, int change) {
  for (int i = index + 1; i < tree.size(); i += i & -i) tree[i] += change;
}

long long before(const vector<long long>& tree, int end) {
  long long total = 0;
  for (int i = end; i > 0; i -= i & -i) total += tree[i];
  return total;
}

vector<optional<long long>> mutableRangeSums(vector<int> values, const vector<Op>& operations) {
  vector<long long> tree(values.size() + 1, 0);
  for (int i = 0; i < values.size(); i++) add(tree, i, values[i]);
  vector<optional<long long>> out;
  for (const Op& op : operations) {
    int a = op.values[0], b = op.values[1];
    if (op.name == "set") {
      add(tree, a, b - values[a]);
      values[a] = b;
      out.push_back(nullopt);
    } else {
      out.push_back(before(tree, b + 1) - before(tree, a));
    }
  }
  return out;
}

# search-path
+Node

Node* insert(Node* node, int value) {
  if (node == nullptr) return new Node{value};
  if (value < node->value) node->left = insert(node->left, value);
  else if (value > node->value) node->right = insert(node->right, value);
  return node;
}

vector<int> searchPath(const vector<int>& values, int target) {
  Node* root = nullptr;
  for (int value : values) root = insert(root, value);
  vector<int> out;
  Node* node = root;
  while (node != nullptr) {
    out.push_back(node->value);
    if (node->value == target) break;
    node = target < node->value ? node->left : node->right;
  }
  return out;
}
`;
