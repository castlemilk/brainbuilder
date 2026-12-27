import { make, numbers } from "./make";

export type Chain = { value: number; next: Chain } | null;
export type Tree = { value: number; left: Tree; right: Tree } | null;
export const chain = (values: readonly number[]): Chain => values.reduceRight<Chain>((next, value) => ({ value, next }), null);
/** A tree from its rows, top first, with null where there's nobody. */
export function tree(rows: readonly (number | null)[]): Tree {
  if (rows[0] == null) return null;
  const root = { value: rows[0], left: null as Tree, right: null as Tree }, waiting = [root];
  for (let i = 1; i < rows.length; i += 2) { const here = waiting.shift()!; for (const side of ["left", "right"] as const) { const value = rows[side === "left" ? i : i + 1]; if (value != null) { const fresh = { value, left: null as Tree, right: null as Tree }; here[side] = fresh; waiting.push(fresh); } } }
  return root;
}
const boxes = "Each box is {value, next}, where next is another box or null. The chain’s given as its first box, or null if it’s empty.", nodes = "Each one is {value, left, right}, where left and right are the ones under it or null. The tree’s given as its top one, or null if it’s empty.";
const heapCode = `function push(heap, value) {
  heap.push(value);
  let i = heap.length - 1;
  while (i > 0) {
    const up = (i - 1) >> 1;
    if (heap[up] <= heap[i]) break;
    [heap[up], heap[i]] = [heap[i], heap[up]];
    i = up;
  }
}

function pop(heap) {
  const top = heap[0], last = heap.pop();
  if (heap.length === 0) return top;
  heap[0] = last;
  let i = 0;
  while (true) {
    let least = i;
    for (const down of [2 * i + 1, 2 * i + 2]) {
      if (down < heap.length && heap[down] < heap[least]) least = down;
    }
    if (least === i) return top;
    [heap[i], heap[least]] = [heap[least], heap[i]];
    i = least;
  }
}`;

