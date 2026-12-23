import type { Figure, KitLesson, Mark, NetFrame, RowsFrame } from "../types";
import { heapDrawn, heaped, items, list, pop, push, rise, takeTop, type Item } from "./plant";
import { beside, js, line, n, named } from "./run";
import { check, drive, explain, keep, last, lesson, no, ok, part, say, sort, trap, walk } from "./write";

const net = (label: string, frames: readonly NetFrame[], tallness = 0.56): Figure => ({ kind: "net", label, tall: tallness, frames });

/* ---------- Only the top ---------- */
const jobs = heaped([2, 5, 3, 9, 6, 7]), urgent: Item = { id: "new", n: 1 }, rising = rise(jobs, urgent), falling = takeTop(rising.at(-1)!.heap);
const taken = (k: number) => { let heap: readonly Item[] = jobs; const out: number[] = []; for (let i = 0; i < k; i += 1) { out.push(heap[0].n); heap = pop(heap); } return { heap, out }; };
const pushCode = `function push(heap, value) {
  heap.push(value);
  let at = heap.length - 1;
  while (at > 0) {
    const parent = Math.floor((at - 1) / 2);
    if (heap[parent] <= heap[at]) break;
    [heap[parent], heap[at]] = [heap[at], heap[parent]];
    at = parent;
  }
}`;
const both = (i: number): NetFrame => heapDrawn(rising[i].heap, { mark: (at) => (at === rising[i].at ? "now" : "plain") });
const flatHeap = (i: number) => line(rising[i].heap.map((one) => one.n), (at) => (at === rising[i].at ? "now" : "plain"));
const top = lesson("heap-invariants", "Only the top’s promised", "always know what’s most urgent, without sorting", 7, "pebble-tank", [
  part("idea", "You only need the next one", say("You’re at a hospital desk. People keep arriving, and each time a doctor’s free you send in whoever’s most urgent. You never need the whole list in order. You only ever need **the next one**.", "A [[heap]] does exactly that. One rule: nobody’s more urgent than the one above them. Here, 1 is the most urgent."),
    drive("push", "A 1 walks in", "New ones go in the next free space at the bottom. Then you put the rule right.", net("Six people waiting, and one more", [...rising.map((_, i) => both(i)), heapDrawn(rising.at(-1)!.heap, { mark: () => "good" })]), [
      ["1 is under 3. Is that allowed?", ok("No, swap them", "1 is more urgent, so it goes up."), no("Yes, leave it", "The rule says nobody’s more urgent than the one above.")],
      ["Now it’s under 2.", ok("Swap again", "And that’s the top."), no("Stop, it’s high enough", "It’s still more urgent than the one above.")],
      ["It’s on top. Is the rest in order?", ok("No, and that’s fine", "Every parent beats its children. Nobody promised more than that."), no("Yes, it’s sorted now", "Read across the bottom: 9, 6, 7, 3.")]], "Two swaps for seven people. With a million it’d be about twenty, because that’s how tall it is.")),
  part("out", "Take the top one", walk("pop", "The 1 goes in to see the doctor", net("Seven waiting, then six", [heapDrawn(rising.at(-1)!.heap, { mark: (i) => (i === 0 ? "good" : "plain") }), ...falling.map((step, i) => heapDrawn(step.heap, { mark: (at) => (at === step.at ? (i === falling.length - 1 ? "good" : "now") : "plain"), deep: 3 }))]), [["The top one leaves", "There’s a gap at the top."], ["Bring up the very last one", "3 was at the bottom. It fills the gap, so there are no holes. But 2’s more urgent than 3."], ["Swap with the more urgent child", "Always the **smaller** of the two. If you swapped with the other one, it’d end up above somebody more urgent."]], { title: "How a heap closes the gap", lead: "The most urgent one’s on top. It’s just left." }),
    { kind: "model", id: "empty", title: "Take them all", text: "Keep taking whoever’s on top.", knobs: [{ id: "k", label: "Taken", min: 0, max: 6, step: 1, start: 0 }], figure: ({ k }) => { const { heap, out } = taken(k); return net("What’s left, and who’s gone in", [k === 6 ? { nodes: [{ id: "none", text: "empty", x: 50, y: 40, mark: "gone" }], links: [], kept: [list("gone in", out)] } : heapDrawn(heap, { deep: 3, mark: (i) => (i === 0 ? "now" : "plain"), kept: [list("gone in", out)] })]); }, says: ({ k }) => { const { heap, out } = taken(k); return k === 6 ? `${out.join(", ")}. Sorted, one at a time.` : `${heap[0].n} is next.`; }, goal: { text: "Take all six.", met: ({ k }) => k === 6, done: "They came out in order. That’s a sort, and it’s called heap sort." } }),
  part("list", "It’s really a list", say("There aren’t any links to keep. Write the tree down row by row and you’ve got a plain list. The children of place `i` are always at `2i + 1` and `2i + 2`."),
    walk("code", "The 1 again, in code", beside("The code and the list", js("Adding to a heap", pushCode, [2, 3], [5, 6], [7, 8]), { kind: "pair", label: "The same heap, two ways", figures: [net("As a tree", [both(0), both(1), both(2)]), { kind: "cells", label: "As a list", frames: [flatHeap(0), flatHeap(1), flatHeap(2)] }], frames: [{}, {}, {}] }), [["Put it on the end", "That’s the next free space in the tree too."], ["Look at its parent", "Place 6, so the parent’s at 2. The 3 is bigger, so they’ve swapped."], ["And again", "Place 2, so the parent’s at 0. Swapped. `at` is 0 now, so it stops."]]),
    check("kids", "Where are the children of the one at place 3?", ok("7 and 8", "Twice 3 is 6, then add 1 and add 2."), no("4 and 5", "Those are its neighbours. They’re 1’s children."), no("6 and 7", "Close. Twice the place, plus one and plus two.")),
    trap("The second one in the list is the second most urgent.", "It might not be.", "It’s one of the top one’s two children, and you can’t say which without looking. Only the first place is promised."),
    explain("Why’s it so quick to put the rule right?", "Only one way up or down can be broken, and the tree’s short. A thousand in it, about ten levels.")),
], keep("nobody-above", "Nobody’s more urgent than the one above. So the most urgent’s on top.", "In a heap with the smallest on top, where could the biggest be?", ok("Somewhere at the bottom", "It can’t have anybody under it."), no("In the last place", "It might be, but any of the ones with no children could be the biggest."), no("In the second place", "Only if there are two.")),
  last("What does a heap promise you?", ok("The most urgent one’s on top", "And nothing about the order of the rest."), no("Everything’s in order", "Only each parent and its children."), no("Finding any number’s instant", "Only the top. For the others you’d have to look.")));

