/** The explorer's code in Java, by entry and act. It keeps the same marks as the JavaScript, so the same words go with it. */
export const java = String.raw`
# linear-search.find
int find(int[] numbers, int wanted) { //= start
  for (int i = 0; i < numbers.length; i++) {
    if (numbers[i] == wanted) { //= look
      return i; //= found
    }
  }
  return -1; //= none
}

# binary-search.find
int find(int[] numbers, int wanted) {
  int low = 0;
  int high = numbers.length - 1; //= start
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
int find(int[] numbers, int wanted) {
  int leap = (int) Math.sqrt(numbers.length); //= start
  int start = 0;
  int end = leap;
  while (end < numbers.length && numbers[end - 1] < wanted) { //= leap
    start = end;
    end = start + leap;
  }
  for (int i = start; i < end && i < numbers.length; i++) {
    if (numbers[i] == wanted) { //= look
      return i; //= found
    }
  }
  return -1; //= none
}

# array.put
int[] putIn(int[] row, int place, int value) { //= start
  row = Arrays.copyOf(row, row.length + 1); //= room
  for (int i = row.length - 1; i > place; i--) {
    row[i] = row[i - 1]; //= shift
  }
  row[place] = value; //= put
  return row;
}

# array.take
int[] takeOut(int[] row, int place) { //= start
  for (int i = place; i < row.length - 1; i++) {
    row[i] = row[i + 1]; //= shift
  }
  return Arrays.copyOf(row, row.length - 1); //= end
}

# array.read
int read(int[] row, int place) { //= start
  int found = row[place]; //= found
  return found;
}

# linked-list.put
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

Node putIn(Node first, int place, int value) { //= start
  if (first == null || place == 0) { //= front
    return new Node(value, first); //= first
  }
  Node before = first;
  for (int i = 0; i < place - 1; i++) {
    before = before.next; //= walk
  }
  Node fresh = new Node(value, before.next); //= fresh
  before.next = fresh; //= join
  return first;
}

# linked-list.take
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

Node takeOut(Node first, int place) { //= start
  if (place == 0) {
    return first.next; //= front
  }
  Node before = first;
  for (int i = 0; i < place - 1; i++) {
    before = before.next; //= walk
  }
  before.next = before.next.next; //= skip
  return first;
}

# linked-list.read
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

int read(Node first, int place) { //= start
  Node node = first;
  for (int i = 0; i < place; i++) {
    node = node.next; //= walk
  }
  return node.value; //= found
}

# every-pair.pair
int[] pair(int[] numbers, int wanted) { //= start
  for (int i = 0; i < numbers.length; i++) {
    for (int j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] == wanted) { //= try
        return new int[] {i, j}; //= found
      }
    }
  }
  return new int[0]; //= none
}

# two-fingers.pair
int[] pair(int[] numbers, int wanted) {
  int left = 0;
  int right = numbers.length - 1; //= start
  while (left < right) {
    int sum = numbers[left] + numbers[right]; //= add
    if (sum == wanted) {
      return new int[] {left, right}; //= found
    }
    if (sum < wanted) {
      left++; //= up
    } else {
      right--; //= down
    }
  }
  return new int[0]; //= none
}

# remember.pair
int[] pair(int[] numbers, int wanted) {
  Map<Integer, Integer> seen = new HashMap<>(); //= start
  for (int i = 0; i < numbers.length; i++) {
    int partner = wanted - numbers[i]; //= need
    if (seen.containsKey(partner)) { //= been
      return new int[] {seen.get(partner), i}; //= found
    }
    seen.put(numbers[i], i); //= note
  }
  return new int[0]; //= none
}

# add-each-stretch.best
int best(int[] numbers, int size) {
  int most = Integer.MIN_VALUE;
  for (int start = 0; start + size <= numbers.length; start++) {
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
int best(int[] numbers, int size) {
  int total = 0;
  int most = Integer.MIN_VALUE;
  for (int i = 0; i < numbers.length; i++) {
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
int[] turn(int[] row, int by) {
  for (int turns = 0; turns < by; turns++) {
    int last = row[row.length - 1]; //= lift
    for (int i = row.length - 1; i > 0; i--) {
      row[i] = row[i - 1]; //= shift
    }
    row[0] = last; //= front
  }
  return row; //= done
}

# three-flips.turn
void flip(int[] row, int left, int right) { //= flip
  while (left < right) {
    int held = row[left];
    row[left] = row[right];
    row[right] = held; //= swap
    left++;
    right--;
  }
}

int[] turn(int[] row, int by) {
  int k = by % row.length; //= start
  flip(row, 0, row.length - 1);
  flip(row, 0, k - 1);
  flip(row, k, row.length - 1);
  return row; //= done
}

# second-row.turn
int[] turn(int[] row, int by) {
  int[] out = new int[row.length]; //= start
  for (int i = 0; i < row.length; i++) {
    int to = (i + by) % row.length;
    out[to] = row[i]; //= put
  }
  return out; //= done
}

# merge.join
int[] join(int[] left, int[] right) {
  int[] out = new int[left.length + right.length]; //= start
  int i = 0;
  int j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) { //= compare
      out[i + j] = left[i]; //= left
      i++;
    } else {
      out[i + j] = right[j]; //= right
      j++;
    }
  }
  while (i < left.length) {
    out[i + j] = left[i]; //= rest
    i++;
  }
  while (j < right.length) {
    out[i + j] = right[j]; //= rest
    j++;
  }
  return out; //= done
}

# tip-in-and-sort.join
int[] join(int[] left, int[] right) {
  int[] out = Arrays.copyOf(left, left.length + right.length);
  System.arraycopy(right, 0, out, left.length, right.length); //= tip
  for (int i = 1; i < out.length; i++) {
    for (int j = i; j > 0 && out[j - 1] > out[j]; j--) { //= check
      int held = out[j - 1];
      out[j - 1] = out[j];
      out[j] = held; //= swap
    }
  }
  return out; //= done
}

# start-over.without
int[] without(int[] numbers) {
  int[] out = new int[numbers.length];
  for (int i = 0; i < numbers.length; i++) {
    int product = 1; //= start
    for (int j = 0; j < numbers.length; j++) {
      if (j != i) {
        product *= numbers[j]; //= times
      }
    }
    out[i] = product; //= put
  }
  return out; //= done
}

# there-and-back.without
int[] without(int[] numbers) {
  int[] out = new int[numbers.length];
  int carried = 1;
  for (int i = 0; i < numbers.length; i++) {
    out[i] = carried; //= left
    carried *= numbers[i];
  }
  carried = 1; //= turn
  for (int i = numbers.length - 1; i >= 0; i--) {
    out[i] *= carried; //= right
    carried *= numbers[i];
  }
  return out; //= done
}

# each-start.longest
int longest(String word) {
  int best = 0;
  for (int start = 0; start < word.length(); start++) {
    Set<Character> seen = new HashSet<>(); //= start
    int i = start;
    while (i < word.length() && !seen.contains(word.charAt(i))) {
      seen.add(word.charAt(i)); //= add
      i++;
    }
    best = Math.max(best, i - start); //= stop
  }
  return best; //= done
}

# distinct-window.longest
int longest(String word) {
  Map<Character, Integer> last = new HashMap<>();
  int left = 0;
  int best = 0;
  for (int i = 0; i < word.length(); i++) {
    char letter = word.charAt(i); //= next
    if (last.containsKey(letter) && last.get(letter) >= left) {
      left = last.get(letter) + 1; //= pull
    }
    last.put(letter, i);
    best = Math.max(best, i - left + 1); //= best
  }
  return best; //= done
}

# bubble-sort.sort
int[] sort(int[] row) {
  for (int end = row.length - 1; end > 0; end--) {
    boolean swapped = false; //= pass
    for (int i = 0; i < end; i++) {
      if (row[i] > row[i + 1]) { //= look
        int held = row[i];
        row[i] = row[i + 1];
        row[i + 1] = held; //= swap
        swapped = true;
      }
    }
    if (!swapped) break; //= early
  }
  return row; //= done
}

# selection-sort.sort
int[] sort(int[] row) {
  for (int start = 0; start < row.length - 1; start++) {
    int least = start; //= pass
    for (int i = start + 1; i < row.length; i++) {
      if (row[i] < row[least]) { //= look
        least = i;
      }
    }
    int held = row[start];
    row[start] = row[least];
    row[least] = held; //= swap
  }
  return row; //= done
}

# insertion-sort.sort
int[] sort(int[] row) {
  for (int next = 1; next < row.length; next++) {
    int i = next; //= take
    while (i > 0 && row[i - 1] > row[i]) { //= look
      int held = row[i - 1];
      row[i - 1] = row[i];
      row[i] = held; //= swap
      i--;
    }
  }
  return row; //= done
}

# merge-sort.sort
int[] sort(int[] row) { //= start
  if (row.length < 2) return row;
  int middle = row.length / 2;
  int[] left = sort(Arrays.copyOfRange(row, 0, middle));
  int[] right = sort(Arrays.copyOfRange(row, middle, row.length)); //= halves
  int[] out = new int[row.length];
  int i = 0;
  int j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) {
      out[i + j] = left[i]; //= left
      i++;
    } else {
      out[i + j] = right[j]; //= right
      j++;
    }
  }
  for (; i < left.length; i++) out[i + j] = left[i];
  for (; j < right.length; j++) out[i + j] = right[j];
  return out; //= done
}

# quick-sort.sort
void part(int[] row, int low, int high) { //= part
  if (low >= high) return;
  int pivot = row[high]; //= pick
  int edge = low;
  for (int i = low; i < high; i++) {
    if (row[i] < pivot) { //= look
      int held = row[i];
      row[i] = row[edge];
      row[edge] = held; //= swap
      edge++;
    }
  }
  int held = row[edge];
  row[edge] = row[high];
  row[high] = held; //= home
  part(row, low, edge - 1);
  part(row, edge + 1, high);
}

int[] sort(int[] row) {
  part(row, 0, row.length - 1);
  return row; //= done
}
`;
