/** The explorer's code in C++, by entry and act. It keeps the same marks as the JavaScript, so the same words go with it. */
export const cpp = String.raw`
# linear-search.find
int find(const vector<int>& numbers, int wanted) { //= start
  for (int i = 0; i < numbers.size(); i++) {
    if (numbers[i] == wanted) { //= look
      return i; //= found
    }
  }
  return -1; //= none
}

# binary-search.find
int find(const vector<int>& numbers, int wanted) {
  int low = 0;
  int high = (int)numbers.size() - 1; //= start
  while (low <= high) {
    int mid = (low + high) / 2;
    if (numbers[mid] == wanted) { //= look
      return mid; //= found
    }
    if (numbers[mid] < wanted) {
      low = mid + 1; //= right
    } else {
      high = mid - 1; //= left
    }
  }
  return -1; //= none
}

# jump-search.find
int find(const vector<int>& numbers, int wanted) {
  int leap = sqrt(numbers.size()); //= start
  int start = 0;
  int end = leap;
  while (end < numbers.size() && numbers[end - 1] < wanted) { //= leap
    start = end;
    end = start + leap;
  }
  for (int i = start; i < end && i < numbers.size(); i++) {
    if (numbers[i] == wanted) { //= look
      return i; //= found
    }
  }
  return -1; //= none
}

# array.put
vector<int> putIn(vector<int>& row, int place, int value) { //= start
  row.push_back(0); //= room
  for (int i = row.size() - 1; i > place; i--) {
    row[i] = row[i - 1]; //= shift
  }
  row[place] = value; //= put
  return row;
}

# array.take
vector<int> takeOut(vector<int>& row, int place) { //= start
  for (int i = place; i + 1 < row.size(); i++) {
    row[i] = row[i + 1]; //= shift
  }
  row.pop_back(); //= end
  return row;
}

# array.read
int read(const vector<int>& row, int place) { //= start
  int found = row[place]; //= found
  return found;
}

# linked-list.put
struct Node {
  int value;
  Node* next;
};

Node* putIn(Node* first, int place, int value) { //= start
  if (first == nullptr || place == 0) { //= front
    return new Node{value, first}; //= first
  }
  Node* before = first;
  for (int i = 0; i < place - 1; i++) {
    before = before->next; //= walk
  }
  Node* fresh = new Node{value, before->next}; //= fresh
  before->next = fresh; //= join
  return first;
}

# linked-list.take
struct Node {
  int value;
  Node* next;
};

Node* takeOut(Node* first, int place) { //= start
  if (place == 0) {
    return first->next; //= front
  }
  Node* before = first;
  for (int i = 0; i < place - 1; i++) {
    before = before->next; //= walk
  }
  before->next = before->next->next; //= skip
  return first;
}

# linked-list.read
struct Node {
  int value;
  Node* next;
};

int read(Node* first, int place) { //= start
  Node* node = first;
  for (int i = 0; i < place; i++) {
    node = node->next; //= walk
  }
  return node->value; //= found
}

# every-pair.pair
vector<int> pair(const vector<int>& numbers, int wanted) { //= start
  for (int i = 0; i < numbers.size(); i++) {
    for (int j = i + 1; j < numbers.size(); j++) {
      if (numbers[i] + numbers[j] == wanted) { //= try
        return {i, j}; //= found
      }
    }
  }
  return {}; //= none
}

# two-fingers.pair
vector<int> pair(const vector<int>& numbers, int wanted) {
  int left = 0;
  int right = (int)numbers.size() - 1; //= start
  while (left < right) {
    int sum = numbers[left] + numbers[right]; //= add
    if (sum == wanted) {
      return {left, right}; //= found
    }
    if (sum < wanted) {
      left++; //= up
    } else {
      right--; //= down
    }
  }
  return {}; //= none
}

# remember.pair
vector<int> pair(const vector<int>& numbers, int wanted) {
  unordered_map<int, int> seen; //= start
  for (int i = 0; i < numbers.size(); i++) {
    int partner = wanted - numbers[i]; //= need
    if (seen.count(partner)) { //= been
      return {seen[partner], i}; //= found
    }
    seen[numbers[i]] = i; //= note
  }
  return {}; //= none
}

# add-each-stretch.best
int best(const vector<int>& numbers, int size) {
  int most = INT_MIN;
  for (int start = 0; start + size <= numbers.size(); start++) {
    int total = 0; //= start
    for (int i = start; i < start + size; i++) {
      total += numbers[i]; //= add
    }
    if (total > most) { //= better
      most = total;
    }
  }
  return most; //= done
}

# sliding-window.best
int best(const vector<int>& numbers, int size) {
  int total = 0;
  int most = INT_MIN;
  for (int i = 0; i < numbers.size(); i++) {
    total += numbers[i]; //= in
    if (i >= size) {
      total -= numbers[i - size]; //= out
    }
    if (i >= size - 1 && total > most) {
      most = total; //= better
    }
  }
  return most; //= done
}

# turn-one-at-a-time.turn
vector<int> turn(vector<int>& row, int by) {
  for (int turns = 0; turns < by; turns++) {
    int last = row[row.size() - 1]; //= lift
    for (int i = row.size() - 1; i > 0; i--) {
      row[i] = row[i - 1]; //= shift
    }
    row[0] = last; //= front
  }
  return row; //= done
}

# three-flips.turn
void flip(vector<int>& row, int left, int right) { //= flip
  while (left < right) {
    swap(row[left], row[right]); //= swap
    left++;
    right--;
  }
}

vector<int> turn(vector<int>& row, int by) {
  int k = by % row.size(); //= start
  flip(row, 0, row.size() - 1);
  flip(row, 0, k - 1);
  flip(row, k, row.size() - 1);
  return row; //= done
}

# second-row.turn
vector<int> turn(const vector<int>& row, int by) {
  vector<int> out(row.size()); //= start
  for (int i = 0; i < row.size(); i++) {
    int to = (i + by) % row.size();
    out[to] = row[i]; //= put
  }
  return out; //= done
}

# merge.join
vector<int> join(const vector<int>& left, const vector<int>& right) {
  vector<int> out; //= start
  int i = 0;
  int j = 0;
  while (i < left.size() && j < right.size()) {
    if (left[i] <= right[j]) { //= compare
      out.push_back(left[i]); //= left
      i++;
    } else {
      out.push_back(right[j]); //= right
      j++;
    }
  }
  while (i < left.size()) {
    out.push_back(left[i]); //= rest
    i++;
  }
  while (j < right.size()) {
    out.push_back(right[j]); //= rest
    j++;
  }
  return out; //= done
}

# tip-in-and-sort.join
vector<int> join(const vector<int>& left, const vector<int>& right) {
  vector<int> out = left;
  out.insert(out.end(), right.begin(), right.end()); //= tip
  for (int i = 1; i < out.size(); i++) {
    for (int j = i; j > 0 && out[j - 1] > out[j]; j--) { //= check
      swap(out[j - 1], out[j]); //= swap
    }
  }
  return out; //= done
}

# start-over.without
vector<int> without(const vector<int>& numbers) {
  vector<int> out;
  for (int i = 0; i < numbers.size(); i++) {
    int product = 1; //= start
    for (int j = 0; j < numbers.size(); j++) {
      if (j != i) {
        product *= numbers[j]; //= times
      }
    }
    out.push_back(product); //= put
  }
  return out; //= done
}

# there-and-back.without
vector<int> without(const vector<int>& numbers) {
  vector<int> out;
  int carried = 1;
  for (int i = 0; i < numbers.size(); i++) {
    out.push_back(carried); //= left
    carried *= numbers[i];
  }
  carried = 1; //= turn
  for (int i = numbers.size() - 1; i >= 0; i--) {
    out[i] *= carried; //= right
    carried *= numbers[i];
  }
  return out; //= done
}

# each-start.longest
int longest(const string& word) {
  int best = 0;
  for (int start = 0; start < word.size(); start++) {
    unordered_set<char> seen; //= start
    int i = start;
    while (i < word.size() && !seen.count(word[i])) {
      seen.insert(word[i]); //= add
      i++;
    }
    best = max(best, i - start); //= stop
  }
  return best; //= done
}

# distinct-window.longest
int longest(const string& word) {
  unordered_map<char, int> last;
  int left = 0;
  int best = 0;
  for (int i = 0; i < word.size(); i++) {
    char letter = word[i]; //= next
    if (last.count(letter) && last[letter] >= left) {
      left = last[letter] + 1; //= pull
    }
    last[letter] = i;
    best = max(best, i - left + 1); //= best
  }
  return best; //= done
}

# bubble-sort.sort
vector<int> sort(vector<int>& row) {
  for (int end = row.size() - 1; end > 0; end--) {
    bool swapped = false; //= pass
    for (int i = 0; i < end; i++) {
      if (row[i] > row[i + 1]) { //= look
        swap(row[i], row[i + 1]); //= swap
        swapped = true;
      }
    }
    if (!swapped) break; //= early
  }
  return row; //= done
}

# selection-sort.sort
vector<int> sort(vector<int>& row) {
  for (int start = 0; start + 1 < row.size(); start++) {
    int least = start; //= pass
    for (int i = start + 1; i < row.size(); i++) {
      if (row[i] < row[least]) { //= look
        least = i;
      }
    }
    swap(row[start], row[least]); //= swap
  }
  return row; //= done
}

# insertion-sort.sort
vector<int> sort(vector<int>& row) {
  for (int next = 1; next < row.size(); next++) {
    int i = next; //= take
    while (i > 0 && row[i - 1] > row[i]) { //= look
      swap(row[i - 1], row[i]); //= swap
      i--;
    }
  }
  return row; //= done
}

# merge-sort.sort
vector<int> sort(const vector<int>& row) { //= start
  if (row.size() < 2) return row;
  auto middle = row.begin() + row.size() / 2;
  vector<int> left = sort(vector<int>(row.begin(), middle));
  vector<int> right = sort(vector<int>(middle, row.end())); //= halves
  vector<int> out;
  int i = 0;
  int j = 0;
  while (i < left.size() && j < right.size()) {
    if (left[i] <= right[j]) {
      out.push_back(left[i]); //= left
      i++;
    } else {
      out.push_back(right[j]); //= right
      j++;
    }
  }
  out.insert(out.end(), left.begin() + i, left.end());
  out.insert(out.end(), right.begin() + j, right.end());
  return out; //= done
}

# quick-sort.sort
void part(vector<int>& row, int low, int high) { //= part
  if (low >= high) return;
  int pivot = row[high]; //= pick
  int edge = low;
  for (int i = low; i < high; i++) {
    if (row[i] < pivot) { //= look
      swap(row[i], row[edge]); //= swap
      edge++;
    }
  }
  swap(row[edge], row[high]); //= home
  part(row, low, edge - 1);
  part(row, edge + 1, high);
}

vector<int> sort(vector<int>& row) {
  part(row, 0, row.size() - 1);
  return row; //= done
}
`;