/* ---------- The best few ---------- */
const scores = [5, 1, 8, 8, 3, 10], size = 3;
const keepers = (() => { let heap: readonly Item[] = []; return items(scores).map((item) => { const least = heap[0]; let what: "in" | "swap" | "no"; if (heap.length < size) { heap = push(heap, item); what = "in"; } else if (item.n > least.n) { heap = push(pop(heap), item); what = "swap"; } else what = "no"; return { heap, what, item, least }; }); })();
const seat = (k: number): NetFrame => { const step = keepers[k - 1]; return step ? heapDrawn(step.heap, { deep: 2, mark: (i, item) => (item.id === step.item.id ? "good" : i === 0 && step.heap.length === size ? "now" : "plain"), kept: [list("seen", scores.slice(0, k))] }) : { nodes: [{ id: "none", text: "empty", x: 50, y: 40, mark: "gone" }], links: [], kept: [list("seen", [])] }; };
const bestCode = `function thirdBiggest(values) {
  const best = new Heap();
  for (const value of values) {
    if (best.size < 3) best.push(value);
    else if (value > best.top()) { best.pop(); best.push(value); }
  }
  return best.top();
}`;
const few = lesson("technique-heap-top-k", "Keep the best three", "find the best few of a huge list while only keeping a few", 6, "markers", [
  part("door", "Who’s about to be knocked out?", say("There’s a leaderboard with three places, and a million scores coming in. When a new score arrives, who do you compare it with? Not the best. The **worst one on the board**, because that’s the one it might knock out.", "So keep the three in a [[heap]] with the smallest on top."),
    drive("board", "Three places", "Scores so far: 5, 1, 8. The board’s full, and 1 is on top because it’s the weakest.", net("Three places on the board", [seat(3), seat(4), seat(5), seat(6)], 0.42), [
      ["Another 8 arrives.", ok("The 1 goes, the 8 stays", "8 beats 1. Two 8s are two places on the board."), no("Ignore it, there’s an 8 already", "Different people can get the same score."), no("The 5 goes", "Always the weakest, and that’s the 1.")],
      ["A 3. The weakest is now 5.", ok("Ignore it", "It doesn’t even beat the weakest, so it can’t be in the best three."), no("Swap it for the 5", "Then you’d have thrown away a better score.")],
      ["A 10.", ok("The 5 goes, the 10 stays", "Now it’s 8, 8, 10."), no("Ignore it", "It’s the best so far.")]], "The one on top is 8. That’s the third best of all six, and you never kept more than three.")),
  part("save", "What it saves", { kind: "model", id: "room", feed: { title: "The best ten of a million", lead: "You want the best few out of a very long list." }, title: "How much do you keep?", text: "You want the best 10.", knobs: [{ id: "k", label: "Scores", min: 1, max: 6, step: 1, start: 2, show: (k) => n(10 ** k) }], figure: ({ k }) => ({ kind: "bars", label: "Kept in memory", max: 10 ** k, frames: [{ bars: [{ label: "Sort them all", value: 10 ** k, shown: n(10 ** k), mark: "bad" }, { label: "Keep the best 10", value: 10, mark: "good" }] }] }), says: ({ k }) => (k === 1 ? "Ten scores, and you want ten. There’s nothing to save." : `Sorting needs all ${n(10 ** k)} in front of you. The board only ever holds 10.`), goal: { text: "Go up to a million.", met: ({ k }) => k === 6, done: "Still ten. The scores can arrive one at a time and you can forget nearly all of them." } },
    trap("You want the biggest ones, so put the biggest on top.", "Put the smallest on top.", "The question each time is “does this beat my weakest?”. You need the weakest where you can see it."),
    sort("which", "What goes on top?", ["The smallest", "The biggest"], ["Keep the 10 highest scores", 0, "It’s the one that’s next to go."], ["Keep the 5 nearest cafés", 1, "The furthest of your five is the one to beat."], ["Always do the most urgent job first, where 1 is urgent", 0, "That’s taking the best each time, and here the best is the smallest."])),
  part("code", "In code", walk("code", "Third biggest", js("The third biggest", bestCode, [2], [4], [5], [7]), [["An empty board", "A heap with the smallest on top."], ["Fill the places first", "The first three always get in."], ["Then you have to earn it", "Beat the weakest and take its place."], ["The weakest of the best three", "That’s the third biggest."]]),
    check("small", "What if there are only two scores and you ask for the third?", ok("Decide first, before you write it", "There isn’t one. Say so, or promise it’ll never be asked."), no("It gives you the second", "It would, and it’d be wrong without telling you."), no("It gives you nothing", "This code gives you whatever’s on top.")),
    explain("Why can you throw a score away for good?", "It lost to three others that are still here, or that were beaten by something even better. Nothing that comes later can change that.")),
], keep("weakest-top", "To keep the best few, keep the weakest of them on top.", "You keep the best two. The board has 6 and 9, and another 9 arrives. What’s on it now?", ok("9 and 9", "It beats the 6."), no("6 and 9", "The new 9 is better than the 6."), no("6, 9 and 9", "There are only two places.")),
  last("You keep the best two, and you’ve got 6 and 9. Another 9 comes in. What do you keep?", ok("9 and 9", "It beats the 6, and equal scores each get a place."), no("6, 9 and 9", "There’s only room for two."), no("6 and 9", "Then you’d be keeping a 6 over a 9.")));

