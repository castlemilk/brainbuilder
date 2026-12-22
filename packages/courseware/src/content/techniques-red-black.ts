import type { TechniqueLesson } from "../technique-types";

/** Original teaching case: an insertion-only, numeric-key LLRB set. */
export const redBlackTechniques: TechniqueLesson[] = [
  {
    id: "technique-red-black-insertion",
    title: "How do red links keep an ordered tree short?",
    group: "Trees & Heaps",
    summary: "Trace left-leaning red-black insertion, repair rotations and color splits, then check every ordering and balance invariant.",
    prerequisites: ["technique-bst-rotations"],
    objectives: [
      "Interpret a red link as the two-key node of a 2–3 search tree.",
      "Apply the ordered left rotation, right rotation and color-flip repairs during insertion.",
      "Check BST ordering, left-leaning red links and equal black height after a complete insertion.",
      "Choose an ordered tree when predecessor, successor or range operations matter.",
    ],
    recognition: "Choose a balanced search tree for changing keys that must remain ordered, especially neighbor or range queries. A hash table suits exact-key membership; a heap suits repeatedly taking the smallest or largest key. Their operations answer different questions. This lesson implements a left-leaning red-black (LLRB) set with insertion, membership and sorted traversal; deletion and augmented rank/select need additional algorithms.",
    why: "An ordinary BST can become a chain when sorted keys arrive. In this LLRB variant, one left red link joins two keys into a conceptual 2–3-tree node. Contracting red links leaves a tree whose root-to-null paths have the same black height. Red links cannot be consecutive, so an actual path has at most about twice as many links as the contracted path. This gives logarithmic height and logarithmic worst-case search and insertion. A node’s red field describes its incoming link, not a separate ordering rule. Null links are black and the public root is black. The left-leaning restriction belongs to this variant; general red-black trees may allow right red links.",
    invariant: "After each complete insertion: all left-subtree keys are smaller and all right-subtree keys larger; the root and null links are black; no right link is red; no red node has a red child; every root-to-null path has equal black height. Temporary violations during the recursive return are repaired before the operation finishes. Rotations preserve inorder order and transfer the old subtree root’s color to the promoted node.",
    resolution: "Red left links join two keys into conceptual 2–3-tree nodes. Equal black height keeps that contracted tree balanced, and the ban on consecutive reds limits how much each path can expand. Rotations preserve key order while transferring link colors; color splits restore the representation after insertion. These rules keep search and insertion logarithmic. This lesson's left-leaning insertion repairs do not implement deletion.",
    diagram: {
      alt: "Finished tree after inserting 30,20,10,25,27: root 27B; left child 20R with children 10B and 25B; right child 30B. Each of 10,25,30 has two black NIL children. B means black incoming link, R means red incoming link. Every root-to-NIL path has three black entries including the root and NIL; paths through 20R count no black entry at 20.",
      caption: "Exact finished insertion state. B = black, R = red; NIL is a black terminal link. The red link joins 20 and 27 into a conceptual two-key node. All six root-to-NIL paths have black height 3.",
      nodes: [
        { id: "root27", label: "27B", x: 300, y: 35 },
        { id: "node20", label: "20R", x: 180, y: 115 },
        { id: "node30", label: "30B", x: 460, y: 115 },
        { id: "node10", label: "10B", x: 90, y: 205 },
        { id: "node25", label: "25B", x: 260, y: 205 },
        { id: "nil30l", label: "NIL B", x: 415, y: 205 },
        { id: "nil30r", label: "NIL B", x: 510, y: 205 },
        { id: "nil10l", label: "NIL B", x: 45, y: 300 },
        { id: "nil10r", label: "NIL B", x: 135, y: 300 },
        { id: "nil25l", label: "NIL B", x: 215, y: 300 },
        { id: "nil25r", label: "NIL B", x: 305, y: 300 },
      ],
      edges: [
        { from: "root27", to: "node20", label: "red" },
        { from: "root27", to: "node30" },
        { from: "node20", to: "node10" },
        { from: "node20", to: "node25" },
        { from: "node30", to: "nil30l" },
        { from: "node30", to: "nil30r" },
        { from: "node10", to: "nil10l" },
        { from: "node10", to: "nil10r" },
        { from: "node25", to: "nil25l" },
        { from: "node25", to: "nil25r" },
      ],
    },
    comparison: {
      question: "A changing schedule needs exact-key lookup, the next later key, and sorted ranges. Which operations does each structure actually make easy?",
      steps: [
        { title: "Balanced ordered tree", body: "Membership, predecessor and successor can follow ordering in O(log(n+1)) worst-case time. Range traversal can take O(log(n+1)+k) for k reported keys with suitable traversal methods. Minimum or maximum can be found in O(log(n+1)); augmented or cached extremes can change that bound. These are capabilities of the ordered-tree structure, not all methods implemented by this lesson’s insertion-only set." },
        { title: "Hash table", body: "Exact-key membership and insertion are expected O(1) under a suitable hashing and resizing model. There is no search-tree ordering to guide successor or a sorted range: an ordinary hash table needs a scan or a separate ordered index. Worst-case collision behavior is a different guarantee from the tree’s logarithmic worst-case operations." },
        { title: "Binary heap", body: "Peeking at its chosen extreme is O(1), and insertion or removing that extreme is O(log(n+1)). Its partial ordering does not guide arbitrary exact-key membership, predecessor or successor. Without an extra index, finding an arbitrary key can require O(n) scanning; sorted output generally requires repeated removal or additional sorting." },
      ],
      answer: "For frequently changing keys plus next-later-key and sorted-range queries, choose a balanced ordered tree or an ordered-map library with those methods. For exact membership alone, a hash table often fits; for repeatedly taking the next minimum, a heap often fits. Decide from required operations and guarantees, then add the relevant methods rather than assuming one structure wins every workload.",
    },
    practiceNote: "This extension teaches red-black insertion and invariant checks. The public coding runner currently offers BST search/insertion and a single-root-rotation exercise; it has no full red-black insertion or deletion coding challenge. The graded checks here assess the stated tree states and operation choices, and do not mark a red-black coding problem solved.",
    steps: [
      { title: "Read the notation and insert 30", body: "Write 30B for a node with a black incoming link and 20R for a red one; omitted children are black null links. Start empty, insert 30 as red, then blacken the public root: 30B. A new red link adds a key without initially adding a black level." },
      { title: "Attach 20 as a left red link", body: "Insert 20 left of 30. The finished tree is 30B(left 20R). No repair is needed: this encodes one 2–3-tree node containing [20,30]. Search still compares one key at a time using the ordinary BST rule." },
      { title: "Insert 10, rotate right and split", body: "Inserting 10 produces 30B →left 20R →left 10R, two consecutive red links. Rotate right at 30: the local root becomes 20B with children 10R and 30R. Flip these three colors to 20R with 10B and 30B, then blacken the public root. Finished tree: 20B(left 10B, right 30B). The temporary three-key node split raises the black level uniformly." },
      { title: "Insert 25 without inventing a split", body: "25 belongs left of 30, giving 20B(left 10B, right 30B(left 25R)). Each root-to-null path still crosses two real black nodes. Do not recolor merely because a red link exists: this left red link is a valid two-key encoding." },
      { title: "Insert 27 and repair the local return", body: "27 first attaches right of 25. On returning through 25, rotate left: 27R(left 25R). On returning through 30, the consecutive left reds trigger a right rotation: 27B(left 25R, right 30R). Flip colors: 27R(left 25B, right 30B). Apply these checks in left-rotate, right-rotate, color-flip order at each return." },
      { title: "Repair the parent and inspect the result", body: "At 20, the right child 27 is red and the left child 10 is black, so rotate left at 20. Final tree: 27B(left 20R(left 10B, right 25B), right 30B). Inorder is [10,20,25,27,30]. Counting the terminal null as one black entry, every root-to-null path has black height 3; the longest path contains three real nodes." },
      { title: "Check duplicates and choose the operation", body: "Inserting 20 again keeps the same five distinct keys: this implementation is a set, so duplicates add no node. Membership for 25 follows 27→20→25 and succeeds. Rotations do not change which keys exist. Ordered traversal visits every key, so it costs O(n), even though one membership query costs O(log(n+1)). The code includes a whole-tree validator for learning; running that validator after every production update would itself cost O(n) per update." },
    ],
    javascript: `function llrbRed(node) { return node !== null && node.red; }

function llrbRotateLeft(node) {
  const pivot = node.right;
  node.right = pivot.left;
  pivot.left = node;
  pivot.red = node.red;
  node.red = true;
  return pivot;
}

function llrbRotateRight(node) {
  const pivot = node.left;
  node.left = pivot.right;
  pivot.right = node;
  pivot.red = node.red;
  node.red = true;
  return pivot;
}

function llrbInsert(root, key) {
  function add(node) {
    if (node === null) return {key, red: true, left: null, right: null};
    if (key < node.key) node.left = add(node.left);
    else if (key > node.key) node.right = add(node.right);
    // Equality keeps the existing node: distinct-key set semantics.
    if (llrbRed(node.right) && !llrbRed(node.left))
      node = llrbRotateLeft(node);
    if (llrbRed(node.left) && llrbRed(node.left.left))
      node = llrbRotateRight(node);
    if (llrbRed(node.left) && llrbRed(node.right)) {
      node.red = !node.red;
      node.left.red = !node.left.red;
      node.right.red = !node.right.red;
    }
    return node;
  }
  const next = add(root);
  next.red = false;
  return next;
}

function llrbHas(root, key) {
  while (root !== null) {
    if (key === root.key) return true;
    root = key < root.key ? root.left : root.right;
  }
  return false;
}

function llrbInorder(root) {
  const result = [];
  function visit(node) {
    if (node === null) return;
    visit(node.left); result.push(node.key); visit(node.right);
  }
  visit(root);
  return result;
}

function llrbInspect(root) {
  let valid = !llrbRed(root);
  function visit(node, lower, upper) {
    if (node === null) return {blackHeight: 1, height: 0};
    if (!Number.isFinite(node.key) || !(lower < node.key && node.key < upper)) valid = false;
    if (llrbRed(node.right)) valid = false;
    if (node.red && (llrbRed(node.left) || llrbRed(node.right))) valid = false;
    const left = visit(node.left, lower, node.key);
    const right = visit(node.right, node.key, upper);
    if (left.blackHeight !== right.blackHeight) valid = false;
    return {
      blackHeight: left.blackHeight + (node.red ? 0 : 1),
      height: 1 + Math.max(left.height, right.height)
    };
  }
  const shape = visit(root, -Infinity, Infinity);
  return {valid, ...shape};
}

function redBlackSummary(keys, query) {
  // Contract: keys and query are finite numbers. No deletion operation here.
  let root = null;
  for (const key of keys) root = llrbInsert(root, key);
  return {
    ordered: llrbInorder(root), contains: llrbHas(root, query),
    root: root === null ? null : root.key, ...llrbInspect(root)
  };
}`,
    python: `def llrbRed(node):
    return node is not None and node["red"]

def llrbRotateLeft(node):
    pivot = node["right"]
    node["right"] = pivot["left"]
    pivot["left"] = node
    pivot["red"] = node["red"]
    node["red"] = True
    return pivot

def llrbRotateRight(node):
    pivot = node["left"]
    node["left"] = pivot["right"]
    pivot["right"] = node
    pivot["red"] = node["red"]
    node["red"] = True
    return pivot

def llrbInsert(root, key):
    def add(node):
        if node is None:
            return {"key": key, "red": True, "left": None, "right": None}
        if key < node["key"]:
            node["left"] = add(node["left"])
        elif key > node["key"]:
            node["right"] = add(node["right"])
        # Equality keeps the existing node: distinct-key set semantics.
        if llrbRed(node["right"]) and not llrbRed(node["left"]):
            node = llrbRotateLeft(node)
        if llrbRed(node["left"]) and llrbRed(node["left"]["left"]):
            node = llrbRotateRight(node)
        if llrbRed(node["left"]) and llrbRed(node["right"]):
            node["red"] = not node["red"]
            node["left"]["red"] = not node["left"]["red"]
            node["right"]["red"] = not node["right"]["red"]
        return node
    result = add(root)
    result["red"] = False
    return result

def llrbHas(root, key):
    while root is not None:
        if key == root["key"]:
            return True
        root = root["left"] if key < root["key"] else root["right"]
    return False

def llrbInorder(root):
    result = []
    def visit(node):
        if node is None:
            return
        visit(node["left"])
        result.append(node["key"])
        visit(node["right"])
    visit(root)
    return result

def llrbInspect(root):
    import math
    valid = not llrbRed(root)
    def visit(node, lower, upper):
        nonlocal valid
        if node is None:
            return {"blackHeight": 1, "height": 0}
        if not math.isfinite(node["key"]) or not lower < node["key"] < upper:
            valid = False
        if llrbRed(node["right"]):
            valid = False
        if node["red"] and (llrbRed(node["left"]) or llrbRed(node["right"])):
            valid = False
        left = visit(node["left"], lower, node["key"])
        right = visit(node["right"], node["key"], upper)
        if left["blackHeight"] != right["blackHeight"]:
            valid = False
        return {
            "blackHeight": left["blackHeight"] + (0 if node["red"] else 1),
            "height": 1 + max(left["height"], right["height"])
        }
    shape = visit(root, float("-inf"), float("inf"))
    return {"valid": valid, **shape}

def redBlackSummary(keys, query):
    # Contract: keys and query are finite numbers. No deletion operation here.
    root = None
    for key in keys:
        root = llrbInsert(root, key)
    return {
        "ordered": llrbInorder(root), "contains": llrbHas(root, query),
        "root": None if root is None else root["key"], **llrbInspect(root)
    }`,
    example: {
      functionName: "redBlackSummary",
      args: [[30, 20, 10, 25, 27, 20], 25],
      expected: { ordered: [10, 20, 25, 27, 30], contains: true, root: 27, valid: true, blackHeight: 3, height: 3 },
    },
    complexity: {
      time: "Each insertion or membership query: O(log(n+1)) worst case for n distinct keys. Building m supplied keys: O(m log(n+1)); sorted traversal and whole-tree validation: O(n).",
      space: "O(n) stored nodes; insertion recursion O(log(n+1)). The demonstration summary stores O(n) traversal output; validation uses O(log(n+1)) stack on a valid tree.",
    },
    pitfalls: [
      "A red node’s field represents its incoming link. A promoted pivot inherits the old root’s color; simply swapping pointers is insufficient.",
      "Test the repair conditions in their stated order on the returned subtree, then blacken the public root.",
      "A general red-black tree may have right red links; this lesson deliberately checks the stronger left-leaning 2–3 variant.",
      "Equal black height includes every terminal null path, even a missing child directly below an internal node.",
      "Repeated keys are ignored in this set. A key/value map should replace the existing value; a multiset needs an explicit count policy.",
      "Insertion repairs do not implement deletion. Removing a black node requires a different balance-preservation algorithm.",
    ],
    check: {
      question: "During an insertion return, a subtree is rooted at 8B, with only a right child 12R. Which repair restores the left-leaning form?",
      correctOptionId: "left",
      options: [
        { id: "left", label: "Rotate left: 12B becomes root with left child 8R.", feedback: "The right red child is promoted and inherits the old black color. The lowered 8 becomes red, preserving both ordering and black height." },
        { id: "paint", label: "Paint 12 black and leave the shape unchanged.", feedback: "That adds a black entry only on the right path. The left null path then has a different black height." },
        { id: "right", label: "Rotate right at 8.", feedback: "A right rotation promotes a left child. This subtree has no left child, so that repair cannot apply." },
      ],
    },
    challenges: [
      {
        question: "Use the lesson’s insertion rules for fresh keys [9,7,5]. After the entire third insertion and root blackening, which tree is valid?",
        correctOptionId: "split",
        options: [
          { id: "split", label: "7B with left child 5B and right child 9B.", feedback: "The consecutive left reds trigger a right rotation, two red children trigger a color flip, and the final root is blackened." },
          { id: "reds", label: "7B with left child 5R and right child 9R.", feedback: "This is a temporary state before the color split. A finished 2–3 LLRB tree cannot retain a right red link." },
          { id: "chain", label: "9B →left 7R →left 5R.", feedback: "Two consecutive red links remain. The right rotation must repair this chain on the recursive return." },
        ],
      },
      {
        question: "New keys arrive throughout the day. You need the greatest stored key below each query and occasional sorted ranges. Which structure directly supports this operation mix?",
        correctOptionId: "ordered",
        options: [
          { id: "ordered", label: "A balanced ordered search tree with predecessor and range methods.", feedback: "Tree ordering guides predecessor search in logarithmic time and lets a range traversal skip irrelevant subtrees. Those methods extend the same ordered-tree structure." },
          { id: "hash", label: "A hash set alone, using its exact-key lookup for predecessor.", feedback: "Exact-key membership does not locate the closest smaller key. A hash set would need additional scanning or an ordered structure." },
          { id: "heap", label: "A minimum heap alone, because its root is sorted.", feedback: "The root exposes one extreme. Arbitrary predecessor and range queries do not follow a heap’s partial-order invariant." },
        ],
      },
    ],
    sourceIds: ["princeton-balanced", "princeton-red-black-code", "princeton-hash", "princeton-pq"],
  },
];
