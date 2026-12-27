export const typescript = String.raw`
# leaving-the-club
+Node

function leaveClub(root: Node | null, leaving: number): Node | null {
  if (root === null) return null;
  if (leaving < root.value) {
    root.left = leaveClub(root.left, leaving);
    return root;
  }
  if (leaving > root.value) {
    root.right = leaveClub(root.right, leaving);
    return root;
  }
  if (root.left === null) return root.right;
  if (root.right === null) return root.left;
  let next = root.right;
  while (next.left !== null) next = next.left;
  root.value = next.value;
  root.right = leaveClub(root.right, next.value);
  return root;
}

# short-price-tree
+Node

function build(prices: number[], first: number, last: number): Node | null {
  if (first > last) return null;
  const middle = Math.floor((first + last) / 2);
  return {
    value: prices[middle],
    left: build(prices, first, middle - 1),
    right: build(prices, middle + 1, last),
  };
}

function shortTree(prices: number[]): Node | null {
  return build(prices, 0, prices.length - 1);
}

# quiz-third-place
+Node

function scoreAt(root: Node | null, place: number): number {
  const waiting: Node[] = [];
  let node = root, seen = 0;
  while (true) {
    while (node !== null) {
      waiting.push(node);
      node = node.right;
    }
    const highest: Node = waiting.pop()!;
    seen++;
    if (seen === place) return highest.value;
    node = highest.left;
  }
}

# tree-from-its-list
+Node

function putBack(values: number[]): Node | null {
  let at = 0;
  function build(limit: number): Node | null {
    if (at === values.length || values[at] > limit) return null;
    const node: Node = { value: values[at], left: null, right: null };
    at++;
    node.left = build(node.value);
    node.right = build(limit);
    return node;
  }
  return build(Infinity);
}

# grow-the-same-tree
function growTheSame(first: number[], second: number[]): boolean {
  if (first.length !== second.length) return false;
  if (first.length === 0) return true;
  const top = first[0];
  if (second[0] !== top) return false;
  const smaller = (list: number[]) => list.filter((one) => one < top);
  const bigger = (list: number[]) => list.filter((one) => one > top);
  if (!growTheSame(smaller(first), smaller(second))) return false;
  return growTheSame(bigger(first), bigger(second));
}

# pass-on-the-way-down
+Node

function towards(node: Node, value: number): Node | null {
  return value < node.value ? node.left : node.right;
}

function passOnTheWay(root: Node, oneEnd: number, middle: number, otherEnd: number): boolean {
  let node: Node | null = root, wanted: number | null = null;
  while (node !== null && node.value !== middle) {
    if (node.value === oneEnd) wanted = otherEnd;
    if (node.value === otherEnd) wanted = oneEnd;
    node = towards(node, middle);
  }
  if (wanted === null) return false;
  while (node !== null && node.value !== wanted) node = towards(node, wanted);
  return node !== null;
}

# swapped-badges
+Node

function swapBack(root: Node | null): Node | null {
  const waiting: Node[] = [];
  let node = root;
  let before: Node | null = null, tooBig: Node | null = null, tooSmall: Node | null = null;
  while (node !== null || waiting.length > 0) {
    while (node !== null) {
      waiting.push(node);
      node = node.left;
    }
    const now: Node = waiting.pop()!;
    if (before !== null && before.value > now.value) {
      if (tooBig === null) tooBig = before;
      tooSmall = now;
    }
    before = now;
    node = now.right;
  }
  const value = tooBig!.value;
  tooBig!.value = tooSmall!.value;
  tooSmall!.value = value;
  return root;
}

# best-tidy-part
+Node

type Part = {
  lowest: number;
  highest: number;
  total: number;
};

function bestTidyPart(root: Node | null): number {
  let best = -Infinity;
  // Hands back null for a part that isn’t tidy.
  function look(node: Node | null): Part | null {
    if (node === null) return { lowest: Infinity, highest: -Infinity, total: 0 };
    const left = look(node.left), right = look(node.right);
    if (left === null || right === null) return null;
    if (node.value <= left.highest || node.value >= right.lowest) return null;
    const total = left.total + node.value + right.total;
    best = Math.max(best, total);
    return {
      lowest: Math.min(left.lowest, node.value),
      highest: Math.max(right.highest, node.value),
      total,
    };
  }
  look(root);
  return best;
}

# smaller-tickets-behind
function smallerBehind(tickets: number[]): number[] {
  // Each place in this list is a box in a tree, and the middle one’s the top.
  const inOrder = [...tickets].sort((a, b) => a - b);
  const wentLeft = new Array<number>(tickets.length).fill(0);
  const stopped = new Array<number>(tickets.length).fill(0);
  const out = new Array<number>(tickets.length).fill(0);
  for (let i = tickets.length - 1; i >= 0; i--) {
    let low = 0, high = tickets.length - 1;
    while (low <= high) {
      const box = Math.floor((low + high) / 2);
      if (tickets[i] < inOrder[box]) {
        wentLeft[box]++;
        high = box - 1;
      } else if (tickets[i] > inOrder[box]) {
        out[i] += wentLeft[box] + stopped[box];
        low = box + 1;
      } else {
        out[i] += wentLeft[box];
        stopped[box]++;
        break;
      }
    }
  }
  return out;
}

# what-the-parrot-said
class Letter {
  next = new Map<string, Letter>();
}

function isIn(top: Letter, bit: string): boolean {
  let box: Letter | undefined = top;
  for (const letter of bit) {
    box = box.next.get(letter);
    if (box === undefined) return false;
  }
  return true;
}

function didItSay(squawk: string, bits: string[]): boolean[] {
  const top = new Letter();
  for (let start = 0; start < squawk.length; start++) {
    let box = top;
    for (let i = start; i < squawk.length; i++) {
      if (!box.next.has(squawk[i])) box.next.set(squawk[i], new Letter());
      box = box.next.get(squawk[i])!;
    }
  }
  return bits.map((bit) => isIn(top, bit));
}

# words-hiding-in-a-line
class Letter {
  word = "";
  next = new Map<string, Letter>();
}

function hidingWords(line: string, words: string[]): string[] {
  const top = new Letter();
  for (const word of words) {
    let box = top;
    for (const letter of word) {
      if (!box.next.has(letter)) box.next.set(letter, new Letter());
      box = box.next.get(letter)!;
    }
    box.word = word;
  }
  const found = new Set<string>();
  for (let start = 0; start < line.length; start++) {
    let box = top, i = start;
    while (i < line.length && box.next.has(line[i])) {
      box = box.next.get(line[i])!;
      if (box.word !== "") found.add(box.word);
      i++;
    }
  }
  return words.filter((word) => found.has(word));
}

# most-shared-start
class Letter {
  count = 0;
  next = new Map<string, Letter>();
}

function mostSharedStart(names: string[]): string {
  const top = new Letter();
  let most = 0;
  for (const name of names) {
    let box = top;
    for (const letter of name) {
      if (!box.next.has(letter)) box.next.set(letter, new Letter());
      box = box.next.get(letter)!;
      box.count++;
      most = Math.max(most, box.count);
    }
  }
  let best = "";
  for (const name of names) {
    let box = top, length = 0;
    while (length < name.length && box.next.get(name[length])!.count === most) {
      box = box.next.get(name[length])!;
      length++;
    }
    const start = name.slice(0, length);
    if (length > best.length || (length === best.length && start < best)) best = start;
  }
  return best;
}

# short-peg-labels
class Letter {
  count = 0;
  next = new Map<string, Letter>();
}

function pegLabels(names: string[]): string[] {
  const top = new Letter();
  for (const name of names) {
    let box = top;
    for (const letter of name) {
      if (!box.next.has(letter)) box.next.set(letter, new Letter());
      box = box.next.get(letter)!;
      box.count++;
    }
  }
  const labels: string[] = [];
  for (const name of names) {
    let box = top.next.get(name[0])!, length = 1;
    while (box.count > 1) {
      box = box.next.get(name[length])!;
      length++;
    }
    labels.push(name.slice(0, length));
  }
  return labels;
}

# words-made-of-words
class Letter {
  ends = false;
  next = new Map<string, Letter>();
}

function isMade(word: string, top: Letter): boolean {
  const reached = new Array<boolean>(word.length + 1).fill(false);
  reached[0] = true;
  for (let start = 0; start < word.length; start++) {
    if (!reached[start]) continue;
    let box = top, end = start;
    while (end < word.length && box.next.has(word[end])) {
      box = box.next.get(word[end])!;
      end++;
      const itself = start === 0 && end === word.length;
      if (box.ends && !itself) reached[end] = true;
    }
  }
  return reached[word.length];
}

function madeOfWords(words: string[]): string[] {
  const top = new Letter();
  for (const word of words) {
    let box = top;
    for (const letter of word) {
      if (!box.next.has(letter)) box.next.set(letter, new Letter());
      box = box.next.get(letter)!;
    }
    box.ends = true;
  }
  return words.filter((word) => isMade(word, top));
}

# repair-desk
+Op

function sink(heap: number[], i: number): void {
  while (true) {
    let least = i;
    for (const down of [2 * i + 1, 2 * i + 2]) {
      if (down < heap.length && heap[down] < heap[least]) least = down;
    }
    if (least === i) return;
    [heap[i], heap[least]] = [heap[least], heap[i]];
    i = least;
  }
}

function add(heap: number[], job: number): void {
  heap.push(job);
  let i = heap.length - 1;
  while (i > 0) {
    const up = Math.floor((i - 1) / 2);
    if (heap[up] <= heap[i]) return;
    [heap[up], heap[i]] = [heap[i], heap[up]];
    i = up;
  }
}

function take(heap: number[]): number {
  const lowest = heap[0], last = heap.pop()!;
  if (heap.length > 0) {
    heap[0] = last;
    sink(heap, 0);
  }
  return lowest;
}

function repairDesk(jobs: number[], calls: Op[]): number[] {
  const heap = [...jobs], out: number[] = [];
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) sink(heap, i);
  for (const [name, job] of calls) {
    if (name === "add") add(heap, job);
    else if (heap.length === 0) out.push(-1);
    else if (name === "look") out.push(heap[0]);
    else out.push(take(heap));
  }
  return out;
}

# nearly-in-order
function push(heap: number[], value: number): void {
  heap.push(value);
  let i = heap.length - 1;
  while (i > 0) {
    const up = Math.floor((i - 1) / 2);
    if (heap[up] <= heap[i]) return;
    [heap[up], heap[i]] = [heap[i], heap[up]];
    i = up;
  }
}

function pop(heap: number[]): number {
  const least = heap[0], last = heap.pop()!;
  if (heap.length === 0) return least;
  heap[0] = last;
  let i = 0;
  while (true) {
    let smaller = i;
    for (const down of [2 * i + 1, 2 * i + 2]) {
      if (down < heap.length && heap[down] < heap[smaller]) smaller = down;
    }
    if (smaller === i) return least;
    [heap[i], heap[smaller]] = [heap[smaller], heap[i]];
    i = smaller;
  }
}

function fixOrder(times: number[], places: number): number[] {
  const holding: number[] = [], out: number[] = [];
  for (const time of times) {
    push(holding, time);
    if (holding.length > places) out.push(pop(holding));
  }
  while (holding.length > 0) out.push(pop(holding));
  return out;
}
`;
export const java = String.raw`
# leaving-the-club
+Node

public Node leaveClub(Node root, int leaving) {
  if (root == null) return null;
  if (leaving < root.value) {
    root.left = leaveClub(root.left, leaving);
    return root;
  }
  if (leaving > root.value) {
    root.right = leaveClub(root.right, leaving);
    return root;
  }
  if (root.left == null) return root.right;
  if (root.right == null) return root.left;
  Node next = root.right;
  while (next.left != null) next = next.left;
  root.value = next.value;
  root.right = leaveClub(root.right, next.value);
  return root;
}

# short-price-tree
+Node

private Node build(int[] prices, int first, int last) {
  if (first > last) return null;
  int middle = (first + last) / 2;
  Node left = build(prices, first, middle - 1);
  Node right = build(prices, middle + 1, last);
  return new Node(prices[middle], left, right);
}

public Node shortTree(int[] prices) {
  return build(prices, 0, prices.length - 1);
}

# quiz-third-place
+Node

public int scoreAt(Node root, int place) {
  Deque<Node> waiting = new ArrayDeque<>();
  Node node = root;
  int seen = 0;
  while (true) {
    while (node != null) {
      waiting.push(node);
      node = node.right;
    }
    node = waiting.pop();
    seen++;
    if (seen == place) return node.value;
    node = node.left;
  }
}

# tree-from-its-list
+Node

private int at = 0;

private Node build(int[] values, int limit) {
  if (at == values.length || values[at] > limit) return null;
  Node node = new Node(values[at], null, null);
  at++;
  node.left = build(values, node.value);
  node.right = build(values, limit);
  return node;
}

public Node putBack(int[] values) {
  at = 0;
  return build(values, Integer.MAX_VALUE);
}

# grow-the-same-tree
private int[] smaller(int[] list, int top) {
  return Arrays.stream(list).filter(one -> one < top).toArray();
}

private int[] bigger(int[] list, int top) {
  return Arrays.stream(list).filter(one -> one > top).toArray();
}

public boolean growTheSame(int[] first, int[] second) {
  if (first.length != second.length) return false;
  if (first.length == 0) return true;
  int top = first[0];
  if (second[0] != top) return false;
  if (!growTheSame(smaller(first, top), smaller(second, top))) return false;
  return growTheSame(bigger(first, top), bigger(second, top));
}

# pass-on-the-way-down
+Node

private Node towards(Node node, int value) {
  return value < node.value ? node.left : node.right;
}

public boolean passOnTheWay(Node root, int oneEnd, int middle, int otherEnd) {
  Node node = root;
  boolean passed = false;
  int wanted = 0;
  while (node.value != middle) {
    if (node.value == oneEnd || node.value == otherEnd) {
      passed = true;
      wanted = node.value == oneEnd ? otherEnd : oneEnd;
    }
    node = towards(node, middle);
  }
  if (!passed) return false;
  while (node != null && node.value != wanted) node = towards(node, wanted);
  return node != null;
}

# swapped-badges
+Node

public Node swapBack(Node root) {
  Deque<Node> waiting = new ArrayDeque<>();
  Node node = root, before = null, tooBig = null, tooSmall = null;
  while (node != null || !waiting.isEmpty()) {
    while (node != null) {
      waiting.push(node);
      node = node.left;
    }
    node = waiting.pop();
    if (before != null && before.value > node.value) {
      if (tooBig == null) tooBig = before;
      tooSmall = node;
    }
    before = node;
    node = node.right;
  }
  int value = tooBig.value;
  tooBig.value = tooSmall.value;
  tooSmall.value = value;
  return root;
}

# best-tidy-part
+Node

record Part(int lowest, int highest, int total) {}

// Hands back null for a part that isn’t tidy.
private Part look(Node node, int[] best) {
  if (node == null) return new Part(Integer.MAX_VALUE, Integer.MIN_VALUE, 0);
  Part left = look(node.left, best), right = look(node.right, best);
  if (left == null || right == null) return null;
  if (node.value <= left.highest() || node.value >= right.lowest()) return null;
  int total = left.total() + node.value + right.total();
  best[0] = Math.max(best[0], total);
  int lowest = Math.min(left.lowest(), node.value);
  int highest = Math.max(right.highest(), node.value);
  return new Part(lowest, highest, total);
}

public int bestTidyPart(Node root) {
  int[] best = {Integer.MIN_VALUE};
  look(root, best);
  return best[0];
}

# smaller-tickets-behind
public int[] smallerBehind(int[] tickets) {
  int n = tickets.length;
  // Each place in this list is a box in a tree, and the middle one’s the top.
  int[] inOrder = tickets.clone();
  Arrays.sort(inOrder);
  int[] wentLeft = new int[n], stopped = new int[n], out = new int[n];
  for (int i = n - 1; i >= 0; i--) {
    int low = 0, high = n - 1;
    while (low <= high) {
      int box = (low + high) / 2;
      if (tickets[i] < inOrder[box]) {
        wentLeft[box]++;
        high = box - 1;
      } else if (tickets[i] > inOrder[box]) {
        out[i] += wentLeft[box] + stopped[box];
        low = box + 1;
      } else {
        out[i] += wentLeft[box];
        stopped[box]++;
        break;
      }
    }
  }
  return out;
}

# what-the-parrot-said
class Letter {
  Map<Character, Letter> next = new HashMap<>();
}

private boolean isIn(Letter top, String bit) {
  Letter box = top;
  for (char letter : bit.toCharArray()) {
    box = box.next.get(letter);
    if (box == null) return false;
  }
  return true;
}

public boolean[] didItSay(String squawk, String[] bits) {
  Letter top = new Letter();
  for (int start = 0; start < squawk.length(); start++) {
    Letter box = top;
    for (int i = start; i < squawk.length(); i++) {
      box = box.next.computeIfAbsent(squawk.charAt(i), fresh -> new Letter());
    }
  }
  boolean[] out = new boolean[bits.length];
  for (int i = 0; i < bits.length; i++) out[i] = isIn(top, bits[i]);
  return out;
}

# words-hiding-in-a-line
class Letter {
  String word = "";
  Map<Character, Letter> next = new HashMap<>();
}

public List<String> hidingWords(String line, String[] words) {
  Letter top = new Letter();
  for (String word : words) {
    Letter box = top;
    for (char letter : word.toCharArray()) {
      box = box.next.computeIfAbsent(letter, fresh -> new Letter());
    }
    box.word = word;
  }
  Set<String> found = new HashSet<>();
  for (int start = 0; start < line.length(); start++) {
    Letter box = top;
    int i = start;
    while (i < line.length() && box.next.containsKey(line.charAt(i))) {
      box = box.next.get(line.charAt(i));
      if (!box.word.isEmpty()) found.add(box.word);
      i++;
    }
  }
  List<String> out = new ArrayList<>();
  for (String word : words) {
    if (found.contains(word)) out.add(word);
  }
  return out;
}

# most-shared-start
class Letter {
  int count = 0;
  Map<Character, Letter> next = new HashMap<>();
}

public String mostSharedStart(String[] names) {
  Letter top = new Letter();
  int most = 0;
  for (String name : names) {
    Letter box = top;
    for (char letter : name.toCharArray()) {
      box = box.next.computeIfAbsent(letter, fresh -> new Letter());
      box.count++;
      most = Math.max(most, box.count);
    }
  }
  String best = "";
  for (String name : names) {
    Letter box = top;
    int length = 0;
    while (length < name.length() && box.next.get(name.charAt(length)).count == most) {
      box = box.next.get(name.charAt(length));
      length++;
    }
    String start = name.substring(0, length);
    boolean earlier = length == best.length() && start.compareTo(best) < 0;
    if (length > best.length() || earlier) best = start;
  }
  return best;
}

# short-peg-labels
class Letter {
  int count = 0;
  Map<Character, Letter> next = new HashMap<>();
}

public List<String> pegLabels(String[] names) {
  Letter top = new Letter();
  for (String name : names) {
    Letter box = top;
    for (char letter : name.toCharArray()) {
      box = box.next.computeIfAbsent(letter, fresh -> new Letter());
      box.count++;
    }
  }
  List<String> labels = new ArrayList<>();
  for (String name : names) {
    Letter box = top.next.get(name.charAt(0));
    int length = 1;
    while (box.count > 1) {
      box = box.next.get(name.charAt(length));
      length++;
    }
    labels.add(name.substring(0, length));
  }
  return labels;
}

# words-made-of-words
class Letter {
  boolean ends = false;
  Map<Character, Letter> next = new HashMap<>();
}

private boolean isMade(String word, Letter top) {
  boolean[] reached = new boolean[word.length() + 1];
  reached[0] = true;
  for (int start = 0; start < word.length(); start++) {
    if (!reached[start]) continue;
    Letter box = top;
    int end = start;
    while (end < word.length() && box.next.containsKey(word.charAt(end))) {
      box = box.next.get(word.charAt(end));
      end++;
      boolean itself = start == 0 && end == word.length();
      if (box.ends && !itself) reached[end] = true;
    }
  }
  return reached[word.length()];
}

public List<String> madeOfWords(String[] words) {
  Letter top = new Letter();
  for (String word : words) {
    Letter box = top;
    for (char letter : word.toCharArray()) {
      box = box.next.computeIfAbsent(letter, fresh -> new Letter());
    }
    box.ends = true;
  }
  List<String> out = new ArrayList<>();
  for (String word : words) {
    if (isMade(word, top)) out.add(word);
  }
  return out;
}

# repair-desk
+Op

private void swap(List<Integer> heap, int i, int j) {
  int kept = heap.get(i);
  heap.set(i, heap.get(j));
  heap.set(j, kept);
}

private void sink(List<Integer> heap, int i) {
  while (true) {
    int least = i;
    for (int down = 2 * i + 1; down <= 2 * i + 2; down++) {
      if (down < heap.size() && heap.get(down) < heap.get(least)) least = down;
    }
    if (least == i) return;
    swap(heap, i, least);
    i = least;
  }
}

private void add(List<Integer> heap, int job) {
  heap.add(job);
  int i = heap.size() - 1;
  while (i > 0) {
    int up = (i - 1) / 2;
    if (heap.get(up) <= heap.get(i)) return;
    swap(heap, up, i);
    i = up;
  }
}

private int take(List<Integer> heap) {
  int lowest = heap.get(0), last = heap.remove(heap.size() - 1);
  if (!heap.isEmpty()) {
    heap.set(0, last);
    sink(heap, 0);
  }
  return lowest;
}

public List<Integer> repairDesk(int[] jobs, List<Op> calls) {
  List<Integer> heap = new ArrayList<>(), out = new ArrayList<>();
  for (int job : jobs) heap.add(job);
  for (int i = heap.size() / 2 - 1; i >= 0; i--) sink(heap, i);
  for (Op call : calls) {
    if (call.name().equals("add")) add(heap, call.values()[0]);
    else if (heap.isEmpty()) out.add(-1);
    else if (call.name().equals("look")) out.add(heap.get(0));
    else out.add(take(heap));
  }
  return out;
}

# nearly-in-order
public List<Integer> fixOrder(int[] times, int places) {
  PriorityQueue<Integer> holding = new PriorityQueue<>();
  List<Integer> out = new ArrayList<>();
  for (int time : times) {
    holding.offer(time);
    if (holding.size() > places) out.add(holding.poll());
  }
  while (!holding.isEmpty()) out.add(holding.poll());
  return out;
}
`;
export const cpp = String.raw`
# leaving-the-club
+Node

Node* leaveClub(Node* root, int leaving) {
  if (root == nullptr) return nullptr;
  if (leaving < root->value) {
    root->left = leaveClub(root->left, leaving);
    return root;
  }
  if (leaving > root->value) {
    root->right = leaveClub(root->right, leaving);
    return root;
  }
  if (root->left == nullptr) return root->right;
  if (root->right == nullptr) return root->left;
  Node* next = root->right;
  while (next->left != nullptr) next = next->left;
  root->value = next->value;
  root->right = leaveClub(root->right, next->value);
  return root;
}

# short-price-tree
+Node

Node* build(const vector<int>& prices, int first, int last) {
  if (first > last) return nullptr;
  int middle = (first + last) / 2;
  Node* left = build(prices, first, middle - 1);
  Node* right = build(prices, middle + 1, last);
  return new Node{prices[middle], left, right};
}

Node* shortTree(const vector<int>& prices) {
  int size = prices.size();
  return build(prices, 0, size - 1);
}

# quiz-third-place
+Node

int scoreAt(Node* root, int place) {
  stack<Node*> waiting;
  Node* node = root;
  int seen = 0;
  while (true) {
    while (node != nullptr) {
      waiting.push(node);
      node = node->right;
    }
    node = waiting.top();
    waiting.pop();
    seen++;
    if (seen == place) return node->value;
    node = node->left;
  }
}

# tree-from-its-list
+Node

Node* build(const vector<int>& values, int& at, int limit) {
  if (at == values.size() || values[at] > limit) return nullptr;
  Node* node = new Node{values[at]};
  at++;
  node->left = build(values, at, node->value);
  node->right = build(values, at, limit);
  return node;
}

Node* putBack(const vector<int>& values) {
  int at = 0;
  return build(values, at, INT_MAX);
}

# grow-the-same-tree
vector<int> smaller(const vector<int>& list, int top) {
  vector<int> out;
  for (int one : list) {
    if (one < top) out.push_back(one);
  }
  return out;
}

vector<int> bigger(const vector<int>& list, int top) {
  vector<int> out;
  for (int one : list) {
    if (one > top) out.push_back(one);
  }
  return out;
}

bool growTheSame(const vector<int>& first, const vector<int>& second) {
  if (first.size() != second.size()) return false;
  if (first.empty()) return true;
  int top = first[0];
  if (second[0] != top) return false;
  if (!growTheSame(smaller(first, top), smaller(second, top))) return false;
  return growTheSame(bigger(first, top), bigger(second, top));
}

# pass-on-the-way-down
+Node

Node* towards(Node* node, int value) {
  return value < node->value ? node->left : node->right;
}

bool passOnTheWay(Node* root, int oneEnd, int middle, int otherEnd) {
  Node* node = root;
  bool passed = false;
  int wanted = 0;
  while (node->value != middle) {
    if (node->value == oneEnd || node->value == otherEnd) {
      passed = true;
      wanted = node->value == oneEnd ? otherEnd : oneEnd;
    }
    node = towards(node, middle);
  }
  if (!passed) return false;
  while (node != nullptr && node->value != wanted) node = towards(node, wanted);
  return node != nullptr;
}

# swapped-badges
+Node

Node* swapBack(Node* root) {
  stack<Node*> waiting;
  Node* node = root;
  Node* before = nullptr;
  Node* tooBig = nullptr;
  Node* tooSmall = nullptr;
  while (node != nullptr || !waiting.empty()) {
    while (node != nullptr) {
      waiting.push(node);
      node = node->left;
    }
    node = waiting.top();
    waiting.pop();
    if (before != nullptr && before->value > node->value) {
      if (tooBig == nullptr) tooBig = before;
      tooSmall = node;
    }
    before = node;
    node = node->right;
  }
  swap(tooBig->value, tooSmall->value);
  return root;
}

# best-tidy-part
+Node

struct Part {
  int lowest, highest, total;
};

// Hands back nothing for a part that isn’t tidy.
optional<Part> look(Node* node, int& best) {
  if (node == nullptr) return Part{INT_MAX, INT_MIN, 0};
  optional<Part> onLeft = look(node->left, best), onRight = look(node->right, best);
  if (!onLeft || !onRight) return nullopt;
  Part left = *onLeft, right = *onRight;
  if (node->value <= left.highest || node->value >= right.lowest) return nullopt;
  int total = left.total + node->value + right.total;
  best = max(best, total);
  return Part{min(left.lowest, node->value), max(right.highest, node->value), total};
}

int bestTidyPart(Node* root) {
  int best = INT_MIN;
  look(root, best);
  return best;
}

# smaller-tickets-behind
vector<int> smallerBehind(const vector<int>& tickets) {
  int n = tickets.size();
  // Each place in this list is a box in a tree, and the middle one’s the top.
  vector<int> inOrder = tickets;
  sort(inOrder.begin(), inOrder.end());
  vector<int> wentLeft(n, 0), stopped(n, 0), out(n, 0);
  for (int i = n - 1; i >= 0; i--) {
    int low = 0, high = n - 1;
    while (low <= high) {
      int box = (low + high) / 2;
      if (tickets[i] < inOrder[box]) {
        wentLeft[box]++;
        high = box - 1;
      } else if (tickets[i] > inOrder[box]) {
        out[i] += wentLeft[box] + stopped[box];
        low = box + 1;
      } else {
        out[i] += wentLeft[box];
        stopped[box]++;
        break;
      }
    }
  }
  return out;
}

# what-the-parrot-said
struct Letter {
  unordered_map<char, Letter*> next;
};

bool isIn(Letter* top, const string& bit) {
  Letter* box = top;
  for (char letter : bit) {
    if (!box->next.count(letter)) return false;
    box = box->next[letter];
  }
  return true;
}

vector<bool> didItSay(const string& squawk, const vector<string>& bits) {
  Letter* top = new Letter();
  for (int start = 0; start < squawk.size(); start++) {
    Letter* box = top;
    for (int i = start; i < squawk.size(); i++) {
      if (!box->next.count(squawk[i])) box->next[squawk[i]] = new Letter();
      box = box->next[squawk[i]];
    }
  }
  vector<bool> out;
  for (const string& bit : bits) out.push_back(isIn(top, bit));
  return out;
}

# words-hiding-in-a-line
struct Letter {
  string word = "";
  unordered_map<char, Letter*> next;
};

vector<string> hidingWords(const string& line, const vector<string>& words) {
  Letter* top = new Letter();
  for (const string& word : words) {
    Letter* box = top;
    for (char letter : word) {
      if (!box->next.count(letter)) box->next[letter] = new Letter();
      box = box->next[letter];
    }
    box->word = word;
  }
  unordered_set<string> found;
  for (int start = 0; start < line.size(); start++) {
    Letter* box = top;
    int i = start;
    while (i < line.size() && box->next.count(line[i])) {
      box = box->next[line[i]];
      if (!box->word.empty()) found.insert(box->word);
      i++;
    }
  }
  vector<string> out;
  for (const string& word : words) {
    if (found.count(word)) out.push_back(word);
  }
  return out;
}

# most-shared-start
struct Letter {
  int count = 0;
  unordered_map<char, Letter*> next;
};

string mostSharedStart(const vector<string>& names) {
  Letter* top = new Letter();
  int most = 0;
  for (const string& name : names) {
    Letter* box = top;
    for (char letter : name) {
      if (!box->next.count(letter)) box->next[letter] = new Letter();
      box = box->next[letter];
      box->count++;
      most = max(most, box->count);
    }
  }
  string best = "";
  for (const string& name : names) {
    Letter* box = top;
    int length = 0;
    while (length < name.size() && box->next[name[length]]->count == most) {
      box = box->next[name[length]];
      length++;
    }
    string start = name.substr(0, length);
    bool earlier = length == best.size() && start < best;
    if (length > best.size() || earlier) best = start;
  }
  return best;
}

# short-peg-labels
struct Letter {
  int count = 0;
  unordered_map<char, Letter*> next;
};

vector<string> pegLabels(const vector<string>& names) {
  Letter* top = new Letter();
  for (const string& name : names) {
    Letter* box = top;
    for (char letter : name) {
      if (!box->next.count(letter)) box->next[letter] = new Letter();
      box = box->next[letter];
      box->count++;
    }
  }
  vector<string> labels;
  for (const string& name : names) {
    Letter* box = top->next[name[0]];
    int length = 1;
    while (box->count > 1) {
      box = box->next[name[length]];
      length++;
    }
    labels.push_back(name.substr(0, length));
  }
  return labels;
}

# words-made-of-words
struct Letter {
  bool ends = false;
  unordered_map<char, Letter*> next;
};

bool isMade(const string& word, Letter* top) {
  int size = word.size();
  vector<bool> reached(size + 1, false);
  reached[0] = true;
  for (int start = 0; start < size; start++) {
    if (!reached[start]) continue;
    Letter* box = top;
    int end = start;
    while (end < size && box->next.count(word[end])) {
      box = box->next[word[end]];
      end++;
      bool itself = start == 0 && end == size;
      if (box->ends && !itself) reached[end] = true;
    }
  }
  return reached[size];
}

vector<string> madeOfWords(const vector<string>& words) {
  Letter* top = new Letter();
  for (const string& word : words) {
    Letter* box = top;
    for (char letter : word) {
      if (!box->next.count(letter)) box->next[letter] = new Letter();
      box = box->next[letter];
    }
    box->ends = true;
  }
  vector<string> out;
  for (const string& word : words) {
    if (isMade(word, top)) out.push_back(word);
  }
  return out;
}

# repair-desk
+Op

void sink(vector<int>& heap, int i) {
  while (true) {
    int least = i;
    for (int down = 2 * i + 1; down <= 2 * i + 2; down++) {
      if (down < heap.size() && heap[down] < heap[least]) least = down;
    }
    if (least == i) return;
    swap(heap[i], heap[least]);
    i = least;
  }
}

void add(vector<int>& heap, int job) {
  heap.push_back(job);
  int i = heap.size() - 1;
  while (i > 0) {
    int up = (i - 1) / 2;
    if (heap[up] <= heap[i]) return;
    swap(heap[up], heap[i]);
    i = up;
  }
}

int take(vector<int>& heap) {
  int lowest = heap[0], last = heap.back();
  heap.pop_back();
  if (!heap.empty()) {
    heap[0] = last;
    sink(heap, 0);
  }
  return lowest;
}

vector<int> repairDesk(const vector<int>& jobs, const vector<Op>& calls) {
  vector<int> heap = jobs, out;
  int size = heap.size();
  for (int i = size / 2 - 1; i >= 0; i--) sink(heap, i);
  for (const Op& call : calls) {
    if (call.name == "add") add(heap, call.values[0]);
    else if (heap.empty()) out.push_back(-1);
    else if (call.name == "look") out.push_back(heap[0]);
    else out.push_back(take(heap));
  }
  return out;
}

# nearly-in-order
vector<int> fixOrder(const vector<int>& times, int places) {
  priority_queue<int, vector<int>, greater<int>> holding;
  vector<int> out;
  for (int time : times) {
    holding.push(time);
    if (holding.size() > places) {
      out.push_back(holding.top());
      holding.pop();
    }
  }
  while (!holding.empty()) {
    out.push_back(holding.top());
    holding.pop();
  }
  return out;
}
`;
export const go = String.raw`
# leaving-the-club
+Node

func leaveClub(root *Node, leaving int) *Node {
	if root == nil {
		return nil
	}
	if leaving < root.value {
		root.left = leaveClub(root.left, leaving)
		return root
	}
	if leaving > root.value {
		root.right = leaveClub(root.right, leaving)
		return root
	}
	if root.left == nil {
		return root.right
	}
	if root.right == nil {
		return root.left
	}
	next := root.right
	for next.left != nil {
		next = next.left
	}
	root.value = next.value
	root.right = leaveClub(root.right, next.value)
	return root
}

# short-price-tree
+Node

func build(prices []int, first, last int) *Node {
	if first > last {
		return nil
	}
	middle := (first + last) / 2
	return &Node{
		value: prices[middle],
		left:  build(prices, first, middle-1),
		right: build(prices, middle+1, last),
	}
}

func shortTree(prices []int) *Node {
	return build(prices, 0, len(prices)-1)
}

# quiz-third-place
+Node

func scoreAt(root *Node, place int) int {
	waiting := []*Node{}
	node, seen := root, 0
	for {
		for node != nil {
			waiting = append(waiting, node)
			node = node.right
		}
		node = waiting[len(waiting)-1]
		waiting = waiting[:len(waiting)-1]
		seen++
		if seen == place {
			return node.value
		}
		node = node.left
	}
}

# tree-from-its-list
+Node

func putBack(values []int) *Node {
	at := 0
	var build func(limit int) *Node
	build = func(limit int) *Node {
		if at == len(values) || values[at] > limit {
			return nil
		}
		node := &Node{value: values[at]}
		at++
		node.left = build(node.value)
		node.right = build(limit)
		return node
	}
	return build(math.MaxInt)
}

# grow-the-same-tree
func sides(list []int, top int) ([]int, []int) {
	smaller, bigger := []int{}, []int{}
	for _, one := range list {
		if one < top {
			smaller = append(smaller, one)
		} else if one > top {
			bigger = append(bigger, one)
		}
	}
	return smaller, bigger
}

func growTheSame(first, second []int) bool {
	if len(first) != len(second) {
		return false
	}
	if len(first) == 0 {
		return true
	}
	top := first[0]
	if second[0] != top {
		return false
	}
	smallerFirst, biggerFirst := sides(first, top)
	smallerSecond, biggerSecond := sides(second, top)
	if !growTheSame(smallerFirst, smallerSecond) {
		return false
	}
	return growTheSame(biggerFirst, biggerSecond)
}

# pass-on-the-way-down
+Node

func towards(node *Node, value int) *Node {
	if value < node.value {
		return node.left
	}
	return node.right
}

func passOnTheWay(root *Node, oneEnd, middle, otherEnd int) bool {
	node, passed, wanted := root, false, 0
	for node.value != middle {
		if node.value == oneEnd {
			passed, wanted = true, otherEnd
		} else if node.value == otherEnd {
			passed, wanted = true, oneEnd
		}
		node = towards(node, middle)
	}
	if !passed {
		return false
	}
	for node != nil && node.value != wanted {
		node = towards(node, wanted)
	}
	return node != nil
}

# swapped-badges
+Node

func swapBack(root *Node) *Node {
	waiting := []*Node{}
	node := root
	var before, tooBig, tooSmall *Node
	for node != nil || len(waiting) > 0 {
		for node != nil {
			waiting = append(waiting, node)
			node = node.left
		}
		node = waiting[len(waiting)-1]
		waiting = waiting[:len(waiting)-1]
		if before != nil && before.value > node.value {
			if tooBig == nil {
				tooBig = before
			}
			tooSmall = node
		}
		before = node
		node = node.right
	}
	tooBig.value, tooSmall.value = tooSmall.value, tooBig.value
	return root
}

# best-tidy-part
+Node

type Part struct{ lowest, highest, total int }

func bestTidyPart(root *Node) int {
	best := math.MinInt
	// Hands back nil for a part that isn’t tidy.
	var look func(node *Node) *Part
	look = func(node *Node) *Part {
		if node == nil {
			return &Part{math.MaxInt, math.MinInt, 0}
		}
		left, right := look(node.left), look(node.right)
		if left == nil || right == nil {
			return nil
		}
		if node.value <= left.highest || node.value >= right.lowest {
			return nil
		}
		total := left.total + node.value + right.total
		best = max(best, total)
		return &Part{min(left.lowest, node.value), max(right.highest, node.value), total}
	}
	look(root)
	return best
}

# smaller-tickets-behind
func smallerBehind(tickets []int) []int {
	n := len(tickets)
	// Each place in this list is a box in a tree, and the middle one’s the top.
	inOrder := slices.Clone(tickets)
	sort.Ints(inOrder)
	wentLeft, stopped, out := make([]int, n), make([]int, n), make([]int, n)
	for i := n - 1; i >= 0; i-- {
		low, high := 0, n-1
		for low <= high {
			box := (low + high) / 2
			if tickets[i] < inOrder[box] {
				wentLeft[box]++
				high = box - 1
			} else if tickets[i] > inOrder[box] {
				out[i] += wentLeft[box] + stopped[box]
				low = box + 1
			} else {
				out[i] += wentLeft[box]
				stopped[box]++
				break
			}
		}
	}
	return out
}

# what-the-parrot-said
type Letter struct {
	next map[byte]*Letter
}

func newLetter() *Letter {
	return &Letter{next: map[byte]*Letter{}}
}

func isIn(top *Letter, bit string) bool {
	box := top
	for i := 0; i < len(bit); i++ {
		box = box.next[bit[i]]
		if box == nil {
			return false
		}
	}
	return true
}

func didItSay(squawk string, bits []string) []bool {
	top := newLetter()
	for start := 0; start < len(squawk); start++ {
		box := top
		for i := start; i < len(squawk); i++ {
			if box.next[squawk[i]] == nil {
				box.next[squawk[i]] = newLetter()
			}
			box = box.next[squawk[i]]
		}
	}
	out := []bool{}
	for _, bit := range bits {
		out = append(out, isIn(top, bit))
	}
	return out
}

# words-hiding-in-a-line
type Letter struct {
	word string
	next map[byte]*Letter
}

func newLetter() *Letter {
	return &Letter{next: map[byte]*Letter{}}
}

func hidingWords(line string, words []string) []string {
	top := newLetter()
	for _, word := range words {
		box := top
		for i := 0; i < len(word); i++ {
			if box.next[word[i]] == nil {
				box.next[word[i]] = newLetter()
			}
			box = box.next[word[i]]
		}
		box.word = word
	}
	found := map[string]bool{}
	for start := 0; start < len(line); start++ {
		box, i := top, start
		for i < len(line) && box.next[line[i]] != nil {
			box = box.next[line[i]]
			if box.word != "" {
				found[box.word] = true
			}
			i++
		}
	}
	out := []string{}
	for _, word := range words {
		if found[word] {
			out = append(out, word)
		}
	}
	return out
}

# most-shared-start
type Letter struct {
	count int
	next  map[byte]*Letter
}

func newLetter() *Letter {
	return &Letter{next: map[byte]*Letter{}}
}

func mostSharedStart(names []string) string {
	top := newLetter()
	most := 0
	for _, name := range names {
		box := top
		for i := 0; i < len(name); i++ {
			if box.next[name[i]] == nil {
				box.next[name[i]] = newLetter()
			}
			box = box.next[name[i]]
			box.count++
			most = max(most, box.count)
		}
	}
	best := ""
	for _, name := range names {
		box, length := top, 0
		for length < len(name) && box.next[name[length]].count == most {
			box = box.next[name[length]]
			length++
		}
		start := name[:length]
		earlier := length == len(best) && start < best
		if length > len(best) || earlier {
			best = start
		}
	}
	return best
}

# short-peg-labels
type Letter struct {
	count int
	next  map[byte]*Letter
}

func newLetter() *Letter {
	return &Letter{next: map[byte]*Letter{}}
}

func pegLabels(names []string) []string {
	top := newLetter()
	for _, name := range names {
		box := top
		for i := 0; i < len(name); i++ {
			if box.next[name[i]] == nil {
				box.next[name[i]] = newLetter()
			}
			box = box.next[name[i]]
			box.count++
		}
	}
	labels := []string{}
	for _, name := range names {
		box, length := top.next[name[0]], 1
		for box.count > 1 {
			box = box.next[name[length]]
			length++
		}
		labels = append(labels, name[:length])
	}
	return labels
}

# words-made-of-words
type Letter struct {
	ends bool
	next map[byte]*Letter
}

func newLetter() *Letter {
	return &Letter{next: map[byte]*Letter{}}
}

func isMade(word string, top *Letter) bool {
	reached := make([]bool, len(word)+1)
	reached[0] = true
	for start := 0; start < len(word); start++ {
		if !reached[start] {
			continue
		}
		box, end := top, start
		for end < len(word) && box.next[word[end]] != nil {
			box = box.next[word[end]]
			end++
			itself := start == 0 && end == len(word)
			if box.ends && !itself {
				reached[end] = true
			}
		}
	}
	return reached[len(word)]
}

func madeOfWords(words []string) []string {
	top := newLetter()
	for _, word := range words {
		box := top
		for i := 0; i < len(word); i++ {
			if box.next[word[i]] == nil {
				box.next[word[i]] = newLetter()
			}
			box = box.next[word[i]]
		}
		box.ends = true
	}
	out := []string{}
	for _, word := range words {
		if isMade(word, top) {
			out = append(out, word)
		}
	}
	return out
}

# repair-desk
+Op

func sink(waiting []int, i int) {
	for {
		least := i
		for down := 2*i + 1; down <= 2*i+2; down++ {
			if down < len(waiting) && waiting[down] < waiting[least] {
				least = down
			}
		}
		if least == i {
			return
		}
		waiting[i], waiting[least] = waiting[least], waiting[i]
		i = least
	}
}

func rise(waiting []int) {
	i := len(waiting) - 1
	for i > 0 {
		up := (i - 1) / 2
		if waiting[up] <= waiting[i] {
			return
		}
		waiting[up], waiting[i] = waiting[i], waiting[up]
		i = up
	}
}

func repairDesk(jobs []int, calls []Op) []int {
	waiting := slices.Clone(jobs)
	for i := len(waiting)/2 - 1; i >= 0; i-- {
		sink(waiting, i)
	}
	out := []int{}
	for _, call := range calls {
		if call.name == "add" {
			waiting = append(waiting, call.values[0])
			rise(waiting)
		} else if len(waiting) == 0 {
			out = append(out, -1)
		} else {
			out = append(out, waiting[0])
			if call.name == "take" {
				last := len(waiting) - 1
				waiting[0] = waiting[last]
				waiting = waiting[:last]
				sink(waiting, 0)
			}
		}
	}
	return out
}

# nearly-in-order
type Smallest []int

func (h Smallest) Len() int           { return len(h) }
func (h Smallest) Less(i, j int) bool { return h[i] < h[j] }
func (h Smallest) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *Smallest) Push(value any)    { *h = append(*h, value.(int)) }
func (h *Smallest) Pop() any {
	last := (*h)[len(*h)-1]
	*h = (*h)[:len(*h)-1]
	return last
}

func fixOrder(times []int, places int) []int {
	holding := &Smallest{}
	out := []int{}
	for _, time := range times {
		heap.Push(holding, time)
		if holding.Len() > places {
			out = append(out, heap.Pop(holding).(int))
		}
	}
	for holding.Len() > 0 {
		out = append(out, heap.Pop(holding).(int))
	}
	return out
}
`;