/* ---------- One from each line ---------- */
const queues = [[0, 4], [0, 3, 9], [2, 4]], names = ["Line A", "Line B", "Line C"];
const zip = (() => { const at = queues.map(() => 0), out: number[] = [], steps = [{ at: [...at], out: [...out], from: -1 }]; for (;;) { const front = at.flatMap((i, q) => (i < queues[q].length ? [q] : [])); if (!front.length) return steps; const from = front.reduce((best, q) => (queues[q][at[q]] < queues[best][at[best]] ? q : best)); out.push(queues[from][at[from]]); at[from] += 1; steps.push({ at: [...at], out: [...out], from }); } })();
const lineUp = (k: number, showNext = true): RowsFrame => { const { at, out } = zip[k]; return { rows: [...queues.map((row, q) => named(names[q], row, (i): Mark => (i < at[q] ? "gone" : i === at[q] && showNext ? "now" : "plain"))), named("Out", out.length ? out : ["–"], (i) => (out.length && i === out.length - 1 ? "good" : "plain"))] }; };
const linesCode = `function mergeAll(lines) {
  const fronts = new Heap(), out = [];
  lines.forEach((line, i) => { if (line.length) fronts.push([line[0], i, 0]); });
  while (fronts.size) {
    const [value, i, at] = fronts.pop();
    out.push(value);
    if (at + 1 < lines[i].length) fronts.push([lines[i][at + 1], i, at + 1]);
  }
  return out;
}`;
const oneEach = lesson("technique-heap-streams", "One from each line", "join lots of sorted lists while only looking at the fronts", 6, "tray", [
  part("fronts", "Only the fronts matter", say("There are three lines of people, each already in order of height. You want one big line, shortest first. Who’s the shortest of everybody? It has to be somebody **at the front** of a line, because everyone behind them is at least as tall."),
    drive("lines", "Join three lines", "0, 4 and 0, 3, 9 and 2, 4. The yellow ones are at the front.", { kind: "rows", label: "Three lines, and the one you’re making", frames: [0, 1, 2, 3, 4].map((k) => lineUp(k)) }, [
      ["Two fronts are 0. Which do you take?", ok("Either, but have a rule", "Say the earlier line wins. Then you get the same answer every time."), no("Neither, it’s a tie", "They both come out in the end. It’s only about which is first."), no("Take one and throw the other away", "They’re two different people.")],
      ["Line A’s next is 4. The fronts are 4, 0 and 2.", ok("The 0, from Line B", "Smallest front."), no("The 2", "There’s still a 0."), no("The 4, it’s A’s turn again", "Nobody takes turns.")],
      ["B’s next is 3. The fronts are 4, 3 and 2.", ok("The 2, from Line C", "Smallest front, and C moves up to its 4."), no("The 3", "2 is smaller.")],
      ["Fronts: 4, 3 and 4.", ok("The 3", "Then B moves up to its 9."), no("A 4", "3 is smaller.")]], "Only three numbers to compare each time, however long the lines are.")),
  part("many", "What if there were a thousand lines?", say("With three lines you can look at every front. With a thousand that’s a lot of looking for each one you take. So keep the fronts in a [[heap]]. The smallest is always on top, and only one line has to move up."),
    { kind: "model", id: "cost", feed: { title: "A thousand lines, ten looks", lead: "You’re joining lots of sorted lists into one." }, title: "Looks for each one you take", text: "Checking every front, or keeping them in a heap.", knobs: [{ id: "k", label: "Lines", min: 1, max: 10, step: 1, start: 2, show: (k) => n(2 ** k) }], figure: ({ k }) => ({ kind: "bars", label: "Looks for each one", max: 1024, frames: [{ bars: [{ label: "Check every front", value: 2 ** k, mark: "bad" }, { label: "Keep a heap", value: 2 * k, mark: "good" }] }] }), says: ({ k }) => `${n(2 ** k)} lines. ${n(2 ** k)} looks each time, or about ${2 * k}.`, goal: { text: "Find where the heap saves more than a hundred looks each time.", met: ({ k }) => 2 ** k - 2 * k > 100, done: "With only two or three lines, just look. With hundreds, use the heap." } }),
  part("code", "In code", walk("code", "Take one, move that line up", js("Joining sorted lists", linesCode, [3], [5], [6], [7]), [["Every front goes in", "Each one remembers which line it came from, and its place. Empty lines are skipped."], ["Take the smallest", "The value, its line and its place."], ["Write it down", "It’s next in the answer."], ["Move **that** line up", "Only that one. If it’s run out, nothing goes in."]]),
    trap("Tip everything into one big heap.", "It works, but it holds everything.", "Fronts only means one from each line. That matters when the lines are huge files, or haven’t finished arriving."),
    check("who", "Why does each front remember its line?", ok("So you know which line to move up", "A plain 4 could have come from anywhere."), no("So it can be put back", "Nothing goes back."), no("To make ties fair", "It helps with ties, but that’s not the main reason.")),
    explain("How do you know the smallest one left is at a front?", "Each line’s in order, so everybody behind a front is at least as big as it is.")),
], keep("fronts-only", "The next one’s always at the front of a line. Take it, and move that line up.", "Fronts are 5, 2 and 7. You take the 2, and its line has nothing left. What do you compare next?", ok("5 and 7", "That line’s finished, so it drops out."), no("5, 7 and 2 again", "The 2’s gone."), no("Whatever was behind the 5", "The 5’s still at the front.")),
  last("The fronts are A’s 4 and B’s 6. You take the 4, and A’s next one is 9. What comes next?", ok("B’s 6", "The fronts are 9 and 6 now."), no("A’s 9", "6 is smaller."), no("Both together", "One at a time.")));

export const heapLessons: readonly KitLesson[] = [top, few, oneEach];
