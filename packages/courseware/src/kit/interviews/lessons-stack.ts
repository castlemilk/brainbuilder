import type { Figure, KitLesson } from "../types";
import { check, depth, drive, explain, keep, lesson, no, ok, part, say, sort, trap } from "../algorithms/write";
import { named } from "../algorithms/run";

/* Sums written backwards. */
const tokens = ["2", "3", "+", "4", "×"];
export function pileSteps(all: readonly string[]) {
  const pile: number[] = [], steps: { read: number; pile: number[] }[] = [{ read: -1, pile: [] }];
  all.forEach((token, read) => { if (/^\d+$/.test(token)) pile.push(Number(token)); else { const right = pile.pop()!, left = pile.pop()!; pile.push(token === "+" ? left + right : token === "×" ? left * right : left - right); } steps.push({ read, pile: [...pile] }); });
  return steps;
}
const sumFigure: Figure = { kind: "rows", label: "Reading a sum, and the pile", frames: pileSteps(tokens).filter((_, i) => i >= 2).map(({ read, pile }) => ({ rows: [named("Read", tokens, (i) => (i === read ? "now" : i < read ? "gone" : "plain")), named("Pile", pile, (i) => (i === pile.length - 1 ? "good" : "plain"))] })) };

/* The biggest poster: who's waiting, and what comes off. */
const boards = [2, 4, 5, 3];
export function posterSteps(heights: readonly number[]) {
  const waiting: number[] = [], steps: { at: number; waiting: number[]; off?: { tall: number; wide: number; from: number; to: number }; best: number }[] = [];
  let best = 0;
  for (let at = 0; at <= heights.length; at += 1) {
    const height = heights[at] ?? 0;
    while (waiting.length && heights[waiting.at(-1)!] >= height) { const tall = heights[waiting.pop()!], left = waiting.at(-1) ?? -1; best = Math.max(best, tall * (at - left - 1)); steps.push({ at, waiting: [...waiting], off: { tall, wide: at - left - 1, from: left + 1, to: at - 1 }, best }); }
    if (at < heights.length) { waiting.push(at); steps.push({ at, waiting: [...waiting], best }); }
  }
  return steps;
}
const poster = posterSteps(boards);
const boardFrame = (step: (typeof poster)[number]) => ({ rows: [
  { ...named("Boards", boards, (i) => (step.off && i >= step.off.from && i <= step.off.to ? "good" : i === step.at ? "now" : step.waiting.includes(i) ? "keep" : "plain")), ...(step.off && { span: { from: step.off.from, to: step.off.to, label: `${step.off.tall} × ${step.off.wide}` } }) },
  named("Waiting", step.waiting.length ? step.waiting.map((i) => boards[i]) : ["nobody"]),
], count: { label: "Best", value: step.best } });
const posterFigure: Figure = { kind: "rows", label: "Boards, and the ones still waiting", frames: [poster[2], poster[3], poster[4], poster[5], poster.at(-1)!].map(boardFrame) };

