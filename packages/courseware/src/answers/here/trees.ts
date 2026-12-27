export const typescript = String.raw`
# marble-scores
+Node

function marbleScores(root: Node | null): number[] {
  const scores: number[] = [];
  function roll(peg: Node | null, before: number): void {
    if (peg === null) return;
    const score = before + peg.value;
    if (peg.left === null && peg.right === null) {
      scores.push(score);
      return;
    }
    roll(peg.left, score);
    roll(peg.right, score);
  }
  roll(root, 0);
  return scores;
}

# tunnels-to-all
+Node

function total(room: Node | null, deep: number): number {
  if (room === null) return 0;
  return deep + total(room.left, deep + 1) + total(room.right, deep + 1);
}

function tunnelsToAll(root: Node | null): number {
  return total(root, 0);
}

# hanging-sum
+Node

function hangingSum(root: Node): number {
  if (root.left === null) return root.value;
  const left = hangingSum(root.left), right = hangingSum(root.right!);
  if (root.value === -1) return left + right;
  if (root.value === -2) return left - right;
  if (root.value === -3) return left * right;
  return Math.max(left, right);
}

# next-on-tour
+Node

function nextOnTour(root: Node | null, room: number): number {
  const waiting: Node[] = [];
  let here = root, found = false;
  while (here !== null || waiting.length > 0) {
    while (here !== null) {
      waiting.push(here);
      here = here.left;
    }
    const seen: Node = waiting.pop()!;
    if (found) return seen.value;
    if (seen.value === room) found = true;
    here = seen.right;
  }
  return -1;
}

# level-mobile
+Node

// How deep it goes, or -1 if something in it isn't level.
function depth(piece: Node | null): number {
  if (piece === null) return 0;
  const left = depth(piece.left), right = depth(piece.right);
  if (left === -1 || right === -1) return -1;
  if (Math.abs(left - right) > 1) return -1;
  return 1 + Math.max(left, right);
}

function hangsLevel(root: Node | null): boolean {
  return depth(root) !== -1;
}

# add-charts
+Node

function addCharts(first: Node | null, second: Node | null): Node | null {
  if (first === null) return second;
  if (second === null) return first;
  return {
    value: first.value + second.value,
    left: addCharts(first.left, second.left),
    right: addCharts(first.right, second.right),
  };
}

# folds-in-half
+Node

function match(a: Node | null, b: Node | null): boolean {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  if (a.value !== b.value) return false;
  return match(a.left, b.right) && match(a.right, b.left);
}

function foldsInHalf(root: Node | null): boolean {
  return root === null || match(root.left, root.right);
}

# one-snip
+Node

function weigh(grape: Node | null, pieces: number[]): number {
  if (grape === null) return 0;
  const weight = grape.value + weigh(grape.left, pieces) + weigh(grape.right, pieces);
  pieces.push(weight);
  return weight;
}

function oneSnip(root: Node | null): number {
  const pieces: number[] = [];
  const whole = weigh(root, pieces);
  for (const piece of pieces) {
    if (piece * 2 === whole) return piece;
  }
  return 0;
}

# best-cave-walk
+Node

function bestCaveWalk(root: Node): number {
  let best = root.value;
  // The most you can make starting here and only going down.
  function down(cave: Node | null): number {
    if (cave === null) return 0;
    const left = Math.max(0, down(cave.left));
    const right = Math.max(0, down(cave.right));
    best = Math.max(best, cave.value + left + right);
    return cave.value + Math.max(left, right);
  }
  down(root);
  return best;
}

# news-on-day
+Node

function link(person: Node | null, boss: Node | null, links: Map<number, number[]>): void {
  if (person === null) return;
  links.set(person.value, []);
  if (boss !== null) {
    links.get(person.value)!.push(boss.value);
    links.get(boss.value)!.push(person.value);
  }
  link(person.left, person, links);
  link(person.right, person, links);
}

function newsOnDay(root: Node | null, start: number, day: number): number[] {
  const links = new Map<number, number[]>();
  link(root, null, links);
  const heard = new Set<number>([start]);
  let today: number[] = [start];
  for (let i = 0; i < day; i++) {
    const tomorrow: number[] = [];
    for (const person of today) {
      for (const other of links.get(person)!) {
        if (heard.has(other)) continue;
        heard.add(other);
        tomorrow.push(other);
      }
    }
    today = tomorrow;
  }
  return today.sort((a, b) => a - b);
}

# no-notes-walk
+Node

function noNotesWalk(root: Node | null): number[] {
  const out: number[] = [];
  let here = root;
  while (here !== null) {
    if (here.left === null) {
      out.push(here.value);
      here = here.right;
      continue;
    }
    // The last one in the left side, whose right link can bring you back.
    let last: Node = here.left;
    while (last.right !== null && last.right !== here) last = last.right;
    if (last.right === null) {
      last.right = here;
      here = here.left;
    } else {
      last.right = null;
      out.push(here.value);
      here = here.right;
    }
  }
  return out;
}

# one-long-line
+Node

function oneLongLine(root: Node | null): Node | null {
  const start: Node = { value: 0, left: null, right: root };
  // Everything up to and including this one is in line.
  let last = start;
  while (last.right !== null) {
    const here: Node = last.right, lifted = here.left;
    if (lifted === null) {
      last = here;
      continue;
    }
    here.left = lifted.right;
    lifted.right = here;
    last.right = lifted;
  }
  return start.right;
}

# hands-along-rows
+Node

function visit(person: Node | null, row: number, first: Node[], last: Node[]): void {
  if (person === null) return;
  const left = person.left, right = person.right;
  person.left = null;
  person.right = null;
  if (row === first.length) {
    first.push(person);
    last.push(person);
  } else {
    last[row].right = person;
    last[row] = person;
  }
  visit(left, row + 1, first, last);
  visit(right, row + 1, first, last);
}

function holdHands(root: Node | null): Node | null {
  const first: Node[] = [], last: Node[] = [];
  visit(root, 0, first, last);
  for (let row = 1; row < first.length; row++) first[row - 1].left = first[row];
  return root;
}

# card-for-each-boss
+Node

function total(person: Node | null, deep: number, bossCost: number): number {
  if (person === null) return 0;
  const cost = bossCost + deep;
  return cost + total(person.left, deep + 1, cost) + total(person.right, deep + 1, cost);
}

function cardSteps(root: Node | null): number {
  return total(root, 0, 0);
}

# same-papers
+Node

// Opens folders until a paper comes off the pile. Gives null when there are none left.
function nextPaper(pile: Node[]): Node | null {
  while (pile.length > 0) {
    const top = pile.pop()!;
    if (top.left === null && top.right === null) return top;
    if (top.right !== null) pile.push(top.right);
    if (top.left !== null) pile.push(top.left);
  }
  return null;
}

function samePapers(first: Node | null, second: Node | null): boolean {
  const one: Node[] = first === null ? [] : [first];
  const two: Node[] = second === null ? [] : [second];
  while (true) {
    const a = nextPaper(one), b = nextPaper(two);
    if (a === null || b === null) return a === null && b === null;
    if (a.value !== b.value) return false;
  }
}
`;
export const java = String.raw`
# marble-scores
+Node

private void roll(Node peg, int before, List<Integer> scores) {
  if (peg == null) return;
  int score = before + peg.value;
  if (peg.left == null && peg.right == null) {
    scores.add(score);
    return;
  }
  roll(peg.left, score, scores);
  roll(peg.right, score, scores);
}

public List<Integer> marbleScores(Node root) {
  List<Integer> scores = new ArrayList<>();
  roll(root, 0, scores);
  return scores;
}

# tunnels-to-all
+Node

private int total(Node room, int deep) {
  if (room == null) return 0;
  return deep + total(room.left, deep + 1) + total(room.right, deep + 1);
}

public int tunnelsToAll(Node root) {
  return total(root, 0);
}

# hanging-sum
+Node

public int hangingSum(Node root) {
  if (root.left == null) return root.value;
  int left = hangingSum(root.left), right = hangingSum(root.right);
  if (root.value == -1) return left + right;
  if (root.value == -2) return left - right;
  if (root.value == -3) return left * right;
  return Math.max(left, right);
}

# next-on-tour
+Node

public int nextOnTour(Node root, int room) {
  Deque<Node> waiting = new ArrayDeque<>();
  Node here = root;
  boolean found = false;
  while (here != null || !waiting.isEmpty()) {
    while (here != null) {
      waiting.push(here);
      here = here.left;
    }
    Node seen = waiting.pop();
    if (found) return seen.value;
    if (seen.value == room) found = true;
    here = seen.right;
  }
  return -1;
}

# level-mobile
+Node

// How deep it goes, or -1 if something in it isn't level.
private int depth(Node piece) {
  if (piece == null) return 0;
  int left = depth(piece.left), right = depth(piece.right);
  if (left == -1 || right == -1) return -1;
  if (Math.abs(left - right) > 1) return -1;
  return 1 + Math.max(left, right);
}

public boolean hangsLevel(Node root) {
  return depth(root) != -1;
}

# add-charts
+Node

public Node addCharts(Node first, Node second) {
  if (first == null) return second;
  if (second == null) return first;
  Node left = addCharts(first.left, second.left);
  Node right = addCharts(first.right, second.right);
  return new Node(first.value + second.value, left, right);
}

# folds-in-half
+Node

private boolean match(Node a, Node b) {
  if (a == null && b == null) return true;
  if (a == null || b == null) return false;
  if (a.value != b.value) return false;
  return match(a.left, b.right) && match(a.right, b.left);
}

public boolean foldsInHalf(Node root) {
  return root == null || match(root.left, root.right);
}

# one-snip
+Node

private int weigh(Node grape, List<Integer> pieces) {
  if (grape == null) return 0;
  int weight = grape.value + weigh(grape.left, pieces) + weigh(grape.right, pieces);
  pieces.add(weight);
  return weight;
}

public int oneSnip(Node root) {
  List<Integer> pieces = new ArrayList<>();
  int whole = weigh(root, pieces);
  for (int piece : pieces) {
    if (piece * 2 == whole) return piece;
  }
  return 0;
}

# best-cave-walk
+Node

// The most you can make starting here and only going down.
private int down(Node cave, int[] best) {
  if (cave == null) return 0;
  int left = Math.max(0, down(cave.left, best));
  int right = Math.max(0, down(cave.right, best));
  best[0] = Math.max(best[0], cave.value + left + right);
  return cave.value + Math.max(left, right);
}

public int bestCaveWalk(Node root) {
  int[] best = {root.value};
  down(root, best);
  return best[0];
}

# news-on-day
+Node

private void link(Node person, Node boss, Map<Integer, List<Integer>> links) {
  if (person == null) return;
  links.put(person.value, new ArrayList<>());
  if (boss != null) {
    links.get(person.value).add(boss.value);
    links.get(boss.value).add(person.value);
  }
  link(person.left, person, links);
  link(person.right, person, links);
}

public List<Integer> newsOnDay(Node root, int start, int day) {
  Map<Integer, List<Integer>> links = new HashMap<>();
  link(root, null, links);
  Set<Integer> heard = new HashSet<>();
  heard.add(start);
  List<Integer> today = new ArrayList<>();
  today.add(start);
  for (int i = 0; i < day; i++) {
    List<Integer> tomorrow = new ArrayList<>();
    for (int person : today) {
      for (int other : links.get(person)) {
        if (heard.contains(other)) continue;
        heard.add(other);
        tomorrow.add(other);
      }
    }
    today = tomorrow;
  }
  Collections.sort(today);
  return today;
}

# no-notes-walk
+Node

public List<Integer> noNotesWalk(Node root) {
  List<Integer> out = new ArrayList<>();
  Node here = root;
  while (here != null) {
    if (here.left == null) {
      out.add(here.value);
      here = here.right;
      continue;
    }
    // The last one in the left side, whose right link can bring you back.
    Node last = here.left;
    while (last.right != null && last.right != here) last = last.right;
    if (last.right == null) {
      last.right = here;
      here = here.left;
    } else {
      last.right = null;
      out.add(here.value);
      here = here.right;
    }
  }
  return out;
}

# one-long-line
+Node

public Node oneLongLine(Node root) {
  Node start = new Node(0, null, root);
  // Everything up to and including this one is in line.
  Node last = start;
  while (last.right != null) {
    Node here = last.right, lifted = here.left;
    if (lifted == null) {
      last = here;
      continue;
    }
    here.left = lifted.right;
    lifted.right = here;
    last.right = lifted;
  }
  return start.right;
}

# hands-along-rows
+Node

private void visit(Node person, int row, List<Node> first, List<Node> last) {
  if (person == null) return;
  Node left = person.left, right = person.right;
  person.left = null;
  person.right = null;
  if (row == first.size()) {
    first.add(person);
    last.add(person);
  } else {
    last.get(row).right = person;
    last.set(row, person);
  }
  visit(left, row + 1, first, last);
  visit(right, row + 1, first, last);
}

public Node holdHands(Node root) {
  List<Node> first = new ArrayList<>();
  List<Node> last = new ArrayList<>();
  visit(root, 0, first, last);
  for (int row = 1; row < first.size(); row++) first.get(row - 1).left = first.get(row);
  return root;
}

# card-for-each-boss
+Node

private int total(Node person, int deep, int bossCost) {
  if (person == null) return 0;
  int cost = bossCost + deep;
  return cost + total(person.left, deep + 1, cost) + total(person.right, deep + 1, cost);
}

public int cardSteps(Node root) {
  return total(root, 0, 0);
}

# same-papers
+Node

// Opens folders until a paper comes off the pile. Gives null when there are none left.
private Node nextPaper(Deque<Node> pile) {
  while (!pile.isEmpty()) {
    Node top = pile.pop();
    if (top.left == null && top.right == null) return top;
    if (top.right != null) pile.push(top.right);
    if (top.left != null) pile.push(top.left);
  }
  return null;
}

public boolean samePapers(Node first, Node second) {
  Deque<Node> one = new ArrayDeque<>();
  Deque<Node> two = new ArrayDeque<>();
  if (first != null) one.push(first);
  if (second != null) two.push(second);
  while (true) {
    Node a = nextPaper(one), b = nextPaper(two);
    if (a == null || b == null) return a == null && b == null;
    if (a.value != b.value) return false;
  }
}
`;
export const cpp = String.raw`
# marble-scores
+Node

void roll(Node* peg, int before, vector<int>& scores) {
  if (peg == nullptr) return;
  int score = before + peg->value;
  if (peg->left == nullptr && peg->right == nullptr) {
    scores.push_back(score);
    return;
  }
  roll(peg->left, score, scores);
  roll(peg->right, score, scores);
}

vector<int> marbleScores(Node* root) {
  vector<int> scores;
  roll(root, 0, scores);
  return scores;
}

# tunnels-to-all
+Node

int total(Node* room, int deep) {
  if (room == nullptr) return 0;
  return deep + total(room->left, deep + 1) + total(room->right, deep + 1);
}

int tunnelsToAll(Node* root) {
  return total(root, 0);
}

# hanging-sum
+Node

int hangingSum(Node* root) {
  if (root->left == nullptr) return root->value;
  int left = hangingSum(root->left), right = hangingSum(root->right);
  if (root->value == -1) return left + right;
  if (root->value == -2) return left - right;
  if (root->value == -3) return left * right;
  return max(left, right);
}

# next-on-tour
+Node

int nextOnTour(Node* root, int room) {
  vector<Node*> waiting;
  Node* here = root;
  bool found = false;
  while (here != nullptr || !waiting.empty()) {
    while (here != nullptr) {
      waiting.push_back(here);
      here = here->left;
    }
    Node* seen = waiting.back();
    waiting.pop_back();
    if (found) return seen->value;
    if (seen->value == room) found = true;
    here = seen->right;
  }
  return -1;
}

# level-mobile
+Node

// How deep it goes, or -1 if something in it isn't level.
int depth(Node* piece) {
  if (piece == nullptr) return 0;
  int left = depth(piece->left), right = depth(piece->right);
  if (left == -1 || right == -1) return -1;
  if (abs(left - right) > 1) return -1;
  return 1 + max(left, right);
}

bool hangsLevel(Node* root) {
  return depth(root) != -1;
}

# add-charts
+Node

Node* addCharts(Node* first, Node* second) {
  if (first == nullptr) return second;
  if (second == nullptr) return first;
  Node* left = addCharts(first->left, second->left);
  Node* right = addCharts(first->right, second->right);
  return new Node{first->value + second->value, left, right};
}

# folds-in-half
+Node

bool match(Node* a, Node* b) {
  if (a == nullptr && b == nullptr) return true;
  if (a == nullptr || b == nullptr) return false;
  if (a->value != b->value) return false;
  return match(a->left, b->right) && match(a->right, b->left);
}

bool foldsInHalf(Node* root) {
  return root == nullptr || match(root->left, root->right);
}

# one-snip
+Node

int weigh(Node* grape, vector<int>& pieces) {
  if (grape == nullptr) return 0;
  int weight = grape->value + weigh(grape->left, pieces) + weigh(grape->right, pieces);
  pieces.push_back(weight);
  return weight;
}

int oneSnip(Node* root) {
  vector<int> pieces;
  int whole = weigh(root, pieces);
  for (int piece : pieces) {
    if (piece * 2 == whole) return piece;
  }
  return 0;
}

# best-cave-walk
+Node

// The most you can make starting here and only going down.
int down(Node* cave, int& best) {
  if (cave == nullptr) return 0;
  int left = max(0, down(cave->left, best));
  int right = max(0, down(cave->right, best));
  best = max(best, cave->value + left + right);
  return cave->value + max(left, right);
}

int bestCaveWalk(Node* root) {
  int best = root->value;
  down(root, best);
  return best;
}

# news-on-day
+Node

void link(Node* person, Node* boss, unordered_map<int, vector<int>>& links) {
  if (person == nullptr) return;
  if (boss != nullptr) {
    links[person->value].push_back(boss->value);
    links[boss->value].push_back(person->value);
  }
  link(person->left, person, links);
  link(person->right, person, links);
}

vector<int> newsOnDay(Node* root, int start, int day) {
  unordered_map<int, vector<int>> links;
  link(root, nullptr, links);
  unordered_set<int> heard = {start};
  vector<int> today = {start};
  for (int i = 0; i < day; i++) {
    vector<int> tomorrow;
    for (int person : today) {
      for (int other : links[person]) {
        if (heard.count(other)) continue;
        heard.insert(other);
        tomorrow.push_back(other);
      }
    }
    today = tomorrow;
  }
  sort(today.begin(), today.end());
  return today;
}

# no-notes-walk
+Node

vector<int> noNotesWalk(Node* root) {
  vector<int> out;
  Node* here = root;
  while (here != nullptr) {
    if (here->left == nullptr) {
      out.push_back(here->value);
      here = here->right;
      continue;
    }
    // The last one in the left side, whose right link can bring you back.
    Node* last = here->left;
    while (last->right != nullptr && last->right != here) last = last->right;
    if (last->right == nullptr) {
      last->right = here;
      here = here->left;
    } else {
      last->right = nullptr;
      out.push_back(here->value);
      here = here->right;
    }
  }
  return out;
}

# one-long-line
+Node

Node* oneLongLine(Node* root) {
  Node start{0, nullptr, root};
  // Everything up to and including this one is in line.
  Node* last = &start;
  while (last->right != nullptr) {
    Node* here = last->right;
    Node* lifted = here->left;
    if (lifted == nullptr) {
      last = here;
      continue;
    }
    here->left = lifted->right;
    lifted->right = here;
    last->right = lifted;
  }
  return start.right;
}

# hands-along-rows
+Node

void visit(Node* person, int row, vector<Node*>& first, vector<Node*>& last) {
  if (person == nullptr) return;
  Node* left = person->left;
  Node* right = person->right;
  person->left = nullptr;
  person->right = nullptr;
  if (row == (int)first.size()) {
    first.push_back(person);
    last.push_back(person);
  } else {
    last[row]->right = person;
    last[row] = person;
  }
  visit(left, row + 1, first, last);
  visit(right, row + 1, first, last);
}

Node* holdHands(Node* root) {
  vector<Node*> first, last;
  visit(root, 0, first, last);
  int rows = first.size();
  for (int row = 1; row < rows; row++) first[row - 1]->left = first[row];
  return root;
}

# card-for-each-boss
+Node

int total(Node* person, int deep, int bossCost) {
  if (person == nullptr) return 0;
  int cost = bossCost + deep;
  return cost + total(person->left, deep + 1, cost) + total(person->right, deep + 1, cost);
}

int cardSteps(Node* root) {
  return total(root, 0, 0);
}

# same-papers
+Node

// Opens folders until a paper comes off the pile. Gives nullptr when there are none left.
Node* nextPaper(vector<Node*>& pile) {
  while (!pile.empty()) {
    Node* top = pile.back();
    pile.pop_back();
    if (top->left == nullptr && top->right == nullptr) return top;
    if (top->right != nullptr) pile.push_back(top->right);
    if (top->left != nullptr) pile.push_back(top->left);
  }
  return nullptr;
}

bool samePapers(Node* first, Node* second) {
  vector<Node*> one, two;
  if (first != nullptr) one.push_back(first);
  if (second != nullptr) two.push_back(second);
  while (true) {
    Node* a = nextPaper(one);
    Node* b = nextPaper(two);
    if (a == nullptr || b == nullptr) return a == nullptr && b == nullptr;
    if (a->value != b->value) return false;
  }
}
`;
export const go = String.raw`
# marble-scores
+Node

func marbleScores(root *Node) []int {
	scores := []int{}
	var roll func(peg *Node, before int)
	roll = func(peg *Node, before int) {
		if peg == nil {
			return
		}
		score := before + peg.value
		if peg.left == nil && peg.right == nil {
			scores = append(scores, score)
			return
		}
		roll(peg.left, score)
		roll(peg.right, score)
	}
	roll(root, 0)
	return scores
}

# tunnels-to-all
+Node

func total(room *Node, deep int) int {
	if room == nil {
		return 0
	}
	return deep + total(room.left, deep+1) + total(room.right, deep+1)
}

func tunnelsToAll(root *Node) int {
	return total(root, 0)
}

# hanging-sum
+Node

func hangingSum(root *Node) int {
	if root.left == nil {
		return root.value
	}
	left, right := hangingSum(root.left), hangingSum(root.right)
	if root.value == -1 {
		return left + right
	}
	if root.value == -2 {
		return left - right
	}
	if root.value == -3 {
		return left * right
	}
	return max(left, right)
}

# next-on-tour
+Node

func nextOnTour(root *Node, room int) int {
	waiting := []*Node{}
	here, found := root, false
	for here != nil || len(waiting) > 0 {
		for here != nil {
			waiting = append(waiting, here)
			here = here.left
		}
		seen := waiting[len(waiting)-1]
		waiting = waiting[:len(waiting)-1]
		if found {
			return seen.value
		}
		if seen.value == room {
			found = true
		}
		here = seen.right
	}
	return -1
}

# level-mobile
+Node

// How deep it goes, or -1 if something in it isn't level.
func depth(piece *Node) int {
	if piece == nil {
		return 0
	}
	left, right := depth(piece.left), depth(piece.right)
	if left == -1 || right == -1 {
		return -1
	}
	if left-right > 1 || right-left > 1 {
		return -1
	}
	return 1 + max(left, right)
}

func hangsLevel(root *Node) bool {
	return depth(root) != -1
}

# add-charts
+Node

func addCharts(first, second *Node) *Node {
	if first == nil {
		return second
	}
	if second == nil {
		return first
	}
	left, right := addCharts(first.left, second.left), addCharts(first.right, second.right)
	return &Node{value: first.value + second.value, left: left, right: right}
}

# folds-in-half
+Node

func match(a, b *Node) bool {
	if a == nil && b == nil {
		return true
	}
	if a == nil || b == nil {
		return false
	}
	if a.value != b.value {
		return false
	}
	return match(a.left, b.right) && match(a.right, b.left)
}

func foldsInHalf(root *Node) bool {
	return root == nil || match(root.left, root.right)
}

# one-snip
+Node

func oneSnip(root *Node) int {
	pieces := []int{}
	var weigh func(grape *Node) int
	weigh = func(grape *Node) int {
		if grape == nil {
			return 0
		}
		weight := grape.value + weigh(grape.left) + weigh(grape.right)
		pieces = append(pieces, weight)
		return weight
	}
	whole := weigh(root)
	for _, piece := range pieces {
		if piece*2 == whole {
			return piece
		}
	}
	return 0
}

# best-cave-walk
+Node

func bestCaveWalk(root *Node) int {
	best := root.value
	// The most you can make starting here and only going down.
	var down func(cave *Node) int
	down = func(cave *Node) int {
		if cave == nil {
			return 0
		}
		left := max(0, down(cave.left))
		right := max(0, down(cave.right))
		best = max(best, cave.value+left+right)
		return cave.value + max(left, right)
	}
	down(root)
	return best
}

# news-on-day
+Node

func newsOnDay(root *Node, start, day int) []int {
	links := map[int][]int{}
	var link func(person, boss *Node)
	link = func(person, boss *Node) {
		if person == nil {
			return
		}
		links[person.value] = []int{}
		if boss != nil {
			links[person.value] = append(links[person.value], boss.value)
			links[boss.value] = append(links[boss.value], person.value)
		}
		link(person.left, person)
		link(person.right, person)
	}
	link(root, nil)
	heard := map[int]bool{start: true}
	today := []int{start}
	for i := 0; i < day; i++ {
		tomorrow := []int{}
		for _, person := range today {
			for _, other := range links[person] {
				if heard[other] {
					continue
				}
				heard[other] = true
				tomorrow = append(tomorrow, other)
			}
		}
		today = tomorrow
	}
	slices.Sort(today)
	return today
}

# no-notes-walk
+Node

func noNotesWalk(root *Node) []int {
	out := []int{}
	here := root
	for here != nil {
		if here.left == nil {
			out = append(out, here.value)
			here = here.right
			continue
		}
		// The last one in the left side, whose right link can bring you back.
		last := here.left
		for last.right != nil && last.right != here {
			last = last.right
		}
		if last.right == nil {
			last.right = here
			here = here.left
		} else {
			last.right = nil
			out = append(out, here.value)
			here = here.right
		}
	}
	return out
}

# one-long-line
+Node

func oneLongLine(root *Node) *Node {
	start := &Node{value: 0, right: root}
	// Everything up to and including this one is in line.
	last := start
	for last.right != nil {
		here := last.right
		lifted := here.left
		if lifted == nil {
			last = here
			continue
		}
		here.left = lifted.right
		lifted.right = here
		last.right = lifted
	}
	return start.right
}

# hands-along-rows
+Node

func holdHands(root *Node) *Node {
	first, last := []*Node{}, []*Node{}
	var visit func(person *Node, row int)
	visit = func(person *Node, row int) {
		if person == nil {
			return
		}
		left, right := person.left, person.right
		person.left = nil
		person.right = nil
		if row == len(first) {
			first = append(first, person)
			last = append(last, person)
		} else {
			last[row].right = person
			last[row] = person
		}
		visit(left, row+1)
		visit(right, row+1)
	}
	visit(root, 0)
	for row := 1; row < len(first); row++ {
		first[row-1].left = first[row]
	}
	return root
}

# card-for-each-boss
+Node

func total(person *Node, deep, bossCost int) int {
	if person == nil {
		return 0
	}
	cost := bossCost + deep
	return cost + total(person.left, deep+1, cost) + total(person.right, deep+1, cost)
}

func cardSteps(root *Node) int {
	return total(root, 0, 0)
}

# same-papers
+Node

func samePapers(first, second *Node) bool {
	one, two := []*Node{}, []*Node{}
	if first != nil {
		one = append(one, first)
	}
	if second != nil {
		two = append(two, second)
	}
	// Opens folders until a paper comes off the pile. Gives nil when there are none left.
	nextPaper := func(pile *[]*Node) *Node {
		for len(*pile) > 0 {
			top := (*pile)[len(*pile)-1]
			*pile = (*pile)[:len(*pile)-1]
			if top.left == nil && top.right == nil {
				return top
			}
			if top.right != nil {
				*pile = append(*pile, top.right)
			}
			if top.left != nil {
				*pile = append(*pile, top.left)
			}
		}
		return nil
	}
	for {
		a, b := nextPaper(&one), nextPaper(&two)
		if a == nil || b == nil {
			return a == nil && b == nil
		}
		if a.value != b.value {
			return false
		}
	}
}
`;
