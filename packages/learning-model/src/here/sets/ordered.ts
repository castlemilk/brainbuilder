import type { CodingProblem } from "../../coding";
import { tree, type Tree } from "../linked";
import { letters, make, numbers } from "../make";

const boxes = "Each box is {value, left, right}, where left and right are the boxes under it or null. The tree’s given as its top box, or null if it’s empty.";
const search = `${boxes} It’s a search tree, so everything under a box’s left is smaller than it and everything under its right is bigger, all the way down. No value’s in there twice.`;
/** A search tree of the even numbers up to twice this many, as short as it can be. */
const level = (count: number, first = 1): Tree => { if (count === 0) return null; const under = (count - 1) >> 1; return { value: (first + under) * 2, left: level(under, first), right: level(count - 1 - under, first + under + 1) }; };

const relabel = (node: Tree, to: (value: number) => number): Tree => node && { value: to(node.value), left: relabel(node.left, to), right: relabel(node.right, to) };
/** What’s in a tree, each one before what’s under it. */
const written = (node: Tree): number[] => (node ? [node.value, ...written(node.left), ...written(node.right)] : []);
/** A number written in letters, always this many of them. Different numbers never look the same until they run out of room. */
const code = (value: number, among: string, length: number): string => (length ? code(Math.floor(value / among.length), among, length - 1) + among[value % among.length] : "");

