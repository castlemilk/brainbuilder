import type { CodingProblem } from "../../coding";
import { type Tree, tree } from "../linked";
import { make, numbers } from "../make";

const nodes = "Each one is {value, left, right}, where left and right are the ones under it or null. The tree’s given as its top one, or null if it’s empty.";

/** Four long branches, each 90 deep with one off to the side all the way down. It takes 723 values. */
function combs(values: readonly number[]): Tree {
  let at = 0;
  const next = () => values[at++], branch = () => Array.from({ length: 90 }).reduce<Tree>((under) => ({ value: next(), left: under, right: { value: next(), left: null, right: null } }), null), pair = () => ({ value: next(), left: branch(), right: branch() });
  return { value: next(), left: pair(), right: pair() };
}

/** Everything on the right, one after another. */
const line = (values: readonly number[]): Tree => values.reduceRight<Tree>((right, value) => ({ value, left: null, right }), null);
/** Each row held together along the right, with the first one in it holding the row below on the left. */
const hands = (rows: readonly (readonly number[])[]): Tree => rows.reduceRight<Tree>((below, row) => row.reduceRight<Tree>((right, value, i) => ({ value, left: i ? null : below, right }), null), null);
/** Folders eleven deep with 2,048 papers at the bottom, where you choose the first paper. */
const filed = (first: number): Tree => tree(Array.from({ length: 4095 }, (_, i) => (i === 2047 ? first : i)));

