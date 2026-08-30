import {
  audio,
  codeTrace,
  diagram,
  lab,
  lesson,
  project,
  quiz,
  reflection,
  simulation,
  text,
  type CourseLesson
} from "../index";

export const treesLessons: CourseLesson[] = [
  lesson(
    "bst-insert",
    "Binary Search Tree: Insert & Search",
    "Keep values ordered by walking left for smaller and right for larger, then insert or search at the empty spot.",
    [
      "Explain how insert preserves BST ordering",
      "Trace a search from the root"
    ],
    [
      text("bst-insert-read", "What it does", [
        "A BST node stores a value plus left and right children.",
        "To insert, start at the root and go left when the value is smaller, right when larger, until you reach an empty child.",
        "To search, follow the same rule and stop when the value matches or a null child is reached.",
        "Search and insert both take time proportional to the tree height."
      ]),
      audio("bst-insert-audio", "BST insert audio", "A search tree is a decision path. At every node, one comparison decides the next hop: smaller goes left, larger goes right, until an empty child becomes the new node's home. Search follows the identical route. Both finish in time proportional to the height — balanced is fast, lopsided is a linked list in disguise.", 57),
      codeTrace(
        "bst-insert-trace",
        "BST insert and search",
        `class TreeNode {
  value: number;
  left: TreeNode | null = null;
  right: TreeNode | null = null;
  constructor(value: number) { this.value = value; }
}
class BST {
  root: TreeNode | null = null;
  insert(value: number): void {
    const node = new TreeNode(value);
    if (!this.root) { this.root = node; return; }
    let current = this.root;
    while (true) {
      if (value < current.value) {
        if (!current.left) { current.left = node; break; }
        current = current.left;
      } else {
        if (!current.right) { current.right = node; break; }
        current = current.right;
      }
    }
  }
  search(value: number): boolean {
    let current = this.root;
    while (current) {
      if (value === current.value) return true;
      current = value < current.value ? current.left : current.right;
    }
    return false;
  }
}`,
        [
          "Create the new node",
          "If the tree is empty, make it the root",
          "Go left when the value is smaller",
          "Go right when the value is larger or equal",
          "Stop at the empty child and attach the node"
        ]
      ),
      simulation("bst-insert-sim", "BST insert walk", "svg", "heap-bst-tree", ["step", "play", "reset"], "Insert and search cost follow the tree height."),
      lab(
        "bst-insert-lab",
        "Walk the search path",
        "anime",
        "coding-lab",
        "Implement searchPath(values, target): insert values into an empty BST in order, then return the array of node values visited while searching for target. Stop on a hit or when the next child slot is empty.",
        "Returns [8,12,10] for the demo tree searching 10, and stops at [8,12,14] when 15 is absent.",
        22,
        `function searchPath(values, target) {
  // Insert every value into a BST of { value, left, right } nodes.
  // Then walk from the root, collecting each visited value,
  // until the target is found or the next child is empty.
  return [];
}`,
        [
          { args: [[8, 4, 12, 10, 14, 2], 10], expected: [8, 12, 10] },
          { args: [[8, 4, 12, 10, 14, 2], 2], expected: [8, 4, 2] },
          { args: [[8, 4, 12, 10, 14, 2], 15], expected: [8, 12, 14] }
        ],
        [
          "Insert first: at each node go left when the new value is smaller, right otherwise, and attach at the first empty child.",
          "Searching and inserting walk the same way — compare against node.value to choose left or right.",
          "Push each visited node's value before moving; return the moment target equals node.value or the child slot is empty."
        ]
      ),
      quiz(
        "bst-insert-check",
        "What is the time complexity of BST search in a balanced tree?",
        "opt-logn",
        undefined,
        {
          options: [
            { id: "opt-logn", label: "O(log n) by height" },
            { id: "opt-n", label: "O(n) always — even when the tree is balanced" },
            { id: "opt-1", label: "O(1) — jumps straight to the value" }
          ],
          feedback: "Right. In a balanced tree the height is about log n, so each step halves the remaining subtree.",
          incorrectFeedback: "Not yet. Cost follows the tree height, not the node count directly."
        }
      ),
      reflection(
        "bst-insert-reflection",
        "Why can a BST's search degrade toward O(n), and what fixes it?"
      )
    ]
  ),
  lesson(
    "tree-traversals",
    "Tree Traversals",
    "Review and deepen: recall the four orders you met in Trees & Heaps, then apply them to teardown and serialization.",
    [
      "Recall the four traversal orders before reading",
      "Choose the right order for teardown and rebuild"
    ],
    [
      text("tree-traversals-read", "What it does", [
        "You named these four orders in the Trees & Heaps unit — try the check below from memory before reading further.",
        "Inorder visits left, then root, then right; for a BST this yields sorted order.",
        "Preorder visits root first, useful for copying a tree; postorder visits children before the root, useful for deleting one.",
        "Level order visits by distance from the root using a queue (breadth-first)."
      ]),
      audio("tree-traversals-audio", "Tree traversals audio", "Traversals are just questions about order. Inorder: left, root, right — on a search tree the answer comes out sorted. Preorder prints the root before its children, handy for rebuilding a copy. Postorder finishes children first, which is the safe way to delete. Level order walks by distance with a queue.", 56),
      codeTrace(
        "tree-traversals-trace",
        "Traversal implementations",
        `function inorder(root: TreeNode | null, out: number[] = []): number[] {
  if (root) { inorder(root.left, out); out.push(root.value); inorder(root.right, out); }
  return out;
}
function preorder(root: TreeNode | null, out: number[] = []): number[] {
  if (root) { out.push(root.value); preorder(root.left, out); preorder(root.right, out); }
  return out;
}
function postorder(root: TreeNode | null, out: number[] = []): number[] {
  if (root) { postorder(root.left, out); postorder(root.right, out); out.push(root.value); }
  return out;
}
function levelOrder(root: TreeNode | null): number[][] {
  if (!root) return [];
  const result: number[][] = [];
  const queue: TreeNode[] = [root];
  while (queue.length) {
    const size = queue.length;
    const level: number[] = [];
    for (let i = 0; i < size; i++) {
      const node = queue.shift()!;
      level.push(node.value);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.push(level);
  }
  return result;
}`,
        [
          "Inorder: left, root, right",
          "Preorder: root, left, right",
          "Postorder: left, right, root",
          "Level order uses a queue per depth",
          "Each order answers a different question"
        ]
      ),
      simulation("tree-traversals-sim", "Traversal orders", "svg", "heap-tree-walk", ["step", "play", "reset"], "Inorder yields sorted order for a BST."),
      quiz(
        "tree-traversals-check",
        "Which traversal should you use to delete every node of a tree safely?",
        "opt-post",
        undefined,
        {
          options: [
            { id: "opt-post", label: "Postorder: children before parent" },
            { id: "opt-pre", label: "Preorder: parent before children" },
            { id: "opt-in", label: "Inorder: left, parent, right" }
          ],
          feedback: "Right. A node may only be freed once its children are done, and postorder guarantees exactly that.",
          incorrectFeedback: "Not yet. Deleting a parent first orphans its children — which order guarantees children finish first?",
          optionFeedback: {
            "opt-pre": "Preorder frees the parent first, losing the pointers to its children before they are freed.",
            "opt-in": "Inorder frees the left child, then the parent — the right child's pointer dies with the parent before it is visited."
          }
        }
      ),
      reflection(
        "tree-traversals-reflection",
        "Which traversal would you use to serialize a tree so it can be rebuilt exactly?"
      )
    ]
  )
];
