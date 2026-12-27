/** Worked answers in C++ for the problems the page checks itself. */
export const cpp = String.raw`
# stretch-totals
int countStretches(const vector<int>& values, int target) {
  unordered_map<int, int> seen = {{0, 1}};
  int total = 0, count = 0;
  for (int value : values) {
    total += value;
    if (seen.count(total - target)) count += seen[total - target];
    seen[total]++;
  }
  return count;
}

# three-that-cancel
vector<vector<int>> threeThatCancel(vector<int> values) {
  sort(values.begin(), values.end());
  vector<vector<int>> out;
  int n = values.size();
  for (int i = 0; i < n - 2 && values[i] <= 0; i++) {
    if (i > 0 && values[i] == values[i - 1]) continue;
    int left = i + 1, right = n - 1;
    while (left < right) {
      int sum = values[i] + values[left] + values[right];
      if (sum < 0) left++;
      else if (sum > 0) right--;
      else {
        out.push_back({values[i], values[left], values[right]});
        left++;
        right--;
        while (left < right && values[left] == values[left - 1]) left++;
      }
    }
  }
  return out;
}

# widest-tank
int biggestTank(const vector<int>& heights) {
  int left = 0, right = (int)heights.size() - 1, best = 0;
  while (left < right) {
    int deep = min(heights[left], heights[right]);
    best = max(best, deep * (right - left));
    if (heights[left] < heights[right]) left++;
    else right--;
  }
  return best;
}

# zeroes-last
vector<int> zeroesLast(vector<int> values) {
  int write = 0;
  for (int read = 0; read < values.size(); read++) {
    if (values[read] != 0) {
      swap(values[write], values[read]);
      write++;
    }
  }
  return values;
}

# best-days
int bestDays(const vector<int>& takings, int days) {
  int total = 0;
  for (int i = 0; i < days; i++) total += takings[i];
  int best = total;
  for (int i = days; i < takings.size(); i++) {
    total += takings[i] - takings[i - days];
    best = max(best, total);
  }
  return best;
}

# shortest-enough
int shortestEnough(const vector<int>& values, int target) {
  int n = values.size(), left = 0, total = 0, best = n + 1;
  for (int right = 0; right < n; right++) {
    total += values[right];
    while (total >= target) {
      best = min(best, right - left + 1);
      total -= values[left];
      left++;
    }
  }
  return best > n ? 0 : best;
}

# all-one-letter
int longestAfterChanges(const string& text, int changes) {
  vector<int> count(26, 0);
  int left = 0, best = 0;
  for (int right = 0; right < text.size(); right++) {
    count[text[right] - 'A']++;
    while (right - left + 1 - *max_element(count.begin(), count.end()) > changes) {
      count[text[left] - 'A']--;
      left++;
    }
    best = max(best, right - left + 1);
  }
  return best;
}

# smallest-cover
string smallestCover(const string& text, const string& wanted) {
  unordered_map<char, int> need;
  for (char letter : wanted) need[letter]++;
  int n = text.size(), missing = wanted.size(), left = 0, from = 0, size = n + 1;
  for (int right = 0; right < n; right++) {
    if (need[text[right]] > 0) missing--;
    need[text[right]]--;
    while (missing == 0) {
      if (right - left + 1 < size) {
        size = right - left + 1;
        from = left;
      }
      need[text[left]]++;
      if (need[text[left]] > 0) missing++;
      left++;
    }
  }
  return size > n ? "" : text.substr(from, size);
}

# backwards-sums
int workOut(const vector<string>& tokens) {
  vector<int> pile;
  for (const string& token : tokens) {
    if (token != "+" && token != "-" && token != "*" && token != "/") {
      pile.push_back(stoi(token));
      continue;
    }
    int right = pile.back();
    pile.pop_back();
    int left = pile.back();
    pile.pop_back();
    if (token == "+") pile.push_back(left + right);
    else if (token == "-") pile.push_back(left - right);
    else if (token == "*") pile.push_back(left * right);
    else pile.push_back(left / right);
  }
  return pile[0];
}

# biggest-poster
int biggestPoster(const vector<int>& heights) {
  vector<int> waiting;
  int best = 0, n = heights.size();
  for (int i = 0; i <= n; i++) {
    int height = i == n ? 0 : heights[i];
    while (!waiting.empty() && heights[waiting.back()] >= height) {
      int tall = heights[waiting.back()];
      waiting.pop_back();
      int left = waiting.empty() ? -1 : waiting.back();
      best = max(best, tall * (i - left - 1));
    }
    waiting.push_back(i);
  }
  return best;
}

# smallest-boat
int daysFor(const vector<int>& parcels, int limit) {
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

int smallestBoat(const vector<int>& parcels, int days) {
  int low = 0, high = 0;
  for (int parcel : parcels) {
    low = max(low, parcel);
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
vector<vector<int>> joinBookings(vector<vector<int>> bookings) {
  sort(bookings.begin(), bookings.end());
  vector<vector<int>> out;
  for (const vector<int>& one : bookings) {
    if (!out.empty() && one[0] <= out.back()[1]) {
      out.back()[1] = max(out.back()[1], one[1]);
    } else {
      out.push_back(one);
    }
  }
  return out;
}

# rooms-needed
int roomsNeeded(const vector<vector<int>>& meetings) {
  vector<int> starts, ends;
  for (const vector<int>& one : meetings) {
    starts.push_back(one[0]);
    ends.push_back(one[1]);
  }
  sort(starts.begin(), starts.end());
  sort(ends.begin(), ends.end());
  int ended = 0, most = 0, n = starts.size();
  for (int i = 0; i < n; i++) {
    while (ends[ended] <= starts[i]) ended++;
    most = max(most, i + 1 - ended);
  }
  return most;
}

# drop-from-end
struct Node {
  int value;
  Node* next;
};

Node* dropFromEnd(Node* first, int place) {
  Node start{0, first};
  Node* front = &start;
  Node* back = &start;
  for (int i = 0; i < place; i++) front = front->next;
  while (front->next != nullptr) {
    front = front->next;
    back = back->next;
  }
  back->next = back->next->next;
  return start.next;
}

# longest-way
+Node

int deep(Node* node, int& best) {
  if (node == nullptr) return 0;
  int left = deep(node->left, best), right = deep(node->right, best);
  best = max(best, left + right);
  return 1 + max(left, right);
}

int longestWay(Node* root) {
  int best = 0;
  deep(root, best);
  return best;
}

# shared-boss
+Node

Node* find(Node* node, int first, int second) {
  if (node == nullptr || node->value == first || node->value == second) return node;
  Node* left = find(node->left, first, second);
  Node* right = find(node->right, first, second);
  if (left != nullptr && right != nullptr) return node;
  return left != nullptr ? left : right;
}

int sharedBoss(Node* root, int first, int second) {
  return find(root, first, second)->value;
}

# tree-rows
+Node

vector<vector<int>> treeRows(Node* root) {
  vector<vector<int>> rows;
  queue<Node*> waiting;
  if (root != nullptr) waiting.push(root);
  while (!waiting.empty()) {
    vector<int> row;
    int size = waiting.size();
    for (int i = 0; i < size; i++) {
      Node* node = waiting.front();
      waiting.pop();
      row.push_back(node->value);
      if (node->left != nullptr) waiting.push(node->left);
      if (node->right != nullptr) waiting.push(node->right);
    }
    rows.push_back(row);
  }
  return rows;
}

# most-common
vector<int> mostCommon(const vector<int>& values, int k) {
  unordered_map<int, int> counts;
  for (int value : values) counts[value]++;
  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> best;
  for (auto& [value, count] : counts) {
    best.push({count, -value});
    if (best.size() > k) best.pop();
  }
  vector<int> out;
  while (!best.empty()) {
    out.push_back(-best.top().second);
    best.pop();
  }
  reverse(out.begin(), out.end());
  return out;
}

# running-middle
vector<double> runningMiddle(const vector<int>& values) {
  priority_queue<int> small;
  priority_queue<int, vector<int>, greater<int>> big;
  vector<double> out;
  for (int value : values) {
    small.push(value);
    big.push(small.top());
    small.pop();
    if (big.size() > small.size()) {
      small.push(big.top());
      big.pop();
    }
    out.push_back(small.size() > big.size() ? small.top() : (small.top() + big.top()) / 2.0);
  }
  return out;
}

# damp-spreads
int daysToSpread(vector<vector<int>> wall) {
  int dry = 0, days = 0;
  vector<pair<int, int>> fresh;
  for (int row = 0; row < wall.size(); row++) {
    for (int col = 0; col < wall[row].size(); col++) {
      if (wall[row][col] == 1) dry++;
      if (wall[row][col] == 2) fresh.push_back({row, col});
    }
  }
  vector<pair<int, int>> ways = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
  while (!fresh.empty() && dry > 0) {
    vector<pair<int, int>> next;
    for (auto [row, col] : fresh) {
      for (auto [down, along] : ways) {
        int r = row + down, c = col + along;
        if (r < 0 || r >= wall.size() || c < 0 || c >= wall[0].size()) continue;
        if (wall[r][c] != 1) continue;
        wall[r][c] = 2;
        dry--;
        next.push_back({r, c});
      }
    }
    fresh = next;
    days++;
  }
  return dry == 0 ? days : -1;
}

# two-teams
bool canSplit(int people, const vector<vector<int>>& rows) {
  vector<vector<int>> rivals(people);
  for (const vector<int>& row : rows) {
    rivals[row[0]].push_back(row[1]);
    rivals[row[1]].push_back(row[0]);
  }
  vector<int> team(people, 0);
  for (int first = 0; first < people; first++) {
    if (team[first] != 0) continue;
    team[first] = 1;
    vector<int> waiting = {first};
    while (!waiting.empty()) {
      int one = waiting.back();
      waiting.pop_back();
      for (int rival : rivals[one]) {
        if (team[rival] == team[one]) return false;
        if (team[rival] != 0) continue;
        team[rival] = -team[one];
        waiting.push_back(rival);
      }
    }
  }
  return true;
}

# every-topping
void choose(const vector<int>& toppings, int i, vector<int>& chosen, vector<vector<int>>& out) {
  if (i == toppings.size()) {
    out.push_back(chosen);
    return;
  }
  chosen.push_back(toppings[i]);
  choose(toppings, i + 1, chosen, out);
  chosen.pop_back();
  choose(toppings, i + 1, chosen, out);
}

vector<vector<int>> everyPizza(const vector<int>& toppings) {
  vector<vector<int>> out;
  vector<int> chosen;
  choose(toppings, 0, chosen, out);
  return out;
}

# word-in-grid
bool spell(vector<string>& grid, const string& word, int row, int col, int at) {
  if (at == word.size()) return true;
  if (row < 0 || row >= grid.size() || col < 0 || col >= grid[0].size()) return false;
  if (grid[row][col] != word[at]) return false;
  grid[row][col] = '#';
  bool found = spell(grid, word, row + 1, col, at + 1) || spell(grid, word, row - 1, col, at + 1)
      || spell(grid, word, row, col + 1, at + 1) || spell(grid, word, row, col - 1, at + 1);
  grid[row][col] = word[at];
  return found;
}

bool canTrace(vector<string> grid, string word) {
  for (int row = 0; row < grid.size(); row++) {
    for (int col = 0; col < grid[0].size(); col++) {
      if (spell(grid, word, row, col, 0)) return true;
    }
  }
  return false;
}

# no-two-neighbours
int bestPitches(const vector<int>& takings) {
  int twoBack = 0, best = 0;
  for (int pitch : takings) {
    int next = max(best, twoBack + pitch);
    twoBack = best;
    best = next;
  }
  return best;
}

# longest-climb
int longestClimb(const vector<int>& heights) {
  vector<int> ending(heights.size(), 1);
  int best = 0;
  for (int i = 0; i < heights.size(); i++) {
    for (int j = 0; j < i; j++) {
      if (heights[j] < heights[i]) ending[i] = max(ending[i], ending[j] + 1);
    }
    best = max(best, ending[i]);
  }
  return best;
}

# equal-split
bool canShare(const vector<int>& weights) {
  int total = 0;
  for (int weight : weights) total += weight;
  if (total % 2 == 1) return false;
  int half = total / 2;
  vector<bool> can(half + 1, false);
  can[0] = true;
  for (int weight : weights) {
    for (int w = half; w >= weight; w--) {
      if (can[w - weight]) can[w] = true;
    }
  }
  return can[half];
}

# one-trade
int bestTrade(const vector<int>& prices) {
  int cheapest = INT_MAX, best = 0;
  for (int price : prices) {
    cheapest = min(cheapest, price);
    best = max(best, price - cheapest);
  }
  return best;
}

# fewest-jumps
int fewestHops(const vector<int>& springs) {
  int hops = 0, end = 0, furthest = 0;
  for (int i = 0; i + 1 < springs.size(); i++) {
    furthest = max(furthest, i + springs[i]);
    if (i == end) {
      hops++;
      end = furthest;
    }
  }
  return hops;
}
`;