/** Things joined by links, and keeping the best few. */
export const linkedProblems = [
  make({
    id: "drop-from-end", title: "Drop one from the end", category: "Linked Lists", difficulty: "Medium", fn: "dropFromEnd", takes: ["first", "place"],
    ask: "Take one box out of a chain, counting from the end. The last box is number 1. Try to do it without going along the chain twice.",
    exactly: `${boxes} Given the first box and a place counted from the end, where 1 is the last box, take that box out and return the first box of what’s left. The place is always one that’s there. Return null if nothing’s left.`,
    limits: ["1 ≤ boxes ≤ 1,000", "1 ≤ place ≤ boxes", "Every value is between −1,000 and 1,000"],
    examples: [["The second from last", [chain([1, 2, 3, 4, 5]), 2], chain([1, 2, 3, 5]), "Counting back from the end, 5 is number 1 and 4 is number 2. So 4 goes, and 3 points to 5."], ["The first one goes", [chain([7, 8]), 2], chain([8]), "There are two boxes, so the second from the end is the first one. What’s left starts at 8."]], changes: true,
    cases: [["Only one box", [chain([9]), 1], null], ["The last one", [chain([1, 2, 3]), 1], chain([1, 2])], ["The first of three", [chain([1, 2, 3]), 3], chain([2, 3])], ["The middle", [chain([4, 5, 6]), 2], chain([4, 6])], ["The same value twice", [chain([2, 2, 3]), 2], chain([2, 3])], ["Two, and the last goes", [chain([1, 2]), 1], chain([1])]],
    summary: "Two fingers a fixed distance apart: when the front one runs out, the back one’s where you want it.",
    practises: ["Keep two places on a chain a fixed gap apart", "Use a pretend first box so the front’s not a special case"],
    hints: ["You can’t count from the end until you’ve been there. Could you have somebody follow behind?", "Send one finger ahead by that many boxes. Then move both together until the front one runs out.", "To take a box out you have to be standing on the one before it. Put a pretend box in front of the first, so there always is one."],
    why: "You can’t walk backwards on a chain, so “second from the end” is hard to find. But distance is easy to keep. Send one finger ahead by that many boxes, then move both together. When the front one’s on the last box, the back one’s exactly that far behind, which is the box just before the one to take out. That’s where you need to stand, because taking a box out means changing the link that points at it. Starting both on a pretend box in front of the first one means there’s always a box before, even when it’s the first that goes.",
    steps: ["Both fingers start on the pretend box. Move the front one on by 2, to the 2.", "Move both together until the front one’s on the last box, the 5.", "The back one’s on the 3, just before the box to take out.", "The 3 now points to the 5. Hand back whatever the pretend box points to."],
    time: "O(n)", room: "O(1)", lessons: ["technique-linked-rewiring", "technique-fast-slow"],
    javascript: `function dropFromEnd(first, place) {
  const start = { value: 0, next: first };
  let front = start, back = start;
  for (let i = 0; i < place; i++) front = front.next;
  while (front.next !== null) {
    front = front.next;
    back = back.next;
  }
  back.next = back.next.next;
  return start.next;
}`,
    python: `def dropFromEnd(first, place):
    start = {"value": 0, "next": first}
    front = back = start
    for _ in range(place):
        front = front["next"]
    while front["next"] is not None:
        front = front["next"]
        back = back["next"]
    back["next"] = back["next"]["next"]
    return start["next"]`,
  }),
  make({
    id: "longest-way", title: "The longest way through", category: "Binary Trees", difficulty: "Medium", fn: "longestWay", takes: ["root"],
    ask: "What’s the longest walk you can take in a tree without using any link twice? Count the links.",
    exactly: `${nodes} Return the number of links on the longest path between any two of them. The path can go up and then down again, but never along the same link twice, and it doesn’t have to go through the top. Return 0 if there’s nobody or only one.`,
    limits: ["0 ≤ how many ≤ 1,000", "The tree’s at most 100 tall", "Every value is between −1,000 and 1,000"],
    examples: [["Through the top", [tree([1, 2, 3, 4, 5])], 3, "4 up to 2, up to 1, then down to 3. That’s three links, and nothing’s longer."], ["Not through the top", [tree([1, 2, null, 3, 4, 5, null, null, 6])], 4, "5 up to 3, up to 2, down to 4, down to 6 is four links. Going up to 1 instead would only be three."]],
    cases: [["Nobody", [null], 0], ["Only one", [tree([1])], 0], ["Two", [tree([1, 2])], 1], ["All down one side", [tree([1, 2, null, 3, null, 4])], 3], ["A full one", [tree([1, 2, 3, 4, 5, 6, 7])], 4], ["Lopsided", [tree([1, 2, 3, null, null, 4, 5, 6, null, null, 7])], 4]],
    big: { says: "all down one side, 90 deep", args: () => [Array.from({ length: 90 }, (_, i) => i).reduce<Tree>((under, value) => ({ value, left: under, right: under && value % 9 === 0 ? { value: -value, left: null, right: null } : null }), null)] },
    summary: "Each one hands up how deep it goes, and notes the path that turns round there.",
    practises: ["Hand one thing up and keep another on the side", "Get two answers from one walk"],
    hints: ["Every path has one highest place, where it stops going up and starts going down.", "If the path turns round here, how long can it be? It’s how deep the left goes and how deep the right goes.", "Work out depths from the bottom up, and at each place check whether left and right together beat your best."],
    why: "Every path has a highest point, where it turns from going up to going down. If it turns at one particular place, the longest it can be is how deep the left side goes added to how deep the right side goes. So you need the depth of both sides at every place, and you get those from the bottom up. The trick is that what you hand up isn’t the answer. The one above needs to know how deep you go, so hand up one more than the deeper side. The best path’s kept separately, and each place gets a chance to beat it. If you worked out the depths afresh at each place it’d be O(n²) on a long thin tree. Doing both in one walk, it’s O(n).",
    steps: ["4 and 5 have nobody under them. Each hands up 1.", "At 2, the sides are 1 and 1. A path turning here has 2 links. It hands up 2.", "3 hands up 1.", "At 1, the sides are 2 and 1. A path turning here has 3 links, and that’s the best."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["technique-tree-recursion"],
    javascript: `function longestWay(root) {
  let best = 0;
  function deep(node) {
    if (node === null) return 0;
    const left = deep(node.left), right = deep(node.right);
    best = Math.max(best, left + right);
    return 1 + Math.max(left, right);
  }
  deep(root);
  return best;
}`,
    python: `def longestWay(root):
    best = 0

    def deep(node):
        nonlocal best
        if node is None:
            return 0
        left, right = deep(node["left"]), deep(node["right"])
        best = max(best, left + right)
        return 1 + max(left, right)

    deep(root)
    return best`,
  }),
  make({
    id: "shared-boss", title: "Who’s over both?", category: "Binary Trees", difficulty: "Medium", fn: "sharedBoss", takes: ["root", "first", "second"],
    ask: "Two people work somewhere in a company. Who’s the nearest person who’s over both of them?",
    exactly: `${nodes} Every value’s different, and nobody has more than two people under them. Given two different values that are both in the tree, return the value of the lowest one that has both of them at or below it. Somebody counts as being over themselves, so if one’s over the other, the answer’s that one.`,
    limits: ["2 ≤ how many ≤ 1,000", "The tree’s at most 100 tall", "Every value’s different"],
    examples: [["On different sides", [tree([3, 5, 1, 6, 2, 0, 8]), 6, 2], 5, "6 and 2 both work for 5. So does 3’s whole left side, but 5’s nearer."], ["One’s over the other", [tree([3, 5, 1, 6, 2]), 5, 2], 5, "2 works for 5, and 5 counts as being over themselves."]],
    cases: [["Only the top’s over both", [tree([3, 5, 1, 6, 2, 0, 8]), 6, 8], 3], ["One of them’s the top", [tree([1, 2, 3]), 1, 3], 1], ["Deep down one side", [tree([1, 2, null, 3, null, 4, null]), 4, 3], 3], ["The other way round", [tree([3, 5, 1, 6, 2]), 2, 5], 5], ["Values in no order", [tree([9, 1, 7, 8, 3, 2, 4]), 8, 3], 1], ["Cousins", [tree([1, 2, 3, 4, null, null, 5]), 4, 5], 1]],
    summary: "Ask each side what it found. Where both sides found somebody, that’s where they meet.",
    practises: ["Say exactly what your function hands back before you write it", "Join two answers from below into one"],
    hints: ["Ask the left side if it’s got either of them, and ask the right side too.", "If both sides say yes, what does that make you?", "If only one side says yes, both of them must be down there. Pass on whatever it said."],
    why: "Ask one question all the way down: “have you got either of them, and if so, who should I pass on?” If this one is one of the two, hand it back and don’t look any further. Otherwise ask both sides. If both sides hand somebody back, the two are on different sides of here, so here’s where they meet. If only one side does, pass that on, because it’s either one of the two or the meeting place already. Not looking below the first one you find is safe. If the other’s underneath, then the first one is the answer, and nobody else will ever say they’ve found anything.",
    steps: ["At 3, ask 5’s side and 1’s side.", "At 5, ask 6 and 2. 6 is one of them, so it hands itself back. So does 2.", "Both of 5’s sides found somebody, so 5 hands itself back.", "1’s side found nobody. So 3 passes on the 5."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["technique-tree-recursion"],
    javascript: `function sharedBoss(root, first, second) {
  function find(node) {
    if (node === null || node.value === first || node.value === second) return node;
    const left = find(node.left), right = find(node.right);
    if (left !== null && right !== null) return node;
    return left !== null ? left : right;
  }
  return find(root).value;
}`,
    python: `def sharedBoss(root, first, second):
    def find(node):
        if node is None or node["value"] in (first, second):
            return node
        left, right = find(node["left"]), find(node["right"])
        if left is not None and right is not None:
            return node
        return left if left is not None else right

    return find(root)["value"]`,
  }),
  make({
    id: "tree-rows", title: "Row by row", category: "Binary Trees", difficulty: "Medium", fn: "treeRows", takes: ["root"],
    ask: "List everything in a tree one row at a time, from the top down, with each row from left to right.",
    exactly: `${nodes} Return a list of rows. The first row holds the top one’s value, the next holds the values just under it from left to right, and so on down. Return an empty list if there’s nobody.`,
    limits: ["0 ≤ how many ≤ 1,000", "Every value is between −1,000 and 1,000"],
    examples: [["Three rows", [tree([3, 9, 20, null, null, 15, 7])], [[3], [9, 20], [15, 7]], "3’s on its own at the top. 9 and 20 are under it, and 15 and 7 are both under 20."], ["Down one side", [tree([1, 2, null, 3])], [[1], [2], [3]], "Nobody’s side by side, so every row only has one in it."]],
    cases: [["Nobody", [null], []], ["Only one", [tree([5])], [[5]]], ["A full one", [tree([1, 2, 3, 4, 5, 6, 7])], [[1], [2, 3], [4, 5, 6, 7]]], ["A gap in the row", [tree([1, 2, 3, 4, null, null, 5])], [[1], [2, 3], [4, 5]]], ["Only right ones", [tree([1, null, 2, null, 3])], [[1], [2], [3]]], ["The same value again", [tree([2, 2, 2])], [[2], [2, 2]]]],
    big: { says: "a full tree of 1,023", args: () => [tree(Array.from({ length: 1023 }, (_, i) => i))] },
    summary: "A queue gives you them in order, and counting who’s waiting tells you where the row ends.",
    practises: ["Use a queue to go across instead of down", "Take a whole row out before you start the next"],
    hints: ["If you go as deep as you can first, you’ll meet them in the wrong order. Who should go next?", "Put the top one in a queue. When somebody comes out, their two go in at the back.", "When a row’s about to start, everybody waiting is in that row. Count them, and take out exactly that many."],
    why: "Going down first would take you to the bottom left before you’d seen the second row. A queue does the opposite: whoever’s been waiting longest goes next, so everybody in one row comes out before anybody in the row below. That gets the order right, and one more idea gets you the rows. At the moment a row begins, the queue holds that row and nobody else. So count it, take out exactly that many, and put their children on the back. When you’ve done that many, the queue’s holding the next row.",
    steps: ["3’s waiting. That’s a row of one. Out it comes, and 9 and 20 go in.", "Two are waiting, so this row has two. 9 comes out with nobody under it. 20 comes out, and 15 and 7 go in.", "Two are waiting again: 15 and 7. Nobody’s under them.", "Nobody’s waiting, so that’s all of it."],
    time: "O(n)", room: "O(n)", lessons: ["tree-traversals"],
    javascript: `function treeRows(root) {
  const rows = [];
  let waiting = root === null ? [] : [root];
  while (waiting.length > 0) {
    const row = [], next = [];
    for (const node of waiting) {
      row.push(node.value);
      if (node.left !== null) next.push(node.left);
      if (node.right !== null) next.push(node.right);
    }
    rows.push(row);
    waiting = next;
  }
  return rows;
}`,
    python: `def treeRows(root):
    rows = []
    waiting = [] if root is None else [root]
    while waiting:
        row, following = [], []
        for node in waiting:
            row.append(node["value"])
            if node["left"] is not None:
                following.append(node["left"])
            if node["right"] is not None:
                following.append(node["right"])
        rows.append(row)
        waiting = following
    return rows`,
  }),
  make({
    id: "most-common", title: "The most common few", category: "Heaps", difficulty: "Medium", fn: "mostCommon", takes: ["values", "k"],
    ask: "Which few numbers turn up most often in a list?",
    exactly: "Given a list of whole numbers and a number k, return the k different numbers that turn up most often, with the most common first. If two turn up the same number of times, the smaller number comes first. There are always at least k different numbers.",
    limits: ["1 ≤ values.length ≤ 50,000", "1 ≤ k ≤ how many different numbers there are", "Every number is between −10,000 and 10,000"],
    examples: [["The top two", [[1, 1, 1, 2, 2, 3], 2], [1, 2], "1 turns up three times and 2 turns up twice. 3 only turns up once."], ["A tie", [[5, 4, 5, 4, 6], 1], [4], "4 and 5 both turn up twice. 4’s smaller, so it wins."]],
    cases: [["Only one number", [[7], 1], [7]], ["All of them", [[3, 1, 3, 2], 3], [3, 1, 2]], ["Everything once", [[9, 8, 7], 2], [7, 8]], ["Below 0", [[-1, -1, 2, 2, 2], 2], [2, -1]], ["Three the same", [[1, 2, 3, 1, 2, 3], 2], [1, 2]], ["The best comes last", [[4, 6, 6, 9, 9, 9], 2], [9, 6]]],
    big: { says: "3,000 numbers", args: () => [numbers(3000, 0, 2500), 5] },
    summary: "Count them, then keep only the best few and let the worst of those go.",
    practises: ["Use counts to turn a list into a contest", "Keep the k best with the worst of them on top"],
    hints: ["First you need to know how often each one turns up. What would you keep that in?", "You could put them all in order by count. But you only want a few. Do you need the rest in order?", "Keep k of them, with the worst on top. When a better one comes along, the worst goes."],
    why: "It’s two jobs. Counting is a map. Then you want the best k of the counts, and putting all of them in order does far more than you asked for. Keep a heap of the best k so far with the worst of them on top, because that’s the only one you ever need to compare with. Add each number, and if there are now more than k, take the top one out. Each number costs log k and not log n, so when k’s small it’s nearly free. At the end they come out worst first, so turn them round. The tie rule goes into what “worse” means: turning up less often, or as often but with a bigger number.",
    steps: ["Counts are 1 three times, 2 twice, 3 once.", "Add 1, then add 2. That’s two, and the worst of them, 2, is on top.", "Add 3. That’s three, which is one too many. The worst is 3, so it goes.", "They come out as 2, then 1. Turned round: 1, 2."],
    time: "O(n log k)", room: "O(n)", lessons: ["technique-heap-top-k", "technique-frequency-signatures"],
    javascript: `function mostCommon(values, k) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  const worse = (a, b) => (counts.get(a) !== counts.get(b) ? counts.get(a) < counts.get(b) : a > b);
  const best = [];
  function swap(i, j) {
    [best[i], best[j]] = [best[j], best[i]];
  }
  function push(value) {
    best.push(value);
    let i = best.length - 1;
    while (i > 0 && worse(best[i], best[(i - 1) >> 1])) {
      swap(i, (i - 1) >> 1);
      i = (i - 1) >> 1;
    }
  }
  function pop() {
    swap(0, best.length - 1);
    const top = best.pop();
    let i = 0;
    while (true) {
      let worst = i;
      for (const down of [2 * i + 1, 2 * i + 2]) {
        if (down < best.length && worse(best[down], best[worst])) worst = down;
      }
      if (worst === i) return top;
      swap(i, worst);
      i = worst;
    }
  }
  for (const value of counts.keys()) {
    push(value);
    if (best.length > k) pop();
  }
  const out = [];
  while (best.length > 0) out.push(pop());
  return out.reverse();
}`,
    python: `import heapq

def mostCommon(values, k):
    counts = {}
    for value in values:
        counts[value] = counts.get(value, 0) + 1
    best = []
    for value, count in counts.items():
        heapq.heappush(best, (count, -value))
        if len(best) > k:
            heapq.heappop(best)
    out = []
    while best:
        count, value = heapq.heappop(best)
        out.append(-value)
    return out[::-1]`,
  }),
  make({
    id: "running-middle", title: "The middle so far", category: "Heaps", difficulty: "Hard", fn: "runningMiddle", takes: ["values"],
    ask: "Numbers arrive one at a time. After each one, what’s the middle of everything that’s come so far?",
    exactly: "Given a list of whole numbers, return a list of the same length. In each place, put the median of the numbers up to and including that one: the middle one when they’re in order, or halfway between the two middle ones when there’s an even number of them.",
    limits: ["0 ≤ values.length ≤ 10,000", "Every number is between −100,000 and 100,000"],
    examples: [["Three arrive", [[5, 2, 8]], [5, 3.5, 5], "First there’s only 5. Then 2 and 5, and halfway between is 3.5. Then 2, 5, 8, and the middle’s 5."], ["Going up", [[1, 2, 3, 4]], [1, 1.5, 2, 2.5], "The middle goes up by a half each time, because the new one’s always the biggest."]],
    cases: [["Nothing arrives", [[]], []], ["Only one", [[7]], [7]], ["Going down", [[4, 3, 2, 1]], [4, 3.5, 3, 2.5]], ["All the same", [[2, 2, 2]], [2, 2, 2]], ["Below 0", [[-5, 5, -10]], [-5, 0, -5]], ["Back and forth", [[1, 9, 2, 8, 5]], [1, 5, 2, 5, 5]]],
    big: { says: "2,000 numbers", args: () => [numbers(2000, -5000, 5000)] },
    summary: "Two heaps back to back, so that the middle’s always on top.",
    practises: ["Split things in half and keep only the edges handy", "Keep two halves the same size as things arrive"],
    hints: ["You don’t need them all in order. You only ever look at the one or two in the middle.", "Split them into a smaller half and a bigger half. Which one do you need from each?", "The biggest of the small ones and the smallest of the big ones. After each new number, keep the halves level."],
    why: "The middle only depends on one or two numbers, so don’t keep everything in order. Split them into a smaller half and a bigger half. From the smaller half you need the biggest, and from the bigger half you need the smallest, and a heap hands you exactly that. When a number comes, put it into the small half, then move the small half’s biggest across to the big half. That way everything in one is still below everything in the other. If the big half’s now got more, move its smallest back. So the small half always has the same number, or one more. If it’s got one more, its top’s the middle. If they’re level, it’s halfway between the two tops.",
    steps: ["5 goes into the small half, across to the big half, and back. The small half has 5, so the middle’s 5.", "2 goes in. The small half’s biggest is 5, so 5 goes across. They’re level: (2 + 5) ÷ 2 is 3.5.", "8 goes in and straight across. The big half has 5 and 8, so 5 comes back.", "The small half has 2 and 5. Its biggest is 5."],
    time: "O(n log n)", room: "O(n)", lessons: ["heap-invariants"],
    javascript: `${heapCode}

function runningMiddle(values) {
  // The small half is kept as minuses, so its biggest is on top.
  const small = [], big = [], out = [];
  for (const value of values) {
    push(small, -value);
    push(big, -pop(small));
    if (big.length > small.length) push(small, -pop(big));
    out.push(small.length > big.length ? 0 - small[0] : (big[0] - small[0]) / 2);
  }
  return out;
}`,
    python: `import heapq

def runningMiddle(values):
    # The small half is kept as minuses, so its biggest is on top.
    small, big, out = [], [], []
    for value in values:
        heapq.heappush(small, -value)
        heapq.heappush(big, -heapq.heappop(small))
        if len(big) > len(small):
            heapq.heappush(small, -heapq.heappop(big))
        if len(small) > len(big):
            out.append(-small[0])
        else:
            out.append((big[0] - small[0]) / 2)
    return out`,
  }),
];
