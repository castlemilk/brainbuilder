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
`;
