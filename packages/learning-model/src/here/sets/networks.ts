import type { CodingProblem } from "../../coding";
import { letters, make, numbers } from "../make";

/** Places and links, and taking the best thing first. */
export const problems: readonly CodingProblem[] = [
  make({
    id: "round-the-pond", title: "Once round the pond", category: "Graphs", difficulty: "Medium", fn: "landsOnAll", takes: ["hops"],
    ask: "Stepping stones make a ring round a pond, and each one says how far to hop next. Do you land on every stone once and finish where you started?",
    exactly: "Given a list of hops, one for each stone in the ring, start on stone 0 and keep doing what the stone you’re on says. A number above 0 means hop forward that many stones, and one below 0 means hop back. The ring joins up, so the stone after the last one is stone 0, and a hop can go round more than once. Return true if you land on every stone exactly once before you’re back on stone 0, and false if you don’t. A ring of one stone is always true, because any hop brings you back to it.",
    limits: ["1 ≤ hops.length ≤ 10,000", "Every hop is between −1,000,000 and 1,000,000, and it can be 0"],
    examples: [["All five", [[3, 3, -2, -2, -2]], true, "You go 0, 3, 1, 4, 2 and then back to 0. That’s five hops, and all five stones had one visit each."], ["Home too soon", [[2, 1, -2, 1]], false, "You go 0, 2 and you’re back on 0 already. Nobody ever lands on 1 or 3."]],
    cases: [["One stone", [[0]], true], ["One stone, and a long hop", [[5]], true], ["Stuck at the start", [[0, 1]], false], ["Never home again", [[1, 1, -1]], false], ["Backwards all the way", [[-1, -1, -1]], true], ["Hops longer than the ring", [[7, 4, 1]], true], ["Long hops backwards", [[-4, -4, -4]], true], ["Stuck on another stone", [[-7, 2]], false]],
    big: { says: "2,500 stones", args: () => [Array(2500).fill(7)] },
    summary: "Count your hops. The first time you’re home tells you everything.",
    practises: ["Follow links without writing down where you’ve been", "Go round a ring in either direction and stay on it"],
    hints: ["You could tick off every stone you land on. What would the ticks tell you that counting hops doesn’t?", "Suppose you’re back on stone 0 for the first time. How many different stones have you been on?", "Hop at most as many times as there are stones. If you get home, say whether that was the very last hop."],
    why: "The plain way is to tick stones off as you land on them. It’s right, but it needs a tick for every stone, and you can do without. Every stone sends you to one place, so if you ever land on a stone for a second time you’ll go round that same loop for ever. If stone 0 isn’t in the loop, you’re never going home. Turn that round: if you do get home, you haven’t landed on anything twice on the way, so the number of hops is the number of different stones. Home on the last hop means you’ve been on all of them. Home sooner means you’ve missed some. Not home after that many hops means you’re stuck in a loop somewhere else. The thing that trips people up is hopping backwards. In most languages −1 % 5 is −1 and not 4, so add the size of the ring and take the remainder again.",
    steps: ["There are 5 stones, so you want to be home on hop 5 and not before. Start on 0, which says 3. That’s hop 1, to stone 3.", "Stone 3 says −2. Hop 2 lands on 1.", "Stone 1 says 3. Hop 3 lands on 4. Stone 4 says −2, and hop 4 lands on 2.", "Stone 2 says −2. Hop 5 lands on 0. You’re home, and that was hop 5 of 5, so it’s true."],
    time: "O(n)", room: "O(1)", approach: "graph", lessons: ["technique-fast-slow", "technique-modular-reversal"],
    javascript: `function landsOnAll(hops) {
  const n = hops.length;
  let at = 0;
  for (let hop = 1; hop <= n; hop++) {
    const next = (at + hops[at]) % n;
    at = (next + n) % n;
    if (at === 0) return hop === n;
  }
  return false;
}`,
    python: `def landsOnAll(hops):
    n = len(hops)
    at = 0
    for hop in range(1, n + 1):
        # In Python, % never gives less than 0, so going backwards works too.
        at = (at + hops[at]) % n
        if at == 0:
            return hop == n
    return False`,
  }),
  make({
    id: "where-streams-meet", title: "Where the streams meet", category: "Graphs", difficulty: "Medium", fn: "meetingStream", takes: ["into", "first", "second"],
    ask: "Every stream flows into one other, until one river reaches the sea. Drop a leaf in each of two streams. Which is the first stream that both leaves float down?",
    exactly: "Streams are numbered from 0. You’re given a list that says which stream each one flows into, with −1 for the one that goes to the sea, and the numbers of two streams. Return the number of the first stream that both leaves float down. A leaf floats down the stream it was dropped in, so if one stream leads to the other, the answer’s that other one. If the two streams are the same, that’s the answer. There’s exactly one −1, every stream gets to the sea in the end, and none of them goes round in a circle.",
    limits: ["1 ≤ into.length ≤ 10,000", "Both streams are in the list"],
    examples: [["Two that join", [[-1, 0, 0, 1, 1, 3], 5, 4], 1, "From 5 the leaf goes to 3 and then 1. From 4 it goes straight to 1. So 1 is the first one they share."], ["One leads to the other", [[-1, 0, 0, 1, 1, 3], 5, 1], 1, "The leaf from 5 floats down 3 and then 1, and the other leaf starts in 1. So it’s 1 itself."]],
    cases: [["Only one stream", [[-1], 0, 0], 0], ["The same stream twice", [[-1, 0, 1], 2, 2], 2], ["They only meet in the last river", [[-1, 0, 0, 1, 2], 3, 4], 0], ["The other way round", [[-1, 0, 0, 1, 1, 3], 1, 5], 1], ["One of them’s the last river", [[2, 0, -1], 1, 2], 2], ["The sea’s not first in the list", [[3, 3, 0, -1, 1], 2, 4], 3], ["One’s a lot further away", [[-1, 0, 1, 2, 3, 4, 1], 5, 6], 1]],
    big: { says: "two long arms, 1,000 each", args: () => [Array.from({ length: 2001 }, (_, i) => (i === 0 ? -1 : Math.max(0, i - 2))), 1999, 2000] },
    summary: "Give the one that’s further away a head start, and then they arrive together.",
    practises: ["Make two journeys the same length before you compare them", "Follow links that only go one way"],
    hints: ["You can only go downstream. If both leaves were the same distance from the sea, what would you do?", "Count how far each one is from the sea. What does the difference tell you?", "Move the further one down by the difference. Then move both, one stream at a time, until they’re in the same place."],
    why: "The slow way is to go down from the first stream, and at each one go all the way down from the second to see if it turns up. With two long arms that’s one long walk for every step of the other. The trouble is only that they’re not level. Once the two arms join, everything after that is shared, so the last part of both journeys is the same length. Any difference must be before they join. So count how far each is from the sea, and move the further one down by the difference. Now they’re level, and if you move them together they can’t miss each other: they get to the meeting place on the same step. You could tick off everything below the first and then go down from the second, and that’s as quick, but it needs room for the ticks. Don’t forget that one could be on the way down from the other. The head start deals with that by itself, because then they’re already in the same place.",
    steps: ["From 5 it’s 3, 1, 0: three steps to the last river. From 4 it’s 1, 0: two steps.", "5 is one further away, so move it down one, to 3.", "Now they’re level, at 3 and 4. They’re not the same, so move both. 3 goes to 1, and 4 goes to 1.", "They’re both at 1. That’s the answer."],
    time: "O(n)", room: "O(1)", approach: "links", lessons: ["technique-fast-slow", "graph-representations"],
    javascript: `function meetingStream(into, first, second) {
  function stepsToEnd(stream) {
    let steps = 0;
    while (into[stream] !== -1) {
      stream = into[stream];
      steps++;
    }
    return steps;
  }
  let extra = stepsToEnd(first) - stepsToEnd(second);
  while (extra > 0) {
    first = into[first];
    extra--;
  }
  while (extra < 0) {
    second = into[second];
    extra++;
  }
  while (first !== second) {
    first = into[first];
    second = into[second];
  }
  return first;
}`,
    python: `def meetingStream(into, first, second):
    def steps_to_end(stream):
        steps = 0
        while into[stream] != -1:
            stream = into[stream]
            steps += 1
        return steps

    extra = steps_to_end(first) - steps_to_end(second)
    while extra > 0:
        first = into[first]
        extra -= 1
    while extra < 0:
        second = into[second]
        extra += 1
    while first != second:
        first = into[first]
        second = into[second]
    return first`,
  }),
  make({
    id: "clumps-adrift", title: "Clumps adrift", category: "Graphs", difficulty: "Medium", fn: "clearAdrift", takes: ["pond"],
    ask: "Here’s a pond from above: 1 is lily pads and 0 is open water. Clear away every clump that isn’t joined to the bank.",
    exactly: "Given a grid of 0s and 1s, return a new grid of the same size. Squares with a 1 are in the same clump if you can get from one to the other going up, down, left and right over 1s. Corners don’t count. The bank’s all round the outside, so a clump stays if any of its squares is in the first or last row or the first or last column. Every other clump turns into 0s. Every row’s the same length. If there are no rows, return an empty list.",
    limits: ["0 ≤ rows, columns ≤ 200", "Every square is 0 or 1"],
    examples: [["Two of them go", [[[0, 0, 0, 0, 0], [0, 1, 1, 0, 1], [0, 0, 0, 1, 0], [0, 0, 0, 0, 0]]], [[0, 0, 0, 0, 0], [0, 0, 0, 0, 1], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], "The pair doesn’t touch the outside, and nor does the 1 below it. That one only meets the others at a corner, so it’s on its own."], ["Nothing’s adrift", [[[1, 0, 0, 0], [1, 1, 0, 0], [0, 0, 0, 1], [0, 1, 0, 1]]], [[1, 0, 0, 0], [1, 1, 0, 0], [0, 0, 0, 1], [0, 1, 0, 1]], "All three clumps have a square on the outside, so they all stay. The 1 in the second row is joined to the one beside it."]],
    cases: [["No pond", [[]], []], ["One square", [[[1]]], [[1]]], ["One row", [[[1, 0, 1]]], [[1, 0, 1]]], ["All pads", [[[1, 1, 1], [1, 1, 1], [1, 1, 1]]], [[1, 1, 1], [1, 1, 1], [1, 1, 1]]], ["A ring round a lone one", [[[1, 1, 1, 1, 1], [1, 0, 0, 0, 1], [1, 0, 1, 0, 1], [1, 0, 0, 0, 1], [1, 1, 1, 1, 1]]], [[1, 1, 1, 1, 1], [1, 0, 0, 0, 1], [1, 0, 0, 0, 1], [1, 0, 0, 0, 1], [1, 1, 1, 1, 1]]], ["Joined by a long way round", [[[0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 1, 0, 1, 0], [0, 0, 0, 1, 0], [0, 0, 0, 1, 0]]], [[0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 1, 0, 1, 0], [0, 0, 0, 1, 0], [0, 0, 0, 1, 0]]], ["Only near the bank", [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], [[0, 0, 0], [0, 0, 0], [0, 0, 0]]]],
    big: { says: "45 rows of 45", args: () => [Array.from({ length: 45 }, (_, row) => Array.from({ length: 45 }, (_, col) => (col === 20 || (col > 20 && (row === 0 || row === 44 || col === 44)) ? 0 : 1)))] },
    summary: "Don’t look for the ones to clear. Start at the bank and find the ones to keep.",
    practises: ["Turn a question round so that it starts where the answer’s known", "Spread out over a grid with your own list of squares to do"],
    hints: ["For one clump in the middle, how much would you have to look at before you were sure it’s adrift?", "You know for certain which squares are at the bank. What else do you know about anything joined to those?", "Start from every 1 on the outside and spread to the 1s beside them, marking each one once. Anything you never got to goes."],
    why: "If you take each 1 and go looking for the bank from there, you’ll cross the same clump again for every square in it. A clump of 1,000 squares gets walked 1,000 times. Turn it round. A clump that stays has a square on the outside, so start there: every 1 on the outside stays, and so does every 1 next to one that stays. Keep a list of squares you’ve marked but not looked round yet, take one off, and mark its neighbours. Each square’s marked at most once, so it goes on the list at most once. When the list’s empty, whatever you didn’t mark can’t be joined to the bank, or you’d have got there. So the marks are the answer, and you never had to think about the ones adrift at all. The slip people make is adding a square to the list without marking it first. Then its other neighbours add it too, and the list fills up with the same squares.",
    steps: ["Go round the outside. The only 1 there is at the end of the second row. Mark it, and put it on the list.", "Take it off and look round it. Above and below are 0, to the left is 0, and to the right is off the grid.", "The list’s empty, so you’re done spreading.", "The pair in the second row and the 1 in the third never got a mark. In the new grid they’re 0."],
    time: "O(r × c)", room: "O(r × c)", approach: "graph", lessons: ["technique-grid-components", "technique-graph-frontiers"],
    javascript: `function clearAdrift(pond) {
  const rows = pond.length, cols = rows === 0 ? 0 : pond[0].length;
  const kept = pond.map((row) => row.map(() => 0));
  const waiting = [];
  function keep(row, col) {
    if (row < 0 || row >= rows || col < 0 || col >= cols) return;
    if (pond[row][col] === 0 || kept[row][col] === 1) return;
    kept[row][col] = 1;
    waiting.push([row, col]);
  }
  for (let row = 0; row < rows; row++) {
    keep(row, 0);
    keep(row, cols - 1);
  }
  for (let col = 0; col < cols; col++) {
    keep(0, col);
    keep(rows - 1, col);
  }
  while (waiting.length > 0) {
    const [row, col] = waiting.pop();
    keep(row - 1, col);
    keep(row + 1, col);
    keep(row, col - 1);
    keep(row, col + 1);
  }
  return kept;
}`,
    python: `def clearAdrift(pond):
    rows = len(pond)
    cols = len(pond[0]) if rows > 0 else 0
    kept = [[0] * cols for _ in range(rows)]
    waiting = []

    def keep(row, col):
        if row < 0 or row >= rows or col < 0 or col >= cols:
            return
        if pond[row][col] == 0 or kept[row][col] == 1:
            return
        kept[row][col] = 1
        waiting.append((row, col))

    for row in range(rows):
        keep(row, 0)
        keep(row, cols - 1)
    for col in range(cols):
        keep(0, col)
        keep(rows - 1, col)
    while waiting:
        row, col = waiting.pop()
        keep(row - 1, col)
        keep(row + 1, col)
        keep(row, col - 1)
        keep(row, col + 1)
    return kept`,
  }),
  make({
    id: "walk-for-ever", title: "Could you walk for ever?", category: "Graphs", difficulty: "Medium", fn: "canWalkForEver", takes: ["paths"],
    ask: "The paths in a garden only go one way. Is there anywhere you could start and keep walking round and round?",
    exactly: "The garden has clearings, numbered from 0. For each one you’re given a list of the clearings you can walk to from it. Return true if there’s a clearing you could leave and get back to by following paths the way they go, and false if every walk has to stop somewhere. A path from a clearing straight back to itself counts. Two different walks to the same clearing don’t make a circle on their own. The garden can be in separate parts, and there may be no clearings at all, in which case it’s false.",
    limits: ["0 ≤ paths.length ≤ 500", "At most 10,000 paths altogether", "Every number in a list is a clearing that’s there"],
    examples: [["Round three of them", [[[1], [2, 3], [0], []]], true, "From 0 you can go to 1, then 2, and then back to 0. So you could walk round those three for ever."], ["Two ways to one place", [[[1, 2], [3], [3], []]], false, "You can get to 3 by way of 1 or by way of 2, but there’s no path out of 3. Every walk ends there."]],
    cases: [["No clearings", [[]], false], ["No paths", [[[], []]], false], ["Straight back to itself", [[[0]]], true], ["There and back", [[[1], [0]]], true], ["The circle’s in another part", [[[1], [], [3], [4], [2]]], true], ["One long walk", [[[1], [2], [3], []]], false], ["The circle’s after a long way in", [[[1], [2], [3], [2]]], true], ["The same path twice", [[[1, 1], []]], false]],
    big: { says: "300 clearings in 30 rows", args: () => [Array.from({ length: 300 }, (_, i) => (i < 290 ? Array.from({ length: 10 }, (_, k) => (Math.floor(i / 10) + 1) * 10 + k) : []))] },
    summary: "Have I been here before, or am I still in the middle of here? They’re different questions.",
    practises: ["Tell “seen before” from “on the walk I’m doing now”", "Finish with a place once, and never look at it again"],
    hints: ["Coming to a clearing you’ve seen before isn’t enough. Look at the second example. What’s different about a real circle?", "It’s a circle if you meet a clearing that’s still on the walk you’re doing now.", "Give each one three states: new, on this walk, and finished. When everything out of a clearing has been tried, it’s finished."],
    why: "The first thing most people try is to mark every clearing they’ve been to, and shout when they see one twice. That’s wrong, because two paths can lead to the same place without any circle. What matters is whether the clearing is on the walk you’re in the middle of. If it is, you’ve come from there and you’re back, so that’s a circle. So use three states. A clearing starts new. When you walk in, it’s on this walk. When you’ve tried every path out of it and found nothing, it’s finished, and you step back. The finished state is what keeps it quick. If nothing past a clearing led to a circle the first time, nothing will the second time, so you can walk by. Without that, a garden with lots of ways through gets walked once for every way, and the number of ways can double at every row. Start again from every clearing that’s still new, because one start might not get to all of them.",
    steps: ["Start at 0 and mark it as on this walk. Its path goes to 1, which is new, so walk in and mark that too.", "1’s first path goes to 2, which is new. Mark it as on this walk.", "2’s path goes to 0. That isn’t new and it isn’t finished. It’s on this walk.", "So you’ve come all the way round: 0, 1, 2, 0. The answer’s true, and nobody had to look at 3."],
    time: "O(n + p) for n clearings and p paths", room: "O(n)", approach: "graph", lessons: ["technique-dfs-bfs-choice", "technique-topological-ready"],
    javascript: `function canWalkForEver(paths) {
  // 0 is new, 1 is on this walk, and 2 is finished.
  const state = paths.map(() => 0);
  function goesRound(here) {
    state[here] = 1;
    for (const there of paths[here]) {
      if (state[there] === 1) return true;
      if (state[there] === 0 && goesRound(there)) return true;
    }
    state[here] = 2;
    return false;
  }
  for (let start = 0; start < paths.length; start++) {
    if (state[start] === 0 && goesRound(start)) return true;
  }
  return false;
}`,
    python: `def canWalkForEver(paths):
    # 0 is new, 1 is on this walk, and 2 is finished.
    state = [0] * len(paths)

    def goes_round(here):
        state[here] = 1
        for there in paths[here]:
            if state[there] == 1:
                return True
            if state[there] == 0 and goes_round(there):
                return True
        state[here] = 2
        return False

    for start in range(len(paths)):
        if state[start] == 0 and goes_round(start):
            return True
    return False`,
  }),
  make({
    id: "alphabet-biscuits", title: "Alphabet biscuits", category: "Graphs", difficulty: "Hard", fn: "wordsOnTray", takes: ["tray", "words"],
    ask: "A tray of biscuits has a letter on each one. Which words from a list can you trace from biscuit to biscuit?",
    exactly: "The tray’s given as a list of rows, each a piece of text, all the same length. To trace a word, start on any biscuit with its first letter and move one step up, down, left or right for each letter after that. You can’t use the same biscuit twice in one word, but you can use it again in another. Return the words you can trace, in the order they’re in the list. The words are all different, and none of them’s empty. If you can’t trace any, return an empty list.",
    limits: ["1 ≤ rows, columns ≤ 12", "0 ≤ words.length ≤ 1,000, each 1 to 10 letters long", "Every letter is from a to z"],
    examples: [["Three out of four", [["cat", "ore", "wet"], ["cow", "core", "act", "rat"]], ["cow", "core", "rat"], "“cow” goes down the left side. “core” goes down, then right twice. “rat” goes up and then right. For “act” you’d have to jump from the c to the t."], ["One biscuit, one use", [["no"], ["noon", "no", "on"]], ["no", "on"], "“noon” needs two of each letter, and there’s only one n and one o. You can’t go back over the ones you’ve used."]],
    cases: [["No words", [["ab"], []], []], ["One biscuit", [["a"], ["a", "b"]], ["a"]], ["Words that start the same", [["care", "xxxs"], ["cares", "car", "care"]], ["cares", "car", "care"]], ["Every biscuit, back and forth", [["abc", "fed", "ghi"], ["abcdefghi", "aei"]], ["abcdefghi"]], ["The same letter everywhere", [["aaa"], ["aaaa", "aaa"]], ["aaa"]], ["Only the start of a word’s there", [["care"], ["cart", "carer"]], []], ["The second place to start works", [["aba", "xxb", "xxc"], ["abc"]], ["abc"]]],
    big: { says: "256 words that start the same", args: () => [Array.from({ length: 7 }, (_, row) => letters(7, "ab", row + 3)), Array.from({ length: 256 }, (_, i) => `ababab${[64, 16, 4, 1].map((size) => "abcd"[Math.floor(i / size) % 4]).join("")}`)] },
    summary: "Look for all the words at once, by giving words that start the same the same beginning.",
    practises: ["Share the work between words that begin alike", "Try a step, then undo it before you try the next"],
    hints: ["If you’ve looked everywhere for “care” and you’re about to look for “cart”, what are you about to do again?", "Put all the words into one tree of letters, so that words with the same beginning share it. Then walk the tray and the tree together.", "Take a step on the tray only if the tree has that letter next. Mark the biscuit while you’re past it, and take the mark off when you come back."],
    why: "Looking for one word is a walk over the tray where you turn back as soon as a letter’s wrong. Do that for each word and you’ll trace “ca” for “care”, then “ca” again for “cart”, and so on for every word in the list. Put the words in a tree of letters instead, where each step down is one more letter and words that begin alike share those steps. It’s called a trie. Now walk the tray once from each biscuit, going down the tree at the same time. If the tree has no such letter below you, no word in the whole list goes this way, so turn back. If you land on a spot where a word ends, note it, but don’t stop, because “care” might go on to “cares”. The mark on each biscuit stops you using it twice. Take it off when you step back, or the next word won’t be able to use it. And note which word was found by its place in the list. Then finding it twice does no harm, and the answer comes out in the right order.",
    steps: ["The tree starts with c, a and r. Under c there’s an o, and under that there’s a w and an r. So “cow” and “core” share “co”.", "Start on the c. Its neighbours are a and o. The tree has no a under c, so only go down to the o.", "Under “co” the tree has w and r. The w is below, and “cow” ends there. The r is to the right, then the e, and “core” ends there.", "Start on the a. The tree has a c under it, but then it wants a t, and the t isn’t beside the c.", "Start on the r. Up to the a, right to the t, and that’s “rat”. In list order it’s “cow”, “core”, “rat”."],
    time: "O(s × 3ᴸ) for s biscuits and words up to L letters", room: "O(all the letters in the words)", approach: "tryall", lessons: ["technique-trie-prefix", "technique-backtracking-undo", "technique-grid-components"],
    javascript: `function wordsOnTray(tray, words) {
  const rows = tray.length, cols = tray[0].length;
  const top = { next: new Map(), word: -1 };
  for (let i = 0; i < words.length; i++) {
    let spot = top;
    for (const letter of words[i]) {
      if (!spot.next.has(letter)) spot.next.set(letter, { next: new Map(), word: -1 });
      spot = spot.next.get(letter);
    }
    spot.word = i;
  }
  const found = words.map(() => false);
  const used = tray.map((row) => [...row].map(() => false));
  function trace(row, col, above) {
    if (row < 0 || row >= rows || col < 0 || col >= cols || used[row][col]) return;
    const spot = above.next.get(tray[row][col]);
    if (spot === undefined) return;
    if (spot.word !== -1) found[spot.word] = true;
    used[row][col] = true;
    trace(row - 1, col, spot);
    trace(row + 1, col, spot);
    trace(row, col - 1, spot);
    trace(row, col + 1, spot);
    used[row][col] = false;
  }
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) trace(row, col, top);
  }
  return words.filter((_, i) => found[i]);
}`,
    python: `def wordsOnTray(tray, words):
    rows, cols = len(tray), len(tray[0])
    top = {"next": {}, "word": -1}
    for i, word in enumerate(words):
        spot = top
        for letter in word:
            if letter not in spot["next"]:
                spot["next"][letter] = {"next": {}, "word": -1}
            spot = spot["next"][letter]
        spot["word"] = i
    found = [False] * len(words)
    used = [[False] * cols for _ in range(rows)]

    def trace(row, col, above):
        if row < 0 or row >= rows or col < 0 or col >= cols or used[row][col]:
            return
        spot = above["next"].get(tray[row][col])
        if spot is None:
            return
        if spot["word"] != -1:
            found[spot["word"]] = True
        used[row][col] = True
        trace(row - 1, col, spot)
        trace(row + 1, col, spot)
        trace(row, col - 1, spot)
        trace(row, col + 1, spot)
        used[row][col] = False

    for row in range(rows):
        for col in range(cols):
            trace(row, col, top)
    return [word for i, word in enumerate(words) if found[i]]`,
  }),
  make({
    id: "one-slab-left", title: "One slab left", category: "Graphs", difficulty: "Hard", fn: "biggestPatio", takes: ["yard"],
    ask: "A yard is part paved and part grass, and you’ve got one slab left. How big could the biggest patio be?",
    exactly: "Given a grid where 1 is paved and 0 is grass, you can pave at most one square of grass. A patio is a set of paved squares that you can walk between going up, down, left and right. Corners don’t count. Return the number of squares in the biggest patio there could be afterwards. If there’s no grass, that’s the biggest patio there is already. If there are no rows, return 0. Every row’s the same length.",
    limits: ["0 ≤ rows, columns ≤ 200", "Every square is 0 or 1"],
    examples: [["Join two", [[[1, 0, 1], [0, 0, 1], [1, 1, 0]]], 5, "Pave the middle square. It touches the 2 on the right and the 2 along the bottom, so that’s 2 + 2 and the new slab, which is 5."], ["The same patio on every side", [[[1, 1, 1], [1, 0, 1]]], 6, "The patio has 5 squares and it touches the grass on three sides. It’s still only one patio, so filling the gap makes 6."]],
    cases: [["No yard", [[]], 0], ["All grass", [[[0, 0], [0, 0]]], 1], ["All paved", [[[1, 1], [1, 1]]], 4], ["One square, and it’s paved", [[[1]]], 1], ["Too far apart to join", [[[1, 1, 0, 0, 1, 1]]], 3], ["They only met at a corner", [[[1, 0], [0, 1]]], 3], ["Four at once", [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]], 5], ["The biggest patio’s not the one to add to", [[[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [1, 1, 1, 0, 1], [0, 0, 0, 0, 1]]], 6]],
    big: { says: "40 rows of 40", args: () => { const all = numbers(1600, 0, 9); return [Array.from({ length: 40 }, (_, row) => all.slice(row * 40, row * 40 + 40).map((one) => (one < 3 ? 0 : 1)))]; } },
    summary: "Measure every patio once, write its number on its squares, and then each bit of grass is a quick sum.",
    practises: ["Do the slow part once and look the answer up afterwards", "Count a neighbour once, even if it touches you on three sides"],
    hints: ["You could try paving each bit of grass and measuring what you get. What are you measuring over and over again?", "The patios don’t change. Measure each one once, and write on every square which patio it’s in.", "For each bit of grass, look at its four sides. Which different patios are there? Add up their sizes, and 1 for the new slab."],
    why: "Trying every bit of grass and measuring the patio you’d get is right, but one big patio can be next to hundreds of bits of grass, and you’d walk all over it hundreds of times. It’s the same size every time. So go round once first. Each time you come to a paved square that hasn’t got a number, that’s a new patio: spread out from it, count its squares, and write the patio’s number on each one. Now a bit of grass costs four looks. Take the numbers on its four sides, add up those patios’ sizes, and add 1. The thing to watch is a patio that bends round and touches the grass on two or three sides. If you add it once for each side, you’ll count its squares twice. Put the numbers in a set first, so that each patio’s only there once. And begin with the biggest patio you measured as your best, or you’ll hand back 0 for a yard with no grass in it.",
    steps: ["Go round the yard. The top left square is patio 0, with 1 square. The two on the right are patio 1, with 2. The two along the bottom are patio 2, with 2.", "So before you pave anything, the best is 2.", "The grass in the top row touches patios 0 and 1. That’s 1 + 2 + 1, which is 4. The grass on the left touches 0 and 2, and that’s 4 as well.", "The middle touches patio 1 on the right and patio 2 below. That’s 2 + 2 + 1, which is 5.", "The bottom right corner touches 1 above and 2 on the left, so it’s 5 too. The answer’s 5."],
    time: "O(r × c)", room: "O(r × c)", approach: "graph", lessons: ["technique-grid-components", "technique-graph-frontiers"],
    javascript: `function biggestPatio(yard) {
  const rows = yard.length, cols = rows === 0 ? 0 : yard[0].length;
  const patio = yard.map((row) => row.map(() => -1));
  const sizes = [];
  const sides = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const inside = (row, col) => row >= 0 && row < rows && col >= 0 && col < cols;
  function measure(startRow, startCol, number) {
    const waiting = [[startRow, startCol]];
    patio[startRow][startCol] = number;
    let size = 0;
    while (waiting.length > 0) {
      const [row, col] = waiting.pop();
      size++;
      for (const [down, across] of sides) {
        const r = row + down, c = col + across;
        if (!inside(r, c) || yard[r][c] === 0 || patio[r][c] !== -1) continue;
        patio[r][c] = number;
        waiting.push([r, c]);
      }
    }
    return size;
  }
  let best = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (yard[row][col] === 0 || patio[row][col] !== -1) continue;
      sizes.push(measure(row, col, sizes.length));
      best = Math.max(best, sizes.at(-1));
    }
  }
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (yard[row][col] === 1) continue;
      const touching = new Set();
      for (const [down, across] of sides) {
        const r = row + down, c = col + across;
        if (inside(r, c) && patio[r][c] !== -1) touching.add(patio[r][c]);
      }
      let size = 1;
      for (const number of touching) size += sizes[number];
      best = Math.max(best, size);
    }
  }
  return best;
}`,
    python: `def biggestPatio(yard):
    rows = len(yard)
    cols = len(yard[0]) if rows > 0 else 0
    patio = [[-1] * cols for _ in range(rows)]
    sizes = []

    def sides(row, col):
        for r, c in ((row - 1, col), (row + 1, col), (row, col - 1), (row, col + 1)):
            if 0 <= r < rows and 0 <= c < cols:
                yield r, c

    def measure(start_row, start_col, number):
        waiting = [(start_row, start_col)]
        patio[start_row][start_col] = number
        size = 0
        while waiting:
            row, col = waiting.pop()
            size += 1
            for r, c in sides(row, col):
                if yard[r][c] == 1 and patio[r][c] == -1:
                    patio[r][c] = number
                    waiting.append((r, c))
        return size

    for row in range(rows):
        for col in range(cols):
            if yard[row][col] == 1 and patio[row][col] == -1:
                sizes.append(measure(row, col, len(sizes)))
    best = max(sizes, default=0)
    for row in range(rows):
        for col in range(cols):
            if yard[row][col] == 0:
                touching = {patio[r][c] for r, c in sides(row, col) if patio[r][c] != -1}
                best = max(best, 1 + sum(sizes[number] for number in touching))
    return best`,
  }),
  make({
    id: "rubber-bands", title: "Rubber bands on a pegboard", category: "Graphs", difficulty: "Very hard", fn: "countBands", takes: ["pegs"],
    ask: "Some of the holes in a pegboard have pegs in. How many upright rectangles could you make by stretching a rubber band round four pegs?",
    exactly: "Given a list of pegs, each as [across, up], return how many different rectangles have a peg at every corner. The sides have to go straight across and straight up, so a rectangle that’s tilted doesn’t count. It has to have some width and some height. Pegs along the sides or in the middle don’t matter, and two rectangles can share pegs. The pegs are all in different places, and they come in any order.",
    limits: ["0 ≤ pegs.length ≤ 1,000", "Every across and every up is between 0 and 10,000"],
    examples: [["Three in two rows", [[[1, 1], [2, 1], [4, 1], [1, 3], [2, 3], [4, 3]]], 3, "There’s one from 1 to 2 across, one from 2 to 4, and a wide one from 1 to 4 that goes round the other pegs."], ["Tilted doesn’t count", [[[0, 1], [1, 0], [2, 1], [1, 2]]], 0, "These four make a square standing on its corner. None of its sides go straight across or straight up."]],
    cases: [["No pegs", [[]], 0], ["One corner missing", [[[0, 0], [0, 2], [3, 0]]], 0], ["One square", [[[1, 1], [0, 0], [1, 0], [0, 1]]], 1], ["All in one row", [[[0, 4], [1, 4], [2, 4], [3, 4]]], 0], ["Three by three", [[[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]]], 9], ["One inside another", [[[0, 0], [0, 5], [5, 0], [5, 5], [1, 1], [1, 2], [2, 1], [2, 2]]], 2], ["Far apart", [[[0, 0], [10000, 10000], [0, 10000], [10000, 0]]], 1], ["Two that share a side", [[[0, 0], [3, 0], [7, 0], [0, 2], [3, 2], [7, 2], [5, 1]]], 3]],
    big: { says: "a full board of 140 pegs", args: () => [Array.from({ length: 140 }, (_, i) => [(i % 14) * 3, Math.floor(i / 14) * 5])] },
    summary: "Two opposite corners tell you where the other two have to be. Then it’s only a matter of looking.",
    practises: ["Work out how few choices fix the whole answer", "Pick one way of looking at each thing, so you count it once"],
    hints: ["Choosing four pegs at a time is a lot of choosing. How many do you have to choose before you know the rest?", "Pick two pegs for the bottom left and the top right. Where do the other two have to be?", "Put every peg in a set, so you can ask if there’s one at a place in a single step. Only count a pair when the second peg is further right and higher up than the first."],
    why: "Picking every four pegs and checking them is about n⁴ tries. But you don’t have four free choices. Once you’ve picked the bottom left corner and the top right one, the rectangle’s fixed: the top left is straight above one and level with the other, and so is the bottom right. So pick two and look the other two up. With the pegs in a set, each look is one step, and there are n² pairs. The part people get wrong is the counting. Every rectangle has two pairs of opposite corners, and each pair can come up in either order, so if you count them all you’ll get four times too many. Fix it by insisting that the second peg is further right and higher up than the first. Each rectangle has exactly one pair like that. The same rule throws out pairs in the same row or column, which would give you a rectangle with no height or no width. For the set you need one name for each place. Across times 10,001, plus up, works, because up never gets as far as 10,001.",
    steps: ["Put all six pegs in the set. Now look for pairs where the second is further right and higher.", "From [1, 1] there are two: [2, 3] and [4, 3]. For [2, 3] the other corners are [1, 3] and [2, 1]. They’re both there, so that’s 1.", "For [4, 3] they’re [1, 3] and [4, 1]. Both there, so that’s 2.", "From [2, 1] there’s only [4, 3], which needs [2, 3] and [4, 1]. That’s 3.", "Nothing’s further right than [4, 1], and nothing’s higher than the pegs in the top row. So it’s 3."],
    time: "O(n²)", room: "O(n)", approach: "hash", lessons: ["technique-hash-membership", "challenge-two-sum"],
    javascript: `function countBands(pegs) {
  // One number for each place. No two places share one.
  const nameOf = (across, up) => across * 10001 + up;
  const there = new Set();
  for (const [across, up] of pegs) there.add(nameOf(across, up));
  let count = 0;
  for (const [left, bottom] of pegs) {
    for (const [right, top] of pegs) {
      if (right <= left || top <= bottom) continue;
      if (there.has(nameOf(left, top)) && there.has(nameOf(right, bottom))) count++;
    }
  }
  return count;
}`,
    python: `def countBands(pegs):
    there = {(across, up) for across, up in pegs}
    count = 0
    for left, bottom in pegs:
        for right, top in pegs:
            if right <= left or top <= bottom:
                continue
            if (left, top) in there and (right, bottom) in there:
                count += 1
    return count`,
  }),
  make({
    id: "round-the-swap-stalls", title: "Round the swap stalls", category: "Graphs", difficulty: "Very hard", fn: "canComeOutAhead", takes: ["rates"],
    ask: "At a fair, stalls swap tokens of one colour for tokens of another, each at its own rate. Can you go round some stalls and end up with more than you began with?",
    exactly: "Given a square table of rates, the number in row a and column b is how many tokens of colour b you get for one token of colour a. You can swap part of a token, and as many times as you like. Return true if there’s a run of swaps that ends on the colour it started with and leaves you with more than you had. Ending with exactly the same doesn’t count. Swapping a colour for itself is always 1. If there’s any way to come out ahead, there’s one that gives you at least 1 part in 1,000 more each time round, so you can leave out anything smaller as a rounding slip. If there are no colours, return false.",
    limits: ["0 ≤ rates.length ≤ 60", "Every rate is above 0 and at most 10,000", "Every row has as many rates as there are rows"],
    examples: [["Round all three", [[[1, 2, 5], [0.4, 1, 3], [0.2, 0.3, 1]]], true, "One of the first colour gets you 2 of the second. They get you 6 of the third, and 6 × 0.2 is 1.2 of the first. You’re 0.2 up."], ["Back where you were", [[[1, 2, 4], [0.5, 1, 2], [0.25, 0.5, 1]]], false, "Whichever way you go round, you get back exactly what you had. 2 × 2 × 0.25 is 1, for one."]],
    cases: [["No colours", [[]], false], ["One colour", [[[1]]], false], ["You lose a bit each time", [[[1, 0.9], [1, 1]]], false], ["There and back is enough", [[[1, 2], [0.6, 1]]], true], ["You have to go round all four", [[[1, 1.1, 0.5, 0.5], [0.5, 1, 1.1, 0.5], [0.5, 0.5, 1, 1.1], [1.1, 0.5, 0.5, 1]]], true], ["The first colour’s no help", [[[1, 0.1, 0.1], [0.1, 1, 3], [0.1, 0.5, 1]]], true], ["Decimals that don’t come out even", [[[1, 0.1, 0.7], [10, 1, 7], [1.4, 0.14, 1]]], false], ["Big rates one way, small ones back", [[[1, 1000, 9], [0.001, 1, 0.005], [0.1, 100, 1]]], false]],
    big: { says: "20 colours, and only one way round that pays", args: () => [Array.from({ length: 20 }, (_, from) => Array.from({ length: 20 }, (_, to) => (from === to ? 1 : to === (from + 7) % 20 ? 1.02 : 0.5)))] },
    summary: "Turn times into plus, and a gain becomes a way round that keeps on adding.",
    practises: ["Turn a run of multiplying into a run of adding", "Tell a best that settles from one that never will"],
    hints: ["A run of swaps multiplies its rates together. What could you do to each rate so that you’d be adding instead?", "Take the logarithm of every rate. Now a rate above 1 is a number above 0, and you’re looking for a circle that adds up to more than 0.", "Keep the best total you’ve found for ending on each colour, and go over every swap again and again. If nothing pays, how many rounds could it take before the totals stop changing?"],
    why: "Trying every way round means every order of every few colours, and with 20 colours there are more of those than you could ever count. So ask something smaller: what’s the best you can do ending on each colour? Start every colour at 0, look at every swap, and if going that way gives a better total, write it down. That’s one round. Totals add up here because you’ve taken the logarithm of each rate, which turns times into plus. It also keeps the numbers small, when multiplying 60 big rates would run off the top. Now, if no circle pays, a best way never needs to come back to a colour, so it has at most n − 1 swaps in it. After n − 1 rounds every total has settled, and the next round changes nothing. If something still changes in round n, somebody’s going round a circle that pays, and it’d go on for ever. Because of rounding, only count a change that’s bigger than a tiny amount, or a circle that comes to exactly 1 will look like a gain. Starting every colour at 0 means you find the circle wherever it is.",
    steps: ["In logarithms, 2 is about 0.69, 3 is about 1.10, 5 is about 1.61, 0.2 is about −1.61, and all three totals start at 0.", "Round 1. From the first colour, the second gets 0.69 and the third gets 1.61. From the second, the third gets 0.69 + 1.10, which is 1.79. That’s better.", "Still in round 1, from the third, the first gets 1.79 − 1.61, which is 0.18. It started at 0, so it’s gone up.", "Round 2 begins with 0.18, so everything after it goes up by 0.18 too. Round 3 is the same again.", "There are only three colours, so if nothing paid it would have settled by now. It’s still going up in round 3, so it’s true."],
    time: "O(n³)", room: "O(n²)", approach: "graph", lessons: ["shortest-paths", "technique-dijkstra-settling"],
    javascript: `function canComeOutAhead(rates) {
  const n = rates.length, tiny = 1e-9;
  const gain = rates.map((row) => row.map((rate) => Math.log(rate)));
  const best = new Array(n).fill(0);
  for (let round = 1; round <= n; round++) {
    let changed = false;
    for (let from = 0; from < n; from++) {
      for (let to = 0; to < n; to++) {
        const total = best[from] + gain[from][to];
        if (total > best[to] + tiny) {
          best[to] = total;
          changed = true;
        }
      }
    }
    if (!changed) return false;
  }
  return n > 0;
}`,
    python: `import math

def canComeOutAhead(rates):
    n, tiny = len(rates), 1e-9
    gain = [[math.log(rate) for rate in row] for row in rates]
    best = [0] * n
    for _ in range(n):
        changed = False
        for start in range(n):
            for end in range(n):
                total = best[start] + gain[start][end]
                if total > best[end] + tiny:
                    best[end] = total
                    changed = True
        if not changed:
            return False
    return n > 0`,
  }),
  make({
    id: "one-cable-from-dark", title: "One cable from the dark", category: "Graphs", difficulty: "Very hard", fn: "hasWeakCable", takes: ["houses", "cables"],
    ask: "Every house in a village is joined up by cables. Is there one cable that would leave some of them cut off from the rest if it broke?",
    exactly: "Houses are numbered from 0. Given how many there are and a list of cables, each as a pair of houses, return true if there’s any single cable you could take away so that some house can’t be reached from some other. Electricity goes both ways along a cable. To begin with, every house can be reached from every other. There can be two or more cables between the same two houses, and then losing one of them cuts nobody off. No cable joins a house to itself.",
    limits: ["1 ≤ houses ≤ 500", "0 ≤ cables.length ≤ 5,000", "Every house in a pair is one that’s there"],
    examples: [["One between two rings", [6, [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3]]], true, "0, 1 and 2 are in a ring, and so are 3, 4 and 5. The cable from 2 to 3 is the only thing joining them."], ["Two rings that share a house", [5, [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 2]]], false, "Every cable’s part of a ring, so if one breaks there’s always the other way round. Losing house 2 would be bad, but that’s not the question."]],
    cases: [["One house", [1, []], false], ["Two houses and one cable", [2, [[0, 1]]], true], ["Two cables side by side", [2, [[0, 1], [1, 0]]], false], ["One big ring", [5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]]], false], ["A house on the end of a ring", [4, [[0, 1], [1, 2], [2, 0], [3, 1]]], true], ["All in a line", [4, [[2, 0], [0, 3], [3, 1]]], true], ["Doubled all the way but once", [4, [[0, 1], [0, 1], [1, 2], [2, 3], [2, 3]]], true], ["Two rings with two cables between", [6, [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [2, 5]]], false]],
    big: { says: "401 houses in four rings", args: () => [401, Array.from({ length: 404 }, (_, i) => { const ring = Math.floor(i / 101) * 100, at = i % 101; return [at === 0 ? 0 : ring + at, at === 100 ? 0 : ring + at + 1]; })] },
    summary: "A cable’s safe if there’s another way back. So ask how far back you can get without it.",
    practises: ["Hand back one number that says enough about everything further on", "Tell a cable you came by from another one to the same place"],
    hints: ["You could take away each cable in turn and see who you can still reach. That’s one whole walk for each cable. Could a single walk do?", "Walk from house to house, noting how many steps deep each one is. If you meet a house you’ve already been to, what does that tell you about the cables in between?", "From each house, hand back the shallowest depth you can get to from there on, without the cable you came by. If that’s deeper than the house you came from, there’s no other way back."],
    why: "Taking away each cable and walking the whole village again is right, but it’s a full walk for every cable. One walk is enough if you ask the right thing. Go from house to house as deep as you can, and note how many steps deep each house is. When you see a cable to a house you’ve been to already, that house is behind you on this same walk, and the cable closes a ring. Everything between there and here is safe. So have each house hand back one number: the shallowest depth that it, or anything past it, has a cable to. The house before it compares that with its own depth. If it’s the same or shallower, there’s another way back, so the cable between them is safe. If it’s deeper, everything past that cable depends on it. Two things catch people out. You mustn’t count the cable you came by as a way back, or nothing would ever be weak. But skip it by its own number and not by the house it goes to, because a second cable to the same house is a real way back.",
    steps: ["Start at 0, which is 0 deep. Go to 1, which is 1 deep, and then to 2, which is 2 deep.", "2 has a cable to 0. That’s been visited, and it’s 0 deep, so 2 can get back to depth 0.", "2 also has a cable to 3, which is 3 deep. From there go to 4 and 5, which are 4 and 5 deep. 5 has a cable to 3, so it can get back to depth 3.", "5 hands back 3, and so does 4, and so does 3 itself. Nothing past there gets any further back.", "At 2, which is 2 deep, the answer from 3 is 3. That’s deeper than 2, so there’s no other way back. It’s true."],
    time: "O(h + c) for h houses and c cables", room: "O(h + c)", approach: "graph", lessons: ["graph-bfs-dfs", "technique-dfs-bfs-choice", "technique-tree-recursion"],
    javascript: `function hasWeakCable(houses, cables) {
  const from = Array.from({ length: houses }, () => []);
  for (let i = 0; i < cables.length; i++) {
    const [a, b] = cables[i];
    from[a].push([b, i]);
    from[b].push([a, i]);
  }
  const depth = new Array(houses).fill(-1);
  let weak = false;
  // The shallowest depth you can get back to from here on, without the cable you came by.
  function furthestBack(house, cameBy, steps) {
    depth[house] = steps;
    let back = steps;
    for (const [there, cable] of from[house]) {
      if (cable === cameBy) continue;
      if (depth[there] !== -1) {
        back = Math.min(back, depth[there]);
        continue;
      }
      const theirs = furthestBack(there, cable, steps + 1);
      if (theirs > steps) weak = true;
      back = Math.min(back, theirs);
    }
    return back;
  }
  furthestBack(0, -1, 0);
  return weak;
}`,
    python: `def hasWeakCable(houses, cables):
    joined = [[] for _ in range(houses)]
    for i, (a, b) in enumerate(cables):
        joined[a].append((b, i))
        joined[b].append((a, i))
    depth = [-1] * houses
    weak = False

    # The shallowest depth you can get back to from here on, without the cable you came by.
    def furthest_back(house, came_by, steps):
        nonlocal weak
        depth[house] = steps
        back = steps
        for there, cable in joined[house]:
            if cable == came_by:
                continue
            if depth[there] != -1:
                back = min(back, depth[there])
                continue
            theirs = furthest_back(there, cable, steps + 1)
            if theirs > steps:
                weak = True
            back = min(back, theirs)
        return back

    furthest_back(0, -1, 0)
    return weak`,
  }),
  make({
    id: "one-way-doors", title: "One-way doors", category: "Graphs", difficulty: "Very hard", fn: "doorsToAdd", takes: ["rooms", "doors", "entrance"],
    ask: "The doors in a museum only open one way. What’s the fewest you’d have to add so that visitors can get from the entrance to every room?",
    exactly: "Rooms are numbered from 0. Given how many there are, a list of doors as [from, to], and the room where visitors come in, return the fewest new doors you’d need so that every room can be reached from the entrance. A new door can go from any room to any other, but it only opens one way as well. Visitors don’t have to be able to get back. The same door can be in the list more than once, and a door can lead back into its own room. If everywhere can be reached already, return 0.",
    limits: ["1 ≤ rooms ≤ 500", "0 ≤ doors.length ≤ 5,000", "The entrance, and every room in a door, is one that’s there"],
    examples: [["Two parts nobody gets to", [7, [[0, 1], [2, 3], [3, 4], [4, 2], [4, 5], [6, 5]], 0], 2, "From 0 you only get to 1. One new door into 2, 3 or 4 opens up all three of those, and 5 as well. Nothing leads to 6, so it needs a door too."], ["You can get everywhere", [3, [[1, 0], [0, 2], [2, 1]], 1], 0, "From 1 you go to 0 and then to 2. That’s every room, so there’s nothing to add."]],
    cases: [["One room", [1, [], 0], 0], ["No doors", [4, [], 2], 3], ["They all lead the wrong way", [4, [[1, 0], [2, 1], [3, 2]], 0], 1], ["Two ways into one room", [4, [[1, 3], [2, 3]], 0], 2], ["The entrance isn’t the first room", [4, [[0, 1], [2, 3]], 2], 1], ["Doors that don’t help", [2, [[0, 1], [0, 1], [1, 1]], 0], 0], ["A loop that leads to another loop", [5, [[1, 2], [2, 1], [3, 4], [4, 3], [4, 1]], 0], 1], ["The low numbers aren’t where to begin", [5, [[2, 1], [3, 2], [4, 2]], 0], 2]],
    big: { says: "401 rooms that all lead the wrong way", args: () => [401, Array.from({ length: 400 }, (_, i) => [i + 1, i % 100 === 0 ? i + 1 : i]), 0] },
    summary: "Put the new door where it opens up the most. The order you finish rooms in tells you where that is.",
    practises: ["Use the order things finish in to find what comes before what", "Say why each one you add couldn’t have been avoided"],
    hints: ["Start with everything you can already get to. Of the rooms that are left, which ones must have a new door?", "If one of the rooms that are left leads to another, a door into the first gets you both. So you want to begin with rooms that nothing else leads to.", "Walk through the whole museum once, and write down each room when you’ve finished with everything past it. What do you know about the last room on that list?"],
    why: "A new door may as well start at the entrance. The question is where it goes. Put one into a room, and then into another room that leads to that first one, and you’ve wasted the first. So always pick a room that nothing else left leads to, unless it’s a loop and they lead to each other. You could try every room to see how much it opens up, but that’s a whole walk for each. Here’s the neat part. Walk through everything once, going as deep as you can, and write each room down when you’re done with it and all that’s past it. If x leads to y and y can’t get back to x, then x goes on the list later than y, or a room in a loop with x does. So read the list from the end. First cross off all you can reach from the entrance. Then the last room that isn’t crossed off is one that nothing outside its own loop leads to, so it has to have a door. Add one, cross off everything it leads to, and carry on. Every door you add goes to a part that had no way in, so you can’t do it with fewer.",
    steps: ["Walk through it all first. From 0 you go to 1. Finish 1, then 0. From 2 you go to 3, 4 and 5. Finish 5, 4, 3 and then 2. Then there’s 6 by itself. The list is 1, 0, 5, 4, 3, 2, 6.", "Now begin at the entrance. Cross off 0 and 1.", "Read the list from the end. 6 isn’t crossed off, so add a door. It leads to 5, so cross off both.", "Next is 2, which isn’t crossed off. Add a door, and cross off 2, 3 and 4.", "Everything else on the list is crossed off already. That’s two doors."],
    time: "O(r + d) for r rooms and d doors", room: "O(r + d)", approach: "graph", lessons: ["topological-order", "graph-bfs-dfs", "technique-dfs-bfs-choice"],
    javascript: `function doorsToAdd(rooms, doors, entrance) {
  const next = Array.from({ length: rooms }, () => []);
  for (const [from, to] of doors) next[from].push(to);
  function explore(room, seen, finished) {
    seen[room] = true;
    for (const there of next[room]) {
      if (!seen[there]) explore(there, seen, finished);
    }
    finished.push(room);
  }
  const seen = new Array(rooms).fill(false), order = [];
  for (let room = 0; room < rooms; room++) {
    if (!seen[room]) explore(room, seen, order);
  }
  const reached = new Array(rooms).fill(false);
  explore(entrance, reached, []);
  let added = 0;
  for (const room of order.reverse()) {
    if (reached[room]) continue;
    explore(room, reached, []);
    added++;
  }
  return added;
}`,
    python: `def doorsToAdd(rooms, doors, entrance):
    leads_to = [[] for _ in range(rooms)]
    for start, end in doors:
        leads_to[start].append(end)

    def explore(room, seen, finished):
        seen[room] = True
        for there in leads_to[room]:
            if not seen[there]:
                explore(there, seen, finished)
        finished.append(room)

    seen, order = [False] * rooms, []
    for room in range(rooms):
        if not seen[room]:
            explore(room, seen, order)
    reached = [False] * rooms
    explore(entrance, reached, [])
    added = 0
    for room in reversed(order):
        if not reached[room]:
            explore(room, reached, [])
            added += 1
    return added`,
  }),
  make({
    id: "nobody-wants-to-swap", title: "Nobody wants to swap", category: "Greedy", difficulty: "Medium", fn: "matchPuppies", takes: ["families", "puppies"],
    ask: "Families and puppies each have their own order of favourites. Give every family a puppy so that no family and puppy would both sooner have each other.",
    exactly: "There are as many families as puppies, and both are numbered from 0. You’re given each family’s list of puppies, favourite first, and each puppy’s list of families, favourite first. Everybody’s on every list once. A match is no good if there’s a family and a puppy, not together, who both like each other better than what they’ve got. There’s often more than one good match, so return the one the families like best: every family gets the best puppy it has in any good match. There’s always exactly one like that. Return a list with the puppy each family gets, in order of family.",
    limits: ["0 ≤ families.length ≤ 200", "puppies.length is the same as families.length"],
    examples: [["Two changes of mind", [[[0, 1, 2], [0, 2, 1], [2, 0, 1]], [[0, 1, 2], [0, 1, 2], [1, 2, 0]]], [0, 2, 1], "Family 2 likes puppies 2 and 0 better than puppy 1. But puppy 2 likes family 1 better, and puppy 0 likes family 0 better. So nobody would swap with them."], ["Two good matches", [[[0, 1], [1, 0]], [[1, 0], [0, 1]]], [0, 1], "Here each family gets its favourite. The other way round, each puppy would get its favourite, and that’s good too. The families’ one is the answer."]],
    cases: [["Nobody", [[], []], []], ["One of each", [[[0]], [[0]]], [0]], ["Everybody wants the same puppy", [[[0, 1, 2], [0, 1, 2], [0, 1, 2]], [[2, 1, 0], [2, 1, 0], [2, 1, 0]]], [2, 1, 0]], ["All different favourites", [[[2, 1, 0], [0, 1, 2], [1, 2, 0]], [[0, 1, 2], [0, 1, 2], [0, 1, 2]]], [2, 0, 1]], ["Both puppies like the same family", [[[0, 1], [0, 1]], [[1, 0], [1, 0]]], [1, 0]], ["Four of each", [[[0, 1, 2, 3], [1, 0, 2, 3], [0, 2, 1, 3], [1, 2, 3, 0]], [[2, 1, 0, 3], [0, 3, 1, 2], [1, 0, 3, 2], [0, 1, 2, 3]]], [1, 2, 0, 3]], ["A puppy keeps the one it’s got", [[[1, 0, 2], [1, 2, 0], [0, 1, 2]], [[1, 2, 0], [1, 0, 2], [0, 1, 2]]], [2, 1, 0]]],
    big: { says: "60 families who all like the same ones", args: () => { const list = Array.from({ length: 60 }, (_, i) => i); return [list.map(() => [...list]), list.map(() => [...list].reverse())]; } },
    summary: "Let one side ask and the other side hold on to its best offer so far.",
    practises: ["Let an early choice be changed when a better one turns up", "Turn a list of favourites into a table you can look a place up in"],
    hints: ["Give every family its favourite. When two families want the same puppy, who should decide?", "Let the families ask, favourite first. A puppy says “yes for now”, and changes its mind if somebody it likes better comes along.", "Keep a list of families with no puppy. Take one off, and let it ask the next puppy on its list that it hasn’t asked yet. Whoever loses out goes back on the list."],
    why: "You can’t settle it by giving each family its best puppy and leaving it there, because two families may want the same one. And swapping people about until nobody complains can go round in circles. What works is to make every yes a “yes for now”. A family with no puppy asks the next one on its list. The puppy says yes if it’s free, or if it likes this family better than the one it’s got, and then the old one has to go and ask again. A puppy’s only ever swaps for somebody better, and a family only ever moves down its list, so it has to stop. Is it a good match? Say a family likes some puppy better than its own. It must have asked that one first and been turned down for somebody the puppy likes better, and since then the puppy’s only gone up. So the puppy wouldn’t swap. It doesn’t matter which family asks next: you’ll always get the same match, and it’s the best one for whoever does the asking. Turn each puppy’s list into a table of places first. Otherwise every comparison means reading along its list.",
    steps: ["All three families are on the list. Take the last one, family 2. It asks puppy 2, which is free. Yes for now.", "Family 1 asks puppy 0, which is free. Yes for now.", "Family 0 asks puppy 0. It likes family 0 better than family 1, so it changes, and family 1 goes back on the list.", "Family 1 asks puppy 2, which likes it better than family 2. So family 2 goes back on the list.", "Family 2 asks puppy 0, which is happy where it is. Then it asks puppy 1, which is free. In order of family, that’s 0, 2, 1."],
    time: "O(n²)", room: "O(n²)", approach: "greedy", lessons: ["technique-greedy-exchange", "stack-queue-contracts"],
    javascript: `function matchPuppies(families, puppies) {
  const n = families.length;
  // Where each family comes in each puppy's list. A smaller place is a better one.
  const place = puppies.map(() => new Array(n).fill(0));
  for (let puppy = 0; puppy < n; puppy++) {
    for (let i = 0; i < n; i++) place[puppy][puppies[puppy][i]] = i;
  }
  const owner = new Array(n).fill(-1);
  const asked = new Array(n).fill(0);
  const waiting = families.map((_, family) => family);
  while (waiting.length > 0) {
    const family = waiting.pop();
    const puppy = families[family][asked[family]];
    asked[family]++;
    const current = owner[puppy];
    if (current === -1) {
      owner[puppy] = family;
    } else if (place[puppy][family] < place[puppy][current]) {
      owner[puppy] = family;
      waiting.push(current);
    } else {
      waiting.push(family);
    }
  }
  const out = new Array(n).fill(-1);
  for (let puppy = 0; puppy < n; puppy++) out[owner[puppy]] = puppy;
  return out;
}`,
    python: `def matchPuppies(families, puppies):
    n = len(families)
    # Where each family comes in each puppy's list. A smaller place is a better one.
    place = [[0] * n for _ in range(n)]
    for puppy in range(n):
        for i, family in enumerate(puppies[puppy]):
            place[puppy][family] = i
    owner = [-1] * n
    asked = [0] * n
    waiting = list(range(n))
    while waiting:
        family = waiting.pop()
        puppy = families[family][asked[family]]
        asked[family] += 1
        current = owner[puppy]
        if current == -1:
            owner[puppy] = family
        elif place[puppy][family] < place[puppy][current]:
            owner[puppy] = family
            waiting.append(current)
        else:
            waiting.append(family)
    out = [-1] * n
    for puppy in range(n):
        out[owner[puppy]] = puppy
    return out`,
  }),
  make({
    id: "water-for-every-cottage", title: "Water for every cottage", category: "Graphs", difficulty: "Hard", fn: "cheapestPipes", takes: ["cottages", "pipes"],
    ask: "You’ve got a price for each pipe that could be laid between two cottages. What’s the least it could cost to join them all up?",
    exactly: "Cottages are numbered from 0. Given how many there are and a list of pipes that could be laid, each as [one end, the other end, price], return the lowest total price that joins every cottage to every other. Water goes both ways along a pipe, and it can go through other cottages on its way. There can be more than one price for the same two cottages. No pipe joins a cottage to itself. If you couldn’t join them all even by laying every pipe, return −1. One cottage by itself costs 0.",
    limits: ["1 ≤ cottages ≤ 2,000", "0 ≤ pipes.length ≤ 10,000", "Every price is between 0 and 100,000"],
    examples: [["Skip the one you don’t need", [5, [[0, 1, 4], [1, 2, 1], [0, 2, 3], [2, 3, 7], [3, 4, 2], [1, 3, 6]]], 12, "Lay the ones for 1, 2, 3 and 6. The one for 4 would join 0 to 1, but they’re joined already by way of 2."], ["Not enough pipes", [4, [[0, 1, 2], [2, 3, 1]]], -1, "Even with both pipes you’ve got two pairs of cottages and nothing between the pairs. So it can’t be done."]],
    cases: [["One cottage", [1, []], 0], ["Two cottages and no pipes", [2, []], -1], ["Two prices for the same two", [2, [[0, 1, 9], [1, 0, 5]]], 5], ["Some are free", [3, [[0, 1, 0], [1, 2, 0], [0, 2, 5]]], 0], ["A ring, less the dearest", [4, [[0, 1, 3], [1, 2, 8], [2, 3, 4], [3, 0, 5]]], 12], ["All the same price", [4, [[0, 1, 2], [0, 2, 2], [0, 3, 2], [1, 2, 2], [2, 3, 2]]], 6], ["You can’t avoid the dear one", [4, [[0, 1, 1], [1, 2, 1], [0, 2, 1], [2, 3, 100]]], 102]],
    big: { says: "120 cottages and 2,500 pipes", args: () => { const ends = numbers(2500, 0, 119), more = numbers(2500, 1, 119, 11), prices = numbers(2500, 1, 900, 13); return [120, ends.map((from, i) => (i < 119 ? [i, i + 1, 901] : [from, (from + more[i]) % 120, prices[i]]))]; } },
    summary: "Take the cheapest pipe that joins two groups, and keep going until there’s only one group.",
    practises: ["Say why taking the cheapest one now can’t cost you later", "Keep track of who’s joined to who without walking about"],
    hints: ["Somebody hands you the cheapest pipe of all. Is there ever a reason not to lay it?", "Go through the pipes from the cheapest up. When is a pipe a waste of money?", "A pipe’s a waste if its two ends are joined already. Give each group of cottages one that stands for all of them, so that you can check without going round the pipes."],
    why: "Put the pipes in order of price and take them one by one, but leave out any whose ends are joined already. Why is it safe to be so hasty? Take the moment you come to a pipe that joins two groups. In the end those two groups have to be joined somehow, and every pipe that’s left costs the same or more. So if somebody’s got a plan without this pipe, put it in. That makes a ring, and somewhere else in the ring there’s a pipe between groups that’s no cheaper. Take that one out, and they’ve paid no more. The slow part is asking whether two cottages are joined already. Walking along the pipes to find out can take as long as there are cottages, and you’d do it for every pipe. So each cottage points at another in its group, and following them always ends at the same one, who stands for the whole group. Two cottages are joined if they end at the same place, and joining two groups is one change. Point them higher up as you go, and the walks stay very short. Count how many you lay. If it isn’t one fewer than there are cottages, they’re not all joined.",
    steps: ["In order of price it’s 1, 2, 3, 4, 6, 7. Every cottage starts as its own group, so you’ll need four pipes.", "Lay the one for 1, which joins 1 and 2. Lay the one for 2, which joins 3 and 4.", "The one for 3 joins 0 to 2, and that group’s now 0, 1 and 2. That’s 6 spent.", "The one for 4 goes from 0 to 1. They’re in the same group, so leave it.", "The one for 6 goes from 1 to 3, and that joins the two groups. Four pipes laid, and 12 spent."],
    time: "O(p log p) for p pipes", room: "O(c + p)", approach: "greedy", lessons: ["technique-union-find", "union-find-components", "technique-greedy-exchange"],
    javascript: `function cheapestPipes(cottages, pipes) {
  const above = Array.from({ length: cottages }, (_, i) => i);
  function headOf(cottage) {
    while (above[cottage] !== cottage) {
      above[cottage] = above[above[cottage]];
      cottage = above[cottage];
    }
    return cottage;
  }
  const inOrder = [...pipes].sort((a, b) => a[2] - b[2]);
  let total = 0, laid = 0;
  for (const [from, to, price] of inOrder) {
    const a = headOf(from), b = headOf(to);
    if (a === b) continue;
    above[b] = a;
    total += price;
    laid++;
  }
  return laid === cottages - 1 ? total : -1;
}`,
    python: `def cheapestPipes(cottages, pipes):
    above = list(range(cottages))

    def head_of(cottage):
        while above[cottage] != cottage:
            above[cottage] = above[above[cottage]]
            cottage = above[cottage]
        return cottage

    total = laid = 0
    for start, end, price in sorted(pipes, key=lambda pipe: pipe[2]):
        a, b = head_of(start), head_of(end)
        if a == b:
            continue
        above[b] = a
        total += price
        laid += 1
    return total if laid == cottages - 1 else -1`,
  }),
  make({
    id: "lanterns-on-the-lawn", title: "Lanterns on the lawn", category: "Graphs", difficulty: "Hard", fn: "cableForLanterns", takes: ["lanterns"],
    ask: "You’re lighting up a garden. What’s the least cable that joins every lantern to all the others?",
    exactly: "Given where each lantern stands, as [across, up], return the shortest total length of cable that joins them all. Cable has to be laid straight across or straight up, never at a slant, so between two lanterns you need the difference in across plus the difference in up. A length of cable always goes from one lantern to another. You can’t join one on part of the way along. Any number of cables can meet at a lantern. Two lanterns can stand in the same place, and then they need no cable between them. With one lantern, or none, return 0.",
    limits: ["0 ≤ lanterns.length ≤ 1,000", "Every across and every up is between −10,000 and 10,000"],
    examples: [["Five lanterns", [[[0, 0], [0, 3], [4, 0], [4, 4], [1, 1]]], 13, "Join [0, 0] to [1, 1] for 2, [0, 0] to [0, 3] for 3, [0, 0] to [4, 0] for 4, and [4, 0] to [4, 4] for 4. That’s 13."], ["Only two", [[[2, 5], [6, 2]]], 7, "They’re 4 apart going across and 3 apart going up. The cable can’t go at a slant, so it’s 4 + 3."]],
    cases: [["No lanterns", [[]], 0], ["One lantern", [[[3, 3]]], 0], ["All in one place", [[[1, 1], [1, 1], [1, 1]]], 0], ["In a line, but not in order", [[[0, 0], [10, 0], [3, 0], [6, 0]]], 10], ["Below 0", [[[-2, -3], [2, 3]]], 10], ["Two clumps", [[[0, 0], [9, 9], [0, 1], [9, 10]]], 19], ["Both ways from the first", [[[0, 0], [1, 0], [-2, 0], [4, 0]]], 6]],
    big: { says: "130 lanterns", args: () => { const up = numbers(130, 0, 900, 19); return [numbers(130, 0, 900).map((across, i) => [across, up[i]])]; } },
    summary: "Grow from one lantern, and always reach for the nearest one that’s still dark.",
    practises: ["Keep one best number for each thing that’s left, and only fix what changed", "Grow a network from one place"],
    hints: ["Start with one lantern lit. Which one would you join on next?", "The nearest dark one to any that’s lit, and not only to the last one. How would you find it without measuring every pair again each time?", "For each dark lantern, remember how far it is from the nearest lit one. When you light a new one, that’s the only thing that could make any of those shorter."],
    why: "Nobody’s given you a list of cables here. Any lantern can be joined to any other, so for 1,000 lanterns there’d be about 500,000 to put in order. You don’t need to. Light one, and then keep joining on whichever dark lantern is nearest to any lit one. That’s safe, because sooner or later some cable has to go from the lit ones to the dark ones. If somebody’s plan uses a different one, swap it for the shortest, and everything’s still joined for no more cable. The slow way to find the shortest is to measure every lit one against every dark one, each time. But almost nothing’s changed since the last time: only one lantern has been lit. So keep one number for each dark lantern, the distance to the nearest lit one. When a new one lights up, measure from that one only, and keep whichever’s shorter. A common slip is to go to the nearest dark one from where you are now. That gives you one long trail, and in “Both ways from the first” it ends up paying to come back past where it began.",
    steps: ["Light [0, 0]. The others are 3, 4, 8 and 2 away from it.", "The nearest is [1, 1], for 2. Now measure from there. [4, 4] was 8 away, and it’s only 6 from here. Nothing else gets shorter.", "The nearest is [0, 3], for 3. From there [4, 4] is 5 away, so it goes down to 5.", "The nearest is [4, 0], for 4. From there [4, 4] is 4 away.", "Join [4, 4] for 4. In all it’s 2 + 3 + 4 + 4, which is 13."],
    time: "O(n²)", room: "O(n)", approach: "greedy", lessons: ["technique-greedy-exchange", "technique-dijkstra-settling", "dijkstra"],
    javascript: `function cableForLanterns(lanterns) {
  const n = lanterns.length;
  const lit = new Array(n).fill(false);
  const nearest = new Array(n).fill(Infinity);
  let total = 0, now = 0;
  for (let count = 1; count < n; count++) {
    lit[now] = true;
    let next = -1;
    for (let i = 0; i < n; i++) {
      if (lit[i]) continue;
      const across = Math.abs(lanterns[i][0] - lanterns[now][0]);
      const up = Math.abs(lanterns[i][1] - lanterns[now][1]);
      nearest[i] = Math.min(nearest[i], across + up);
      if (next === -1 || nearest[i] < nearest[next]) next = i;
    }
    total += nearest[next];
    now = next;
  }
  return total;
}`,
    python: `def cableForLanterns(lanterns):
    n = len(lanterns)
    lit = [False] * n
    nearest = [float("inf")] * n
    total = now = 0
    for _ in range(n - 1):
        lit[now] = True
        following = -1
        for i in range(n):
            if lit[i]:
                continue
            across = abs(lanterns[i][0] - lanterns[now][0])
            up = abs(lanterns[i][1] - lanterns[now][1])
            nearest[i] = min(nearest[i], across + up)
            if following == -1 or nearest[i] < nearest[following]:
                following = i
        total += nearest[following]
        now = following
    return total`,
  }),
  make({
    id: "across-the-warehouse", title: "Across the warehouse", category: "Graphs", difficulty: "Very hard", fn: "fewestMoves", takes: ["floor", "start", "goal"],
    ask: "A robot has to get from one square of a warehouse floor to another, round the shelves. What’s the fewest moves it can do it in? It’s a very big floor, so look at as little of it as you can.",
    exactly: "Given a grid where 0 is clear floor and 1 is shelves, and two squares as [row, column], return the fewest moves that get the robot from the first square to the second. A move goes one square up, down, left or right, on to clear floor. The robot can’t leave the grid. Both squares are clear. If they’re the same square, return 0. If there’s no way through, return −1. The big case is a wide open floor, and going over all of it takes too long, even if the answer’s right.",
    limits: ["1 ≤ rows, columns ≤ 200", "Every square is 0 or 1", "Both squares are on the grid and clear"],
    examples: [["Round the end of a shelf", [[[0, 0, 0, 0], [0, 1, 1, 0], [0, 0, 1, 0]], [2, 1], [2, 3]], 8, "The two squares are only two apart, but there’s a shelf between them. The robot has to go left, up twice, right three times and down twice."], ["Shut in", [[[0, 1, 0], [1, 1, 0], [0, 0, 0]], [0, 0], [2, 2]], -1, "The top left square has shelves on both of its open sides, so the robot can’t make a single move."]],
    cases: [["Already there", [[[0]], [0, 0], [0, 0]], 0], ["Next door", [[[0, 0]], [0, 1], [0, 0]], 1], ["Nothing in the way", [[[0, 0, 0], [0, 0, 0], [0, 0, 0]], [0, 0], [2, 2]], 4], ["Walk away from it to get there", [[[0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 1, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0]], [2, 0], [2, 2]], 10], ["A dead end that looks good", [[[0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 1, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0]], [2, 0], [2, 4]], 8], ["In and out", [[[0, 1, 0, 0, 0], [0, 1, 0, 1, 0], [0, 0, 0, 1, 0]], [0, 0], [2, 4]], 10], ["A wall right across", [[[0, 0, 0], [1, 1, 1], [0, 0, 0]], [0, 1], [2, 1]], -1]],
    big: { says: "60 rows of 60, and nothing in the way", args: () => [Array.from({ length: 60 }, () => Array(60).fill(0)), [30, 4], [30, 55]] },
    summary: "Go next to the square that could be on the shortest whole trip, not to the one that’s nearest to the start.",
    practises: ["Use a guess that’s never too high to choose where to look", "Say why the first time you take the goal out is the best way there"],
    hints: ["Spreading out evenly from the start finds the shortest way. But it goes as far away from the goal as it does towards it. What do you know that it isn’t using?", "From any square, you know the fewest moves there could possibly be left: how far down and how far across. Add that to the moves so far.", "Keep the squares you could go to next in a heap, with the smallest “moves so far plus fewest left” on top. Always take that one next."],
    why: "Spreading out from the start one move at a time is right, but on an open floor it looks at squares in every direction, and most of them are behind you. You know where the goal is, so use it. For any square, the moves so far plus the rows and columns still to go is the shortest the whole trip could be if you went that way. Always take the square where that’s smallest. In the open, every step towards the goal keeps the sum the same, so you head that way and don’t look behind you. When a shelf’s in the way, the sum goes up, and squares you’d left behind get their turn. Is the first way you find really the shortest? Yes, because the guess is never too high. Shelves can only make the trip longer than the guess. When the goal comes off the top, its sum is its real length, and everything still in there has a sum at least as big. That’s the rule to remember: if the guess could ever be too high, you might stop at a longer way. If the guess were always 0, you’d be back to spreading out evenly.",
    steps: ["Start at [2, 1]. No moves yet, and it’s at least 2 to the goal, so its sum is 2. The shelves are above it and to the right, so it can only go left.", "[2, 0] is 1 move so far and at least 3 left, so 4. Next is [1, 0]: 2 so far and at least 4 left, so 6. Then the corner, [0, 0]: 3 and 5, so 8.", "Now it turns. [0, 1] is 4 so far and 4 left. That’s 8 again, because it’s going the right way.", "[0, 2], [0, 3] and [1, 3] all come to 8 as well.", "[2, 3] comes out with 8 moves so far and 0 left. That’s the goal, so it’s 8."],
    time: "O(s log s) for s squares, and far fewer when it’s open", room: "O(s)", approach: "graph", lessons: ["dijkstra", "technique-dijkstra-settling", "heap-invariants", "technique-grid-components"],
    javascript: `function push(heap, entry) {
  heap.push(entry);
  let i = heap.length - 1;
  while (i > 0) {
    const up = (i - 1) >> 1;
    if (heap[up].sum <= heap[i].sum) break;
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
      if (down < heap.length && heap[down].sum < heap[least].sum) least = down;
    }
    if (least === i) return top;
    [heap[i], heap[least]] = [heap[least], heap[i]];
    i = least;
  }
}

function fewestMoves(floor, start, goal) {
  const rows = floor.length, cols = floor[0].length;
  const [goalRow, goalCol] = goal;
  const heap = [], done = new Set();
  function add(row, col, moves) {
    if (row < 0 || row >= rows || col < 0 || col >= cols) return;
    if (floor[row][col] === 1 || done.has(row * cols + col)) return;
    const left = Math.abs(row - goalRow) + Math.abs(col - goalCol);
    push(heap, { sum: moves + left, moves, row, col });
  }
  add(start[0], start[1], 0);
  while (heap.length > 0) {
    const { moves, row, col } = pop(heap);
    if (row === goalRow && col === goalCol) return moves;
    if (done.has(row * cols + col)) continue;
    done.add(row * cols + col);
    add(row - 1, col, moves + 1);
    add(row + 1, col, moves + 1);
    add(row, col - 1, moves + 1);
    add(row, col + 1, moves + 1);
  }
  return -1;
}`,
    python: `import heapq

def fewestMoves(floor, start, goal):
    rows, cols = len(floor), len(floor[0])
    goal_row, goal_col = goal
    waiting, done = [], set()

    def add(row, col, moves):
        if row < 0 or row >= rows or col < 0 or col >= cols:
            return
        if floor[row][col] == 1 or (row, col) in done:
            return
        left = abs(row - goal_row) + abs(col - goal_col)
        heapq.heappush(waiting, (moves + left, moves, row, col))

    add(start[0], start[1], 0)
    while waiting:
        _, moves, row, col = heapq.heappop(waiting)
        if row == goal_row and col == goal_col:
            return moves
        if (row, col) in done:
            continue
        done.add((row, col))
        add(row - 1, col, moves + 1)
        add(row + 1, col, moves + 1)
        add(row, col - 1, moves + 1)
        add(row, col + 1, moves + 1)
    return -1`,
  }),
  make({
    id: "never-look-back", title: "Never look back", category: "Strings", difficulty: "Very hard", fn: "findMessage", takes: ["text", "message"],
    ask: "Somebody reads you a long text one letter at a time, and won’t go back over any of it. Where in it does a short message first turn up?",
    exactly: "Given a long text and a message, return the place where the message first starts in the text, counting from 0. The letters of the message have to be next to each other and in order. Capitals and small letters are different. If the message isn’t in there, return −1. If the message is empty, return 0. Take each letter of the text once, from left to right, and never go back to one you’ve had. You can look at the message as often as you like.",
    limits: ["0 ≤ text.length ≤ 100,000", "0 ≤ message.length ≤ 100,000", "Only letters from a to z and A to Z"],
    examples: [["A false start", ["abababac", "ababac"], 2, "From place 0 you get “ababa” and then a b where you wanted a c. But the last “aba” of that is also how the message starts, and it goes on to finish from place 2."], ["Never the whole of it", ["aabaab", "aac"], -1, "“aa” turns up twice, but there’s a b after it both times. There isn’t a c anywhere in the text."]],
    cases: [["No message", ["abc", ""], 0], ["No text", ["", "a"], -1], ["Exactly the same", ["hello", "hello"], 0], ["The message is longer", ["ab", "abc"], -1], ["At the very end", ["aaaaab", "aaab"], 2], ["There twice", ["catcat", "cat"], 0], ["Capitals matter", ["Cat", "cat"], -1], ["Most of it can be used again", ["aabaabaaa", "aabaaa"], 3], ["You have to fall back twice", ["aaabaaaab", "aaaab"], 4], ["Dropping once isn’t enough", ["abaabab", "abab"], 3]],
    big: { says: "a text of 2,400, nearly all the same letter", args: () => [`${"a".repeat(2400)}b`, `${"a".repeat(700)}b`] },
    summary: "When a match breaks, the message itself tells you how much of it you can keep.",
    practises: ["Work out what a failed match has already told you", "Match something against itself before you match it against anything else"],
    hints: ["You’ve matched five letters and the sixth is wrong. You know exactly what those five letters were. Do you need to hear them again?", "Look at the letters you’ve matched. What’s the longest piece at the end of them that’s also how the message starts?", "Work that out for every place in the message before you begin. Then, when a letter doesn’t fit, drop to that shorter match and try the same letter again."],
    why: "The plain way tries every place in the text, and when a letter’s wrong it goes back and begins again one place along. If the text is a long run of the same letter, that’s nearly the whole message at every place. But when a match breaks you’re not in the dark. The letters you’ve had are the start of the message, and you know what those are. The next place a match could begin is where the end of those letters is the same as the start of the message. So work out, for each place in the message, how long the longest end is that’s also a start. When a letter doesn’t fit, drop to that length and try the same letter again. If that doesn’t fit either, drop again. You never lose a match, because you drop to the longest one that could still be going. And it’s quick, because each letter of the text adds at most 1 to the match, and every drop takes at least 1 away, so there can’t be more drops than letters. The table’s made the same way, by matching the message against itself from its second letter on. People often drop only once. It has to be a loop.",
    steps: ["Make the table for “ababac”. After a and ab there’s nothing to keep. After aba you can keep 1, after abab 2, and after ababa 3. After the whole thing it’s 0.", "Read the text. a, b, a, b, a all fit, so you’ve matched 5 and you want a c.", "The next letter’s a b. With 5 matched, the table says you can keep 3. The message’s next letter after “aba” is b, and that fits. You’ve matched 4.", "Then a makes 5, and c makes 6. That’s the whole message.", "The c is at place 7, and the message is 6 long, so it started at place 2."],
    time: "O(t + m) for a text of t letters and a message of m", room: "O(m)", lessons: ["technique-sequence-cursors", "two-pointers"],
    javascript: `function findMessage(text, message) {
  if (message.length === 0) return 0;
  // How much you can keep: the longest end of what's matched that's also how the message starts.
  const keep = new Array(message.length).fill(0);
  let same = 0;
  for (let i = 1; i < message.length; i++) {
    while (same > 0 && message[i] !== message[same]) same = keep[same - 1];
    if (message[i] === message[same]) same++;
    keep[i] = same;
  }
  let matched = 0;
  for (let i = 0; i < text.length; i++) {
    while (matched > 0 && text[i] !== message[matched]) matched = keep[matched - 1];
    if (text[i] === message[matched]) matched++;
    if (matched === message.length) return i + 1 - matched;
  }
  return -1;
}`,
    python: `def findMessage(text, message):
    if message == "":
        return 0
    # How much you can keep: the longest end of what's matched that's also how the message starts.
    keep = [0] * len(message)
    same = 0
    for i in range(1, len(message)):
        while same > 0 and message[i] != message[same]:
            same = keep[same - 1]
        if message[i] == message[same]:
            same += 1
        keep[i] = same
    matched = 0
    for i, letter in enumerate(text):
        while matched > 0 and letter != message[matched]:
            matched = keep[matched - 1]
        if letter == message[matched]:
            matched += 1
        if matched == len(message):
            return i + 1 - matched
    return -1`,
  }),
  make({
    id: "vets-waiting-room", title: "The vet’s waiting room", category: "Greedy", difficulty: "Easy", fn: "leastWaiting", takes: ["visits"],
    ask: "Everybody’s arrived at the vet’s at once, and there’s only one vet. Choose who goes when. What’s the least waiting there could be, added up over all of them?",
    exactly: "Given how many minutes each visit takes, put them in whatever order you like and return the smallest total of everybody’s waiting. Waiting is the time from when they all arrive until somebody’s own visit starts, so the first one in doesn’t wait at all. The time you spend with the vet isn’t waiting. There are no gaps between visits. If nobody’s there, return 0.",
    limits: ["0 ≤ visits.length ≤ 2,000", "Every visit takes between 1 and 240 minutes"],
    examples: [["Three visits", [[10, 3, 5]], 11, "See the 3 first, then the 5, then the 10. They wait 0, 3 and 8 minutes, and that adds up to 11."], ["All the same", [[4, 4, 4]], 12, "It doesn’t matter who goes first. They wait 0, 4 and 8 minutes, which is 12 whatever you do."]],
    cases: [["Nobody", [[]], 0], ["Only one", [[30]], 0], ["In a good order already", [[1, 2, 3]], 4], ["The worst way round", [[3, 2, 1]], 4], ["One very long one", [[100, 1, 1]], 3], ["Some the same", [[2, 5, 2, 5]], 15], ["Two", [[9, 7]], 7]],
    big: { says: "2,000 visits", args: () => [numbers(2000, 1, 240)] },
    summary: "A long visit at the front is waited for by everybody. So who should be waited for the least?",
    practises: ["Work out how many times each number gets counted", "Swap two neighbours to see which order’s better"],
    hints: ["Think about two people who are next to each other in the queue. When would it be better to swap them?", "A visit’s waited for by everybody behind it. So which visits do you want lots of people behind?", "Put the shortest first. Then go along once, keeping how long it’s been so far, and add that on for each person."],
    why: "Trying every order works for five or six people, but ten can go in more than 3 million orders. Look at two neighbours in the queue instead. Swapping them changes nothing for anybody else: the ones in front don’t notice, and the ones behind wait for both of them either way. The only change is that one of these two now waits for the other. If the longer one’s in front, the short one waits for a long visit. Swap them, and the long one waits for a short visit, which is less. So whenever a longer visit’s right in front of a shorter one, you can do better, and the only order with nothing left to swap is shortest first. Then add it up in one go along the queue. Keep the time so far. Each person waits exactly that long, so add it to the total, and then put their own visit on to the time so far. Do those two in the wrong order and you’ll count people as waiting for themselves.",
    steps: ["In order they’re 3, 5 and 10. Time so far is 0.", "The first waits 0. Now it’s 3 minutes so far.", "The second waits 3, so the total’s 3. Now it’s 8 minutes so far.", "The third waits 8, so the total’s 11. Nobody’s waiting for the 10."],
    time: "O(n log n)", room: "O(n)", approach: "greedy", lessons: ["technique-greedy-exchange", "greedy-choice"],
    javascript: `function leastWaiting(visits) {
  const inOrder = [...visits].sort((a, b) => a - b);
  let soFar = 0, total = 0;
  for (const visit of inOrder) {
    total += soFar;
    soFar += visit;
  }
  return total;
}`,
    python: `def leastWaiting(visits):
    so_far = total = 0
    for visit in sorted(visits):
        total += so_far
        so_far += visit
    return total`,
  }),
  make({
    id: "two-rows-of-sunflowers", title: "Two rows of sunflowers", category: "Greedy", difficulty: "Easy", fn: "fitsTwoRows", takes: ["first", "second"],
    ask: "Two classes have each grown the same number of sunflowers. Can you stand them in two rows, one for each class, so that every flower at the back can be seen over the one in front of it?",
    exactly: "Given the heights of each class’s sunflowers, return true if they can be put in two rows like that, and false if they can’t. All of one class’s flowers go in the back row and all of the other’s go in the front, and you choose which. Within a row they can stand in any order. Every flower at the back has to be taller than the one right in front of it, and the same height isn’t enough. Both classes have the same number of flowers, and it’s at least one.",
    limits: ["1 ≤ first.length ≤ 10,000", "second.length is the same as first.length", "Every height is between 1 and 1,000"],
    examples: [["The second class goes behind", [[5, 8, 1, 3], [6, 4, 9, 2]], true, "Shortest to tallest, the front’s 1, 3, 5, 8 and the back’s 2, 4, 6, 9. Each one at the back is 1 taller."], ["Neither way works", [[3, 7], [4, 6]], false, "Nothing’s tall enough to be seen over the 7, so it has to be at the back. But then the 3’s at the back too, and it isn’t taller than the 4 or the 6."]],
    cases: [["One each", [[2], [1]], true], ["One each, the same height", [[5], [5]], false], ["The tallest two are the same", [[1, 9], [2, 9]], false], ["Side by side they look wrong", [[1, 9], [8, 5]], false], ["They only need moving about", [[2, 9], [8, 1]], true], ["One short one spoils it", [[10, 11, 12, 3], [4, 5, 6, 7]], false], ["Some repeats", [[3, 3, 4], [2, 2, 3]], true]],
    big: { says: "2,000 in each class", args: () => { const heights = numbers(2000, 1, 900); return [heights, heights.map((one) => one + 1).reverse()]; } },
    summary: "The tallest flower of all has only one place it can go. That settles everything else.",
    practises: ["Find the one thing that’s forced, and start from there", "Say why lining both up by height is as good as any other way"],
    hints: ["Which flower’s the hardest to place? Where does it have to go?", "Now you know which class is at the back. Who should stand in front of the shortest one there?", "Line both classes up from shortest to tallest, and compare them place by place. One place that doesn’t work is enough to say no."],
    why: "The tallest flower of all can’t stand in front, because nothing’s tall enough to be seen over it. So its class goes at the back, and there’s no choice to make. If both classes’ tallest are the same height, neither can go in front, and it can’t be done. Now for who stands in front of who. You could try every order, but you don’t need to. Take the shortest flower at the back. It can only have something shorter in front of it, so give it the easiest one there is, the shortest at the front. If that doesn’t work, nothing will. If it does, nobody’s worse off, because every other flower at the back is at least as tall and could have managed that one or any other this one could. Then do the same with the next shortest, and so on. That comes to putting both in order and checking place by place. People often check place by place without choosing the back row first, and let one class be taller here and the other there. The rows can’t swap half way along.",
    steps: ["From shortest to tallest, the first class is 1, 3, 5, 8 and the second is 2, 4, 6, 9.", "The tallest of all is the 9, so the second class goes at the back.", "2 is taller than 1, and 4 is taller than 3.", "6 is taller than 5, and 9 is taller than 8. Every pair works, so it’s true."],
    time: "O(n log n)", room: "O(n)", approach: "greedy", lessons: ["technique-greedy-exchange", "greedy-choice"],
    javascript: `function fitsTwoRows(first, second) {
  const a = [...first].sort((x, y) => x - y);
  const b = [...second].sort((x, y) => x - y);
  const firstBehind = a[a.length - 1] > b[b.length - 1];
  const back = firstBehind ? a : b;
  const front = firstBehind ? b : a;
  for (let i = 0; i < back.length; i++) {
    if (back[i] <= front[i]) return false;
  }
  return true;
}`,
    python: `def fitsTwoRows(first, second):
    a, b = sorted(first), sorted(second)
    back, front = (a, b) if a[-1] > b[-1] else (b, a)
    for tall, short in zip(back, front):
        if tall <= short:
            return False
    return True`,
  }),
  make({
    id: "pedalo-pairs", title: "Pairs for the pedalos", category: "Greedy", difficulty: "Easy", fn: "totalSpeed", takes: ["left", "right", "greatest"],
    ask: "Each pedalo has a left seat and a right seat, and it goes as fast as the faster of the two people in it. Fill them all. What’s the greatest or the smallest their speeds can add up to?",
    exactly: "Given the speeds of the people who’ll sit on the left, the speeds of the same number who’ll sit on the right, and true or false, put everybody in a pedalo with one person from each list. A pedalo’s speed is the bigger of its two people’s speeds. If you’re given true, return the greatest total speed you could get over all the pedalos. If you’re given false, return the smallest. If there’s nobody, return 0.",
    limits: ["0 ≤ left.length ≤ 10,000", "right.length is the same as left.length", "Every speed is between 1 and 1,000"],
    examples: [["As much speed as you can", [[4, 9, 2], [7, 3, 6], true], 22, "Put the 9 with the 3, the 4 with the 6 and the 2 with the 7. They go at 9, 6 and 7, and that’s 22."], ["As little as you can", [[4, 9, 2], [7, 3, 6], false], 18, "Put the 9 with the 7, the 4 with the 6 and the 2 with the 3. They go at 9, 6 and 3, and that’s 18."]],
    cases: [["Nobody", [[], [], true], 0], ["One pedalo", [[5], [8], false], 8], ["All the same", [[3, 3], [3, 3], true], 6], ["One fast one on each side, kept apart", [[1, 10], [10, 1], true], 20], ["One fast one on each side, put together", [[1, 10], [10, 1], false], 11], ["Everybody on the left is faster", [[8, 9], [1, 2], false], 17], ["The same people, for the greatest", [[8, 9], [1, 2], true], 17], ["Some repeats", [[5, 5, 2], [5, 1, 2], true], 15]],
    big: { says: "2,000 pedalos", args: () => [numbers(2000, 1, 900), numbers(2000, 1, 900, 23), true] },
    summary: "A fast person hides whoever they’re sitting with. So who do you want hidden?",
    practises: ["Ask what a choice throws away, and not only what it gets", "Turn one idea round to answer the opposite question"],
    hints: ["In each pedalo, one person’s speed doesn’t count at all. Whose?", "For the greatest total, you want slow people’s speeds to be the ones that don’t count. For the smallest, you’d sooner lose fast ones.", "Put both lists in order. For the smallest, pair them the same way round. For the greatest, turn one of the lists round first."],
    why: "In every pedalo the slower person’s speed is thrown away. The fastest person always counts, whatever you do, so the only question is who they hide. If you want the greatest total, don’t waste a fast person by hiding them. Put the fastest on one side with the slowest on the other, then the next fastest with the next slowest. Done that way, the speeds that count are the fastest half of everybody, and you can’t do better than that. If you want the smallest total, do the opposite. The fastest counts anyway, so hide the fastest person you can behind them, which is the fastest on the other side. Leave that person free and they’ll be the fast one in some other pedalo, and count as well. Then do the same with whoever’s left. In both cases it’s one sort of each list and one walk along. The mistake to watch for is taking the greatest of each pair without thinking about who’s in it. The order the lists come in means nothing, so you have to pair people up on purpose.",
    steps: ["From slowest to fastest, the left is 2, 4, 9. You want the greatest, so put the right from fastest to slowest: 7, 6, 3.", "2 with 7 goes at 7.", "4 with 6 goes at 6, so that’s 13.", "9 with 3 goes at 9, and that’s 22. The ones that didn’t count were 2, 4 and 3, the three slowest."],
    time: "O(n log n)", room: "O(n)", approach: "greedy", lessons: ["technique-greedy-exchange", "greedy-choice"],
    javascript: `function totalSpeed(left, right, greatest) {
  const a = [...left].sort((x, y) => x - y);
  const b = [...right].sort((x, y) => x - y);
  if (greatest) b.reverse();
  let total = 0;
  for (let i = 0; i < a.length; i++) total += Math.max(a[i], b[i]);
  return total;
}`,
    python: `def totalSpeed(left, right, greatest):
    a = sorted(left)
    b = sorted(right, reverse=greatest)
    total = 0
    for one, other in zip(a, b):
        total += max(one, other)
    return total`,
  }),
  make({
    id: "a-week-of-odd-jobs", title: "A week of odd jobs", category: "Greedy", difficulty: "Easy", fn: "mostInAWeek", takes: ["jobs"],
    ask: "You can do one odd job a day for a week. Each has a day it’s got to be done by, and what it pays. What’s the most you could earn?",
    exactly: "Given a list of jobs, each as [last day, pay], return the most you could be paid in days 1 to 7. Every job takes a whole day, and you can do one a day. A job only pays if you do it on its last day or before. A last day can be after day 7, but you stop at the end of the week. You don’t have to work every day, and you can turn down as many jobs as you like. If there are no jobs, return 0.",
    limits: ["0 ≤ jobs.length ≤ 10,000", "Every last day is between 1 and 100", "Every job pays between 0 and 10,000"],
    examples: [["Some have to go", [[[1, 30], [1, 50], [2, 20], [2, 40], [9, 10]]], 100, "Do the 50 on day 1, the 40 on day 2 and the 10 any time after. The 30 and the 20 had to be done by then, and there’s no room."], ["More than seven", [[[8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 6], [8, 7], [8, 8]]], 35, "None of them’s urgent, but there are eight and you’ve only got seven days. So leave out the one that pays 1."]],
    cases: [["No jobs", [[]], 0], ["Only one", [[[3, 25]]], 25], ["All for the first day", [[[1, 5], [1, 9], [1, 7]]], 9], ["The best one can wait", [[[2, 50], [1, 40]]], 90], ["Long after the week’s over", [[[100, 6], [50, 4]]], 10], ["Two small ones or one big one", [[[1, 10], [2, 60], [2, 55]]], 115], ["The best ones push each other forward", [[[3, 90], [3, 80], [3, 70], [2, 60], [1, 50]]], 240], ["One that pays nothing", [[[1, 0], [1, 0]]], 0]],
    big: { says: "40 jobs", args: () => { const pay = numbers(40, 1, 500, 29); return [numbers(40, 1, 12).map((day, i) => [day, pay[i]])]; } },
    summary: "Take the best paid first, and leave each one as late as you dare.",
    practises: ["Make a choice that keeps the most room for later", "Try the best one first, and turn it down only if there’s no room"],
    hints: ["If you could only do one job all week, which would you do? And on which day?", "Doing it on day 1 might be in the way of something that has to be done on day 1. When’s the least trouble?", "Go through them from the best paid down. Put each on the latest free day that’s still in time. If there isn’t one, turn it down."],
    why: "Going day by day and doing whatever pays best sounds right, but it can waste a day. If one job pays 50 by day 2 and another pays 40 by day 1, taking the 50 first loses you the 40. There are two choices, and each has a safe answer. Which job first? The best paid. If a plan leaves it out, there’s either a free day it could have gone on, or a job on that day that pays no more, and you could swap them. Which day? The latest one that’s free and still in time. The early days are the ones the urgent jobs need, and a later day does this job no harm. So you never use up a day that somebody else needed more. If there’s no free day in time, then every one of those days has a job that pays at least as much, so it’s right to turn this one down. There are only seven days to look through, so nearly all the work’s in putting the jobs in order. Don’t forget that a last day after day 7 has to be brought back to 7.",
    steps: ["From the best paid down, they’re 50, 40, 30, 20 and 10. All seven days are free.", "The 50 has to be done by day 1, so it goes there. The 40 has to be done by day 2, so it goes there.", "The 30 has to be done by day 1, and that’s taken. Turn it down.", "The 20 has to be done by day 2. Day 2’s taken and so is day 1. Turn it down.", "The 10 can wait until day 9, so put it on day 7. That’s 50 + 40 + 10, which is 100."],
    time: "O(n log n)", room: "O(n)", approach: "greedy", lessons: ["technique-greedy-exchange", "greedy-intervals"],
    javascript: `function mostInAWeek(jobs) {
  const bestFirst = [...jobs].sort((a, b) => b[1] - a[1]);
  // Days 1 to 7. Place 0 isn't used.
  const taken = new Array(8).fill(false);
  let total = 0;
  for (const [lastDay, pay] of bestFirst) {
    let day = Math.min(lastDay, 7);
    while (day > 0 && taken[day]) day--;
    if (day === 0) continue;
    taken[day] = true;
    total += pay;
  }
  return total;
}`,
    python: `def mostInAWeek(jobs):
    # Days 1 to 7. Place 0 isn't used.
    taken = [False] * 8
    total = 0
    for last_day, pay in sorted(jobs, key=lambda job: job[1], reverse=True):
        day = min(last_day, 7)
        while day > 0 and taken[day]:
            day -= 1
        if day == 0:
            continue
        taken[day] = True
        total += pay
    return total`,
  }),
  make({
    id: "two-chores-each", title: "Two chores each", category: "Greedy", difficulty: "Medium", fn: "soonestDone", takes: ["chores"],
    ask: "There are twice as many chores as people, so everybody does two. They all start together. How soon could the last person be finished?",
    exactly: "Given how many minutes each chore takes, share them out so that everybody gets exactly two, and return the time the last person finishes. Everybody starts at the same moment and does their two one after the other with no break, so each person’s time is their two chores added together. Share them out so that the longest of those times is as short as it can be. There’s always an even number of chores. If there are none, return 0.",
    limits: ["0 ≤ chores.length ≤ 10,000, and it’s always even", "Every chore takes between 1 and 1,000 minutes"],
    examples: [["Three people", [[2, 9, 4, 7, 5, 3]], 11, "Put the 9 with the 2, the 7 with the 3 and the 5 with the 4. That’s 11, 10 and 9 minutes, so the last one’s done after 11."], ["Two long and two short", [[5, 5, 1, 1]], 6, "If one person got both 5s they’d take 10 minutes. With a 5 and a 1 each, they’re both done in 6."]],
    cases: [["No chores", [[]], 0], ["One person", [[8, 3]], 11], ["All the same", [[4, 4, 4, 4]], 8], ["One enormous one", [[1, 2, 3, 50]], 51], ["The longest pair isn’t the one with the biggest", [[5, 6, 1, 7]], 11], ["Neighbours would be a bad idea", [[1, 2, 3, 4]], 5], ["Lots of repeats", [[8, 1, 8, 1, 8, 1]], 9]],
    big: { says: "2,000 chores", args: () => [numbers(2000, 1, 900)] },
    summary: "Whoever gets the longest chore needs the most help. Give them the shortest one there is.",
    practises: ["Settle the hardest one first, and see what’s left", "Work in from both ends of a list that’s in order"],
    hints: ["Somebody has to do the longest chore. What’s the kindest second one you could give them?", "Once those two are gone, you’ve got the same question again with fewer chores.", "Put them in order and pair the first with the last, the second with the second from last, and so on. The answer’s the biggest pair, and that isn’t always the first."],
    why: "Trying every way of sharing them out gets out of hand very quickly: with 20 chores there are over 600 million. Start with the one thing you can’t avoid. Somebody has to do the longest chore, and whatever else they get goes on top. Give them the shortest one. Could that ever be a mistake? Say a plan pairs the longest with something else, and the shortest with some other chore. Swap, so that the longest has the shortest. The longest one’s pair is now quicker or the same. The other pair is the longest one’s old partner with something no longer than the longest, so it can’t take more time than that old pair did. So the worst time hasn’t gone up. Now take those two away and it’s the same question again. In a list that’s in order, that’s pairing from both ends in towards the middle. Don’t hand back the first pair’s time without looking at the rest. With 1, 5, 6 and 7, the 7 gets the 1, which is 8, but the 5 and the 6 together take 11.",
    steps: ["In order, the chores are 2, 3, 4, 5, 7, 9.", "The first and the last are 2 and 9. That’s 11, and it’s the longest so far.", "Next are 3 and 7. That’s 10.", "In the middle are 4 and 5, which is 9. The longest was 11, so that’s when the last person’s done."],
    time: "O(n log n)", room: "O(n)", approach: "greedy", lessons: ["technique-greedy-exchange", "two-pointers"],
    javascript: `function soonestDone(chores) {
  const inOrder = [...chores].sort((a, b) => a - b);
  let left = 0, right = inOrder.length - 1, longest = 0;
  while (left < right) {
    longest = Math.max(longest, inOrder[left] + inOrder[right]);
    left++;
    right--;
  }
  return longest;
}`,
    python: `def soonestDone(chores):
    in_order = sorted(chores)
    left, right, longest = 0, len(in_order) - 1, 0
    while left < right:
        longest = max(longest, in_order[left] + in_order[right])
        left += 1
        right -= 1
    return longest`,
  }),
  make({
    id: "round-the-coast", title: "Round the coast on battery", category: "Greedy", difficulty: "Medium", fn: "firstTown", takes: ["charge", "needed"],
    ask: "An electric van’s going right round an island and back to where it began. It tops up in every town. Which town should it start from so that it never runs flat?",
    exactly: "The towns are in a ring, numbered from 0. You’re given how many miles of charge the van gets in each town, and how many miles it needs to get from each town to the next one. From the last town it’s on to town 0. The van starts flat, tops up in the town it starts from, and tops up in each town as it gets there. The battery can hold any amount. It’s fine to arrive with exactly nothing left. Return the number of a town it can start from and get all the way round. If more than one would do, return the lowest. If none would, return −1.",
    limits: ["1 ≤ charge.length ≤ 50,000", "needed.length is the same as charge.length", "Every number’s between 0 and 10,000"],
    examples: [["Start in the middle", [[20, 15, 45, 25, 20], [25, 30, 20, 35, 10]], 2, "From town 2 it has 25 miles spare, then 15, 25, 20 and 5. From town 0 it wouldn’t even reach town 1."], ["Not enough anywhere", [[10, 5], [8, 9]], -1, "There are 15 miles of charge on the whole island, and it takes 17 to go round. So it doesn’t matter where it starts."]],
    cases: [["One town with enough", [[5], [5]], 0], ["One town without", [[4], [5]], -1], ["Anywhere will do", [[3, 3, 3], [3, 3, 3]], 0], ["Only the last town", [[0, 0, 9], [3, 3, 3]], 2], ["Down to nothing on the way", [[5, 1, 3], [3, 3, 3]], 0], ["Two towns would do", [[1, 5, 1, 5], [3, 3, 3, 3]], 1], ["It starts well and then runs flat", [[4, 1, 6, 2], [1, 6, 2, 4]], 2]],
    big: { says: "2,500 towns", args: () => [Array.from({ length: 2500 }, (_, i) => (i === 1800 ? 4 : i === 2499 ? 6 : 5)), Array(2500).fill(5)] },
    summary: "Running flat rules out more than one town. It rules out every town you’ve come through.",
    practises: ["Get more out of a failure than one ruled-out answer", "Answer “is there one at all?” separately from “which one?”"],
    hints: ["Say you start in town 0 and run flat on the way to town 4. Would starting in town 2 have been any better?", "You got to town 2 with nothing or more in the battery. Starting there means nothing at all. So where’s the next town worth trying?", "Go round once. Each time the battery would go below 0, start again from the next town with an empty one. Add up everything too, to see if there’s enough on the whole island."],
    why: "Trying every town means going round again for each one. But running flat tells you a lot. Say you started at town 0 and couldn’t get to town 4. When you came into town 2 you had nothing or more in the battery. Starting at town 2 you’d have exactly nothing, which is no better, so you’d run flat in the same place or sooner. The same goes for every town on the way. So they’re all ruled out at once, and the next one worth trying is town 4. That means one trip along the list. Is the last one you try sure to work, when you’ve only seen it reach the end of the list? If there’s enough charge on the whole island, yes. Every stretch you gave up on lost charge overall, so whatever’s left over from the start town to the end of the list must be enough to cover all of them. If there isn’t enough altogether, nowhere works. And because every town before it was ruled out, it’s the lowest one that would do. If you only move the start on by one town each time, the answer’s still right, but you’re back to going round again for each.",
    steps: ["Take what each road needs from what the town gives: −5, −15, 25, −10, 10. That’s 5 altogether, so there’s enough.", "Start at town 0 with nothing. It goes to −5, so town 0 won’t do. Try town 1.", "Town 1 goes to −15, so that won’t do. Try town 2.", "From town 2 it’s 25, then 15, then 25 at the end of the list.", "It never went below 0, and there’s enough altogether, so the 25 covers the −5 and the −15. The answer’s 2."],
    time: "O(n)", room: "O(1)", approach: "greedy", lessons: ["technique-greedy-reach", "greedy-choice"],
    javascript: `function firstTown(charge, needed) {
  let start = 0, battery = 0, spare = 0;
  for (let town = 0; town < charge.length; town++) {
    const change = charge[town] - needed[town];
    battery += change;
    spare += change;
    if (battery < 0) {
      start = town + 1;
      battery = 0;
    }
  }
  return spare < 0 ? -1 : start;
}`,
    python: `def firstTown(charge, needed):
    start = battery = spare = 0
    for town in range(len(charge)):
        change = charge[town] - needed[town]
        battery += change
        spare += change
        if battery < 0:
            start = town + 1
            battery = 0
    return -1 if spare < 0 else start`,
  }),
];