/** Search trees, tries and heaps. */
export const problems: readonly CodingProblem[] = [
  make({
    id: "leaving-the-club", title: "Leaving the club", category: "Binary Search Trees", difficulty: "Medium", fn: "leaveClub", takes: ["root", "leaving"],
    ask: "A club keeps its membership numbers in a search tree. Somebody’s leaving. Take their number out, and leave everybody else in the right order.",
    exactly: `${search} Take out the box with the given number and return the top box of what’s left. If it has nothing under it, it goes. If it has one box under it, that one moves up into its place, along with everything under it. If it has two, the smallest number on its right takes its place, and leaves the spot it was in. If the number isn’t there, return the tree as it was. Return null if nobody’s left.`,
    limits: ["0 ≤ boxes ≤ 10,000", "The tree’s at most 200 tall", "Every value is between −100,000 and 100,000"], changes: true,
    examples: [["Two under it", [tree([50, 30, 70, 20, 40, 60, 80]), 50], tree([60, 30, 70, 20, 40, null, 80]), "50 has boxes on both sides. The smallest on its right is 60, so 60 goes to the top and leaves its old spot under 70."], ["One under it", [tree([50, 30, 70, 20]), 30], tree([50, 20, 70]), "30 only has 20 under it. So 20 moves up, and now it hangs straight off 50."]],
    cases: [["Nobody in the club", [null, 5], null], ["The only member", [tree([5]), 5], null], ["Nothing under it", [tree([50, 30, 70]), 70], tree([50, 30])], ["One under it, on the right", [tree([50, 30, 70, null, 40, 60, 80]), 30], tree([50, 40, 70, null, null, 60, 80])], ["It isn’t there", [tree([50, 30, 70]), 65], tree([50, 30, 70])], ["The next one up has someone under it", [tree([50, 30, 70, 20, 40, 60, 80, null, null, null, null, null, 65]), 50], tree([60, 30, 70, 20, 40, 65, 80])], ["The next one up is right underneath", [tree([5, 3, 8, null, null, null, 9]), 5], tree([8, 3, 9])], ["The top one, with only a left", [tree([9, 4, null, 2, 6]), 9], tree([4, 2, 6])], ["Below 0", [tree([-5, -9, 0, null, -7]), -9], tree([-5, -7, 0])]],
    big: { says: "a full tree of 4,095", args: () => [level(4095), 4096] },
    summary: "Nothing under it, one under it, or two. The last one turns into one of the first two.",
    practises: ["Split a job into every situation it can be in", "Hand back whatever should hang here now"],
    hints: ["First find the box, the way you’d look up any number. Then see how many boxes hang under it. Do all three answers need the same work?", "With nothing or one box under it, whatever’s under it can hang where it was. With two, you need a number that’s bigger than all the left and smaller than the rest of the right.", "That number’s on the right side: go right once, then left until you can’t. Copy it into the box, then take it out of the right side. It has nothing on its left, so that’s one of the first two kinds."],
    why: "Finding the box is one walk down. What happens next depends on what’s under it. If a side’s empty, the other side can move up whole, because everything in it was already on the correct side of everybody above. That covers nothing and one together: the other side might be null, and that’s fine. With two sides, neither can move up on its own, because there’d be nowhere for the other to go. So keep the box and change the number in it. The next number up works, because it’s bigger than everything on the left and smaller than the rest of the right. It’s the leftmost on the right, so it’s got nothing on its left, and taking it out is the simple kind. What trips people up is the link from above. If each call hands back what should hang there now, the box above only has to store it, and the top isn’t a special case.",
    steps: ["50 is at the top, and it’s the one that’s leaving. It has 30 on its left and 70 on its right, so it’s got two.", "Go right to 70, then left as far as you can. That’s 60.", "Write 60 in the top box. Now 60 is in the tree twice.", "Take the old 60 out from under 70. It has nothing under it, so 70’s left becomes null."],
    time: "O(h) for how tall it is", room: "O(h) for how tall it is", lessons: ["technique-bst-search-insert", "bst-insert"], approach: "trees",
    javascript: `function leaveClub(root, leaving) {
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
}`,
    python: `def leaveClub(root, leaving):
    if root is None:
        return None
    if leaving < root["value"]:
        root["left"] = leaveClub(root["left"], leaving)
        return root
    if leaving > root["value"]:
        root["right"] = leaveClub(root["right"], leaving)
        return root
    if root["left"] is None:
        return root["right"]
    if root["right"] is None:
        return root["left"]
    following = root["right"]
    while following["left"] is not None:
        following = following["left"]
    root["value"] = following["value"]
    root["right"] = leaveClub(root["right"], following["value"])
    return root`,
  }),
  make({
    id: "short-price-tree", title: "As short as it can be", category: "Binary Search Trees", difficulty: "Medium", fn: "shortTree", takes: ["prices"],
    ask: "A shop’s prices are in a list, smallest first. Put them in a search tree that’s as short as it can be, so that looking one up never takes long.",
    exactly: "Given a list of different whole numbers with the smallest first, return a search tree that holds them all. The middle number goes at the top. If there are two in the middle, take the smaller one. What’s before it goes on the left and what’s after it goes on the right, and each side follows the same rule. Return the top box, where each box is {value, left, right}, with null where there’s nothing. Return null for an empty list.",
    limits: ["0 ≤ prices.length ≤ 10,000", "Every price is different, and they’re in order", "Every price is between −100,000 and 100,000"],
    examples: [["Five prices", [[2, 5, 8, 11, 14]], tree([8, 2, 11, null, 5, null, 14]), "8 is in the middle. The left has 2 and 5, and the smaller of those goes first. The right does the same with 11 and 14."], ["Only two", [[3, 7]], tree([3, null, 7]), "They’re both in the middle, so the smaller one goes on top and 7 hangs on its right."]],
    cases: [["No prices", [[]], null], ["One price", [[4]], tree([4])], ["Three", [[1, 2, 3]], tree([2, 1, 3])], ["Four, so two in the middle", [[1, 2, 3, 4]], tree([2, 1, 3, null, null, null, 4])], ["Six", [[1, 2, 3, 4, 5, 6]], tree([3, 1, 5, null, 2, 4, 6])], ["Seven fill it exactly", [[10, 20, 30, 40, 50, 60, 70]], tree([40, 20, 60, 10, 30, 50, 70])], ["The middle place, not the middle amount", [[1, 100, 101]], tree([100, 1, 101])], ["Below 0", [[-9, -4, 0, 3]], tree([-4, -9, 0, null, null, null, 3])]],
    summary: "Put the middle one on top, and both sides are the same job again.",
    practises: ["Pick the top so that both sides come out level", "Work on part of a list without copying it"],
    hints: ["If you put them in one at a time, smallest first, what shape would you get?", "The tree’s short when both sides hold about the same number. So which price should go on top?", "Take the middle one. Everything before it makes the left side and everything after it makes the right, and each of those is the same job on a shorter list. Pass along where the piece starts and ends."],
    why: "Put them in one at a time from the smallest and each one hangs on the right of the last. That’s a chain, and looking something up means walking along the whole of it. A tree’s short when its two sides are level, so the top has to be the number with as many before it as after it. That’s the middle of the list. It’s safe, too: the list’s in order, so everything before the middle is smaller and belongs on the left. Then each side’s a shorter list with the same question. Each step halves what’s left, so 10,000 prices only go 14 deep. What catches people out is copying. Cutting a new list for each side copies every number again on every row. Pass the first and last places instead, and nothing’s copied. When the first place has gone past the last, there’s nobody there, and that’s your null.",
    steps: ["The places go from 0 to 4. The middle’s place 2, so 8 goes on top.", "On the left are places 0 and 1. Halfway is 0.5, and rounding down gives place 0, so it’s 2.", "Nothing’s before the 2. After it there’s only 5, so 5 hangs on its right.", "On the right are places 3 and 4. 11 goes first, and 14 hangs on its right."],
    time: "O(n)", room: "O(log n), not counting the tree", lessons: ["bst-insert", "technique-tree-recursion"], approach: "trees",
    javascript: `function shortTree(prices) {
  function build(first, last) {
    if (first > last) return null;
    const middle = Math.floor((first + last) / 2);
    return {
      value: prices[middle],
      left: build(first, middle - 1),
      right: build(middle + 1, last),
    };
  }
  return build(0, prices.length - 1);
}`,
    python: `def shortTree(prices):
    def build(first, last):
        if first > last:
            return None
        middle = (first + last) // 2
        return {
            "value": prices[middle],
            "left": build(first, middle - 1),
            "right": build(middle + 1, last),
        }

    return build(0, len(prices) - 1)`,
  }),
  make({
    id: "quiz-third-place", title: "Who came third?", category: "Binary Search Trees", difficulty: "Medium", fn: "scoreAt", takes: ["root", "place"],
    ask: "A quiz keeps every score in a search tree. What was the third highest, or the tenth, or whichever place you’re asked for? Try not to look at every score.",
    exactly: `${search} Given the top box and a place, where 1 is the highest score, return the score that came in that place. The place is always one that’s there.`,
    limits: ["1 ≤ boxes ≤ 10,000", "The tree’s at most 200 tall", "1 ≤ place ≤ boxes", "Every score is between −100,000 and 100,000"],
    examples: [["Third place", [tree([50, 30, 70, 20, 40, 60, 80]), 3], 60, "From the highest down it goes 80, 70, 60. So 60 came third, and you never had to look at 30’s side."], ["Fourth place", [tree([50, 30, 70, 20, 40]), 4], 30, "It goes 70, 50, 40, 30. The right side runs out after one, then it’s the top, then on into the left."]],
    cases: [["Only one score", [tree([7]), 1], 7], ["The winner", [tree([50, 30, 70, 20, 40, 60, 80]), 1], 80], ["Last place", [tree([50, 30, 70, 20, 40, 60, 80]), 7], 20], ["All down the left", [tree([5, 4, null, 3, null, 2]), 3], 3], ["All down the right", [tree([1, null, 2, null, 3]), 2], 2], ["The winner has someone on their left", [tree([10, null, 20, 15]), 2], 15], ["Down a bit, then back up", [tree([50, 20, 60, null, 40, null, null, 30]), 4], 30], ["Below 0", [tree([-5, -8, -2]), 2], -5]],
    big: { says: "a full tree of 4,095, and third place", args: () => [level(4095), 3] },
    summary: "Go right as far as you can, count your way back, and stop as soon as you’re there.",
    practises: ["Visit a search tree from the biggest down", "Stop a walk as soon as you’ve got your answer"],
    hints: ["You could write every score down in order and count. How much of that list would you use?", "Where’s the highest score? And once you’ve seen it, where could the second highest be?", "Go right until you can’t, keeping everyone you pass. Take the newest one off and count it. Before you go back to anyone else, look at what’s on its left."],
    why: "In a search tree, a box’s whole right side beats it, and it beats its whole left side. So right, then this one, then left gives you the scores from the highest down. You could write them all out like that and pick one, but for third place that’s thousands of looks for the sake of three. Doing it a step at a time means you can stop. Walk right, and keep each box you pass on a pile, because its turn comes after everything on its right. When you can’t go any further, the one on top of the pile is the highest that’s left. Count it. If that’s your place, you’re done. If not, the next highest is somewhere on its left, so do the same from there. People often forget that last bit and go straight back up, which misses anybody on the left of the winner. The cost is the walk down and then one count for each place.",
    steps: ["Go right from 50 to 70 to 80. All three wait, with 80 on top.", "80 comes off. That’s first place. There’s nobody on its left.", "70 comes off. That’s second. It’s got 60 on its left, so 60 waits.", "60 comes off, and that’s third. Stop. 50 is still waiting, and nobody’s looked at 30."],
    time: "O(h + k) for how tall it is and which place", room: "O(h) for how tall it is", lessons: ["tree-traversals", "technique-tree-visit-order"], approach: "trees",
    javascript: `function scoreAt(root, place) {
  const waiting = [];
  let node = root, seen = 0;
  while (true) {
    while (node !== null) {
      waiting.push(node);
      node = node.right;
    }
    node = waiting.pop();
    seen++;
    if (seen === place) return node.value;
    node = node.left;
  }
}`,
    python: `def scoreAt(root, place):
    waiting = []
    node = root
    seen = 0
    while True:
        while node is not None:
            waiting.append(node)
            node = node["right"]
        node = waiting.pop()
        seen += 1
        if seen == place:
            return node["value"]
        node = node["left"]`,
  }),
  make({
    id: "tree-from-its-list", title: "Put the tree back together", category: "Binary Search Trees", difficulty: "Medium", fn: "putBack", takes: ["values"],
    ask: "Somebody took a search tree apart. All they kept is a list: each number, then everything on its left, then everything on its right. Build the tree again.",
    exactly: "Given a list of different whole numbers, return the top box of the search tree it came from. The list was made by writing down a box’s number first, then its whole left side the same way, then its whole right side the same way. Smaller numbers are on the left and bigger ones on the right. Each box is {value, left, right}, with null where there’s nothing. The list’s always one that a real search tree could make. Return null for an empty list.",
    limits: ["0 ≤ values.length ≤ 1,000", "The tree’s at most 500 tall", "Every value is between −100,000 and 100,000"],
    examples: [["Both sides", [[8, 3, 1, 6, 10, 14]], tree([8, 3, 10, 1, 6, null, 14]), "8 is first, so it’s the top. 3, 1 and 6 are smaller, so they’re its left side. 10 and 14 are its right."], ["Getting bigger", [[1, 2, 3]], tree([1, null, 2, null, 3]), "Each one’s bigger than the one before, so it hangs on that one’s right. It’s a chain."]],
    cases: [["An empty list", [[]], null], ["Only one", [[5]], tree([5])], ["Getting smaller", [[3, 2, 1]], tree([3, 2, null, 1])], ["A full one", [[4, 2, 1, 3, 6, 5, 7]], tree([4, 2, 6, 1, 3, 5, 7])], ["Zigzag", [[10, 2, 8, 4, 6]], tree([10, 2, null, null, 8, 4, null, null, 6])], ["All the way back to the top", [[20, 10, 5, 3, 30]], tree([20, 10, 30, 5, null, null, null, 3])], ["Below 0", [[-5, -10, -7, 0]], tree([-5, -10, 0, null, -7])]],
    big: { says: "240 numbers going down, then a full tree of 511", args: () => [[...Array.from({ length: 240 }, (_, i) => 9000 - i), ...written(level(511))]] },
    summary: "Take the next number only if it’s allowed here. If it isn’t, it belongs to somebody further up.",
    practises: ["Carry a limit down so that you never look ahead", "Share one place in a list between many calls"],
    hints: ["The first number’s the top. Which of the rest are on its left?", "You could look along for the first bigger number and split there, but then you’d look along again at every box. Could the next number tell you by itself whether it belongs here?", "Everything on the left has to be smaller than the box above it. Pass that down as a limit. If the next number’s over the limit, nothing hangs here, and somebody further up will want it."],
    why: "The first number’s the top, and the left side is everything up to the first number that’s bigger. Looking for that split works, but you’d do it at every box, and on a tree that’s all down one side that’s about n² looks. You don’t need to look ahead. Read the list once, left to right, and ask about the next number only: is it allowed here? Going left from a box, everything has to be smaller than that box, so its value’s the limit. Going right, the limit is whatever it was already. If the next number’s over the limit, this spot’s empty, and you leave the number where it is for somebody higher up. You don’t need a lower limit as well. Anything small enough to go on the left has already been taken by the left, because that side’s built first. The place in the list has to be shared by all the calls. Give each call its own copy and numbers get used twice.",
    steps: ["8 is first, with no limit. It’s the top. Its left side has a limit of 8.", "3 is under 8, so it goes there. Then 1 is under 3, so it’s 3’s left. Both sides of 1 are empty, because 6 is over 1 and over 3.", "Back at 3, on its right, the limit’s still 8. 6 is allowed.", "10 is over 8, so the left’s finished. On the right of 8 there’s no limit, so 10 goes there, and 14 goes on the right of that."],
    time: "O(n)", room: "O(h) for how tall it is, not counting the tree", lessons: ["technique-bst-ancestor-bounds", "technique-tree-visit-order"], approach: "trees",
    javascript: `function putBack(values) {
  let at = 0;
  function build(limit) {
    if (at === values.length || values[at] > limit) return null;
    const node = { value: values[at], left: null, right: null };
    at++;
    node.left = build(node.value);
    node.right = build(limit);
    return node;
  }
  return build(Infinity);
}`,
    python: `def putBack(values):
    at = 0

    def build(limit):
        nonlocal at
        if at == len(values) or values[at] > limit:
            return None
        node = {"value": values[at], "left": None, "right": None}
        at += 1
        node["left"] = build(node["value"])
        node["right"] = build(limit)
        return node

    return build(float("inf"))`,
  }),
  make({
    id: "grow-the-same-tree", title: "Would they grow the same tree?", category: "Binary Search Trees", difficulty: "Hard", fn: "growTheSame", takes: ["first", "second"],
    ask: "Two gardeners each grow a search tree by adding numbers one at a time, in their own order. Will they end up with the same tree? Try to say without growing either.",
    exactly: "Given two lists of whole numbers, return true if adding each list’s numbers to an empty search tree, from the front of the list to the back, gives two trees with the same numbers in the same places. Return false if not. A new number starts at the top, goes left if it’s smaller and right if it’s bigger, and stops at the first empty spot. Nothing’s in the same list twice. Two empty lists give the same tree.",
    limits: ["0 ≤ how many in each list ≤ 500", "Nothing’s in the same list twice", "Every number is between −100,000 and 100,000"],
    examples: [["A different order, the same tree", [[5, 3, 8, 1, 4], [5, 8, 3, 4, 1]], true, "5 is first in both, so it’s at the top. Then 3 comes before 1 and 4 in both lists, and 8 is on its own on the right."], ["A different top", [[5, 3, 8], [3, 5, 8]], false, "Whoever’s first is at the top and stays there. That’s 5 in one tree and 3 in the other."]],
    cases: [["Two empty lists", [[], []], true], ["One’s empty", [[1], []], false], ["Different further down", [[5, 3, 1, 4], [5, 1, 3, 4]], false], ["One number’s different", [[2, 1, 3], [2, 1, 4]], false], ["One has an extra", [[2, 1], [2, 1, 3]], false], ["Left and right mixed up together", [[10, 5, 15, 3, 7, 12, 20], [10, 15, 12, 20, 5, 7, 3]], true], ["All on one side", [[1, 2, 3], [1, 3, 2]], false], ["Below 0", [[0, -3, 3], [0, 3, -3]], true]],
    summary: "The first one’s the top. After that, only the order on each side matters.",
    practises: ["See what a tree looks like from the order it was made in", "Turn one question into the same question about two shorter lists"],
    hints: ["Which number’s at the top of each tree? How do you know?", "Once the top’s in, each number goes left or right of it. Does a number on the left ever care what’s happening on the right?", "Pull out the smaller ones, still in their order, and the bigger ones too. Both trees match if the tops match and the two sides do, and each side’s the same question again."],
    why: "The first number in a list is always the top, because it goes into an empty tree and nothing ever moves it. So if the first ones differ, you’re finished. If they match, every other number goes to one side or the other, and the two sides never affect each other. So the only thing that matters on the left is what order the smaller numbers came in, and the same goes for the right. How the two were mixed together makes no difference. That gives you two shorter questions of exactly the same kind. Pull out the smaller ones and the bigger ones, keeping their order, and ask again. It’s tempting to check that both lists hold the same numbers and stop there, but 5, 3, 1 and 5, 1, 3 do, and they grow different trees. If the lengths differ on some side, the trees can’t match, and checking that first saves you from running off the end of a list.",
    steps: ["Both lists have five numbers, and both start with 5. The tops match.", "The smaller ones are 3, 1, 4 in the first list and 3, 4, 1 in the second. Both start with 3.", "Under 3, the smaller ones are 1 and 1, and the bigger ones are 4 and 4. They match.", "Back at the top, the bigger ones are 8 and 8. Everything matches, so it’s true."],
    time: "O(n × h) for how tall the tree would be", room: "O(n × h) for how tall the tree would be", lessons: ["bst-insert", "technique-tree-recursion"], approach: "trees",
    javascript: `function growTheSame(first, second) {
  if (first.length !== second.length) return false;
  if (first.length === 0) return true;
  const top = first[0];
  if (second[0] !== top) return false;
  const smaller = (list) => list.filter((one) => one < top);
  const bigger = (list) => list.filter((one) => one > top);
  if (!growTheSame(smaller(first), smaller(second))) return false;
  return growTheSame(bigger(first), bigger(second));
}`,
    python: `def growTheSame(first, second):
    if len(first) != len(second):
        return False
    if len(first) == 0:
        return True
    top = first[0]
    if second[0] != top:
        return False
    smaller_first = [one for one in first if one < top]
    smaller_second = [one for one in second if one < top]
    if not growTheSame(smaller_first, smaller_second):
        return False
    bigger_first = [one for one in first if one > top]
    bigger_second = [one for one in second if one > top]
    return growTheSame(bigger_first, bigger_second)`,
  }),
  make({
    id: "pass-on-the-way-down", title: "Do you pass it on the way?", category: "Binary Search Trees", difficulty: "Hard", fn: "passOnTheWay", takes: ["root", "oneEnd", "middle", "otherEnd"],
    ask: "In this search tree you can only walk downwards. Can you walk from one number to another, starting at whichever end you like, and pass a third number on the way?",
    exactly: `${search} You’re given two ends and a middle: three different numbers that are all in the tree. Return true if one of the ends is somewhere above the middle one and the other end is somewhere under it. It doesn’t matter which end is which. Return false if not.`,
    limits: ["3 ≤ boxes ≤ 10,000", "The tree’s at most 200 tall", "The three numbers are different, and they’re all there"],
    examples: [["On the way", [tree([50, 30, 70, 20, 40, 60, 80, 10, 25]), 50, 20, 25], true, "From 50 you go down to 30, then 20, then 25. So you pass 20 on the way."], ["Over both of them", [tree([50, 30, 70, 20, 40]), 20, 30, 40], false, "30 is above both ends. To get from 20 to 40 you’d have to go up first, and that isn’t allowed."]],
    cases: [["Starting from the other end", [tree([50, 30, 70, 20, 40, 60, 80, 10, 25]), 25, 20, 50], true], ["Three in a row", [tree([50, 30, 70, 20, 40]), 50, 30, 20], true], ["It’s on another branch", [tree([50, 30, 70, 20, 40, 60, 80, 10, 25]), 50, 40, 25], false], ["Both ends are above it", [tree([50, 30, 70, 20, 40]), 50, 20, 30], false], ["Only the bottom end’s right", [tree([50, 30, 70, 20, 40]), 70, 30, 20], false], ["The middle one’s at the top", [tree([50, 30, 70]), 30, 50, 70], false], ["Turning both ways", [tree([10, null, 50, 30, null, 20, 40]), 10, 30, 40], true]],
    big: { says: "a full tree of 4,095", args: () => [level(4095), 8190, 7168, 4096] },
    summary: "Walk to the middle one and see who you pass. Then carry on down for the other end.",
    practises: ["Use the order in a search tree to walk straight to a number", "Answer two versions of a question with one walk"],
    hints: ["You could search under one end for the middle, then under the middle for the other end, then try it all the other way round. What are you walking over twice?", "There’s only one way down from the top to the middle one. If an end’s above it, where must you see it?", "Walk from the top to the middle and note which end you pass. Then keep walking from the middle, looking for the other end. If you passed neither, the answer’s no."],
    why: "From the top of a search tree to any number there’s exactly one way down, and everybody above that number is on it. So walk from the top to the middle one, and if either end’s above it, you’re bound to pass it. That tells you which end is the upper one without having to guess, and it means the other one has to be underneath. Now carry on from the middle, looking for that one. You always know which way to turn, because smaller’s left and bigger’s right, so it’s one more walk. If you find it, yes. If you run out of tree, no. What about passing both ends on the way to the middle? Then the one you’re left looking for is above, not below, so the second walk runs out and you still say no. If you pass neither, you can stop there. Searching everything under each box would work, but it looks at whole branches that the order’s already ruled out.",
    steps: ["You want 20, so start at 50. That’s one of the ends, so the one to find later is 25.", "20 is smaller than 50, so go left to 30. It’s smaller again, so go left to 20. That’s the middle one.", "Now look for 25 from here. It’s bigger than 20, so go right.", "There it is. 50 is above, 25 is below, and 20’s in between, so it’s true."],
    time: "O(h) for how tall it is", room: "O(1)", lessons: ["technique-bst-search-insert", "technique-bst-ancestor-bounds"], approach: "trees",
    javascript: `function passOnTheWay(root, oneEnd, middle, otherEnd) {
  const towards = (node, value) => (value < node.value ? node.left : node.right);
  let node = root, wanted = null;
  while (node.value !== middle) {
    if (node.value === oneEnd) wanted = otherEnd;
    if (node.value === otherEnd) wanted = oneEnd;
    node = towards(node, middle);
  }
  if (wanted === null) return false;
  while (node !== null && node.value !== wanted) node = towards(node, wanted);
  return node !== null;
}`,
    python: `def passOnTheWay(root, one_end, middle, other_end):
    def towards(node, value):
        return node["left"] if value < node["value"] else node["right"]

    node = root
    wanted = None
    while node["value"] != middle:
        if node["value"] == one_end:
            wanted = other_end
        if node["value"] == other_end:
            wanted = one_end
        node = towards(node, middle)
    if wanted is None:
        return False
    while node is not None and node["value"] != wanted:
        node = towards(node, wanted)
    return node is not None`,
  }),
  make({
    id: "swapped-badges", title: "Two people swapped badges", category: "Binary Search Trees", difficulty: "Hard", fn: "swapBack", takes: ["root"],
    ask: "Everybody’s badge number was in the right place in a search tree, until two people swapped theirs. Work out which two, and swap them back.",
    exactly: `${boxes} It was a search tree, with everything under a box’s left smaller than it and everything under its right bigger, and no number there twice. Then exactly two of the numbers were swapped. No link was changed. Put those two numbers back and return the top box.`,
    limits: ["2 ≤ boxes ≤ 10,000", "The tree’s at most 200 tall", "Every number is between −100,000 and 100,000"], changes: true,
    examples: [["A long way apart", [tree([50, 30, 70, 60, 40, 20, 80])], tree([50, 30, 70, 20, 40, 60, 80]), "From left to right it goes 60, 30, 40, 50, 20, 70, 80. If 60 and 20 change places, it’s in order."], ["Next to each other", [tree([3, 1, 2])], tree([2, 1, 3]), "From left to right it goes 1, 3, 2. Only one step goes down, and it’s from 3 to 2, so those are the two."]],
    cases: [["Only two people", [tree([1, 2])], tree([2, 1])], ["The lowest and the highest", [tree([4, 2, 6, 7, 3, 5, 1])], tree([4, 2, 6, 1, 3, 5, 7])], ["The top one’s wrong", [tree([20, 30, 70, 50, 40])], tree([50, 30, 70, 20, 40])], ["One right under the other", [tree([50, 20, 70, 30, 40])], tree([50, 30, 70, 20, 40])], ["All down the right", [tree([3, null, 2, null, 1])], tree([1, null, 2, null, 3])], ["All down the left", [tree([4, 2, null, 3, null, 1])], tree([4, 3, null, 2, null, 1])], ["Below 0", [tree([0, 5, -5])], tree([0, -5, 5])]],
    big: { says: "1,023 people, with two from the middle swapped", args: () => [relabel(level(1023), (value) => (value === 800 ? 1300 : value === 1300 ? 800 : value))] },
    summary: "Read it from left to right. It should always go up, so look for the places where it goes down.",
    practises: ["Turn a question about a tree into one about a list in order", "Work out what a swap does to things that were in order"],
    hints: ["Checking each box against the two under it won’t find them all. What order should the numbers come out in if you read the tree from left to right?", "They should only ever go up. Take 1, 2, 3, 4, 5 and swap two of them. Where does it go down, and how many times?", "It goes down twice, or once if they were neighbours. The first time, the one before the drop is wrong. The last time, the one after the drop is."],
    why: "Read a search tree from left to right and the numbers always go up. So think about the list, not the tree. Swap two numbers in a list that’s going up, and a big one has landed too early and a small one too late. The big one’s followed by something smaller, so there’s a drop right after it. The small one comes after something bigger, so there’s a drop right before it. That’s two drops: take the one before the first and the one after the last. If the two were neighbours, both drops are the same one, and the rule still works if you note the small one at the first drop and write over it if there’s a second. You never need the list itself. Remember only the box you visited last, and compare. Looking at each box and the two under it isn’t enough, because a number can be fine beside its parent and still be on the wrong side of somebody much further up. Trying every pair would be about n² swaps, with a check of the whole tree after each.",
    steps: ["Go left as far as you can. 60 comes first, then 30.", "60 to 30 goes down. That’s the first drop, so 60 is one of them. Note 30 as the other, for now.", "40 and 50 go up. Then 50 to 20 goes down. That’s a second drop, so the other one’s 20, not 30.", "70 and 80 go up. Swap 60 and 20, and you’re done."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["technique-tree-visit-order", "technique-bst-ancestor-bounds"], approach: "trees",
    javascript: `function swapBack(root) {
  const waiting = [];
  let node = root, before = null, tooBig = null, tooSmall = null;
  while (node !== null || waiting.length > 0) {
    while (node !== null) {
      waiting.push(node);
      node = node.left;
    }
    node = waiting.pop();
    if (before !== null && before.value > node.value) {
      if (tooBig === null) tooBig = before;
      tooSmall = node;
    }
    before = node;
    node = node.right;
  }
  const value = tooBig.value;
  tooBig.value = tooSmall.value;
  tooSmall.value = value;
  return root;
}`,
    python: `def swapBack(root):
    waiting = []
    node = root
    before = too_big = too_small = None
    while node is not None or waiting:
        while node is not None:
            waiting.append(node)
            node = node["left"]
        node = waiting.pop()
        if before is not None and before["value"] > node["value"]:
            if too_big is None:
                too_big = before
            too_small = node
        before = node
        node = node["right"]
    value = too_big["value"]
    too_big["value"] = too_small["value"]
    too_small["value"] = value
    return root`,
  }),
  make({
    id: "best-tidy-part", title: "The best tidy part", category: "Binary Search Trees", difficulty: "Hard", fn: "bestTidyPart", takes: ["root"],
    ask: "A tree’s been muddled up, but some parts of it are still proper search trees. What’s the biggest total you can find in one of those?",
    exactly: `${boxes} A part is one box and everything under it, so you can’t leave anything off the bottom. A part’s tidy if, all the way down, everything under a box’s left is smaller than it and everything under its right is bigger. The same number twice in a part isn’t tidy. Add up each tidy part and return the biggest total. A box with nothing under it is always tidy, so there’s always an answer, and it can be below 0.`,
    limits: ["1 ≤ boxes ≤ 10,000", "The tree’s at most 200 tall", "Every value is between −10,000 and 10,000"],
    examples: [["The left’s tidy", [tree([30, 8, 20, 5, 9, 18, 3])], 22, "5, 8 and 9 make a tidy part, and that’s 22. Under 20, the 3 is on the right and it’s smaller, so that part isn’t tidy."], ["All of it", [tree([5, 3, 8])], 16, "The whole tree’s tidy, so the biggest part is everything: 3 + 5 + 8."]],
    cases: [["Only one box", [tree([4])], 4], ["One box, below 0", [tree([-4])], -4], ["Fine up close, wrong further up", [tree([10, 5, 15, null, null, 6, 20])], 41], ["The same number twice", [tree([5, 5])], 5], ["A minus number spoils the total", [tree([3, -10, 4])], 4], ["Everything’s below 0", [tree([-5, -8, -1])], -1], ["All down the right", [tree([1, null, 2, null, 3])], 6], ["The top’s bigger than its right", [tree([50, 20, 40, 10, 30, 35, 45])], 120]],
    big: { says: "240 boxes down the right, with a full tree of 511 at the bottom", args: () => [Array.from({ length: 240 }, (_, i) => -i).reduce<Tree>((right, value) => ({ value, left: null, right }), level(511))] },
    summary: "Each part hands up its lowest, its highest and its total, or says it isn’t tidy.",
    practises: ["Hand up everything the box above will need to know", "Check a rule from the bottom up instead of from the top down"],
    hints: ["You could check each box by walking everything under it. How many times would you walk over the boxes at the bottom?", "Suppose you already know that both sides are tidy. What else would you need to know about them to be sure that this box is?", "Its number has to be above the highest on the left and below the lowest on the right. So have each side hand up its lowest, its highest and its total, or nothing at all if it isn’t tidy."],
    why: "Checking every part from scratch walks over the bottom boxes again for each one above them, and on a long thin tree that’s about n² steps. Go from the bottom up instead, and let each part answer for itself. For a box to be the top of a tidy part, both its sides have to be tidy, its number has to be above the highest on the left, and it has to be below the lowest on the right. So that’s what a side hands up: its lowest, its highest and its total. If it isn’t tidy it hands up nothing, and then nobody above it can be tidy either. An empty side needs an answer that never gets in the way: a lowest that’s above everything and a highest that’s below everything. Comparing a box only with the two right under it is the usual mistake. A 6 can be fine under a 15 and still be on the wrong side of a 10 above. And keep the best on the side, starting below any real total, because every total might be under 0.",
    steps: ["5 and 9 have nothing under them. They’re tidy, with totals 5 and 9. The best so far is 9.", "8 is above 5 and below 9, so it’s tidy: lowest 5, highest 9, total 22. That’s the best.", "18 and 3 are tidy by themselves. 20 is above 18, but the lowest on its right is 3, so 20 hands up nothing.", "30 has a side that isn’t tidy, so it isn’t either. The best is 22."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["technique-tree-recursion", "technique-bst-ancestor-bounds"], approach: "trees",
    javascript: `function bestTidyPart(root) {
  let best = -Infinity;
  // Hands back null for a part that isn’t tidy.
  function look(node) {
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
}`,
    python: `def bestTidyPart(root):
    best = float("-inf")

    # Hands back None for a part that isn’t tidy.
    def look(node):
        nonlocal best
        if node is None:
            return float("inf"), float("-inf"), 0
        left, right = look(node["left"]), look(node["right"])
        if left is None or right is None:
            return None
        left_lowest, left_highest, left_total = left
        right_lowest, right_highest, right_total = right
        if node["value"] <= left_highest or node["value"] >= right_lowest:
            return None
        total = left_total + node["value"] + right_total
        best = max(best, total)
        return min(left_lowest, node["value"]), max(right_highest, node["value"]), total

    look(root)
    return best`,
  }),
  make({
    id: "smaller-tickets-behind", title: "Smaller tickets behind you", category: "Binary Search Trees", difficulty: "Very hard", fn: "smallerBehind", takes: ["tickets"],
    ask: "Everybody in a queue holds a numbered ticket. For each person, how many of the people behind them have a smaller number?",
    exactly: "Given a list of whole numbers, front of the queue first, return a list of the same length. In each place, put how many of the numbers after it in the list are smaller than it. The same number doesn’t count as smaller. Return an empty list if nobody’s in the queue.",
    limits: ["0 ≤ tickets.length ≤ 50,000", "Every number is between −1,000,000 and 1,000,000", "The same number can turn up more than once"],
    examples: [["Five people", [[5, 2, 6, 1, 3]], [3, 1, 2, 0, 0], "Behind the 5 there’s 2, 1 and 3. Behind the 2 there’s only the 1. Behind the 6 there’s 1 and 3."], ["The same number twice", [[4, 4, 2]], [1, 1, 0], "The first 4 has another 4 behind it, but that isn’t smaller. So they each only count the 2."]],
    cases: [["Nobody", [[]], []], ["One person", [[8]], [0]], ["Going up", [[1, 2, 3, 4]], [0, 0, 0, 0]], ["Going down", [[4, 3, 2, 1]], [3, 2, 1, 0]], ["All the same", [[7, 7, 7]], [0, 0, 0]], ["The smaller one’s there three times", [[7, 3, 3, 9, 3]], [3, 0, 0, 1, 0]], ["Below 0", [[0, -1, -2, 5]], [2, 1, 0, 0]]],
    big: { says: "3,000 people, already in order", args: () => [Array.from({ length: 3000 }, (_, i) => i)] },
    summary: "Start at the back, and let a search tree count who’s already gone in below you.",
    practises: ["Keep a count in each box so that you never walk the whole of a side", "Go through a list backwards so that “after” becomes “already seen”"],
    hints: ["Counting along the queue for each person is about n² looks. If you started from the back, what would you already know about the people behind?", "Put the numbers you’ve passed in a search tree. When you go right at a box, how many smaller ones have you skipped, and could the box tell you?", "Have each box count how many went left at it and how many stopped at it. Going right, add both. Stopping, add the ones that went left. And if you choose the tree’s shape before you begin, it can’t turn into a chain."],
    why: "Work from the back, and “how many behind me are smaller” becomes “how many of the ones I’ve already put in are smaller”. A search tree answers that on the way down. When you go right at a box, everybody who went left there is smaller than you, and so is everybody who stopped there. So keep those two counts in each box and add them up as you pass, without ever visiting them. When you find your own number, add the ones that went left and stop. The same number isn’t smaller, so leave those out, and that’s the usual slip. The other trap is the tree’s shape. Put the numbers in as they come, and a queue that’s already in order gives you one long chain and n² steps again. But you know all the numbers at the start. Put them in order, and say that the middle one’s the top, the middle of each half comes next, and so on. That’s the shortest tree there is, and you don’t even need to build it: each place in the list is a box, and halving the list walks you down.",
    steps: ["In order they’re 1, 2, 3, 5, 6. So 3 is at the top, with 1 on its left and 5 on its right. 2 hangs off 1, and 6 hangs off 5.", "From the back, 3 stops at the top: 0. Then 1 goes left at 3 and stops: 0.", "6 goes right at 3, where one went left and one stopped. That’s 2. Nobody’s been to 5 or 6 yet.", "2 goes left at 3, then right at 1, where one stopped. That’s 1.", "5 goes right at 3, where by now two went left and one stopped. That’s 3."],
    time: "O(n log n)", room: "O(n)", lessons: ["technique-bst-ancestor-bounds", "binary-search-code"], approach: "trees",
    javascript: `function smallerBehind(tickets) {
  // Each place in this list is a box in a tree, and the middle one’s the top.
  const inOrder = [...tickets].sort((a, b) => a - b);
  const wentLeft = new Array(tickets.length).fill(0);
  const stopped = new Array(tickets.length).fill(0);
  const out = new Array(tickets.length).fill(0);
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
}`,
    python: `def smallerBehind(tickets):
    # Each place in this list is a box in a tree, and the middle one’s the top.
    in_order = sorted(tickets)
    went_left = [0] * len(tickets)
    stopped = [0] * len(tickets)
    out = [0] * len(tickets)
    for i in range(len(tickets) - 1, -1, -1):
        low, high = 0, len(tickets) - 1
        while low <= high:
            box = (low + high) // 2
            if tickets[i] < in_order[box]:
                went_left[box] += 1
                high = box - 1
            elif tickets[i] > in_order[box]:
                out[i] += went_left[box] + stopped[box]
                low = box + 1
            else:
                out[i] += went_left[box]
                stopped[box] += 1
                break
    return out`,
  }),
  make({
    id: "what-the-parrot-said", title: "Did the parrot say that?", category: "Tries", difficulty: "Medium", fn: "didItSay", takes: ["squawk", "bits"],
    ask: "Your parrot has one long squawk, always the same. Visitors keep telling you bits they think they heard. Which of those bits are really in it?",
    exactly: "Given the squawk as a piece of text, and a list of shorter bits, return a list with true or false for each bit, in the same order. It’s true if the bit’s letters are in the squawk side by side and in that order. Every bit has at least one letter. If the squawk’s empty, every answer’s false. If there are no bits, return an empty list. Write the search yourself, without includes, indexOf or anything like them.",
    limits: ["0 ≤ squawk.length ≤ 200", "0 ≤ bits.length ≤ 10,000", "Everything’s in small letters, a to z"],
    examples: [["Three bits", ["cracker", ["rack", "care", "er"]], [true, false, true], "“rack” starts at the second letter and “er” is right at the end. The letters of “care” are all in there, but not side by side."], ["The same letter twice", ["aab", ["ab", "aab", "aaa"]], [true, true, false], "“ab” starts at the second a, and “aab” is all of it. There are only two a’s in a row, so not “aaa”."]],
    cases: [["A quiet parrot", ["", ["a", "hello"]], [false, false]], ["No bits", ["hello", []], []], ["Longer than the squawk", ["pop", ["popp"]], [false]], ["It starts well, then goes wrong", ["banana", ["nab", "nan"]], [false, true]], ["Found on the second try", ["banana", ["anana", "nana", "ann"]], [true, true, false]], ["Only one letter", ["hello", ["o", "z"]], [true, false]], ["The same bit twice", ["hello", ["ell", "ell"]], [true, true]]],
    big: { says: "a squawk of 150 letters and 400 bits", args: () => ["a".repeat(150), Array.from({ length: 400 }, () => `${"a".repeat(60)}b`)] },
    summary: "A bit from the middle is the front of some ending. So keep all the endings, and share their fronts.",
    practises: ["Do some work first so that every question after it is quick", "See a piece from the middle as the front of an ending"],
    hints: ["You could look along the whole squawk for every bit. With thousands of bits, what are you doing again and again?", "Take “rack” in “cracker”. If you cut the squawk off where the bit starts, you get “racker”. Where’s the bit in that?", "Every bit that’s in there is the front of one of the endings. Put every ending into a tree of letters, where the same start shares the same path. Then follow a bit’s letters down from the top."],
    why: "Looking along the whole squawk for each bit does the same walk thousands of times. The squawk never changes, so do some work on it once. The idea is that any bit from the middle is the front of an ending: “rack” is the front of “racker”, which is “cracker” with one letter cut off. So put every ending into a tree of letters, starting from the top each time. Endings that begin the same way share the same boxes until they differ. Then a bit’s in the squawk exactly when you can follow its letters down from the top without getting stuck. You don’t have to reach the end of an ending, so there’s no need to mark where they finish, though people used to word lists often do. A question now costs only the length of the bit, however long the squawk is. You pay for that in room: a squawk of 200 letters can make about 20,000 boxes, which is why it has to be short. For one single question it wouldn’t be worth it.",
    steps: ["The endings are cracker, racker, acker, cker, ker, er and r. Put each one in from the top.", "“rack”: from the top there’s an r, then a, c and k. You never get stuck, so it’s true.", "“care”: from the top there’s a c. After it come r, from cracker, and k, from cker. There’s no a, so it’s false.", "“er”: there’s an e, then an r. True."],
    time: "O(n² + m) for the squawk’s length and all the letters in the bits", room: "O(n²)", lessons: ["technique-trie-prefix"],
    javascript: `function didItSay(squawk, bits) {
  const top = new Map();
  for (let start = 0; start < squawk.length; start++) {
    let box = top;
    for (let i = start; i < squawk.length; i++) {
      if (!box.has(squawk[i])) box.set(squawk[i], new Map());
      box = box.get(squawk[i]);
    }
  }
  function isIn(bit) {
    let box = top;
    for (const letter of bit) {
      if (!box.has(letter)) return false;
      box = box.get(letter);
    }
    return true;
  }
  return bits.map((bit) => isIn(bit));
}`,
    python: `def didItSay(squawk, bits):
    top = {}
    for start in range(len(squawk)):
        box = top
        for i in range(start, len(squawk)):
            if squawk[i] not in box:
                box[squawk[i]] = {}
            box = box[squawk[i]]

    def isIn(bit):
        box = top
        for letter in bit:
            if letter not in box:
                return False
            box = box[letter]
        return True

    return [isIn(bit) for bit in bits]`,
  }),
  make({
    id: "words-hiding-in-a-line", title: "Words hiding in a line", category: "Tries", difficulty: "Hard", fn: "hidingWords", takes: ["line", "words"],
    ask: "Here’s a word search that’s only one line long, and a list of words to look for. Which ones are hiding in the line?",
    exactly: "Given a line of letters and a list of words, return the words that turn up in the line with their letters side by side and in order. They only read forwards. They’re allowed to overlap, and one can be inside another. Return them in the order they’re in on the list, each once, however often they turn up. Every word’s different and has at least one letter. Return an empty list if none of them are there. Write the search yourself, without includes, indexOf or anything like them.",
    limits: ["0 ≤ line.length ≤ 10,000", "0 ≤ words.length ≤ 1,000", "No word’s longer than 30 letters", "Everything’s in small letters, a to z"],
    examples: [["Three are there", ["theatering", ["eat", "heat", "tea", "ring", "rat"]], ["eat", "heat", "ring"], "“heat” starts at the second letter, with “eat” inside it, and “ring” is at the end. After “te” comes an r, so there’s no “tea”."], ["One inside another", ["scarf", ["car", "scar", "scarf", "arm"]], ["car", "scar", "scarf"], "The first three all overlap, and they all count. “arm” gets as far as “ar”, but then there’s an f."]],
    cases: [["An empty line", ["", ["a"]], []], ["Nothing to look for", ["hello", []], []], ["None of them", ["hello", ["cat", "dog"]], []], ["It turns up twice", ["banana", ["ana"]], ["ana"]], ["The line runs out", ["mycat", ["cats", "cat"]], ["cat"]], ["The list’s order, not the line’s", ["onetwo", ["two", "one"]], ["two", "one"]], ["One word starts another", ["cards", ["card", "cards", "car", "care"]], ["card", "cards", "car"]], ["Single letters", ["abc", ["c", "x", "a"]], ["c", "a"]]],
    big: { says: "a line of 1,500 letters and 200 words", args: () => [letters(1500, "ab"), Array.from({ length: 200 }, (_, i) => code(i * 41, "ab", 13))] },
    summary: "Look for all the words at once, by letting the ones that start the same share their start.",
    practises: ["Check one place against many words in a single walk", "Keep what you found apart from the order you found it in"],
    hints: ["Suppose you’re standing at an h in the line. How many of the words are even worth trying from there?", "Words that start the same way agree for a while. Could you check them all together until they differ?", "Put the words in a tree of letters, and mark the box where each one ends. From each place in the line, follow the tree for as long as the letters match. Every mark you pass is a word you’ve found."],
    why: "The plain way takes each word to each place in the line. With 1,000 words, that’s 1,000 tries at every letter, and most of them fail straight away. Put the words in a tree of letters instead, so that words with the same start share the same boxes. Then from any place in the line there’s only one path to follow. If the next letter isn’t under the box you’re on, none of the words carry on that way, and you can stop. So each place costs at most the length of the longest word, however many words there are. Don’t stop at the first mark, though. After “car” there might be “card”, and the same walk finds both. And don’t skip ahead after finding one, because the next might start in the middle of it. Finding things in the order of the line isn’t the order you were asked for, so keep what’s been found in a set, then go down the list and pick those out. That gets rid of repeats as well.",
    steps: ["Put the five words in a tree of letters. “ring” and “rat” share an r. Mark where each one ends.", "From the first t you want an e, for “tea”, but there’s an h. From the h, you can follow h, e, a, t, and there’s a mark: “heat”.", "From the e, you get e, a, t and another mark: “eat”. No word starts with a.", "From the next t, there’s an e, then an r where you’d want an a. From the r, you get “ring”.", "Go down the list and keep the ones you found: eat, heat, ring."],
    time: "O(n × w + m) for the line, the longest word and all the letters in the words", room: "O(m)", lessons: ["technique-trie-prefix"],
    javascript: `function hidingWords(line, words) {
  const top = { word: "", next: new Map() };
  for (const word of words) {
    let box = top;
    for (const letter of word) {
      if (!box.next.has(letter)) box.next.set(letter, { word: "", next: new Map() });
      box = box.next.get(letter);
    }
    box.word = word;
  }
  const found = new Set();
  for (let start = 0; start < line.length; start++) {
    let box = top, i = start;
    while (i < line.length && box.next.has(line[i])) {
      box = box.next.get(line[i]);
      if (box.word !== "") found.add(box.word);
      i++;
    }
  }
  return words.filter((word) => found.has(word));
}`,
    python: `def hidingWords(line, words):
    top = {"word": "", "next": {}}
    for word in words:
        box = top
        for letter in word:
            if letter not in box["next"]:
                box["next"][letter] = {"word": "", "next": {}}
            box = box["next"][letter]
        box["word"] = word
    found = set()
    for start in range(len(line)):
        box = top
        i = start
        while i < len(line) and line[i] in box["next"]:
            box = box["next"][line[i]]
            if box["word"] != "":
                found.add(box["word"])
            i += 1
    return [word for word in words if word in found]`,
  }),
  make({
    id: "most-shared-start", title: "How do most of them start?", category: "Tries", difficulty: "Hard", fn: "mostSharedStart", takes: ["names"],
    ask: "Lots of the names on a list begin the same way. Which beginning do the greatest number of them share? If there’s more than one, you want the longest.",
    exactly: "A beginning is one or more letters from the front of a name, and it can be the whole name. Count how many names on the list start with it. Return the beginning with the highest count. If several have that count, return the longest of them. If there’s still a tie, return the one that comes first in the alphabet. A name that’s on the list twice counts twice. Return empty text if there are no names.",
    limits: ["0 ≤ names.length ≤ 10,000", "Each name has 1 to 50 letters", "Everything’s in small letters, a to z"],
    examples: [["Three out of four", [["stamp", "star", "start", "cat"]], "sta", "Three names start with s, with st and with sta. “sta” is the longest. Only two start with “star”."], ["Two pairs", [["bob", "bobby", "anna", "ann"]], "ann", "Two names start with “bob” and two start with “ann”. They’re as long as each other, and a comes before b."]],
    cases: [["No names", [[]], ""], ["Only one name", [["ella"]], "ella"], ["Nothing’s shared", [["cat", "dog", "bird"]], "bird"], ["The same name twice", [["sam", "al", "sam"]], "sam"], ["More names beats more letters", [["ab", "ac", "ad", "longest", "longest"]], "a"], ["As many, so the longer one wins", [["cab", "can", "dog", "dogs"]], "dog"], ["They all share it", [["teapot", "tea", "team"]], "tea"]],
    big: { says: "500 names of 20 letters", args: () => [Array.from({ length: 500 }, (_, i) => `${i % 3 ? "abababababab" : "babababababa"}${code(i, "cde", 8)}`)] },
    summary: "Count who passes through each letter. Then follow a name for as long as the crowd stays with it.",
    practises: ["Count things as you put them in, not afterwards", "Turn a tie rule into one careful comparison"],
    hints: ["If ten names start with “sta”, how many start with “s”? Can a longer beginning ever be shared by more?", "So one letter’s always enough to get the highest count, and the real question is how far you can go before you start losing names.", "Put the names in a tree of letters, and have each box count who passes through it. Then walk each name down again for as long as the count’s still the highest. Where that stops is a beginning to compare."],
    why: "Counting each beginning against every name means every name, times every length, times every name again. But names that begin the same way walk the same path in a tree of letters. So have each box count how many names pass through it, and that number is exactly how many share the beginning that ends there. Adding letters can only lose names, never gain any, so the highest count is always there at one letter, and as you go down the counts stay the same or drop. That makes the second half short. Take each name and walk down for as long as the box’s count is still the highest. Where you stop is the longest that name can offer. Keep the longest you’ve seen, and when two are the same length, keep the one that’s earlier in the alphabet. Don’t look for a place where the path splits instead. With “tea” and “teapot” it never does, but only one of them carries on past “tea”, so it’s the count you have to watch.",
    steps: ["Put in stamp, star, start and cat, counting as you go. s, t and a are each passed three times. After that, m has 1 and r has 2. c has 1.", "The highest count is 3.", "Follow stamp: s, t and a all have 3, then m only has 1. So it offers “sta”.", "star and start stop at the r for the same reason, and offer “sta” too. cat stops before it’s begun.", "The longest is “sta”."],
    time: "O(m) for all the letters in the names", room: "O(m)", lessons: ["technique-trie-prefix"],
    javascript: `function mostSharedStart(names) {
  const top = { count: 0, next: new Map() };
  let most = 0;
  for (const name of names) {
    let box = top;
    for (const letter of name) {
      if (!box.next.has(letter)) box.next.set(letter, { count: 0, next: new Map() });
      box = box.next.get(letter);
      box.count++;
      most = Math.max(most, box.count);
    }
  }
  let best = "";
  for (const name of names) {
    let box = top, length = 0;
    while (length < name.length && box.next.get(name[length]).count === most) {
      box = box.next.get(name[length]);
      length++;
    }
    const start = name.slice(0, length);
    if (length > best.length || (length === best.length && start < best)) best = start;
  }
  return best;
}`,
    python: `def mostSharedStart(names):
    top = {"count": 0, "next": {}}
    most = 0
    for name in names:
        box = top
        for letter in name:
            if letter not in box["next"]:
                box["next"][letter] = {"count": 0, "next": {}}
            box = box["next"][letter]
            box["count"] += 1
            most = max(most, box["count"])
    best = ""
    for name in names:
        box = top
        length = 0
        while length < len(name) and box["next"][name[length]]["count"] == most:
            box = box["next"][name[length]]
            length += 1
        start = name[:length]
        if length > len(best) or (length == len(best) and start < best):
            best = start
    return best`,
  }),
  make({
    id: "short-peg-labels", title: "How short can the labels be?", category: "Tries", difficulty: "Hard", fn: "pegLabels", takes: ["names"],
    ask: "A nursery has a coat peg for each child. Label every peg with the start of that child’s name, as short as you can, so that it couldn’t be anybody else’s.",
    exactly: "Given a list of names, return a list of labels in the same order. A name’s label is the shortest beginning of it, one letter or more, that no other name on the list starts with. All the names are different, and none of them is the beginning of another, so there’s always a label. Return an empty list if there are no names.",
    limits: ["0 ≤ names.length ≤ 10,000", "Each name has 1 to 50 letters", "No name is the beginning of another", "Everything’s in small letters, a to z"],
    examples: [["Three start with m", [["maya", "max", "leo", "mia"]], ["may", "max", "l", "mi"], "Nobody else starts with l, so leo only needs one letter. maya and max are the same up to “ma”, so they both need three."], ["Different at the very end", [["rosa", "rose"]], ["rosa", "rose"], "They’re the same for three letters, so nothing shorter than the whole name will do."]],
    cases: [["No children", [[]], []], ["Only one child", [["zoe"]], ["z"]], ["All start differently", [["amy", "ben", "cat"]], ["a", "b", "c"]], ["Two crowds", [["tom", "sam", "tim", "sue"]], ["to", "sa", "ti", "su"]], ["Three share a long start", [["danny", "daniel", "dana"]], ["dann", "dani", "dana"]], ["A short name and a long one", [["ed", "elizabeth"]], ["ed", "el"]], ["The label ends where the crowd does", [["abcde", "abxyz", "aqqqq"]], ["abc", "abx", "aq"]]],
    big: { says: "600 names of 22 letters", args: () => [Array.from({ length: 600 }, (_, i) => `${i % 2 ? "marymarymary" : "johnjohnjohn"}${code(i, "abc", 10)}`)] },
    summary: "Count who passes through each letter, and stop at the first one where you’re on your own.",
    practises: ["Store how many share a start, not who they are", "Do two passes: first count, then read"],
    hints: ["Take “maya”. You could try “m”, then “ma”, then “may”, and check each against every other name. What are you counting each time?", "You want to know how many names start with those letters. Could you work that out for every beginning at once, before you need it?", "Put all the names in a tree of letters, counting each name as it passes through a box. Then go down each name again and stop at the first box with a count of 1."],
    why: "A beginning is safe when exactly one name starts with it. Checking that against every other name, for every length, for every child is about n² names’ worth of reading. But you can count them all in one go. Put each name into a tree of letters, and add one to every box it passes through. Now a box’s count is the number of names that start with the letters on the way to it. Then walk each name down again. While the count’s 2 or more, somebody else is still with you. The first time it’s 1, you’re on your own, and that’s the shortest label, because every box above it was shared. You need both passes. If you stopped the first time you reached a new box while putting names in, then maya, going in first, would get “m”, and max would turn up later and spoil it. The promise that no name begins another matters too. With “ann” and “anna”, ann would run out of letters while anna was still with it.",
    steps: ["Put all four in. m is passed three times, ma twice, may once and max once. l is passed once, and mi once.", "maya: m has 3, ma has 2, may has 1. Stop there: “may”.", "max: m has 3, ma has 2, max has 1. So it needs all three letters.", "leo: l has 1 straight away. The label’s “l”.", "mia: m has 3, then mi has 1. The label’s “mi”."],
    time: "O(m) for all the letters in the names", room: "O(m)", lessons: ["technique-trie-prefix"],
    javascript: `function pegLabels(names) {
  const top = { count: 0, next: new Map() };
  for (const name of names) {
    let box = top;
    for (const letter of name) {
      if (!box.next.has(letter)) box.next.set(letter, { count: 0, next: new Map() });
      box = box.next.get(letter);
      box.count++;
    }
  }
  const labels = [];
  for (const name of names) {
    let box = top.next.get(name[0]), length = 1;
    while (box.count > 1) {
      box = box.next.get(name[length]);
      length++;
    }
    labels.push(name.slice(0, length));
  }
  return labels;
}`,
    python: `def pegLabels(names):
    top = {"count": 0, "next": {}}
    for name in names:
        box = top
        for letter in name:
            if letter not in box["next"]:
                box["next"][letter] = {"count": 0, "next": {}}
            box = box["next"][letter]
            box["count"] += 1
    labels = []
    for name in names:
        box = top["next"][name[0]]
        length = 1
        while box["count"] > 1:
            box = box["next"][name[length]]
            length += 1
        labels.append(name[:length])
    return labels`,
  }),
  make({
    id: "words-made-of-words", title: "Words made of words", category: "Tries", difficulty: "Very hard", fn: "madeOfWords", takes: ["words"],
    ask: "Some words are other words stuck together, like “raincoat”. Which words on this list are made of nothing but other words on the list?",
    exactly: "Given a list of different words, return the ones you can make by sticking two or more words from the list together, in the same order as the list. The words you use have to sit end to end, with nothing left over, nothing in between and no overlapping. You can use the same word more than once. A word that’s been made this way can be used to make another. Return an empty list if there aren’t any.",
    limits: ["0 ≤ words.length ≤ 1,000", "Each word has 1 to 50 letters", "Every word’s different", "Everything’s in small letters, a to z"],
    examples: [["One of them works", [["rain", "coat", "raincoat", "tea", "pot", "teapots"]], ["raincoat"], "“rain” and “coat” make “raincoat”. “tea” and “pot” get you most of “teapots”, but there’s an s left over."], ["The same word twice", [["by", "bye", "byebye"]], ["byebye"], "“bye” and “bye” again make “byebye”. Starting with “by” leaves “ebye”, and nothing begins with an e."]],
    cases: [["No words", [[]], []], ["Only one word", [["alone"]], []], ["Taking the longest first goes wrong", [["a", "ab", "bc", "abc"]], ["abc"]], ["Taking the shortest first goes wrong", [["ab", "abc", "d", "abcd"]], ["abcd"]], ["Three words in one", [["sun", "flower", "bed", "sunflowerbed", "sunflower"]], ["sunflowerbed", "sunflower"]], ["They’d have to overlap", [["over", "era", "overa"]], []], ["A letter in between", [["foot", "ball", "footxball"]], []], ["Laughing", [["hahaha", "ha", "haha"]], ["hahaha", "haha"]]],
    big: { says: "30 words that are all a’s, and a longer one with a b on the end", args: () => [[...Array.from({ length: 30 }, (_, i) => "a".repeat(i + 1)), `${"a".repeat(40)}b`]] },
    summary: "Note every place in the word you can reach exactly, and only carry on from those.",
    practises: ["Remember the places you can reach, not the ways you got there", "Find every word that starts here in a single walk"],
    hints: ["In “raincoat”, once you know that “rain” is a word, what’s left to find out? What if there were three ways to get that far?", "It doesn’t matter how you got to a place, only that you can get there. So go along the word and mark each place where some words end exactly.", "From each marked place, follow a tree of all the words’ letters, and mark every place where a word ends. If the end of the word gets marked, it’s made of others. Leave out the one case where the word’s using itself."],
    why: "Try a first word, then try to split what’s left, and you’ll go wrong sometimes and have to come back. With lots of short words the number of ways to split doubles with every letter. But most of those ways arrive at the same places. What’s left to do from a place is the same however you got there, so mark the places you can reach and work from each one once. Go from left to right, so that by the time you get to a place, everything that could reach it has had its turn. From a marked place you need all the words that begin there. Looking through the whole list would be slow, but one walk down a tree of letters finds the lot, and stops as soon as no word carries on that way. You can’t take only the longest or only the shortest word you find, because either can leave you stuck. The last catch is that every word’s on the list, so every word can reach its own end in one go. That’s the single walk you have to ignore: from the very start to the very end.",
    steps: ["Put all six words in a tree of letters, and mark where each one ends.", "“raincoat”: from the start, follow r, a, i, n and there’s a word. Mark place 4. The walk carries on to the end, but that’s the word itself, so ignore it.", "From place 4, follow c, o, a, t. A word ends at place 8, which is the end. So it’s made of others.", "“teapots”: “tea” marks place 3, and from there “pot” marks place 6. From 6 there’s an s, and no word begins with s. The end’s never marked.", "The four short ones can only get to the end as themselves. So the answer’s “raincoat”."],
    time: "O(m × w) for all the letters and the longest word", room: "O(m)", lessons: ["technique-trie-prefix", "technique-boundary-feasibility-dp"], approach: "build",
    javascript: `function madeOfWords(words) {
  const top = { ends: false, next: new Map() };
  for (const word of words) {
    let box = top;
    for (const letter of word) {
      if (!box.next.has(letter)) box.next.set(letter, { ends: false, next: new Map() });
      box = box.next.get(letter);
    }
    box.ends = true;
  }
  function isMade(word) {
    const reached = new Array(word.length + 1).fill(false);
    reached[0] = true;
    for (let start = 0; start < word.length; start++) {
      if (!reached[start]) continue;
      let box = top, end = start;
      while (end < word.length && box.next.has(word[end])) {
        box = box.next.get(word[end]);
        end++;
        const itself = start === 0 && end === word.length;
        if (box.ends && !itself) reached[end] = true;
      }
    }
    return reached[word.length];
  }
  return words.filter((word) => isMade(word));
}`,
    python: `def madeOfWords(words):
    top = {"ends": False, "next": {}}
    for word in words:
        box = top
        for letter in word:
            if letter not in box["next"]:
                box["next"][letter] = {"ends": False, "next": {}}
            box = box["next"][letter]
        box["ends"] = True

    def isMade(word):
        reached = [False] * (len(word) + 1)
        reached[0] = True
        for start in range(len(word)):
            if not reached[start]:
                continue
            box = top
            end = start
            while end < len(word) and word[end] in box["next"]:
                box = box["next"][word[end]]
                end += 1
                itself = start == 0 and end == len(word)
                if box["ends"] and not itself:
                    reached[end] = True
        return reached[len(word)]

    return [word for word in words if isMade(word)]`,
  }),
  make({
    id: "repair-desk", title: "The repair desk", category: "Heaps", difficulty: "Medium", fn: "repairDesk", takes: ["jobs", "calls"],
    ask: "A repair desk opens with some jobs already waiting. Each has a number, and the lowest is the most urgent. More come in all day, and you keep having to say which is next.",
    exactly: "Given the numbers of the jobs that are waiting at the start, in no order, and a list of calls, do the calls in turn. [“add”, number] puts another job in. [“look”] gives the lowest number that’s waiting and leaves it there. [“take”] gives the lowest and takes it out. Return a list with one number for each look and each take, in order. An add gives nothing back. If nothing’s waiting, a look or a take gives −1. The same number can be waiting more than once, and a take only removes one of them.",
    limits: ["0 ≤ jobs.length ≤ 50,000", "0 ≤ calls.length ≤ 50,000", "Every number is between 0 and 1,000,000"],
    examples: [["One comes in", [[7, 4, 9, 2, 6], [["look"], ["take"], ["add", 3], ["take"], ["take"]]], [2, 2, 3, 4], "2 is the lowest, and the first take removes it. Then 3 comes in ahead of 4, so the takes give 3 and then 4."], ["It starts empty", [[], [["take"], ["add", 5], ["look"]]], [-1, 5], "Nothing’s waiting at the first take, so that’s −1. The add gives nothing back, and then the look finds the 5."]],
    cases: [["No calls", [[3, 1, 2], []], []], ["Only adds", [[], [["add", 4], ["add", 1]]], []], ["Take them all", [[5, 1, 4, 2, 3], [["take"], ["take"], ["take"], ["take"], ["take"]]], [1, 2, 3, 4, 5]], ["The same number twice", [[3, 3], [["take"], ["take"], ["take"]]], [3, 3, -1]], ["The new one’s the least urgent", [[2, 4], [["add", 9], ["take"], ["take"], ["take"]]], [2, 4, 9]], ["It runs out and fills up again", [[6], [["take"], ["look"], ["add", 8], ["add", 7], ["take"], ["look"]]], [6, -1, 7, 8]], ["Looking twice changes nothing", [[5, 0], [["look"], ["look"], ["take"], ["look"]]], [0, 0, 0, 5]]],
    big: { says: "6,000 jobs waiting and 3,000 calls", args: () => [numbers(6000, 0, 90_000), numbers(3000, 0, 90_000, 11).map((job, i) => (i % 3 ? ["take"] : ["add", job]))] },
    summary: "Only promise that nobody’s more urgent than the one above. That’s enough, and it’s cheap to keep.",
    practises: ["Turn a jumbled list into a heap without adding things one at a time", "Mend a heap from the top down and from the bottom up"],
    hints: ["You could keep the jobs in order all day. But you only ever ask about the first one. How much of that order would you use?", "Make a weaker promise. Think of the list as a tree, where the one at place i has 2i + 1 and 2i + 2 under it, and nobody’s bigger than anybody under them. Where’s the lowest?", "To add, put it at the end and swap it up while it beats the one above. To take, move the last one to the top and swap it down with its smaller child. To set it all up, do that second move on every one that has something under it, starting from the last of those."],
    why: "Keeping everything in order is more than you need, because you only ask about the lowest. So promise less: in a tree, nobody’s bigger than anyone under them. The lowest has to be on top, and one job arriving or leaving only upsets one path, which is about log n long. The tree lives in a list with no links, because the two under place i are at 2i + 1 and 2i + 2. When you take the top one, there’s a gap. Fill it with the last job, since that’s the only one you can lift out without leaving a hole, then swap it down. Always swap with the smaller of the two, or you’d put a bigger one above a smaller. For the start of the day you could add the jobs one by one, at log n each. It’s cheaper to leave them where they are and sink each one that has something under it, from the back to the front. By the time you sink one, both sides under it are already right. Half the jobs have nothing under them and a quarter can only drop one row, so it all adds up to about n steps, not n log n.",
    steps: ["Start with 7, 4, 9, 2, 6. The last one with anything under it is the 4, with 2 and 6. The 2 is smaller, so they swap: 7, 2, 9, 4, 6.", "Now sink the 7. It swaps with the 2, then with the 4: 2, 4, 9, 7, 6. The look gives 2.", "The take gives 2. The last one, 6, goes to the top and swaps with the 4: 4, 6, 9, 7.", "3 goes on the end, under the 6. It swaps with the 6, then with the 4: 3, 4, 9, 7, 6.", "The next take gives 3, and the one after that gives 4."],
    time: "O(n + c log n) for n jobs and c calls", room: "O(n)", lessons: ["heap-invariants", "technique-heap-top-k"], approach: "heap",
    javascript: `function sink(heap, i) {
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

function add(heap, job) {
  heap.push(job);
  let i = heap.length - 1;
  while (i > 0) {
    const up = Math.floor((i - 1) / 2);
    if (heap[up] <= heap[i]) return;
    [heap[up], heap[i]] = [heap[i], heap[up]];
    i = up;
  }
}

function take(heap) {
  const lowest = heap[0], last = heap.pop();
  if (heap.length > 0) {
    heap[0] = last;
    sink(heap, 0);
  }
  return lowest;
}

function repairDesk(jobs, calls) {
  const heap = [...jobs], out = [];
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) sink(heap, i);
  for (const [name, job] of calls) {
    if (name === "add") add(heap, job);
    else if (heap.length === 0) out.push(-1);
    else if (name === "look") out.push(heap[0]);
    else out.push(take(heap));
  }
  return out;
}`,
    python: `def sink(heap, i):
    while True:
        least = i
        for down in (2 * i + 1, 2 * i + 2):
            if down < len(heap) and heap[down] < heap[least]:
                least = down
        if least == i:
            return
        heap[i], heap[least] = heap[least], heap[i]
        i = least

def add(heap, job):
    heap.append(job)
    i = len(heap) - 1
    while i > 0:
        up = (i - 1) // 2
        if heap[up] <= heap[i]:
            return
        heap[up], heap[i] = heap[i], heap[up]
        i = up

def take(heap):
    lowest = heap[0]
    last = heap.pop()
    if heap:
        heap[0] = last
        sink(heap, 0)
    return lowest

def repairDesk(jobs, calls):
    heap = list(jobs)
    out = []
    for i in range(len(heap) // 2 - 1, -1, -1):
        sink(heap, i)
    for call in calls:
        if call[0] == "add":
            add(heap, call[1])
        elif not heap:
            out.append(-1)
        elif call[0] == "look":
            out.append(heap[0])
        else:
            out.append(take(heap))
    return out`,
  }),
  make({
    id: "nearly-in-order", title: "Nearly in order", category: "Heaps", difficulty: "Hard", fn: "fixOrder", takes: ["times", "places"],
    ask: "Runners’ times got written down in a hurry at the finish. The list’s nearly in order, and nobody’s more than a few places from where they should be. Put it right.",
    exactly: "Given a list of whole numbers and a number of places, return a new list of the same numbers with the smallest first. In the list you’re given, no number’s more than that many places from its place in the answer, in either direction. If a number’s there more than once, the copies stay in the order they came in. Don’t use a built-in sort. Return an empty list if there’s nobody.",
    limits: ["0 ≤ times.length ≤ 50,000", "0 ≤ places ≤ 1,000", "Every number is between −100,000 and 100,000"],
    examples: [["Up to two places out", [[3, 1, 2, 6, 4, 5], 2], [1, 2, 3, 4, 5, 6], "The 3 should be two places further back, and so should the 6. The others are each one place out."], ["One place out", [[20, 10, 30], 1], [10, 20, 30], "20 and 10 are the wrong way round, so each of them is one place out. 30’s fine where it is."]],
    cases: [["Nobody ran", [[], 3], []], ["One runner", [[9], 0], [9]], ["Nobody’s out of place", [[1, 2, 3], 0], [1, 2, 3]], ["More places than runners", [[3, 2, 1], 10], [1, 2, 3]], ["The same time again", [[2, 1, 2, 1], 2], [1, 1, 2, 2]], ["Every pair’s the wrong way round", [[1, 0, 3, 2, 5, 4], 1], [0, 1, 2, 3, 4, 5]], ["The winner’s written last", [[2, 3, 4, 1], 3], [1, 2, 3, 4]], ["Below 0", [[-1, -3, -2, 0], 2], [-3, -2, -1, 0]]],
    big: { says: "3,000 runners, up to three places out", args: () => [numbers(3000, 0, 35).map((late, i) => i * 10 + late), 3] },
    summary: "The next one out is always among the few you’re holding, so you never need to hold more.",
    practises: ["Turn a promise about the list into less work", "Hold a few things and always let the smallest go"],
    hints: ["You could put the whole list in order from scratch. What do you know that makes that a waste?", "Suppose nobody’s more than two places out. Where in the list could the winner be? Only how many places is that?", "The smallest is in the first places + 1. Hold that many in a heap and let the smallest go. Then take in the next one, and the same thing’s true again."],
    why: "Putting a jumbled list in order takes about n log n steps, because anybody could belong anywhere. Here they can’t. If nobody’s more than k places out, whoever belongs first is somewhere in the first k + 1. So hold those and let the smallest go. Now whoever belongs second is in the first k + 2, and those are all either in your hands or gone, so one more arrives and the same thing’s true again. You never hold more than k + 1. All you ever ask is which is the smallest, while one arrives and one leaves, and that’s what a heap’s for: log k for each. When k’s 3 and there are 50,000 runners, that’s a lot less than ordering the lot. Two slips to watch for. Holding only k is one too few, and it’ll let someone go before the real next one has arrived. And when the list runs out you’re still holding the last few, so empty the heap from the smallest up.",
    steps: ["Nobody’s more than two out, so hold three. 3 and 1 come in, then 2. The smallest of the three is 1, so out it goes.", "6 comes in. You’re holding 3, 2 and 6, and 2 goes.", "4 comes in. Out of 3, 6 and 4, the 3 goes.", "5 comes in. Out of 6, 4 and 5, the 4 goes.", "Nobody’s left to come. Let the last two go, smallest first: 5, then 6."],
    time: "O(n log k)", room: "O(k), not counting the answer", lessons: ["technique-heap-top-k", "heap-invariants"], approach: "heap",
    javascript: `function push(heap, value) {
  heap.push(value);
  let i = heap.length - 1;
  while (i > 0) {
    const up = Math.floor((i - 1) / 2);
    if (heap[up] <= heap[i]) return;
    [heap[up], heap[i]] = [heap[i], heap[up]];
    i = up;
  }
}

function pop(heap) {
  const least = heap[0], last = heap.pop();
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

function fixOrder(times, places) {
  const holding = [], out = [];
  for (const time of times) {
    push(holding, time);
    if (holding.length > places) out.push(pop(holding));
  }
  while (holding.length > 0) out.push(pop(holding));
  return out;
}`,
    python: `import heapq

def fixOrder(times, places):
    holding, out = [], []
    for time in times:
        heapq.heappush(holding, time)
        if len(holding) > places:
            out.append(heapq.heappop(holding))
    while holding:
        out.append(heapq.heappop(holding))
    return out`,
  }),
];
