export const typescript = String.raw`
# one-of-each
type Node = { value: number; next: Node | null };

function oneOfEach(first: Node | null): Node | null {
  let here = first;
  while (here !== null && here.next !== null) {
    if (here.next.value === here.value) here.next = here.next.next;
    else here = here.next;
  }
  return first;
}

# running-order
+Op

type Box = { act: number; ahead: Box | null; behind: Box | null };

function unhook(box: Box): void {
  box.ahead!.behind = box.behind;
  box.behind!.ahead = box.ahead;
}

function hookBefore(box: Box, place: Box): void {
  box.ahead = place.ahead;
  box.behind = place;
  place.ahead!.behind = box;
  place.ahead = box;
}

function runningOrder(calls: Op[]): number[] {
  const front: Box = { act: 0, ahead: null, behind: null };
  const back: Box = { act: 0, ahead: front, behind: null };
  front.behind = back;
  const boxes = new Map<number, Box>();
  for (const [name, act, other] of calls) {
    if (boxes.has(act)) unhook(boxes.get(act)!);
    if (name === "out") {
      boxes.delete(act);
      continue;
    }
    if (!boxes.has(act)) boxes.set(act, { act, ahead: null, behind: null });
    const box = boxes.get(act)!;
    if (name === "first") hookBefore(box, front.behind!);
    else if (name === "last") hookBefore(box, back);
    else hookBefore(box, boxes.get(other)!);
  }
  const out: number[] = [];
  for (let box = front.behind!; box !== back; box = box.behind!) out.push(box.act);
  return out;
}

# add-digit-chains
type Node = { value: number; next: Node | null };

function addChains(first: Node | null, second: Node | null): Node | null {
  const start: Node = { value: 0, next: null };
  let last = start, carry = 0;
  while (first !== null || second !== null || carry > 0) {
    let sum = carry;
    if (first !== null) {
      sum += first.value;
      first = first.next;
    }
    if (second !== null) {
      sum += second.value;
      second = second.next;
    }
    last.next = { value: sum % 10, next: null };
    last = last.next;
    carry = Math.floor(sum / 10);
  }
  return start.next;
}

# two-stories-one-ending
function firstSharedPage(nextPage: number[], first: number, second: number): number {
  let one = first, two = second;
  while (one !== two) {
    one = one === -1 ? second : nextPage[one];
    two = two === -1 ? first : nextPage[two];
  }
  return one;
}

# join-two-queues
type Node = { value: number; next: Node | null };

function joinQueues(first: Node | null, second: Node | null): Node | null {
  const start: Node = { value: 0, next: null };
  let last = start;
  while (first !== null && second !== null) {
    if (first.value <= second.value) {
      last.next = first;
      first = first.next;
    } else {
      last.next = second;
      second = second.next;
    }
    last = last.next;
  }
  last.next = first !== null ? first : second;
  return start.next;
}

# shift-the-rota
type Node = { value: number; next: Node | null };

function shiftRota(first: Node | null, places: number): Node | null {
  if (first === null) return null;
  let last = first, size = 1;
  while (last.next !== null) {
    last = last.next;
    size++;
  }
  const shift = ((places % size) + size) % size;
  last.next = first;
  let end = first;
  for (let i = 1; i < size - shift; i++) end = end.next!;
  const start = end.next;
  end.next = null;
  return start;
}

# light-right-heavy
type Node = { value: number; next: Node | null };

function groupLoaves(first: Node | null, target: number): Node | null {
  const light: Node = { value: 0, next: null };
  const right: Node = { value: 0, next: null };
  const heavy: Node = { value: 0, next: null };
  let lightEnd = light, rightEnd = right, heavyEnd = heavy;
  for (let box = first; box !== null; box = box.next) {
    if (box.value < target) {
      lightEnd.next = box;
      lightEnd = box;
    } else if (box.value === target) {
      rightEnd.next = box;
      rightEnd = box;
    } else {
      heavyEnd.next = box;
      heavyEnd = box;
    }
  }
  heavyEnd.next = null;
  rightEnd.next = heavy.next;
  lightEnd.next = right.next;
  return light.next;
}

# same-from-either-end
type Node = { value: number; next: Node | null };

function turnRound(first: Node | null): Node | null {
  let before: Node | null = null, here = first;
  while (here !== null) {
    const after: Node | null = here.next;
    here.next = before;
    before = here;
    here = after;
  }
  return before;
}

function sameBothWays(first: Node | null): boolean {
  let slow = first, fast = first;
  while (fast !== null && fast.next !== null) {
    slow = slow!.next;
    fast = fast.next.next;
  }
  const last = turnRound(slow);
  let left = first, right = last, same = true;
  while (right !== null) {
    if (left!.value !== right.value) same = false;
    left = left!.next;
    right = right.next;
  }
  turnRound(last);
  return same;
}

# lace-from-both-ends
type Node = { value: number; next: Node | null };

function turnRound(first: Node | null): Node | null {
  let before: Node | null = null, here = first;
  while (here !== null) {
    const after: Node | null = here.next;
    here.next = before;
    before = here;
    here = after;
  }
  return before;
}

function laceChain(first: Node | null): Node | null {
  if (first === null) return null;
  let slow = first, fast = first;
  while (fast.next !== null && fast.next.next !== null) {
    slow = slow.next!;
    fast = fast.next.next;
  }
  let front: Node | null = first, back = turnRound(slow.next);
  slow.next = null;
  while (back !== null) {
    const nextFront: Node | null = front!.next, nextBack: Node | null = back.next;
    front!.next = back;
    back.next = nextFront;
    front = nextFront;
    back = nextBack;
  }
  return first;
}

# swap-with-your-neighbour
type Node = { value: number; next: Node | null };

function swapNeighbours(first: Node | null): Node | null {
  const start: Node = { value: 0, next: first };
  let before = start;
  while (before.next !== null && before.next.next !== null) {
    const one: Node = before.next, two: Node = before.next.next;
    one.next = two.next;
    two.next = one;
    before.next = two;
    before = one;
  }
  return start.next;
}

# who-sees-the-sea
function whoSeesTheSea(heights: number[], side: string): number[] {
  const out: number[] = [], step = side === "left" ? 1 : -1;
  let at = side === "left" ? 0 : heights.length - 1;
  let tallest = 0;
  while (at >= 0 && at < heights.length) {
    if (heights[at] > tallest) {
      out.push(at);
      tallest = heights[at];
    }
    at += step;
  }
  return side === "left" ? out : out.reverse();
}

# number-candles
function biggestLeft(digits: string, cuts: number): string {
  const kept: string[] = [];
  let left = cuts;
  for (const digit of digits) {
    while (left > 0 && kept.length > 0 && kept.at(-1)! < digit) {
      kept.pop();
      left--;
    }
    kept.push(digit);
  }
  return kept.slice(0, kept.length - left).join("");
}

# plates-in-order
function slipIn(pile: number[], plate: number): void {
  if (pile.length === 0 || pile.at(-1)! >= plate) {
    pile.push(plate);
    return;
  }
  const top = pile.pop()!;
  slipIn(pile, plate);
  pile.push(top);
}

function settle(pile: number[]): void {
  if (pile.length === 0) return;
  const top = pile.pop()!;
  settle(pile);
  slipIn(pile, top);
}

function orderPlates(plates: number[]): number[] {
  const pile = [...plates];
  settle(pile);
  return pile;
}

# goats-on-a-bridge
function goatsLeft(goats: number[]): number[] {
  const bridge: number[] = [];
  for (const goat of goats) {
    let stays = true;
    while (stays && goat < 0 && bridge.length > 0 && bridge.at(-1)! > 0) {
      const other = bridge.at(-1)!;
      if (other <= -goat) bridge.pop();
      if (other >= -goat) stays = false;
    }
    if (stays) bridge.push(goat);
  }
  return bridge;
}

# tidy-folder-path
function tidyPath(path: string): string {
  const fromTop = path.startsWith("/"), names: string[] = [];
  for (const piece of path.split("/")) {
    if (piece === "" || piece === ".") continue;
    if (piece !== "..") names.push(piece);
    else if (names.length > 0 && names.at(-1) !== "..") names.pop();
    else if (!fromTop) names.push("..");
  }
  const tidy = names.join("/");
  if (fromTop) return "/" + tidy;
  return tidy === "" ? "." : tidy;
}

# biggest-clear-plot
function biggestUnder(heights: number[]): number {
  const waiting: number[] = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const height = i === heights.length ? 0 : heights[i];
    while (waiting.length > 0 && heights[waiting.at(-1)!] >= height) {
      const tall = heights[waiting.pop()!];
      const left = waiting.length > 0 ? waiting.at(-1)! : -1;
      best = Math.max(best, tall * (i - left - 1));
    }
    waiting.push(i);
  }
  return best;
}

function biggestPlot(land: number[][]): number {
  if (land.length === 0) return 0;
  const heights = new Array<number>(land[0].length).fill(0);
  let best = 0;
  for (const row of land) {
    for (let i = 0; i < row.length; i++) {
      heights[i] = row[i] === 0 ? heights[i] + 1 : 0;
    }
    best = Math.max(best, biggestUnder(heights));
  }
  return best;
}
`;
export const java = String.raw`
# one-of-each
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

public Node oneOfEach(Node first) {
  Node here = first;
  while (here != null && here.next != null) {
    if (here.next.value == here.value) here.next = here.next.next;
    else here = here.next;
  }
  return first;
}

# running-order
+Op

class Box {
  int act;
  Box ahead, behind;

  Box(int act) {
    this.act = act;
  }
}

private void unhook(Box box) {
  box.ahead.behind = box.behind;
  box.behind.ahead = box.ahead;
}

private void hookBefore(Box box, Box place) {
  box.ahead = place.ahead;
  box.behind = place;
  place.ahead.behind = box;
  place.ahead = box;
}

public List<Integer> runningOrder(List<Op> calls) {
  Box front = new Box(0), back = new Box(0);
  front.behind = back;
  back.ahead = front;
  Map<Integer, Box> boxes = new HashMap<>();
  for (Op call : calls) {
    int act = call.values()[0];
    if (boxes.containsKey(act)) unhook(boxes.get(act));
    if (call.name().equals("out")) {
      boxes.remove(act);
      continue;
    }
    if (!boxes.containsKey(act)) boxes.put(act, new Box(act));
    Box box = boxes.get(act);
    if (call.name().equals("first")) hookBefore(box, front.behind);
    else if (call.name().equals("last")) hookBefore(box, back);
    else hookBefore(box, boxes.get(call.values()[1]));
  }
  List<Integer> out = new ArrayList<>();
  for (Box box = front.behind; box != back; box = box.behind) out.add(box.act);
  return out;
}

# add-digit-chains
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

public Node addChains(Node first, Node second) {
  Node start = new Node(0, null);
  Node last = start;
  int carry = 0;
  while (first != null || second != null || carry > 0) {
    int sum = carry;
    if (first != null) {
      sum += first.value;
      first = first.next;
    }
    if (second != null) {
      sum += second.value;
      second = second.next;
    }
    last.next = new Node(sum % 10, null);
    last = last.next;
    carry = sum / 10;
  }
  return start.next;
}

# two-stories-one-ending
public int firstSharedPage(int[] nextPage, int first, int second) {
  int one = first, two = second;
  while (one != two) {
    one = one == -1 ? second : nextPage[one];
    two = two == -1 ? first : nextPage[two];
  }
  return one;
}

# join-two-queues
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

public Node joinQueues(Node first, Node second) {
  Node start = new Node(0, null);
  Node last = start;
  while (first != null && second != null) {
    if (first.value <= second.value) {
      last.next = first;
      first = first.next;
    } else {
      last.next = second;
      second = second.next;
    }
    last = last.next;
  }
  last.next = first != null ? first : second;
  return start.next;
}

# shift-the-rota
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

public Node shiftRota(Node first, int places) {
  if (first == null) return null;
  Node last = first;
  int size = 1;
  while (last.next != null) {
    last = last.next;
    size++;
  }
  int shift = ((places % size) + size) % size;
  last.next = first;
  Node end = first;
  for (int i = 1; i < size - shift; i++) end = end.next;
  Node start = end.next;
  end.next = null;
  return start;
}

# light-right-heavy
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

public Node groupLoaves(Node first, int target) {
  Node light = new Node(0, null), right = new Node(0, null), heavy = new Node(0, null);
  Node lightEnd = light, rightEnd = right, heavyEnd = heavy;
  for (Node box = first; box != null; box = box.next) {
    if (box.value < target) {
      lightEnd.next = box;
      lightEnd = box;
    } else if (box.value == target) {
      rightEnd.next = box;
      rightEnd = box;
    } else {
      heavyEnd.next = box;
      heavyEnd = box;
    }
  }
  heavyEnd.next = null;
  rightEnd.next = heavy.next;
  lightEnd.next = right.next;
  return light.next;
}

# same-from-either-end
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

private Node turnRound(Node first) {
  Node before = null, here = first;
  while (here != null) {
    Node after = here.next;
    here.next = before;
    before = here;
    here = after;
  }
  return before;
}

public boolean sameBothWays(Node first) {
  Node slow = first, fast = first;
  while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  Node last = turnRound(slow);
  Node left = first, right = last;
  boolean same = true;
  while (right != null) {
    if (left.value != right.value) same = false;
    left = left.next;
    right = right.next;
  }
  turnRound(last);
  return same;
}

# lace-from-both-ends
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

private Node turnRound(Node first) {
  Node before = null, here = first;
  while (here != null) {
    Node after = here.next;
    here.next = before;
    before = here;
    here = after;
  }
  return before;
}

public Node laceChain(Node first) {
  if (first == null) return null;
  Node slow = first, fast = first;
  while (fast.next != null && fast.next.next != null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  Node front = first, back = turnRound(slow.next);
  slow.next = null;
  while (back != null) {
    Node nextFront = front.next, nextBack = back.next;
    front.next = back;
    back.next = nextFront;
    front = nextFront;
    back = nextBack;
  }
  return first;
}

# swap-with-your-neighbour
class Node {
  int value;
  Node next;

  Node(int value, Node next) {
    this.value = value;
    this.next = next;
  }
}

public Node swapNeighbours(Node first) {
  Node start = new Node(0, first);
  Node before = start;
  while (before.next != null && before.next.next != null) {
    Node one = before.next, two = one.next;
    one.next = two.next;
    two.next = one;
    before.next = two;
    before = one;
  }
  return start.next;
}

# who-sees-the-sea
public List<Integer> whoSeesTheSea(int[] heights, String side) {
  List<Integer> out = new ArrayList<>();
  boolean left = side.equals("left");
  int at = left ? 0 : heights.length - 1, step = left ? 1 : -1;
  int tallest = 0;
  while (at >= 0 && at < heights.length) {
    if (heights[at] > tallest) {
      out.add(at);
      tallest = heights[at];
    }
    at += step;
  }
  if (!left) Collections.reverse(out);
  return out;
}

# number-candles
public String biggestLeft(String digits, int cuts) {
  StringBuilder kept = new StringBuilder();
  int left = cuts;
  for (char digit : digits.toCharArray()) {
    while (left > 0 && kept.length() > 0 && kept.charAt(kept.length() - 1) < digit) {
      kept.deleteCharAt(kept.length() - 1);
      left--;
    }
    kept.append(digit);
  }
  kept.setLength(kept.length() - left);
  return kept.toString();
}

# plates-in-order
private void slipIn(List<Integer> pile, int plate) {
  if (pile.isEmpty() || pile.get(pile.size() - 1) >= plate) {
    pile.add(plate);
    return;
  }
  int top = pile.remove(pile.size() - 1);
  slipIn(pile, plate);
  pile.add(top);
}

private void settle(List<Integer> pile) {
  if (pile.isEmpty()) return;
  int top = pile.remove(pile.size() - 1);
  settle(pile);
  slipIn(pile, top);
}

public List<Integer> orderPlates(List<Integer> plates) {
  List<Integer> pile = new ArrayList<>(plates);
  settle(pile);
  return pile;
}

# goats-on-a-bridge
public List<Integer> goatsLeft(int[] goats) {
  List<Integer> bridge = new ArrayList<>();
  for (int goat : goats) {
    boolean stays = true;
    while (stays && goat < 0 && !bridge.isEmpty() && bridge.get(bridge.size() - 1) > 0) {
      int other = bridge.get(bridge.size() - 1);
      if (other <= -goat) bridge.remove(bridge.size() - 1);
      if (other >= -goat) stays = false;
    }
    if (stays) bridge.add(goat);
  }
  return bridge;
}

# tidy-folder-path
public String tidyPath(String path) {
  boolean fromTop = path.startsWith("/");
  List<String> names = new ArrayList<>();
  for (String piece : path.split("/")) {
    if (piece.equals("") || piece.equals(".")) continue;
    int size = names.size();
    if (!piece.equals("..")) names.add(piece);
    else if (size > 0 && !names.get(size - 1).equals("..")) names.remove(size - 1);
    else if (!fromTop) names.add("..");
  }
  String tidy = String.join("/", names);
  if (fromTop) return "/" + tidy;
  return tidy.equals("") ? "." : tidy;
}

# biggest-clear-plot
private int biggestUnder(int[] heights) {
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

public int biggestPlot(int[][] land) {
  if (land.length == 0) return 0;
  int[] heights = new int[land[0].length];
  int best = 0;
  for (int[] row : land) {
    for (int i = 0; i < row.length; i++) {
      heights[i] = row[i] == 0 ? heights[i] + 1 : 0;
    }
    best = Math.max(best, biggestUnder(heights));
  }
  return best;
}
`;
export const cpp = String.raw`
# one-of-each
struct Node {
  int value;
  Node* next;
};

Node* oneOfEach(Node* first) {
  Node* here = first;
  while (here != nullptr && here->next != nullptr) {
    if (here->next->value == here->value) here->next = here->next->next;
    else here = here->next;
  }
  return first;
}

# running-order
+Op

struct Box {
  int act;
  Box* ahead = nullptr;
  Box* behind = nullptr;
};

void unhook(Box* box) {
  box->ahead->behind = box->behind;
  box->behind->ahead = box->ahead;
}

void hookBefore(Box* box, Box* place) {
  box->ahead = place->ahead;
  box->behind = place;
  place->ahead->behind = box;
  place->ahead = box;
}

vector<int> runningOrder(const vector<Op>& calls) {
  Box* front = new Box{0};
  Box* back = new Box{0};
  front->behind = back;
  back->ahead = front;
  unordered_map<int, Box*> boxes;
  for (const Op& call : calls) {
    int act = call.values[0];
    if (boxes.count(act)) unhook(boxes[act]);
    if (call.name == "out") {
      boxes.erase(act);
      continue;
    }
    if (!boxes.count(act)) boxes[act] = new Box{act};
    if (call.name == "first") hookBefore(boxes[act], front->behind);
    else if (call.name == "last") hookBefore(boxes[act], back);
    else hookBefore(boxes[act], boxes[call.values[1]]);
  }
  vector<int> out;
  for (Box* box = front->behind; box != back; box = box->behind) out.push_back(box->act);
  return out;
}

# add-digit-chains
struct Node {
  int value;
  Node* next;
};

Node* addChains(Node* first, Node* second) {
  Node start{0, nullptr};
  Node* last = &start;
  int carry = 0;
  while (first != nullptr || second != nullptr || carry > 0) {
    int sum = carry;
    if (first != nullptr) {
      sum += first->value;
      first = first->next;
    }
    if (second != nullptr) {
      sum += second->value;
      second = second->next;
    }
    last->next = new Node{sum % 10, nullptr};
    last = last->next;
    carry = sum / 10;
  }
  return start.next;
}

# two-stories-one-ending
int firstSharedPage(const vector<int>& nextPage, int first, int second) {
  int one = first, two = second;
  while (one != two) {
    one = one == -1 ? second : nextPage[one];
    two = two == -1 ? first : nextPage[two];
  }
  return one;
}

# join-two-queues
struct Node {
  int value;
  Node* next;
};

Node* joinQueues(Node* first, Node* second) {
  Node start{0, nullptr};
  Node* last = &start;
  while (first != nullptr && second != nullptr) {
    if (first->value <= second->value) {
      last->next = first;
      first = first->next;
    } else {
      last->next = second;
      second = second->next;
    }
    last = last->next;
  }
  last->next = first != nullptr ? first : second;
  return start.next;
}

# shift-the-rota
struct Node {
  int value;
  Node* next;
};

Node* shiftRota(Node* first, int places) {
  if (first == nullptr) return nullptr;
  Node* last = first;
  int size = 1;
  while (last->next != nullptr) {
    last = last->next;
    size++;
  }
  int shift = ((places % size) + size) % size;
  last->next = first;
  Node* end = first;
  for (int i = 1; i < size - shift; i++) end = end->next;
  Node* start = end->next;
  end->next = nullptr;
  return start;
}

# light-right-heavy
struct Node {
  int value;
  Node* next;
};

Node* groupLoaves(Node* first, int target) {
  Node light{0, nullptr}, right{0, nullptr}, heavy{0, nullptr};
  Node* lightEnd = &light;
  Node* rightEnd = &right;
  Node* heavyEnd = &heavy;
  for (Node* box = first; box != nullptr; box = box->next) {
    if (box->value < target) {
      lightEnd->next = box;
      lightEnd = box;
    } else if (box->value == target) {
      rightEnd->next = box;
      rightEnd = box;
    } else {
      heavyEnd->next = box;
      heavyEnd = box;
    }
  }
  heavyEnd->next = nullptr;
  rightEnd->next = heavy.next;
  lightEnd->next = right.next;
  return light.next;
}

# same-from-either-end
struct Node {
  int value;
  Node* next;
};

Node* turnRound(Node* first) {
  Node* before = nullptr;
  Node* here = first;
  while (here != nullptr) {
    Node* after = here->next;
    here->next = before;
    before = here;
    here = after;
  }
  return before;
}

bool sameBothWays(Node* first) {
  Node* slow = first;
  Node* fast = first;
  while (fast != nullptr && fast->next != nullptr) {
    slow = slow->next;
    fast = fast->next->next;
  }
  Node* last = turnRound(slow);
  Node* left = first;
  Node* right = last;
  bool same = true;
  while (right != nullptr) {
    if (left->value != right->value) same = false;
    left = left->next;
    right = right->next;
  }
  turnRound(last);
  return same;
}

# lace-from-both-ends
struct Node {
  int value;
  Node* next;
};

Node* turnRound(Node* first) {
  Node* before = nullptr;
  Node* here = first;
  while (here != nullptr) {
    Node* after = here->next;
    here->next = before;
    before = here;
    here = after;
  }
  return before;
}

Node* laceChain(Node* first) {
  if (first == nullptr) return nullptr;
  Node* slow = first;
  Node* fast = first;
  while (fast->next != nullptr && fast->next->next != nullptr) {
    slow = slow->next;
    fast = fast->next->next;
  }
  Node* front = first;
  Node* back = turnRound(slow->next);
  slow->next = nullptr;
  while (back != nullptr) {
    Node* nextFront = front->next;
    Node* nextBack = back->next;
    front->next = back;
    back->next = nextFront;
    front = nextFront;
    back = nextBack;
  }
  return first;
}

# swap-with-your-neighbour
struct Node {
  int value;
  Node* next;
};

Node* swapNeighbours(Node* first) {
  Node start{0, first};
  Node* before = &start;
  while (before->next != nullptr && before->next->next != nullptr) {
    Node* one = before->next;
    Node* two = one->next;
    one->next = two->next;
    two->next = one;
    before->next = two;
    before = one;
  }
  return start.next;
}

# who-sees-the-sea
vector<int> whoSeesTheSea(const vector<int>& heights, const string& side) {
  vector<int> out;
  bool left = side == "left";
  int n = heights.size(), at = left ? 0 : n - 1, step = left ? 1 : -1;
  int tallest = 0;
  while (at >= 0 && at < n) {
    if (heights[at] > tallest) {
      out.push_back(at);
      tallest = heights[at];
    }
    at += step;
  }
  if (!left) reverse(out.begin(), out.end());
  return out;
}

# number-candles
string biggestLeft(const string& digits, int cuts) {
  string kept;
  int left = cuts;
  for (char digit : digits) {
    while (left > 0 && !kept.empty() && kept.back() < digit) {
      kept.pop_back();
      left--;
    }
    kept.push_back(digit);
  }
  return kept.substr(0, kept.size() - left);
}

# plates-in-order
void slipIn(vector<int>& pile, int plate) {
  if (pile.empty() || pile.back() >= plate) {
    pile.push_back(plate);
    return;
  }
  int top = pile.back();
  pile.pop_back();
  slipIn(pile, plate);
  pile.push_back(top);
}

void settle(vector<int>& pile) {
  if (pile.empty()) return;
  int top = pile.back();
  pile.pop_back();
  settle(pile);
  slipIn(pile, top);
}

vector<int> orderPlates(const vector<int>& plates) {
  vector<int> pile = plates;
  settle(pile);
  return pile;
}

# goats-on-a-bridge
vector<int> goatsLeft(const vector<int>& goats) {
  vector<int> bridge;
  for (int goat : goats) {
    bool stays = true;
    while (stays && goat < 0 && !bridge.empty() && bridge.back() > 0) {
      int other = bridge.back();
      if (other <= -goat) bridge.pop_back();
      if (other >= -goat) stays = false;
    }
    if (stays) bridge.push_back(goat);
  }
  return bridge;
}

# tidy-folder-path
vector<string> cutAtSlashes(const string& path) {
  vector<string> pieces = {""};
  for (char letter : path) {
    if (letter == '/') pieces.push_back("");
    else pieces.back() += letter;
  }
  return pieces;
}

string tidyPath(const string& path) {
  bool fromTop = path[0] == '/';
  vector<string> names;
  for (const string& piece : cutAtSlashes(path)) {
    if (piece == "" || piece == ".") continue;
    if (piece != "..") names.push_back(piece);
    else if (!names.empty() && names.back() != "..") names.pop_back();
    else if (!fromTop) names.push_back("..");
  }
  string tidy;
  for (const string& name : names) {
    if (tidy != "") tidy += "/";
    tidy += name;
  }
  if (fromTop) return "/" + tidy;
  return tidy == "" ? "." : tidy;
}

# biggest-clear-plot
int biggestUnder(const vector<int>& heights) {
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

int biggestPlot(const vector<vector<int>>& land) {
  if (land.empty()) return 0;
  vector<int> heights(land[0].size(), 0);
  int best = 0;
  for (const vector<int>& row : land) {
    for (int i = 0; i < row.size(); i++) {
      heights[i] = row[i] == 0 ? heights[i] + 1 : 0;
    }
    best = max(best, biggestUnder(heights));
  }
  return best;
}
`;
export const go = String.raw`
# one-of-each
type Node struct {
	value int
	next  *Node
}

func oneOfEach(first *Node) *Node {
	here := first
	for here != nil && here.next != nil {
		if here.next.value == here.value {
			here.next = here.next.next
		} else {
			here = here.next
		}
	}
	return first
}

# running-order
+Op

type Box struct {
	act           int
	ahead, behind *Box
}

func unhook(box *Box) {
	box.ahead.behind = box.behind
	box.behind.ahead = box.ahead
}

func hookBefore(box, place *Box) {
	box.ahead = place.ahead
	box.behind = place
	place.ahead.behind = box
	place.ahead = box
}

func runningOrder(calls []Op) []int {
	front, back := &Box{}, &Box{}
	front.behind = back
	back.ahead = front
	boxes := map[int]*Box{}
	for _, call := range calls {
		act := call.values[0]
		if boxes[act] != nil {
			unhook(boxes[act])
		}
		if call.name == "out" {
			delete(boxes, act)
			continue
		}
		if boxes[act] == nil {
			boxes[act] = &Box{act: act}
		}
		if call.name == "first" {
			hookBefore(boxes[act], front.behind)
		} else if call.name == "last" {
			hookBefore(boxes[act], back)
		} else {
			hookBefore(boxes[act], boxes[call.values[1]])
		}
	}
	out := []int{}
	for box := front.behind; box != back; box = box.behind {
		out = append(out, box.act)
	}
	return out
}

# add-digit-chains
type Node struct {
	value int
	next  *Node
}

func addChains(first, second *Node) *Node {
	start := &Node{0, nil}
	last, carry := start, 0
	for first != nil || second != nil || carry > 0 {
		sum := carry
		if first != nil {
			sum += first.value
			first = first.next
		}
		if second != nil {
			sum += second.value
			second = second.next
		}
		last.next = &Node{sum % 10, nil}
		last = last.next
		carry = sum / 10
	}
	return start.next
}

# two-stories-one-ending
func firstSharedPage(nextPage []int, first, second int) int {
	one, two := first, second
	for one != two {
		if one == -1 {
			one = second
		} else {
			one = nextPage[one]
		}
		if two == -1 {
			two = first
		} else {
			two = nextPage[two]
		}
	}
	return one
}

# join-two-queues
type Node struct {
	value int
	next  *Node
}

func joinQueues(first, second *Node) *Node {
	start := &Node{0, nil}
	last := start
	for first != nil && second != nil {
		if first.value <= second.value {
			last.next = first
			first = first.next
		} else {
			last.next = second
			second = second.next
		}
		last = last.next
	}
	if first != nil {
		last.next = first
	} else {
		last.next = second
	}
	return start.next
}

# shift-the-rota
type Node struct {
	value int
	next  *Node
}

func shiftRota(first *Node, places int) *Node {
	if first == nil {
		return nil
	}
	last, size := first, 1
	for last.next != nil {
		last = last.next
		size++
	}
	shift := (places%size + size) % size
	last.next = first
	end := first
	for i := 1; i < size-shift; i++ {
		end = end.next
	}
	start := end.next
	end.next = nil
	return start
}

# light-right-heavy
type Node struct {
	value int
	next  *Node
}

func groupLoaves(first *Node, target int) *Node {
	light, right, heavy := &Node{}, &Node{}, &Node{}
	lightEnd, rightEnd, heavyEnd := light, right, heavy
	for box := first; box != nil; box = box.next {
		if box.value < target {
			lightEnd.next = box
			lightEnd = box
		} else if box.value == target {
			rightEnd.next = box
			rightEnd = box
		} else {
			heavyEnd.next = box
			heavyEnd = box
		}
	}
	heavyEnd.next = nil
	rightEnd.next = heavy.next
	lightEnd.next = right.next
	return light.next
}

# same-from-either-end
type Node struct {
	value int
	next  *Node
}

func turnRound(first *Node) *Node {
	var before *Node
	here := first
	for here != nil {
		after := here.next
		here.next = before
		before = here
		here = after
	}
	return before
}

func sameBothWays(first *Node) bool {
	slow, fast := first, first
	for fast != nil && fast.next != nil {
		slow = slow.next
		fast = fast.next.next
	}
	last := turnRound(slow)
	left, right, same := first, last, true
	for right != nil {
		if left.value != right.value {
			same = false
		}
		left = left.next
		right = right.next
	}
	turnRound(last)
	return same
}

# lace-from-both-ends
type Node struct {
	value int
	next  *Node
}

func turnRound(first *Node) *Node {
	var before *Node
	here := first
	for here != nil {
		after := here.next
		here.next = before
		before = here
		here = after
	}
	return before
}

func laceChain(first *Node) *Node {
	if first == nil {
		return nil
	}
	slow, fast := first, first
	for fast.next != nil && fast.next.next != nil {
		slow = slow.next
		fast = fast.next.next
	}
	front, back := first, turnRound(slow.next)
	slow.next = nil
	for back != nil {
		nextFront, nextBack := front.next, back.next
		front.next = back
		back.next = nextFront
		front, back = nextFront, nextBack
	}
	return first
}

# swap-with-your-neighbour
type Node struct {
	value int
	next  *Node
}

func swapNeighbours(first *Node) *Node {
	start := &Node{0, first}
	before := start
	for before.next != nil && before.next.next != nil {
		one := before.next
		two := one.next
		one.next = two.next
		two.next = one
		before.next = two
		before = one
	}
	return start.next
}

# who-sees-the-sea
func whoSeesTheSea(heights []int, side string) []int {
	out := []int{}
	at, step := 0, 1
	if side == "right" {
		at, step = len(heights)-1, -1
	}
	tallest := 0
	for at >= 0 && at < len(heights) {
		if heights[at] > tallest {
			out = append(out, at)
			tallest = heights[at]
		}
		at += step
	}
	if side == "right" {
		slices.Reverse(out)
	}
	return out
}

# number-candles
func biggestLeft(digits string, cuts int) string {
	kept := []byte{}
	left := cuts
	for i := range digits {
		for left > 0 && len(kept) > 0 && kept[len(kept)-1] < digits[i] {
			kept = kept[:len(kept)-1]
			left--
		}
		kept = append(kept, digits[i])
	}
	return string(kept[:len(kept)-left])
}

# plates-in-order
func slipIn(pile []int, plate int) []int {
	if len(pile) == 0 || pile[len(pile)-1] >= plate {
		return append(pile, plate)
	}
	top := pile[len(pile)-1]
	pile = slipIn(pile[:len(pile)-1], plate)
	return append(pile, top)
}

func settle(pile []int) []int {
	if len(pile) == 0 {
		return pile
	}
	top := pile[len(pile)-1]
	pile = settle(pile[:len(pile)-1])
	return slipIn(pile, top)
}

func orderPlates(plates []int) []int {
	pile := append([]int{}, plates...)
	return settle(pile)
}

# goats-on-a-bridge
func goatsLeft(goats []int) []int {
	bridge := []int{}
	for _, goat := range goats {
		stays := true
		for stays && goat < 0 && len(bridge) > 0 && bridge[len(bridge)-1] > 0 {
			other := bridge[len(bridge)-1]
			if other <= -goat {
				bridge = bridge[:len(bridge)-1]
			}
			if other >= -goat {
				stays = false
			}
		}
		if stays {
			bridge = append(bridge, goat)
		}
	}
	return bridge
}

# tidy-folder-path
func tidyPath(path string) string {
	fromTop := strings.HasPrefix(path, "/")
	names := []string{}
	for _, piece := range strings.Split(path, "/") {
		if piece == "" || piece == "." {
			continue
		}
		if piece != ".." {
			names = append(names, piece)
		} else if len(names) > 0 && names[len(names)-1] != ".." {
			names = names[:len(names)-1]
		} else if !fromTop {
			names = append(names, "..")
		}
	}
	tidy := strings.Join(names, "/")
	if fromTop {
		return "/" + tidy
	}
	if tidy == "" {
		return "."
	}
	return tidy
}

# biggest-clear-plot
func biggestUnder(heights []int) int {
	waiting := []int{}
	best := 0
	for i := 0; i <= len(heights); i++ {
		height := 0
		if i < len(heights) {
			height = heights[i]
		}
		for len(waiting) > 0 && heights[waiting[len(waiting)-1]] >= height {
			tall := heights[waiting[len(waiting)-1]]
			waiting = waiting[:len(waiting)-1]
			left := -1
			if len(waiting) > 0 {
				left = waiting[len(waiting)-1]
			}
			best = max(best, tall*(i-left-1))
		}
		waiting = append(waiting, i)
	}
	return best
}

func biggestPlot(land [][]int) int {
	if len(land) == 0 {
		return 0
	}
	heights := make([]int, len(land[0]))
	best := 0
	for _, row := range land {
		for i := range row {
			if row[i] == 0 {
				heights[i]++
			} else {
				heights[i] = 0
			}
		}
		best = max(best, biggestUnder(heights))
	}
	return best
}
`;
