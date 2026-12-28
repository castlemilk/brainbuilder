import type { Figure, KitLesson, Mark } from "../types";
import { check, depth, drive, explain, keep, lesson, no, ok, part, say, sort, trap, walk } from "../algorithms/write";
import { line } from "../algorithms/run";

/* The biggest tank: which wall goes, and what it could have done. */
const walls = [2, 7, 4, 6, 3];
export function tankSteps(heights: readonly number[]) {
  const steps: { left: number; right: number; holds: number; best: number }[] = [];
  for (let left = 0, right = heights.length - 1, best = 0; left < right;) {
    const holds = Math.min(heights[left], heights[right]) * (right - left);
    best = Math.max(best, holds);
    steps.push({ left, right, holds, best });
    if (heights[left] < heights[right]) left += 1; else right -= 1;
  }
  return steps;
}
const tank = tankSteps(walls);
const wallMark = (left: number, right: number) => (i: number): Mark => (i === left || i === right ? "now" : i < left || i > right ? "gone" : "plain");
const tankFigure: Figure = { kind: "cells", label: "Two walls of a tank", tall: true, frames: [...tank, tank.at(-1)!].map((step, i) => ({ ...line(walls, i < tank.length ? wallMark(step.left, step.right) : (at) => (at === 1 || at === 3 ? "good" : "gone")), pointers: i < tank.length ? [{ at: step.left, label: "left" }, { at: step.right, label: "right" }] : [], count: i < tank.length ? { label: "Holds", value: step.holds } : { label: "Best", value: step.best } })) };

/* Reading and writing in one list. */
const mixed = [0, 5, 0, 0, 8, 2];
export function writeSteps(values: readonly number[]) {
  const list = [...values], steps: { list: number[]; read: number; write: number }[] = [{ list: [...list], read: 0, write: 0 }];
  let write = 0;
  for (let read = 0; read < list.length; read += 1) if (list[read] !== 0) { [list[write], list[read]] = [list[read], list[write]]; write += 1; steps.push({ list: [...list], read, write }); }
  return steps;
}
const writeFigure: Figure = { kind: "cells", label: "One reads, one writes", frames: writeSteps(mixed).map(({ list, read, write }) => ({ ...line(list, (i) => (i < write ? "good" : i === read ? "now" : "plain")), pointers: [{ at: read, label: "read" }, { at: Math.min(write, list.length - 1), label: "write" }] })) };

/* Three that make nothing. */
const sorted = [-4, -1, -1, 0, 1, 2];
const holding = (held: number, left: number, right: number, found = false) => ({ ...line(sorted, (i) => (i === held ? "keep" : i === left || i === right ? (found ? "good" as const : "now" as const) : i < held ? "gone" : "plain")), pointers: [{ at: held, label: "hold" }, { at: left, label: "left" }, { at: right, label: "right" }], count: { label: "Together", value: sorted[held] + sorted[left] + sorted[right] } });
const threeFigure: Figure = { kind: "cells", label: "Hold one, and close in on the other two", frames: [holding(0, 4, 5), holding(1, 2, 5, true), holding(1, 3, 4, true), { ...line(sorted, (i) => (i === 2 ? "bad" : i < 2 ? "gone" : "plain")), pointers: [{ at: 2, label: "same again" }] }] };