export const stackLesson: KitLesson = lesson("waiting-on-top", "Waiting on top", "spot when the newest thing matters most, and when to keep things waiting", 11, "plates", [
  part("spot", "How you’d know", say("There are two kinds of question that want a [[stack]], and they don’t look alike.", "**The newest one comes first.** Brackets, undo, a sum inside a sum. Whatever you started last has to finish first. With brackets there are two traps: a closing one when the pile’s empty, and anything left on the pile at the end. Both mean no.", "**The nearest bigger or smaller one.** For each thing in a list, how far until something beats it? Things wait on the pile until something comes along that answers them."),
    sort("tell", "Which kind is it?", ["Newest first", "Nearest one that beats it", "Neither"], ["Is every tag in this page closed properly?", 0, "The last one opened has to be the first one closed."], ["For each day, how long until a dearer one?", 1, "Days wait until something dearer comes."], ["What’s the biggest number in the list?", 2, "Keep the best as you go. Nothing needs to wait."], ["Press undo three times", 0, "The newest change goes first."], ["How far can each person in a line see before somebody taller?", 1, "Each one waits for the first person who’s taller."], ["Who’s been waiting longest?", 2, "That’s a [[queue]]: the oldest first."])),
  part("sums", "A sum that waits", say("Some calculators want the sign last: “2 3 + 4 ×”. No brackets needed. Read along, and **keep each number until a sign wants it**. A sign always wants the two newest."),
    drive("sums", "Work out 2 3 + 4 ×", "The 2 and the 3 are on the pile. The end of the row is the top.", sumFigure, [
      ["You read a plus. What happens?", ok("Take off 3 and 2, and put back 5", "The answer goes back, because a later sign might want it."), no("Put the plus on the pile", "It’s got what it needs. Do it now."), no("Take off 5", "There isn’t a 5 yet.")],
      ["You read 4.", ok("Put it on the pile", "Nothing wants it yet."), no("Add it to the 5", "There’s no sign telling you to.")],
      ["You read ×. The first one off is the 4. Which side of the sign does it go?", ok("The right: 5 × 4", "It came second, so it goes second. For times it makes no odds. For take away it’s everything."), no("The left: 4 × 5", "It’d be the same here, but try it with a minus.")],
    ], "20, and one thing left on the pile. If there’s ever more than one, the sum didn’t make sense."),
    check("side", "The sum’s “9 3 −”. You take one off, then another. What do you work out?", ok("Second one off, take away the first: 9 − 3", "The first one off came last, so it goes on the right."), no("First one off, take away the second: 3 − 9", "That’s the usual slip."), no("Either way round", "Not with a minus.")),
    { kind: "program", id: "sums-code", title: "In code", text: "Look at the line that takes two off. It’s where most people go wrong.", problem: "backwards-sums" }),
  part("wait", "Keeping things waiting", say("Now the other kind. Boards stand side by side: 2, 4, 5, 3. What’s the biggest poster you can stick on them?", "For a poster exactly as tall as one board, you need to know **how far it can stretch before something shorter**, both ways. So let each board wait until something shorter turns up on its right."),
    drive("poster", "The biggest poster", "2, 4 and 5 are all waiting. Each is taller than the one before, so none of them has met its end.", posterFigure, [
      ["Here comes a 3. Who’s just met their right end?", ok("The 5, then the 4", "Both are taller than 3. The top one goes first: 5 tall, 1 wide."), no("Only the 5", "The 4’s taller than 3 as well."), no("All three", "The 2 can carry on. 3’s taller than it.")],
      ["Now the 4 comes off. How wide is a poster 4 tall?", ok("2, because the 5 was taller", "It reaches back to just after whoever’s now on top. That’s the 2, so it covers two boards: 8."), no("1, only its own board", "The 5 next to it was taller, so it fits on there too."), no("3", "The 2’s in the way. It’s shorter.")],
      ["What does the 3 do?", ok("It waits, on top of the 2", "Nothing shorter than 3 has come yet."), no("It comes straight off", "Only when something shorter comes.")],
      ["That’s the end. Two are still waiting. What do you do?", ok("Pretend a board of 0 comes along", "It’s shorter than everybody, so they all come off. 3 × 3 is 9, then 2 × 4 is 8."), no("Leave them", "Then you’d miss the best one. It’s 3 tall and 3 wide."), no("Start again from the right", "You’ve got everything you need.")],
    ], "9, from the 3. Every board went on once and came off once."),
    check("left", "When a board comes off, how do you know how far it reaches to the **left**?", ok("To just after whoever’s now on top", "That’s the nearest one that’s shorter. Everyone between was taller, and has already gone."), no("To the start", "Only if the pile’s empty."), no("You have to walk back and look", "The pile’s already done it for you.")),
    { kind: "program", id: "poster-code", title: "In code", text: "This one’s famous for being hard. Find the pretend board, and the line that works out how wide.", problem: "biggest-poster" }),
  part("which", "Which way up?", say("Four questions, one shape. Two things change: what makes somebody come off, and whether you care when they leave or when they arrive."),
    { kind: "figure", id: "four", figure: { kind: "table", label: "The nearest one that beats it", head: ["You want the nearest", "Take off while the top is", "So the pile goes"], rows: [["Bigger", "Smaller than the new one", "Down towards the top"], ["Smaller", "Bigger than the new one", "Up towards the top"]], frames: [{}] }, caption: "The one that takes you off is your answer on the right. Whoever you land on when you arrive is your answer on the left." },
    trap("A loop inside a loop. It must be O(n²).", "Each thing goes on once and comes off once.", "The inside loop might take off lots at once, but only things that were put on earlier. Altogether that’s 2n moves. It’s the same argument as a sliding window.")),
  part("say", "How to say it", depth("cost", "“What’s the complexity?”", "“O(n) time and O(n) space.”", "“Each board is pushed once and popped at most once, so all the loops together do at most 2n moves. The stack could hold everything if they only get taller, so it’s O(n) space.”", "“I’m keeping the stack in increasing order. That’s what tells me, when something comes off, that the new one is its first smaller on the right and the one below is its first smaller on the left.” That order has a name. It’s a **monotonic stack**."),
    explain("Explain how you’d find, for each day, how long until a warmer one.", "“I keep a stack of days that haven’t seen a warmer one yet. When a new day comes, I take off every day that’s colder than it, because this is the first warmer day they’ve met, and I note how long they waited. Then the new day waits. Each day goes on and off once, so it’s O(n) time and O(n) space.”")),
], [keep("nearest", "Nearest bigger or smaller: let things wait until something beats them.", "For each building, you want the next taller one to its right. When does a building come off the pile?", ok("When a taller one arrives", "That’s its answer."), no("When a shorter one arrives", "That tells it nothing."), no("At the end", "Only if nothing taller ever came.")),
  keep("second-off", "The first one off came last, so it goes on the right.", "8, then 2, are on the pile and you read a divide. What do you work out?", ok("8 ÷ 2", "2 comes off first, so it’s on the right."), no("2 ÷ 8", "That’s the wrong way round."), no("Nothing yet", "A sign has all it needs.")),
  keep("on-off", "On once and off once: O(n), however it looks.", "Why is a loop inside a loop still O(n) here?", ok("Nothing’s taken off that wasn’t put on, and each goes on once", "So at most n come off in the whole run."), no("The inside loop only runs once", "It might run many times for one, and not at all for others."), no("It isn’t", "Count all the ones that come off, altogether."))]);