/** Trees: totals and depths, shapes, paths, and changing the links themselves. */
export const problems: readonly CodingProblem[] = [
  make({
    id: "marble-scores", title: "Every score the marble can get", category: "Binary Trees", difficulty: "Easy", fn: "marbleScores", takes: ["root"],
    ask: "A marble drops through a run of pegs and scores the points on every peg it touches. List all the scores it could finish with, from the left-hand way out to the right.",
    exactly: `${nodes} The marble starts at the top peg and keeps rolling down, left or right, until it’s on a peg with nothing under it. If a peg only has one under it, that’s the way it goes, because it can’t stop there. Return the total of the values on each way down, in the order the endings come from left to right. If two ways make the same total, list it both times. Return an empty list if there are no pegs.`,
    limits: ["0 ≤ how many pegs ≤ 1,000", "The tree’s at most 100 tall", "Every value is between −1,000 and 1,000"],
    examples: [["Three ways down", [tree([4, 2, 7, 5, -1, null, 3])], [11, 5, 14], "4 + 2 + 5 is 11, then 4 + 2 − 1 is 5, then 4 + 7 + 3 is 14. Those are the three endings, from left to right."], ["Only one way to go", [tree([3, null, 6, 2])], [11], "There’s nothing on the left of the 3, so that’s not a way out. It has to go 3, 6, 2, and that’s 11."]],
    cases: [["No pegs", [null], []], ["Only one", [tree([8])], [8]], ["The same score twice", [tree([1, 2, 2])], [3, 3]], ["Points below 0", [tree([5, -5, -9])], [0, -4]], ["A short way and a long one", [tree([1, 2, 3, null, null, 4, null, 5])], [3, 13]], ["A full one", [tree([1, 2, 3, 4, 5, 6, 7])], [7, 8, 10, 11]], ["Nothing but zeroes", [tree([0, 0, 0])], [0, 0]]],
    approach: "trees", summary: "Carry the score down with you, and write it down when there’s nowhere left to go.",
    practises: ["Pass something down to the next call", "Tell an ending from a gap"],
    hints: ["When the marble’s halfway down, what’s the one thing about its journey you need to know?", "Its score so far. Give that to the peg on the left and to the peg on the right, and let each carry on from there.", "Add this peg’s points first. If there’s nothing under it on either side, write the score down. Otherwise go left, then go right."],
    why: "You could write out every way down as a list and add each one up. But two ways that split near the bottom share nearly everything, so you’d add the same pegs again and again. Carry the score down with you, and a peg’s points are added once for everybody who comes through it. Each call gets its own copy of the score, so going left doesn’t spoil it for the right, and there’s nothing to undo. Going left before right is what puts the answers in order. The thing that trips people up is where to stop. If you write the score down when you fall off the edge, a peg with nothing under it falls off twice and gets listed twice, and a peg with one gap gets listed when it isn’t an ending at all. So look for the peg with nothing on both sides.",
    steps: ["Start on the 4 with a score of 4. It hands 4 to both sides.", "The 2 makes it 6. There are pegs under it, so nothing’s written down yet.", "The 5 makes it 11 and it’s an ending. Write 11. The −1 starts from 6 too, so write 5.", "Back up at the top, the 7 starts from 4 and makes 11. Its left’s a gap, so only go right.", "The 3 makes it 14, and that’s the last ending: 11, 5, 14."],
    time: "O(n)", room: "O(h) for how tall it is, besides the answer", lessons: ["technique-tree-recursion", "tree-traversals"],
    javascript: `function marbleScores(root) {
  const scores = [];
  function roll(peg, before) {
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
}`,
    python: `def marbleScores(root):
    scores = []

    def roll(peg, before):
        if peg is None:
            return
        score = before + peg["value"]
        if peg["left"] is None and peg["right"] is None:
            scores.append(score)
            return
        roll(peg["left"], score)
        roll(peg["right"], score)

    roll(root, 0)
    return scores`,
  }),
  make({
    id: "tunnels-to-all", title: "How far to every room?", category: "Binary Trees", difficulty: "Easy", fn: "tunnelsToAll", takes: ["root"],
    ask: "A rabbit warren has one way in, at the top, and tunnels lead down from room to room. How many tunnels is it from the top room to every other room, all added up?",
    exactly: `${nodes} Every room’s one of these, and there’s one tunnel between a room and each one right under it. The top room is 0 tunnels away from itself, the ones under it are 1 away, the ones under those are 2, and so on. Return all those distances added together, with one for every room. The values don’t matter. Return 0 if there are no rooms.`,
    limits: ["0 ≤ how many rooms ≤ 1,000", "The tree’s at most 100 tall", "Every value is between −1,000 and 1,000"],
    examples: [["Seven rooms", [tree([1, 2, 3, 4, 5, null, 6, 7])], 11, "Two rooms are 1 away, three are 2 away and one is 3 away. 2 + 6 + 3 is 11, and the top room adds 0."], ["One under another", [tree([9, 9, null, 9])], 3, "The top’s 0 away, the next is 1 and the last is 2. It’s only distances that count, so the 9s don’t come into it."]],
    cases: [["No rooms", [null], 0], ["Only the top", [tree([6])], 0], ["Two rooms", [tree([0, -4])], 1], ["All down the right", [tree([1, null, 2, null, 3, null, 4, null, 5])], 10], ["Turning left, then right", [tree([1, 2, null, null, 3, 4])], 6], ["A full one", [tree([1, 2, 3, 4, 5, 6, 7])], 10], ["Lopsided", [tree([1, 2, 3, null, null, 4, 5, 6, 7])], 12]],
    approach: "trees", summary: "Tell each room how deep it is on the way down, and add up on the way back.",
    practises: ["Send one thing down and hand another back up", "Decide what an empty side is worth"],
    hints: ["A room can’t see how deep it is by looking at itself. Who could tell it?", "The room above knows how deep it is, and you’re one deeper than that.", "Give each call the depth. It hands back its own depth, plus whatever its left side adds up to, plus whatever its right side adds up to."],
    why: "Two different things are moving here, and it helps to keep them apart. The depth goes down: a room can’t work it out from what’s under it, so the one above tells it, one more than its own. The total comes back up: each room hands back its own depth plus what both of its sides came to. An empty side is worth 0, so gaps look after themselves and you never have to ask whether there’s a room there before you go. You could set off from the top again for each room and count, but then you’d go through the same tunnels over and over. Doing it this way you’re in each room once. What trips people up is starting the top room at 1. It’s 0 tunnels from itself, and starting at 1 adds one extra for every room.",
    steps: ["The top room’s told 0. It tells 2 and 3 that they’re at 1.", "2 tells 4 and 5 that they’re at 2, and 4 tells 7 that it’s at 3.", "7 hands back 3. 4 hands back 2 + 3, which is 5, and 5 hands back 2.", "2 hands back 1 + 5 + 2, which is 8.", "6 hands back 2, so 3 hands back 1 + 2, which is 3. At the top it’s 0 + 8 + 3, and that’s 11."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["technique-tree-recursion"],
    javascript: `function tunnelsToAll(root) {
  function total(room, deep) {
    if (room === null) return 0;
    return deep + total(room.left, deep + 1) + total(room.right, deep + 1);
  }
  return total(root, 0);
}`,
    python: `def tunnelsToAll(root):
    def total(room, deep):
        if room is None:
            return 0
        return deep + total(room["left"], deep + 1) + total(room["right"], deep + 1)

    return total(root, 0)`,
  }),
  make({
    id: "hanging-sum", title: "A sum on strings", category: "Binary Trees", difficulty: "Easy", fn: "hangingSum", takes: ["root"],
    ask: "Somebody’s hung a sum from the ceiling. Every sign has two things hanging from it, and the numbers are at the ends of the strings. What does it come to?",
    exactly: `Each one is {value, left, right}, where left and right are the ones hanging from it or null. One with nothing hanging from it is a number, and its value’s that number. One with two things hanging from it is a sign, and its value says which: −1 adds the two, −2 takes the right one away from the left one, −3 multiplies them, and −4 keeps the bigger of the two. A number can be anything, so −1 to −4 can turn up as numbers as well. Given the top one, return what the whole thing comes to. There’s always at least one, and nothing ever has only one thing hanging from it.`,
    limits: ["1 ≤ how many ≤ 1,000", "The tree’s at most 100 tall", "Every number is between −1,000 and 1,000", "No answer on the way is outside −1,000,000,000 to 1,000,000,000"],
    examples: [["Two sums, multiplied", [tree([-3, -1, -2, 2, 5, 9, 6])], 21, "On the left, 2 + 5 is 7. On the right, 9 − 6 is 3. The top one multiplies them, and 7 × 3 is 21."], ["A number that looks like a sign", [tree([-2, 4, -1])], 5, "Nothing’s hanging from the −1, so it’s the number −1 and not a sign. 4 − (−1) is 5."]],
    cases: [["Only a number", [tree([7])], 7], ["Only a number, and it’s −3", [tree([-3])], -3], ["Which way round matters", [tree([-2, 3, 10])], -7], ["The biggest of three", [tree([-4, 6, -4, null, null, 2, 9])], 9], ["The bigger of two below 0", [tree([-4, -8, -5])], -5], ["Times nothing", [tree([-3, 0, -1, null, null, 8, 9])], 0], ["Taking away, long on the left", [tree([-2, -2, 1, -2, 2, null, null, 10, 3])], 4], ["Taking away, long on the right", [tree([-2, 10, -2, null, null, 3, 1])], 8]],
    approach: "trees", summary: "A sign can’t do anything until both of its sides have turned into numbers.",
    practises: ["Work out both sides before the one above them", "Let the shape say what something is, and not its value"],
    hints: ["Look at the top one. What do you need to know before you can do what it says?", "What each side comes to. And each side is a smaller hanging sum, so ask it the same question.", "If nothing’s hanging from it, hand back its value. Otherwise work out the left, work out the right, then see which sign it is."],
    why: "In a sum on paper you need brackets, or rules about what goes first. Here the strings say it for you: whatever hangs from a sign has to be done before the sign can. So ask each side what it comes to, and you get back two plain numbers to join. It works however big it gets, because each side is a smaller hanging sum and the smallest is a number, which already knows its answer. The trap is telling signs from numbers. A −1 at the end of a string is the number −1, so don’t look at the value to decide. Look at whether anything’s hanging from it. And keep left and right the right way round, because taking away gives a different answer if you swap them. Adding, multiplying and keeping the bigger wouldn’t show you that mistake.",
    steps: ["The top one’s −3, so it multiplies. It needs both sides first.", "The left one’s −1, which adds. Its sides are plain numbers, 2 and 5, so it hands up 7.", "The right one’s −2, which takes away. 9 − 6 is 3, so it hands up 3.", "Now the top one has 7 and 3, and it hands back 21."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["technique-tree-recursion", "technique-tree-visit-order"],
    javascript: `function hangingSum(root) {
  if (root.left === null) return root.value;
  const left = hangingSum(root.left), right = hangingSum(root.right);
  if (root.value === -1) return left + right;
  if (root.value === -2) return left - right;
  if (root.value === -3) return left * right;
  return Math.max(left, right);
}`,
    python: `def hangingSum(root):
    if root["left"] is None:
        return root["value"]
    left, right = hangingSum(root["left"]), hangingSum(root["right"])
    if root["value"] == -1:
        return left + right
    if root["value"] == -2:
        return left - right
    if root["value"] == -3:
        return left * right
    return max(left, right)`,
  }),
  make({
    id: "next-on-tour", title: "Next stop on the tour", category: "Binary Trees", difficulty: "Medium", fn: "nextOnTour", takes: ["root", "room"],
    ask: "A museum tour has a rule. In every room, first see everything through the left door, then the room itself, then everything through the right door. You’re in one of the rooms. Which one’s next?",
    exactly: `${nodes} Each one’s a room, its value is the room’s number, and left and right are what’s through its two doors. All the room numbers are different and none is below 0. The tour starts at the top room and follows the rule in every room it comes to. Given a room number that’s in the tree, return the number of the room that’s seen straight after it. If it’s the last one on the tour, return −1.`,
    limits: ["1 ≤ how many rooms ≤ 1,000", "The tree’s at most 100 tall", "Every room number is between 0 and 10,000"],
    examples: [["Back up to the top", [tree([5, 8, 3, 1, 9, null, 7]), 9], 5, "The tour goes 1, 8, 9, 5, 3, 7. There’s nothing through the doors of 9, so everything left of the 5 is done and 5’s next."], ["The end of the tour", [tree([5, 8, 3, 1, 9, null, 7]), 7], -1, "It’s the same tour, 1, 8, 9, 5, 3, 7, and 7 is the last room on it. Nothing comes next, so it’s −1."]],
    cases: [["Only one room", [tree([4]), 4], -1], ["Through the right door, then left and left", [tree([5, 8, 3, 1, 9, 6, 7, null, null, null, null, 2]), 5], 2], ["From a left door to the room above", [tree([5, 8, 3, 1, 9, null, 7]), 1], 8], ["Up past two rooms you’ve seen", [tree([1, 2, null, null, 3, null, 4]), 4], 1], ["All right doors", [tree([1, null, 2, null, 3]), 1], 2], ["All left doors, from the top", [tree([3, 2, null, 1]), 3], -1], ["Room 0", [tree([4, 0, 6]), 0], 4]],
    approach: "trees", summary: "Walk the tour one room at a time, and stop at the room after yours.",
    practises: ["Go left, me, right one step at a time, without calling yourself", "Stop as soon as you’ve got the answer"],
    hints: ["You could write out the whole tour and look your room up in it. How much of that list would you use?", "Walk the tour yourself, one room at a time, so that you can stop when you like. Which rooms do you have to remember to come back to?", "Go left as far as you can, putting every room you pass on a pile. Take the top one off: that’s the next room on the tour. Then go through its right door and do the same."],
    why: "Writing down the whole tour works, but you keep every room to answer a question about one. If you can take the tour one room at a time, you can stop at the one after yours. To do that, keep a pile of rooms you’ve walked through but haven’t seen yet. Go left as far as you can, putting each room on the pile. The top of the pile is then the next one to see, because everything on its left is finished. See it, go through its right door, and start again from there. The pile only ever holds rooms from one way down, so it’s never bigger than the tree is tall. Your room is found, and the very next one that comes off is the answer. People often guess it’s the room through the right door, but the tour goes left again as soon as it’s through that door. And with nothing on the right, it goes back up, sometimes a long way.",
    steps: ["You’re looking for what follows 9. Go left from 5: 5, 8 and 1 go on the pile.", "1 comes off. It isn’t 9, and it has no right door.", "8 comes off. It isn’t 9 either. Go through its right door, and 9 goes on the pile.", "9 comes off, and that’s your room. So the next one off is the answer.", "9 has no right door, so take the top of the pile. It’s 5."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["tree-traversals", "technique-tree-visit-order", "tree-traversal"],
    javascript: `function nextOnTour(root, room) {
  const waiting = [];
  let here = root, found = false;
  while (here !== null || waiting.length > 0) {
    while (here !== null) {
      waiting.push(here);
      here = here.left;
    }
    const seen = waiting.pop();
    if (found) return seen.value;
    if (seen.value === room) found = true;
    here = seen.right;
  }
  return -1;
}`,
    python: `def nextOnTour(root, room):
    waiting = []
    here, found = root, False
    while here is not None or waiting:
        while here is not None:
            waiting.append(here)
            here = here["left"]
        seen = waiting.pop()
        if found:
            return seen["value"]
        if seen["value"] == room:
            found = True
        here = seen["right"]
    return -1`,
  }),
  make({
    id: "level-mobile", title: "Does the mobile hang level?", category: "Binary Trees", difficulty: "Medium", fn: "hangsLevel", takes: ["root"],
    ask: "A mobile over a cot looks right when no piece has one side hanging much lower than the other. Does this one look right all the way down?",
    exactly: `${nodes} Each one’s a piece of the mobile. A side’s depth is how many pieces there are on the longest way down it, so an empty side has a depth of 0. Return true if, for every piece in the mobile, the depths of its two sides are the same or one apart. Return false if there’s any piece where they’re two or more apart. A mobile with no pieces is fine, so return true.`,
    limits: ["0 ≤ how many pieces ≤ 1,000", "The tree’s at most 100 tall", "Every value is between −1,000 and 1,000"],
    examples: [["Never more than one apart", [tree([1, 2, 3, 4, 5, null, 6, 7])], true, "At the top it’s 3 deep on the left and 2 on the right. At 2 it’s 2 and 1, and at 3 it’s 0 and 1. Nothing’s two apart."], ["Fine at the top, wrong lower down", [tree([1, 2, 3, 4, null, null, 5, 6, null, null, 7])], false, "The top’s 3 deep on both sides. But at 2, the left’s 2 deep and there’s nothing on the right, so that’s two apart."]],
    cases: [["No pieces", [null], true], ["One piece", [tree([1])], true], ["Two pieces", [tree([1, null, 2])], true], ["Three in a line", [tree([1, 2, null, 3])], false], ["A full one", [tree([1, 2, 3, 4, 5, 6, 7])], true], ["Only wrong at the top", [tree([1, 2, 3, null, null, 4, 5, 6])], false], ["Only wrong on the right", [tree([1, 2, 3, 4, 5, null, 6, null, null, null, null, 7])], false]],
    approach: "trees", summary: "Each piece hands up its depth, or a warning that something below it isn’t level.",
    practises: ["Answer two questions with what one call hands back", "Pass bad news straight up"],
    hints: ["You could measure both sides of every piece from scratch. Which pieces would you end up measuring again and again?", "The depth of a piece is one more than its deeper side. So once the sides have been measured, the one above doesn’t need to look at them again.", "Hand up the depth if everything’s been fine so far, and −1 if it hasn’t. If either side says −1, say −1 too."],
    why: "The rule’s about every piece, so checking the top isn’t enough. The second example’s even at the top and wrong further down. You could write one function that measures a depth and call it on both sides of every piece. But then the pieces at the bottom get measured once for everybody above them, and in a tall mobile that’s a lot of measuring. Go from the bottom up instead. When a piece asks its two sides, it gets their depths, and that’s all it needs both to check itself and to work out its own depth. That leaves the bad news. A real depth’s never below 0, so −1 is free to mean “something down here isn’t level”. Anybody who hears it passes it straight on, and it reaches the top without another check. The usual slip is to forget that part, and use the −1 as if it were a depth.",
    steps: ["7 has nothing under it, so it hands up 1. So 4 has 1 and 0, which is fine, and it hands up 2.", "5 hands up 1. So 2 has 2 and 1, and it hands up 3.", "6 hands up 1. So 3 has 0 and 1, and it hands up 2.", "The top has 3 and 2, which are one apart. It hands up 4, not −1, so the answer’s true."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["technique-tree-recursion"],
    javascript: `function hangsLevel(root) {
  // How deep it goes, or -1 if something in it isn't level.
  function depth(piece) {
    if (piece === null) return 0;
    const left = depth(piece.left), right = depth(piece.right);
    if (left === -1 || right === -1) return -1;
    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
  }
  return depth(root) !== -1;
}`,
    python: `def hangsLevel(root):
    # How deep it goes, or -1 if something in it isn't level.
    def depth(piece):
        if piece is None:
            return 0
        left, right = depth(piece["left"]), depth(piece["right"])
        if left == -1 or right == -1:
            return -1
        if abs(left - right) > 1:
            return -1
        return 1 + max(left, right)

    return depth(root) != -1`,
  }),
  make({
    id: "add-charts", title: "Saturday’s chart plus Sunday’s", category: "Binary Trees", difficulty: "Medium", fn: "addCharts", takes: ["first", "second"],
    ask: "A charity keeps each day’s takings in a chart, with the whole region at the top and smaller areas under it. Lay Sunday’s chart on top of Saturday’s and make one chart with both days’ takings.",
    exactly: `${nodes} You get two of them. Lay one over the other so that their tops line up, then their lefts, their rights, and so on down. Return a new tree that has one in every place where either of them does. If both have one there, its value is the two added together. If only one of them does, it keeps that value. Don’t change either of the trees you’re given. If both are empty, return null.`,
    limits: ["0 ≤ how many in each ≤ 1,000", "Each tree’s at most 100 tall", "Every value is between −1,000 and 1,000"],
    examples: [["Different shapes", [tree([1, 4, 2, 3]), tree([5, 1, 6, null, 8, null, 7])], tree([6, 5, 8, 3, 8, null, 7]), "The tops make 1 + 5 = 6. Under it, 4 + 1 is 5 and 2 + 6 is 8. The 3, the 8 and the 7 are each in only one chart, so they stay as they are."], ["No overlap but the top", [tree([2, 3]), tree([4, null, 9])], tree([6, 3, 9]), "The tops make 2 + 4 = 6. The first chart has nobody on the right and the second has nobody on the left, so 3 and 9 are kept."]],
    cases: [["Both empty", [null, null], null], ["Only the first", [tree([1, 2]), null], tree([1, 2])], ["Only the second", [null, tree([1, null, 2])], tree([1, null, 2])], ["They cancel, but it’s still there", [tree([3]), tree([-3])], tree([0])], ["A whole branch over a gap", [tree([1]), tree([2, 5, null, 6, 7])], tree([3, 5, null, 6, 7])], ["The same shape", [tree([1, 2, 3]), tree([10, 20, 30])], tree([11, 22, 33])], ["One goes left, one goes right", [tree([1, 2, null, 3]), tree([1, null, 2, null, 3])], tree([2, 2, 2, 3, null, null, 3])]],
    approach: "trees", summary: "Walk both trees together, and where one of them runs out, the other’s branch is the answer.",
    practises: ["Walk two trees at the same time", "Build a new tree without changing the old ones"],
    hints: ["Put a finger on the top of each chart. What are the different things you could be pointing at?", "Two areas, one area and a gap, or two gaps. Which of those needs any adding?", "If one finger’s on a gap, hand back whatever the other one’s on. If neither is, make a new one with the two values added, and do the same for their lefts and their rights."],
    why: "Walk the two trees in step: when one finger goes left, so does the other, so they’re always on the same place in both charts. If both fingers are on somebody, make a new one with the sum, and its two sides are the same question asked again lower down. If one’s on a gap, there’s nothing left to add anywhere below it. So hand back the other one’s whole branch and don’t go into it. That covers two gaps as well, because handing back the other one gives you null. The new chart shares those branches with the old ones, and that’s fine as long as nobody changes them later. Say so if you’re asked. If you need a chart that’s all your own, carry on and copy them. The slip to watch for is adding into the first chart to save making new ones. Then Saturday’s takings are gone, and somebody might still want them.",
    steps: ["Both tops are there, so make a new one with 1 + 5, which is 6.", "Go left in both: 4 and 1 make 5. On its left there’s a 3 over a gap, so keep the 3. On its right there’s a gap under an 8, so keep the 8.", "Go right in both: 2 and 6 make 8. On its left there are two gaps, so that’s null.", "On its right there’s a gap under a 7, so keep the 7. Every place is done."],
    time: "O(n + m)", room: "O(h) for how tall they are, besides the answer", lessons: ["technique-tree-recursion"],
    javascript: `function addCharts(first, second) {
  if (first === null) return second;
  if (second === null) return first;
  return {
    value: first.value + second.value,
    left: addCharts(first.left, second.left),
    right: addCharts(first.right, second.right),
  };
}`,
    python: `def addCharts(first, second):
    if first is None:
        return second
    if second is None:
        return first
    return {
        "value": first["value"] + second["value"],
        "left": addCharts(first["left"], second["left"]),
        "right": addCharts(first["right"], second["right"]),
    }`,
  }),
  make({
    id: "folds-in-half", title: "Would it fold in half?", category: "Binary Trees", difficulty: "Medium", fn: "foldsInHalf", takes: ["root"],
    ask: "You’ve drawn a tree of numbers on paper, with the top one on the middle line. If you fold the paper down that line, does everything land on its match?",
    exactly: `${nodes} Folding puts the far left on top of the far right, and the ones nearest the middle on top of each other. Return true if every number lands on a number that’s the same, and every gap lands on a gap. The top one’s on the fold, so it always matches. Return false if anything lands on a different number or on a gap. An empty tree folds, so return true.`,
    limits: ["0 ≤ how many ≤ 1,000", "The tree’s at most 100 tall", "Every value is between −1,000 and 1,000"],
    examples: [["Everything matches", [tree([4, 7, 7, 1, null, null, 1])], true, "The 7s land on each other. The 1 on the far left lands on the 1 on the far right, and the two gaps in the middle land on each other."], ["Same numbers, wrong side", [tree([4, 7, 7, 1, null, 1])], false, "Both 1s are on the left of their 7. Fold it, and the far left 1 lands on the gap at the far right."]],
    cases: [["Nothing there", [null], true], ["Only the top", [tree([3])], true], ["One side’s empty", [tree([1, 2])], false], ["Two different numbers", [tree([1, 2, 3])], false], ["A full one that folds", [tree([1, 2, 2, 3, 4, 4, 3])], true], ["Each side folds, but not onto the other", [tree([1, 2, 2, 3, 3, 4, 4])], false], ["The two sides are the same, not flipped", [tree([1, 2, 2, 3, 4, 3, 4])], false], ["Only wrong at the very bottom", [tree([5, 6, 6, 7, 8, 8, 7, 1, null, null, null, null, null, null, 2])], false]],
    approach: "trees", summary: "Compare places in pairs, one stepping left whenever the other steps right.",
    practises: ["Ask a question about a pair instead of about one", "Move through two sides in opposite directions"],
    hints: ["Think about where one number lands. Is it the number beside it, or one further away?", "Take a pair that land on each other. The left one’s left lands on the right one’s right. What does the left one’s right land on?", "Check a pair: both gaps is fine, one gap isn’t, and different numbers aren’t. Then check the outside pair under them and the inside pair under them."],
    why: "It’s tempting to ask each one “do your two sides match?”, but that’s the wrong question. A tree can fold in half without either of its sides folding on its own. What you need is a question about two places at once: do these two land on each other, with everything under them? Start with the top one’s left and right. Two gaps match. A gap and a number don’t. Two numbers have to be the same, and then there are two more pairs to check: the outside pair, which is the left one’s left with the right one’s right, and the inside pair, which is the left one’s right with the right one’s left. Each pair’s looked at once, and you can stop at the first bad one. If you go left in both at the same time you’re checking that the sides are copies, and that says yes to things that don’t fold. Listing the numbers in order and seeing if the list’s the same backwards fails too, because the list doesn’t show the gaps.",
    steps: ["Start with the pair under the top, 7 and 7. They’re the same.", "The outside pair is the left 7’s left and the right 7’s right. That’s 1 and 1, which match.", "Everything under those two 1s is a gap landing on a gap, and that’s fine.", "The inside pair is the left 7’s right and the right 7’s left. Both are gaps, so that’s fine too, and the answer’s true."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["technique-tree-recursion"],
    javascript: `function foldsInHalf(root) {
  function match(a, b) {
    if (a === null && b === null) return true;
    if (a === null || b === null) return false;
    if (a.value !== b.value) return false;
    return match(a.left, b.right) && match(a.right, b.left);
  }
  return root === null || match(root.left, root.right);
}`,
    python: `def foldsInHalf(root):
    def match(a, b):
        if a is None and b is None:
            return True
        if a is None or b is None:
            return False
        if a["value"] != b["value"]:
            return False
        return match(a["left"], b["right"]) and match(a["right"], b["left"])

    return root is None or match(root["left"], root["right"])`,
  }),
  make({
    id: "one-snip", title: "Share the grapes with one snip", category: "Binary Trees", difficulty: "Medium", fn: "oneSnip", takes: ["root"],
    ask: "A bunch of grapes hangs from one at the top, joined by little stalks. Can you cut one stalk so that both pieces weigh the same? How much would each piece weigh?",
    exactly: `${nodes} Each one’s a grape, its value is its weight in grams, and there’s a stalk between a grape and each one right under it. Cutting a stalk leaves two pieces: the grape below it with everything under that, and all the rest. If there’s a stalk you can cut so that both pieces weigh the same, return what one piece weighs. If there isn’t, return 0. You have to cut exactly one, so no grapes or only one grape gives 0.`,
    limits: ["0 ≤ how many grapes ≤ 1,000", "The tree’s at most 100 tall", "Every weight is between 1 and 1,000"],
    examples: [["Cut above the 10", [tree([5, 10, 3, 4, 2, null, 8])], 16, "The piece that falls is 10 + 4 + 2, which is 16. What’s left is 5 + 3 + 8, and that’s 16 as well."], ["No fair way", [tree([2, 3, 7])], 0, "It’s 12 altogether, so each piece would have to be 6. Cutting off the 3 leaves 9, and cutting off the 7 leaves 5."]],
    cases: [["No grapes", [null], 0], ["Only one", [tree([6])], 0], ["Two the same", [tree([4, 4])], 4], ["An odd total", [tree([1, 2, 2])], 0], ["Right at the bottom", [tree([1, 2, null, 3, null, 6])], 6], ["One heavy grape on the right", [tree([3, 1, 8, 2, 2])], 8], ["The top’s half by itself, but it’d take two cuts", [tree([6, 2, 4])], 0]],
    big: { says: "four long bunches, 90 deep", args: () => [combs(numbers(723, 1, 9))] },
    approach: "trees", summary: "Weigh every piece that could fall in one go, then look for one that’s half of the lot.",
    practises: ["Get every branch’s total from one walk", "Turn “both parts match” into “this part’s half”"],
    hints: ["Say you’ve cut a stalk and weighed the piece that fell. Do you need to weigh the other piece?", "If you know what the whole bunch weighs, you’re looking for a piece that’s exactly half. How can you get the weight of every piece without weighing any grape twice?", "Work from the bottom up. A piece weighs its top grape plus the two pieces under it. Note every weight as you go, and the top grape’s is the whole bunch."],
    why: "Trying every stalk and weighing both pieces each time means weighing the grapes at the bottom again and again. Two things save you. First, you only need one of the two weights, because the other’s whatever is left. So “do they match?” is the same as “is this piece half of the whole bunch?”. Second, a piece weighs its own grape plus the two smaller pieces under it. Working up from the bottom, you get the weight of every possible piece from one walk. The walk hands back the weight of the whole bunch as well, so look for half of that on your list. The whole bunch is on the list too, and there’s no stalk above it to cut. But every grape weighs something, so it can’t be half of itself, and you don’t have to treat it differently. Don’t divide and then compare, because in some languages half of an odd number gets rounded and you’d find a fair cut that isn’t there. Double the piece instead.",
    steps: ["From the bottom up, 4 weighs 4 and 2 weighs 2. So the piece from 10 down weighs 10 + 4 + 2, which is 16.", "8 weighs 8, so the piece from 3 down weighs 11.", "The whole bunch is 5 + 16 + 11, which is 32. So the weights you’ve noted are 4, 2, 16, 8, 11 and 32.", "Look for a piece that makes 32 when it’s doubled. 4 and 2 don’t. 16 does, so that’s the answer."],
    time: "O(n)", room: "O(n)", lessons: ["technique-tree-recursion"],
    javascript: `function oneSnip(root) {
  const pieces = [];
  function weigh(grape) {
    if (grape === null) return 0;
    const weight = grape.value + weigh(grape.left) + weigh(grape.right);
    pieces.push(weight);
    return weight;
  }
  const whole = weigh(root);
  for (const piece of pieces) {
    if (piece * 2 === whole) return piece;
  }
  return 0;
}`,
    python: `def oneSnip(root):
    pieces = []

    def weigh(grape):
        if grape is None:
            return 0
        weight = grape["value"] + weigh(grape["left"]) + weigh(grape["right"])
        pieces.append(weight)
        return weight

    whole = weigh(root)
    for piece in pieces:
        if piece * 2 == whole:
            return piece
    return 0`,
  }),
  make({
    id: "best-cave-walk", title: "The best walk through the caves", category: "Binary Trees", difficulty: "Hard", fn: "bestCaveWalk", takes: ["root"],
    ask: "Some caves have coins in them, and some have a troll who takes coins off you. Start in any cave, end in any cave, and never go into the same one twice. What’s the most you could come out with?",
    exactly: `${nodes} Each one’s a cave, and there’s a passage between a cave and each one right under it. A cave’s value is how many coins you gain there, and below 0 means you lose that many. A walk starts in any cave and goes along passages, up or down, without going into any cave twice. It can be as short as one cave. Its total is the values of all the caves it goes into, with the first and the last included. Return the biggest total any walk can have. You have to go into at least one cave, so the answer can be below 0.`,
    limits: ["1 ≤ how many caves ≤ 1,000", "The tree’s at most 100 tall", "Every value is between −1,000 and 1,000"],
    examples: [["Worth paying the troll", [tree([4, -6, 8, 10, 3, null, 5])], 21, "10 − 6 + 4 + 8 + 5 is 21. Starting from the 4 would only make 17, so losing 6 to get to the 10 is worth it."], ["Not worth going to the top", [tree([-20, 6, 3, 7, 5, null, 2])], 18, "7 + 6 + 5 is 18. Going on through the −20 to the other side would lose far more than the 5 that’s over there."]],
    cases: [["One cave", [tree([5])], 5], ["One cave, with a troll", [tree([-4])], -4], ["Trolls everywhere", [tree([-3, -1, -2])], -1], ["Leave out the bad side", [tree([5, -9, 2])], 7], ["Stay where you are", [tree([6, -1, -2])], 6], ["A troll halfway down", [tree([1, 4, null, -3, null, 10])], 12], ["Nothing to gain", [tree([0, -1])], 0], ["Turning round low down", [tree([1, 2, -5, null, null, 9, 8])], 12]],
    big: { says: "four long tunnels, 90 deep", args: () => [combs(numbers(723, -9, 9))] },
    approach: "trees", summary: "Hand up the best way down one side, and note the best walk that turns round here.",
    practises: ["Hand up one thing while keeping score of another", "Drop a side that would only make things worse"],
    hints: ["Every walk goes up for a while, then down for a while. So every walk has one highest cave.", "If the walk turns round in this cave, it’s this cave plus the best you can do going down the left, plus the best going down the right. When would you leave a side out?", "Leave out a side that comes to less than 0. Check that total against your best. Then hand up this cave plus the better side only, because a walk that carries on up can’t use both."],
    why: "Every walk has a highest cave, where it stops going up and starts going down. So give every cave a turn at being the highest. The best walk there is its own coins, plus the best way down the left, plus the best way down the right, and if a side comes to less than 0 you don’t go that way at all, so count it as 0. Those best ways down come from the bottom up, which means each cave’s looked at once. Working them out afresh for every cave would go through the bottom ones again and again. Here’s the part that catches people. What you hand up isn’t the best walk. The cave above wants to join on to you, and a walk that comes in from above can only go down one of your sides. So hand up your coins plus the better side, and keep the best walk somewhere else. Start that best from a real cave and not from 0, or a tree full of trolls would come out as 0, and you had to go into one.",
    steps: ["10 and 3 have nothing under them. They hand up 10 and 3.", "In the −6, a walk turning round makes 10 − 6 + 3, which is 7. The best so far is still 10. It hands up −6 + 10, which is 4.", "5 hands up 5. In the 8, turning round makes 13, and it hands up 13.", "At the top, it’s 4 + 4 + 13, which is 21. That beats 13, so the answer’s 21."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["technique-tree-recursion"],
    javascript: `function bestCaveWalk(root) {
  let best = root.value;
  // The most you can make starting here and only going down.
  function down(cave) {
    if (cave === null) return 0;
    const left = Math.max(0, down(cave.left));
    const right = Math.max(0, down(cave.right));
    best = Math.max(best, cave.value + left + right);
    return cave.value + Math.max(left, right);
  }
  down(root);
  return best;
}`,
    python: `def bestCaveWalk(root):
    best = root["value"]

    # The most you can make starting here and only going down.
    def down(cave):
        nonlocal best
        if cave is None:
            return 0
        left = max(0, down(cave["left"]))
        right = max(0, down(cave["right"]))
        best = max(best, cave["value"] + left + right)
        return cave["value"] + max(left, right)

    down(root)
    return best`,
  }),
  make({
    id: "news-on-day", title: "Who hears the news that day?", category: "Binary Trees", difficulty: "Hard", fn: "newsOnDay", takes: ["root", "start", "day"],
    ask: "One person in a company hears some news. Every day, everybody who knows it tells their own boss and the people right under them. Who hears it for the first time on a certain day?",
    exactly: `${nodes} Each one’s a person, and everybody’s number is different. Someone’s boss is the one right above them, and the top one hasn’t got a boss. Given the number of the person who starts with the news, who’s always in the tree, and a day, return the numbers of everybody who hears it for the first time on that day, from smallest to biggest. The person who starts with it hears it on day 0, and the people linked to them hear it on day 1. Return an empty list if nobody new hears it that day.`,
    limits: ["1 ≤ how many people ≤ 1,000", "The tree’s at most 100 tall", "Every number’s different, and between 0 and 10,000", "0 ≤ day ≤ 1,000"],
    examples: [["Up and down", [tree([3, 8, 6, 1, 4, null, 7, null, null, 9]), 8, 2], [6, 9], "On day 1, 8 tells 1, 3 and 4. On day 2, 3 tells 6 and 4 tells 9. They tell 8 again too, but that’s old news."], ["Everybody knows by then", [tree([3, 8, 6, 1, 4, null, 7, null, null, 9]), 9, 6], [], "From 9 it goes to 4, 8, 3, 6 and then 7, who hears on day 5. By day 6 there’s nobody left to tell."]],
    cases: [["Day 0", [tree([5, 2, 9]), 2, 0], [2]], ["Nobody to tell", [tree([5]), 5, 1], []], ["From the top, two rows down", [tree([3, 8, 6, 1, 4, null, 7]), 3, 2], [1, 4, 7]], ["Only upwards", [tree([1, 2, null, 3]), 3, 2], [1]], ["It doesn’t come back to you", [tree([1, 2, 3]), 2, 2], [3]], ["Smallest first", [tree([5, 9, 2, 7]), 5, 1], [2, 9]], ["Person 0", [tree([4, 0, 6, null, 1]), 0, 1], [1, 4]]],
    big: { says: "a full tree of 1,023, starting at the bottom", args: () => [tree(Array.from({ length: 1023 }, (_, i) => i)), 1022, 17] },
    approach: "graph", summary: "Give everybody a link back up to their boss, and it’s a day-by-day spread from one person.",
    practises: ["Add the links a tree hasn’t got", "Spread out one step at a time without going back"],
    hints: ["Going down’s no trouble. What’s stopping you from following the news up?", "Nobody in the tree knows who their boss is. Go round once and write down everybody’s links, both ways.", "Now spread out from the start. Keep today’s list of people who’ve heard, make tomorrow’s from everybody linked to them who hasn’t, and stop when you get to the day you want."],
    why: "The news goes up as well as down, but a tree only has links going down. So go round once and write each link both ways, from boss to worker and from worker to boss. After that you can forget it was a tree. It’s a set of people with links between them, and you’re spreading out from one of them a step at a time. Keep the list of people who heard it today. Tomorrow’s list is everybody they’re linked to who hasn’t heard yet. Keeping a note of who’s heard is what stops the news going back the way it came: without it, the person you started with would hear it again on day 2. Everybody goes into one day’s list at most, so it’s a small amount of work for each person, where checking how far away everybody is, one by one, means going through the tree again each time. The last list comes out in the order people were told, so put it in order at the end.",
    steps: ["Write the links down both ways. 8 is linked to 3, 1 and 4. 3 is linked to 8 and 6. 4 is linked to 8 and 9.", "Day 0 is only 8.", "Day 1 is everybody linked to 8: 3, 1 and 4. None of them had heard.", "Day 2: 3 tells 6. 1 only knows 8, who’s heard. 4 tells 9.", "6 and 9 are already in order, so that’s the answer."],
    time: "O(n log n), and only the sorting at the end needs the log", room: "O(n)", lessons: ["bfs-dfs-frontiers", "technique-graph-frontiers", "graph-representations"],
    javascript: `function newsOnDay(root, start, day) {
  const links = new Map();
  function link(person, boss) {
    if (person === null) return;
    links.set(person.value, []);
    if (boss !== null) {
      links.get(person.value).push(boss.value);
      links.get(boss.value).push(person.value);
    }
    link(person.left, person);
    link(person.right, person);
  }
  link(root, null);

  const heard = new Set([start]);
  let today = [start];
  for (let i = 0; i < day; i++) {
    const tomorrow = [];
    for (const person of today) {
      for (const other of links.get(person)) {
        if (heard.has(other)) continue;
        heard.add(other);
        tomorrow.push(other);
      }
    }
    today = tomorrow;
  }
  return today.sort((a, b) => a - b);
}`,
    python: `def newsOnDay(root, start, day):
    links = {}

    def link(person, boss):
        if person is None:
            return
        links[person["value"]] = []
        if boss is not None:
            links[person["value"]].append(boss["value"])
            links[boss["value"]].append(person["value"])
        link(person["left"], person)
        link(person["right"], person)

    link(root, None)

    heard = {start}
    today = [start]
    for _ in range(day):
        tomorrow = []
        for person in today:
            for other in links[person]:
                if other in heard:
                    continue
                heard.add(other)
                tomorrow.append(other)
        today = tomorrow
    return sorted(today)`,
  }),
  make({
    id: "no-notes-walk", title: "Round the tree with no notes", category: "Binary Trees", difficulty: "Very hard", fn: "noNotesWalk", takes: ["root"],
    ask: "List everything in a tree: the left side, then the one in the middle, then the right side, all the way down. The catch is that you can’t keep notes on where you’ve been, however tall the tree is. Hand the tree back the way you found it.",
    exactly: `${nodes} Return a list of all the values. For every one in the tree, everything on its left comes before it and everything on its right comes after it. Apart from the list you’re making, use the same small amount of room for a tall tree as for a short one. A function that calls itself is keeping notes too, because every call that’s waiting takes room. You can change links while you’re working, but every one of them has to be back as it was by the time you finish. Return an empty list if the tree’s empty.`,
    limits: ["0 ≤ how many ≤ 1,000", "The tree’s at most 100 tall", "Every value is between −1,000 and 1,000", "Room that doesn’t grow with the tree, besides the answer"],
    examples: [["Six of them", [tree([6, 3, 8, 5, 1, 7])], [5, 3, 1, 6, 7, 8], "Everything left of the 6 comes out first: 5, then 3, then 1. Then the 6 itself, and then 7 and 8 from its right."], ["Nobody on the left", [tree([2, null, 9, 4])], [2, 4, 9], "There’s nothing on the left of the 2, so it goes first. On its right, the 4’s to the left of the 9, so the 4 comes before it."]],
    cases: [["An empty tree", [null], []], ["Only one", [tree([1])], [1]], ["All down the left", [tree([3, 2, null, 1])], [1, 2, 3]], ["All down the right", [tree([1, null, 2, null, 3])], [1, 2, 3]], ["A long way back to the top", [tree([9, 1, null, null, 2, null, 3])], [1, 2, 3, 9]], ["A full one", [tree([1, 2, 3, 4, 5, 6, 7])], [4, 2, 5, 1, 6, 3, 7]], ["The same value everywhere", [tree([2, 2, 2])], [2, 2, 2]]],
    approach: "trees", summary: "Before you go down the left, leave a link at the far end that brings you back.",
    practises: ["Borrow an empty link and give it back", "Count the work by how often each link gets walked"],
    hints: ["Going down’s fine, because the links take you. What do you need notes for?", "To get back up. When you’ve finished somebody’s left side, who’s the last one you saw in it, and what’s on that one’s right?", "The last one’s as far right as you can go in the left side, and its right link’s empty. Point it at the one you want to come back to before you go left. When you find that link already there, you’ve been: take it away, list this one, and go right."],
    why: "You only need notes to get back up. The last one you see in somebody’s left side is the one as far right as it goes, and its right link’s always empty. So borrow it. Before going left, point that link at the one you’re standing on. When you’ve finished the left side, following right links brings you straight back. But now you’re here for the second time, and you have to know that. Look for the end of the left side again. If its link’s empty, it’s your first visit, so lay the link and go left. If its link points at you, the left’s done: empty it, list yourself and go right. That’s why the tree’s whole again at the end, because every link you lay gets found once more and cleared. Looking for the far end sounds slow, but each link’s only walked down for one person, twice, so the work still grows in step with the tree. The slip that gives a loop that never ends is forgetting to stop looking when you reach yourself.",
    steps: ["At 6, the far right end of its left side is 1. Point 1’s right at 6 and go left to 3.", "At 3, its left side is only the 5. Point 5’s right at 3 and go left to 5.", "5 has nothing on its left, so list 5 and go right. That’s the borrowed link, and it takes you back to 3.", "At 3, the 5 points at you, so clear it, list 3 and go right to 1. List 1, and its borrowed link takes you to 6.", "At 6, the 1 points at you, so clear it, list 6 and go right to 8. The same thing happens there with the 7.", "The list’s 5, 3, 1, 6, 7, 8, and no borrowed links are left."],
    time: "O(n)", room: "O(1) besides the answer", lessons: ["tree-traversals", "technique-tree-visit-order", "technique-linked-rewiring"],
    javascript: `function noNotesWalk(root) {
  const out = [];
  let here = root;
  while (here !== null) {
    if (here.left === null) {
      out.push(here.value);
      here = here.right;
      continue;
    }
    // The last one in the left side, whose right link can bring you back.
    let last = here.left;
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
}`,
    python: `def noNotesWalk(root):
    out = []
    here = root
    while here is not None:
        if here["left"] is None:
            out.append(here["value"])
            here = here["right"]
            continue
        # The last one in the left side, whose right link can bring you back.
        last = here["left"]
        while last["right"] is not None and last["right"] is not here:
            last = last["right"]
        if last["right"] is None:
            last["right"] = here
            here = here["left"]
        else:
            last["right"] = None
            out.append(here["value"])
            here = here["right"]
    return out`,
  }),
  make({
    id: "one-long-line", title: "Hang them all on one line", category: "Binary Trees", difficulty: "Very hard", fn: "oneLongLine", takes: ["root"],
    ask: "A tree of flags needs to go up as one long line of bunting. Relink the flags so that they hang in a single row, in the order they’d come from left to right, without making any new ones.",
    exactly: `${nodes} Change the links so that every left is null and every right goes to the next flag along, with null at the end. The order is the left-to-right one: for every flag in the tree, everything on its left comes before it and everything on its right comes after it. Use the flags you’re given and don’t make copies of them. Return the first one in the line, or null if there aren’t any.`,
    limits: ["0 ≤ how many flags ≤ 1,000", "The tree’s at most 100 tall, though the line can be longer", "Every value is between −1,000 and 1,000"], changes: true,
    examples: [["Five flags", [tree([5, 2, 8, 7, 1])], line([7, 2, 1, 5, 8]), "Left of the 5 there’s a 2, with 7 on its left and 1 on its right. So it’s 7, 2, 1, then the 5, then the 8. Every left is null."], ["Only the bottom’s out of line", [tree([3, null, 4, 6])], line([3, 6, 4]), "Nothing’s on the left of the 3, so it starts the line. The 6 is on the left of the 4, so it goes in between them."]],
    cases: [["No flags", [null], null], ["One flag", [tree([4])], line([4])], ["All down the left", [tree([3, 2, null, 1])], line([1, 2, 3])], ["A line already", [tree([1, null, 2, null, 3])], line([1, 2, 3])], ["Left, then right, then left", [tree([9, 1, null, null, 5, 3])], line([1, 3, 5, 9])], ["A full one", [tree([1, 2, 3, 4, 5, 6, 7])], line([4, 2, 5, 1, 6, 3, 7])], ["The same value again", [tree([2, 2, 2])], line([2, 2, 2])]],
    approach: "trees", summary: "Whenever a flag has somebody on its left, lift that one up in front of it.",
    practises: ["Lift one node above another without upsetting the order", "Keep what’s finished apart from what isn’t"],
    hints: ["Look at the top flag. If there’s nothing on its left, where does it belong in the line?", "Right at the front, and you can move on to its right. So the only trouble is a flag with something on its left. Could you lift the left one up so that it comes first?", "Lift it: the left one takes this flag’s place, and this flag goes on its right. The left one’s old right side has to come between the two of them, so hang it on this flag’s left."],
    why: "If a flag has nothing on its left, it comes before everything else that hangs from it. So it’s in the right place already, and you can step on to its right. If it does have one on its left, lift that one up. The left one takes its place and it goes down to the right. What was on the right of the left one belongs between the two, so it goes on the left of the flag that moved down. Read it from left to right before and after, and the order’s exactly the same. Only the shape has changed. You need the flag before as well, because its right link has to follow the change, and a pretend flag at the front means there always is one. It looks as if you could go on lifting for ever, but every lift puts one more flag on the way down the right, and none ever comes off it. So there are fewer than n lifts and n steps along. You could walk the tree and join each flag to the last one you saw. That works too, but it needs room for the way back up.",
    steps: ["Start on a pretend flag that points at the 5. The 5 has a 2 on its left, so lift the 2. The 1 that was on its right goes on the 5’s left.", "Now the 2’s first, and it has a 7 on its left. Lift the 7. It had nothing on its right, so the 2’s left is empty now.", "The 7 has nothing on its left, so step on to it. The 2 hasn’t either, so step on to that.", "The 5’s next, with the 1 on its left. Lift the 1, and the 2 points at it.", "Step along the 1, the 5 and the 8. That’s the end, and the line’s 7, 2, 1, 5, 8."],
    time: "O(n)", room: "O(1)", lessons: ["technique-bst-rotations", "tree-rotations", "technique-linked-rewiring"],
    javascript: `function oneLongLine(root) {
  const start = { value: 0, left: null, right: root };
  // Everything up to and including this one is in line.
  let last = start;
  while (last.right !== null) {
    const here = last.right, lifted = here.left;
    if (lifted === null) {
      last = here;
      continue;
    }
    here.left = lifted.right;
    lifted.right = here;
    last.right = lifted;
  }
  return start.right;
}`,
    python: `def oneLongLine(root):
    start = {"value": 0, "left": None, "right": root}
    # Everything up to and including this one is in line.
    last = start
    while last["right"] is not None:
        here = last["right"]
        lifted = here["left"]
        if lifted is None:
            last = here
            continue
        here["left"] = lifted["right"]
        lifted["right"] = here
        last["right"] = lifted
    return start["right"]`,
  }),
  make({
    id: "hands-along-rows", title: "Hold hands along the row", category: "Binary Trees", difficulty: "Very hard", fn: "holdHands", takes: ["root"],
    ask: "A display team stands in rows, with everybody holding on to the people under them. Now they let go, and each of them takes the hand of whoever’s next along in their own row. Change the links to match.",
    exactly: `${nodes} The top one’s a row by itself, the ones right under it are the next row, and so on down. Change the links so that every right goes to the next person along in the same row, however big the gap between them, or to null for the last one in the row. The first person in each row keeps the rows together: their left goes to the first person in the row below, or to null if that was the last row. Everybody else’s left is null. Use the people you’re given and don’t make copies. Return the top one, or null if there’s nobody.`,
    limits: ["0 ≤ how many people ≤ 1,000", "The tree’s at most 100 tall", "Every value is between −1,000 and 1,000"], changes: true,
    examples: [["Across a gap", [tree([3, 8, 6, 1, null, null, 4])], hands([[3], [8, 6], [1, 4]]), "8 holds hands with 6. 1 and 4 are under different people with two gaps between them, but they’re next to each other in the row, so 1 holds hands with 4. The lefts go 3 to 8 to 1."], ["Nobody to hold on to", [tree([7, null, 8, 9])], hands([[7], [8], [9]]), "Everybody’s alone in their row, so every right is null. 8 used to be on the right of 7, but it’s the first in its row, so 7’s left goes to it now."]],
    cases: [["Nobody", [null], null], ["Only one", [tree([5])], hands([[5]])], ["Every place filled", [tree([1, 2, 3, 4, 5, 6, 7])], hands([[1], [2, 3], [4, 5, 6, 7]])], ["The first in the row has nobody under them", [tree([1, 2, 3, null, null, 4, 5])], hands([[1], [2, 3], [4, 5]])], ["A gap that gets wider", [tree([1, 2, 3, 4, null, null, 5, 6, null, null, 7])], hands([[1], [2, 3], [4, 5], [6, 7]])], ["All down the right", [tree([1, null, 2, null, 3])], hands([[1], [2], [3]])], ["Everybody’s the same", [tree([2, 2, 2])], hands([[2], [2, 2]])]],
    approach: "trees", summary: "You don’t need the whole row to join it up, only the last person you saw in it.",
    practises: ["Keep one thing for each row instead of the whole row", "Save the links you need before you write over them"],
    hints: ["You could gather each row into a list and join it up. How many people would you be holding on to in the widest row? And which of them do you use?", "To join somebody on, you only need whoever came before them in their row. If you always go left before right, who’s that?", "Keep a list with the last person seen in each row. When you get to somebody, note who’s under them first, then join them on to the last one in their row and put them in that place."],
    why: "Going across a row at a time works, but you hold a whole row in your hands, and in a full tree the bottom row’s half of everybody. Go down instead. If you always do the left side before the right, you meet each row’s people from left to right, even though you’re in and out of the other rows in between. So when you get to somebody, whoever they need to join on to is the last person you saw in that row. That’s one person to remember for each row, and nobody else. The tree’s much wider than it’s tall when it’s full, so that’s a big saving. A second list has the first person in each row, for the lefts. Now for the trap. The right link you’re about to write over is the only way to the people on that side. Join up first and go down afterwards, and you’ll go along the row instead of down. So note both the people underneath before you touch anything, then go down using your notes.",
    steps: ["Get to 3. It’s the first in row 0. Note 8 and 6, clear its links, and go down to 8.", "8’s the first in row 1. Note its 1 and go down. 1’s the first in row 2.", "Back up and over to 6. The last one seen in row 1 is 8, so 8’s right goes to 6. Now 6 is the last one.", "Go down to 4. The last one seen in row 2 is 1, so 1’s right goes to 4.", "Join the first ones: 3’s left goes to 8, and 8’s left goes to 1."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["technique-tree-visit-order", "technique-linked-rewiring", "tree-traversals"],
    javascript: `function holdHands(root) {
  const first = [], last = [];
  function visit(person, row) {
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
    visit(left, row + 1);
    visit(right, row + 1);
  }
  visit(root, 0);
  for (let row = 1; row < first.length; row++) first[row - 1].left = first[row];
  return root;
}`,
    python: `def holdHands(root):
    first, last = [], []

    def visit(person, row):
        if person is None:
            return
        left, right = person["left"], person["right"]
        person["left"] = None
        person["right"] = None
        if row == len(first):
            first.append(person)
            last.append(person)
        else:
            last[row]["right"] = person
            last[row] = person
        visit(left, row + 1)
        visit(right, row + 1)

    visit(root, 0)
    for row in range(1, len(first)):
        first[row - 1]["left"] = first[row]
    return root`,
  }),
  make({
    id: "card-for-each-boss", title: "A card for every boss", category: "Binary Trees", difficulty: "Very hard", fn: "cardSteps", takes: ["root"],
    ask: "At the end of the year, everybody sends a card to each person above them: their boss, their boss’s boss, and so on to the top. Cards are passed up by hand, one boss at a time. How many times does a card change hands altogether?",
    exactly: `${nodes} Each one’s a person, and the one right above them is their boss. A card to your own boss changes hands once, a card to your boss’s boss changes hands twice, and so on. Everybody sends a separate card to every person above them. Return how many times cards change hands in total. Put another way: take each person in turn as if they were the top, count how many links down each person under them is, and add up all of those counts. Go through the tree once only. The values don’t matter. Return 0 if there’s nobody.`,
    limits: ["0 ≤ how many people ≤ 1,000", "The tree’s at most 100 tall", "Every value is between −1,000 and 1,000"],
    examples: [["Seven people", [tree([1, 2, 3, 4, 5, null, 6, 7])], 17, "Two people are 1 down and send one card each: 2. Three are 2 down, and their cards take 1 + 2 each: 9. One’s 3 down: 1 + 2 + 3 is 6. 2 + 9 + 6 is 17."], ["One under another", [tree([9, 5, null, null, 3, 8])], 10, "The 5’s card takes 1. The 3’s cards take 1 + 2, which is 3. The 8’s take 1 + 2 + 3, which is 6. That’s 10 altogether."]],
    cases: [["Nobody", [null], 0], ["Only one", [tree([4])], 0], ["Two people", [tree([1, null, 2])], 1], ["A full one", [tree([1, 2, 3, 4, 5, 6, 7])], 14], ["Five in a line", [tree([1, null, 2, null, 3, null, 4, null, 5])], 20], ["Lopsided", [tree([1, 2, 3, null, null, 4, 5, 6, 7])], 20], ["All the same value", [tree([2, 2, null, null, 2])], 4]],
    big: { says: "four long branches, 90 deep", args: () => [combs(numbers(723, -9, 9))] },
    approach: "trees", summary: "Count from the sender’s side, and one number passed down does the work of a walk for every boss.",
    practises: ["Turn a sum round so that each thing’s counted once", "Pass a running total down as well as a depth"],
    hints: ["You could stand on each boss and count down to everybody under them. How many times would you visit somebody at the bottom?", "Turn it round. Stand on one person and ask what their own cards cost. If they’re 3 down, that’s 1 + 2 + 3.", "Compare someone with their boss. Their cards cost what their boss’s do, plus how far down they are. Pass that number down along with the depth, and add everybody’s up."],
    why: "The question’s put from the bosses’ side: for each of them, how far down is everybody under them? Answer it that way and you walk the tree again for every boss, so somebody 90 down gets visited 90 times. Every one of those visits is really about a pair, a sender and a boss, and you can add up the pairs in any order you like. So group them by sender. Someone d links down has d people above them, at 1, 2, and so on up to d links away, so their cards cost 1 + 2 + … + d. You don’t have to add that up from scratch either. Your boss’s cards cost 1 + 2 + … + (d − 1), so yours cost the same with d added on. Pass two numbers down, the depth and what the boss’s cards cost, and each person’s done in one visit. It’s fine to use d × (d + 1) ÷ 2 if you remember it. The common slip is to add up the depths alone, which only counts the cards that go to the very top.",
    steps: ["1 is 0 down and has nobody to send to, so that costs 0.", "2 and 3 are 1 down. Each costs their boss’s 0 plus 1, so that’s 1 each.", "4, 5 and 6 are 2 down. Each costs their boss’s 1 plus 2, so that’s 3 each.", "7 is 3 down, and costs 4’s 3 plus 3, which is 6.", "Add everybody up: 0 + 1 + 1 + 3 + 3 + 3 + 6 is 17."],
    time: "O(n)", room: "O(h) for how tall it is", lessons: ["technique-tree-recursion"],
    javascript: `function cardSteps(root) {
  function total(person, deep, bossCost) {
    if (person === null) return 0;
    const cost = bossCost + deep;
    return cost + total(person.left, deep + 1, cost) + total(person.right, deep + 1, cost);
  }
  return total(root, 0, 0);
}`,
    python: `def cardSteps(root):
    def total(person, deep, boss_cost):
        if person is None:
            return 0
        cost = boss_cost + deep
        left = total(person["left"], deep + 1, cost)
        right = total(person["right"], deep + 1, cost)
        return cost + left + right

    return total(root, 0, 0)`,
  }),
  make({
    id: "same-papers", title: "Same papers, different folders", category: "Binary Trees", difficulty: "Very hard", fn: "samePapers", takes: ["first", "second"],
    ask: "Two people have filed their papers in folders inside folders, each in their own way. Go through both from left to right. Do you come to the same papers in the same order? They’re big, so stop as soon as you know.",
    exactly: `${nodes} You get two of them. One with nothing under it is a paper, and its value is what’s on it. One with anything under it is a folder, and its value doesn’t count. Going left before right all the way down, each tree gives you its papers in an order. Return true if both give the same values in the same order, and the same number of them. Return false if they don’t. An empty tree has no papers, so two empty trees match. If they’re different near the start, you shouldn’t have to look through the rest of either one.`,
    limits: ["0 ≤ how many in each ≤ 5,000", "Each tree’s at most 100 tall", "Every value is between −10,000 and 10,000"],
    examples: [["Filed differently", [tree([1, 2, 3, 4, 5]), tree([9, 4, 8, null, null, 5, 3])], true, "The first gives 4 and 5 from the folder on the left, then 3. The second gives 4, then 5 and 3 from the folder on the right. It’s 4, 5, 3 both times."], ["The other way round", [tree([1, 2, 3]), tree([1, 3, 2])], false, "The first gives 2, then 3. The second gives 3, then 2. They’re the same papers, but the order’s different straight away."]],
    cases: [["Both empty", [null, null], true], ["Only one’s empty", [null, tree([1])], false], ["One paper, deep in folders", [tree([5]), tree([1, null, 2, 5])], true], ["The first runs out sooner", [tree([7, 2]), tree([1, 2, 3])], false], ["The second runs out sooner", [tree([1, 3, 3]), tree([1, 3])], false], ["Folders with the same number as a paper", [tree([4, 4, 6]), tree([6, null, 4, 4, 6])], true], ["Only the last one’s different", [tree([1, 2, 3, 4, 5, 6, 7]), tree([1, 2, 3, 4, 5, 6, 8])], false]],
    big: { says: "4,095 in each, and the first papers are different", args: () => [filed(1), filed(2)] },
    approach: "trees", summary: "Go through each tree only as far as its next paper, and compare them as you go.",
    practises: ["Pause a walk through a tree and pick it up again", "Stop at the first difference"],
    hints: ["You could list all the papers in each and compare the lists. If the very first ones are different, how much of that was wasted?", "Get one paper from each, compare them, then get the next. So each walk has to stop at a paper and carry on from there later. What does it need to remember?", "What it hasn’t opened yet. Keep a pile for each tree. Take the top one off: if it’s a folder, put what’s in it on the pile, with the right one first so that the left one’s on top. If it’s a paper, that’s your next one."],
    why: "Listing both sets of papers gives the right answer, but it goes through every folder even when the first papers don’t match. What you want is a walk you can pause. A function that calls itself keeps its place in the calls that are waiting, and you can’t stop two of those halfway and swap between them without a lot of fuss. So keep the place yourself, in a pile of things you haven’t opened yet. To get the next paper, take the top one off the pile. If it’s a folder, put its right side on and then its left, so the left comes off first. Do that until what comes off is a paper. The pile’s everything still to come, in order, so you can leave it and come back whenever you like. Have one pile for each tree, take one paper from each and compare. The thing people miss is the end. If one runs out before the other, they don’t match, even though everything up to then did. They only match if both run out together.",
    steps: ["Put the top of each tree on its own pile.", "In the first, open 1, then open 2, and the 4 comes off. In the second, open 9 and the 4 comes off. They match.", "In the first, the 5 comes off. In the second, open 8 and the 5 comes off. They match.", "The 3 comes off both. They match.", "Both piles are empty at the same time, so the answer’s true."],
    time: "O(n + m), and often far less", room: "O(h) for how tall they are", lessons: ["technique-tree-visit-order", "stack-queue-contracts", "tree-traversals"],
    javascript: `function samePapers(first, second) {
  // Opens folders until a paper comes off the pile. Gives null when there are none left.
  function nextPaper(pile) {
    while (pile.length > 0) {
      const top = pile.pop();
      if (top.left === null && top.right === null) return top;
      if (top.right !== null) pile.push(top.right);
      if (top.left !== null) pile.push(top.left);
    }
    return null;
  }

  const one = first === null ? [] : [first];
  const two = second === null ? [] : [second];
  while (true) {
    const a = nextPaper(one), b = nextPaper(two);
    if (a === null || b === null) return a === null && b === null;
    if (a.value !== b.value) return false;
  }
}`,
    python: `def samePapers(first, second):
    # Opens folders until a paper comes off the pile. Gives None when there are none left.
    def next_paper(pile):
        while pile:
            top = pile.pop()
            if top["left"] is None and top["right"] is None:
                return top
            if top["right"] is not None:
                pile.append(top["right"])
            if top["left"] is not None:
                pile.append(top["left"])
        return None

    one = [] if first is None else [first]
    two = [] if second is None else [second]
    while True:
        a, b = next_paper(one), next_paper(two)
        if a is None or b is None:
            return a is None and b is None
        if a["value"] != b["value"]:
            return False`,
  }),
];