export const pointersLesson: KitLesson = lesson("two-places-at-once", "Two places at once", "pick the right kind of two pointers, and say what each move rules out", 11, "markers", [
  part("spot", "Three shapes", say("People say “[[two-pointers]]” as if it’s one thing. It’s three, and knowing which one you want is most of the work.", "**From both ends**, closing in. **Reading and writing**, both going forward in one list. **One on each list**, moving whichever’s behind."),
    sort("which", "Which shape?", ["From both ends", "Read and write", "One on each"], ["Is this word the same backwards?", 0, "Compare the outsides and step in."], ["Take the repeats out of a sorted list, with no second list", 1, "One reads everything, and one marks where the next keeper goes."], ["Join two sorted lists into one", 2, "Take the smaller front each time."], ["Two numbers in a sorted list that make 50", 0, "Too small, move the left. Too big, move the right."], ["Which names are on both of two sorted lists?", 2, "Move whichever’s earlier. When they match, you’ve found one."], ["Push all the blanks to the back", 1, "The keepers get written in order, and the blanks end up behind."]),
    trap("I can use two pointers on any list if I want a pair.", "Only if moving one of them **tells you something**.", "In a sorted list, moving the left one makes the total bigger. In a jumbled one it might go either way, so you’ve learned nothing. Sort it first, or use a hash map.")),
  part("rule", "What does this move rule out?", say("Here’s the sentence interviewers want to hear: **“I can move this one, because it can’t do any better.”** Without it, closing in from both ends looks like luck.", "Walls stand a step apart. Pick two, and fill between them. The water’s as deep as the **shorter** one, and as wide as the gap."),
    drive("tank", "Find the biggest tank", "Start with the two outside walls, which is as wide as it gets. After that it only gets narrower.", tankFigure, [
      ["2 and 3, four steps apart: it holds 8. Which wall do you give up?", ok("The 2", "It’s the shorter, and this is the widest it’ll ever be. With anybody else it’s narrower, and still no deeper than 2."), no("The 3", "The 3 might do better with a taller partner. It’s the 2 that’s holding this one back."), no("Either", "One of them has had its best go. The other hasn’t.")],
      ["7 and 3, three steps apart: 9. Now which?", ok("The 3", "It’s the short one now. It’ll never beat 9."), no("The 7", "It’s the tallest there is. Keep it.")],
      ["7 and 6, two steps apart: 12. Which goes?", ok("The 6", "It’s the shorter one."), no("The 7", "The shorter one’s the one that’s had its best go.")],
      ["7 and 4, one step apart: 4. What now?", ok("Stop, they’re next to each other", "There’s nothing between them to try. The best was 12."), no("Start again from the other end", "Every wall you gave up was ruled out for good. There’s nothing to go back for.")],
    ], "Four looks. There are ten pairs, and you know the other six couldn’t have won."),
    check("why-left", "Why is it safe to give up the shorter wall?", ok("Any other partner’s nearer, and the water still can’t come above it", "Narrower and no deeper. So this was its best. If the two are the same height, move either: neither can do better with anybody nearer."), no("Short walls never win", "They can, if they’re far enough apart. This one’s just had its widest."), no("You’ll come back to it later", "You never do. That’s why it’s quick.")),
    { kind: "program", id: "tank-code", title: "In code", text: "The whole idea’s in the last `if`. Say out loud what it rules out.", problem: "widest-tank" }),
  part("write", "Read and write", say("“Do it in place” means with no second list. It sounds hard, and it’s nearly always this: one place **reads** everything, and another marks **where the next keeper goes**."),
    walk("write", "Zeroes to the back", writeFigure, [["Both start at the front", "Everything before “write” is finished. That’s nothing so far."], ["5 is a keeper", "Swap it with whatever’s at “write”, which is a 0. Move “write” on."], ["8 is a keeper", "The reader walked past two zeroes to get here. Swap it back to place 1."], ["2 is a keeper", "Swap it into place 2. The keepers are in order, and the zeroes ended up behind them without anyone moving them on purpose."]], { title: "Move every 0 to the back without a second list", lead: "One place reads. The other says where the next number worth keeping goes." }),
    check("never", "Could “write” ever get in front of “read”?", ok("No, it only moves when the reader finds a keeper", "So you never write over something you haven’t read yet. That’s why it’s safe."), no("Yes, if there are lots of keepers", "Then they move together, side by side."), no("Only if the list’s sorted", "The order doesn’t matter here."))),
  part("three", "Three is one and a pair", say("“Find every three that add up to 0.” Three loops would do it, and be far too slow. So **hold one still**. Now you want two that make minus that one, in a sorted list, and you know how to do that.", "The hard bit’s the repeats. They want each three once."),
    walk("three", "Hold one, close in on two", threeFigure, [["Hold −4", "You need 4 from the rest. The two biggest only make 3. Nothing works, so move on."], ["Hold −1", "−1 and 2 make 1, so all three make 0. That’s one."], ["Keep closing in", "0 and 1 work too. That’s two. Then left and right meet."], ["The next is −1 again", "It’d find the same answers. Skip any number that’s the same as the one before it."]], { title: "Find three numbers that make 0", lead: "Put them in order and hold one still. Now it’s only a pair you’re after." }),
    check("skip", "You’re holding `list[i]`. How do you skip repeats without missing [−1, −1, 2]?", ok("Skip it if it’s the same as `list[i - 1]`", "The first −1 gets its turn, with the second −1 as its partner. The second one’s skipped."), no("Skip it if it’s the same as `list[i + 1]`", "Then the first −1 is skipped, and [−1, −1, 2] is never found."), no("Take out the repeats before you start", "Then there’s only one −1, and you need two.")),
    { kind: "program", id: "three-code", title: "In code", text: "There are two places where repeats get skipped. Find them both.", problem: "three-that-cancel" }),
  part("say", "What it costs, and how to say it", depth("cost", "“What’s the complexity?”", "“O(n) time, O(1) space.” Add the sort if you did one: “O(n log n), because of the sort.”", "“Every step moves one of them one place, and they never go back. So there are at most n steps.” For three that make 0: “I do that once for each number I hold, so it’s O(n²).”", "“I’m allowed to move this one because every other pair with it is worse.” Say which pairs a move rules out. It’s the difference between knowing the trick and understanding it."),
    explain("Why does closing in from both ends never miss the best tank?", "“Each step I give up the shorter wall. It’s just had the widest partner it’ll ever have, and the water can’t come above it, so no other pair with it can beat this. I only ever throw away pairs that can’t win.”")),
], [keep("rules-out", "Only move a pointer if you can say what that move rules out.", "In a sorted list, the two ends add up to too much. What does moving the right one in rule out?", ok("Every pair with that biggest number in it", "Even with the smallest left, it’s too much."), no("Only the pair you looked at", "It’s more than that. It was with its smallest partner, and still too big."), no("Nothing, it’s a guess", "In a sorted list you know.")),
  keep("read-write", "In place: one reads, one says where the next keeper goes.", "Everything before the writing place is…", ok("Finished, and in order", "That’s the thing that stays true the whole way."), no("Still to be checked", "That’s what’s ahead of the reader."), no("A copy of the end", "Nothing’s copied.")),
  keep("three-pair", "Three things that make a total: hold one, and it’s a pair.", "What does holding one still turn “three that make 0” into?", ok("Two that make minus the one you’re holding", "And in a sorted list that’s one walk in."), no("Two that make 0", "You have to allow for the one in your hand."), no("Three separate searches", "It’s one search for each number you hold."))]);
