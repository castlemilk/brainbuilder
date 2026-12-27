import type { Cell, Figure, GridFrame, KitLesson, Mark, NetFrame, NetLink, NetNode, RowsFrame } from "../types";
import { list } from "./plant";
import { beside, js, line, named, n } from "./run";
import { check, drive, explain, keep, last, lesson, no, ok, order, part, say, sort, trap, walk } from "./write";

/* ---------- The same question again ---------- */
type Ask = { id: string; k: number; from?: string; depth: number; at: number; known: boolean };
/** Every question asked on the way to stair `k`, in the order it's asked. With a notebook, a repeat is answered on the spot. */
export function asking(k: number, notebook: boolean) {
  const asks: Ask[] = [], known = new Set<number>(); let edge = 0;
  const go = (k: number, id: string, depth: number, from?: string): number => {
    const one: Ask = { id, k, from, depth, at: 0, known: notebook && known.has(k) }; asks.push(one);
    if (k < 2 || one.known) { one.at = edge++; return one.at; }
    const left = go(k - 1, `${id}a`, depth + 1, id), right = go(k - 2, `${id}b`, depth + 1, id);
    known.add(k); one.at = (left + right) / 2; return one.at;
  };
  go(k, "q", 0); return { asks, wide: edge };
}
/** How many questions there'd be, without drawing any. */
export const howMany = (k: number): number => { let a = 1, b = 1; for (let i = 2; i <= k; i += 1) [a, b] = [b, a + b + 1]; return k < 1 ? 1 : b; };
export const ways = (k: number) => { const out = [1, 1]; for (let i = 2; i <= k; i += 1) out.push(out[i - 1] + out[i - 2]); return out.slice(0, k + 1); };
function askTree(k: number, notebook: boolean, { upTo = Infinity, mark, kept }: { upTo?: number; mark?: (one: Ask) => Mark | undefined; kept?: NetFrame["kept"] } = {}): NetFrame {
  const { asks, wide } = asking(k, notebook), shown = asks.slice(0, upTo), deep = Math.max(...asks.map((one) => one.depth)), nodes: NetNode[] = [], links: NetLink[] = [];
  shown.forEach((one, i) => { nodes.push({ id: one.id, text: String(one.k), x: 4 + (92 * (one.at + 0.5)) / wide, y: 10 + (78 * one.depth) / deep, mark: mark?.(one) ?? (i === shown.length - 1 && upTo < asks.length ? "now" : one.known ? "good" : "plain") }); if (one.from) links.push({ from: one.from, to: one.id }); });
  return { nodes, links, ...(kept && { kept }) };
}
const askFig = (frames: readonly NetFrame[], tall = 0.5): Figure => ({ kind: "net", label: "Questions, and the smaller questions they ask", tall, frames });
const again = lesson("recursion-to-memo", "Haven’t I done this one?", "spot when you’re working out the same thing again, and stop", 6, "apprentice-looking", [
  part("stairs", "Up the stairs", say("You’re climbing five stairs. Each step you take goes up one stair or two. How many different ways are there to get to the top?", "Think about your **last** step. You came from stair 4 or from stair 3. So the ways to 5 are the ways to 4 plus the ways to 3. And each of those is the same question, only smaller."),
    walk("grow", "Ask, and ask, and ask", askFig([askTree(5, false, { upTo: 1 }), askTree(5, false, { upTo: 5 }), askTree(5, false, { mark: (one) => (one.k === 3 ? "now" : "plain") }), askTree(5, false, { mark: (one) => (one.k === 2 ? "now" : "plain") })]), [["How many ways to 5?", "Ask about 4 and 3."], ["Down the left", "4 asks 3, 3 asks 2, 2 asks 1. There’s one way to get to stair 1: just step."], ["Look for the 3s", "Two of them. The second one does **all** of that work again, and gets the same answer."], ["Now the 2s", "Three times. And this is only five stairs."]], { title: "You keep asking the same question", lead: "You climb one stair or two at a time. The ways to stair 5 are the ways to 4 plus the ways to 3, and so on down." })),
  part("write", "Write it down", say("So keep a notebook. Before you work anything out, look in it. When you’ve got an answer, write it in. That’s [[memoization]]."),
    drive("note", "With a notebook", "You’re finding the ways to stair 5. The notebook starts empty.", askFig([askTree(5, true, { upTo: 6, kept: [list("notebook", [])] }), askTree(5, true, { upTo: 7, kept: [list("notebook", ["2: 2 ways"])] }), askTree(5, true, { upTo: 8, kept: [list("notebook", ["2: 2 ways", "3: 3 ways"])] }), askTree(5, true, { kept: [list("notebook", ["2: 2 ways", "3: 3 ways", "4: 5 ways"])] }), askTree(5, true, { kept: [list("notebook", ["2: 2 ways", "3: 3 ways", "4: 5 ways", "5: 8 ways"])] })]), [
      ["Stair 1 has one way, and stair 0 has one way: stay put. What about stair 2?", ok("2 ways. Write it down", "Two small steps, or one big one."), no("1 way", "There are two ways: 1 and 1, or 2."), no("2 ways, and carry on", "You’re going to want that again. Write it down.")],
      ["Now 3 needs the ways to 2 and to 1.", ok("2 and 1 is 3. Write it down", "And 2 and 1 were both already done."), no("Work out 2 again", "It’s in the notebook.")],
      ["4 needs 3 and 2. How much work is that?", ok("None, they’re both written down", "3 and 2 is 5."), no("The whole branch under 2", "That’s what we’re getting out of.")],
      ["Last one: 5 needs 4 and 3.", ok("5 and 3 is 8", "Eight ways up."), no("Go down through 3 again", "Look in the notebook.")]], "Every question was worked out once. Everything else was a look in the notebook."),
    { kind: "model", id: "count", feed: { title: "One notebook, a million fewer questions", lead: "You climb one or two stairs at a time, and you want to know how many ways there are to the top. The answer uses two smaller answers." }, title: "How bad does it get?", text: "Questions asked, without a notebook and with one.", knobs: [{ id: "k", label: "Stairs", min: 5, max: 30, step: 5, start: 5 }], figure: ({ k }) => ({ kind: "bars", label: "Questions asked", max: howMany(k), frames: [{ bars: [{ label: "No notebook", value: howMany(k), shown: n(howMany(k)), mark: "bad" }, { label: "Notebook", value: 2 * k - 1, shown: n(2 * k - 1), mark: "good" }] }] }), says: ({ k }) => `${k} stairs: ${n(howMany(k))} questions without, ${2 * k - 1} with.`, goal: { text: "Get past a million questions.", met: ({ k }) => howMany(k) > 1e6, done: "Same stairs, same answer. The notebook turns it into 59." } }),
  part("key", "What to write it under", say("You find things in the notebook by a **label**. For stairs it’s the stair number. The label has to say everything that could change the answer, and nothing else."),
    sort("enough", "Is the label enough?", ["Enough", "Not enough", "Too much"], ["Ways to stair n, labelled with n", 0, "Nothing else changes it."], ["Cheapest trip, labelled with the town. But you’ve also got some money left", 1, "The same town with £5 and with £50 are different questions."], ["Ways to stair n, labelled with n and the time", 2, "It’d never find a match, so it’d never save you anything."], ["Best score from this square, labelled with the row and the column", 0, "As long as how you got there doesn’t matter."]),
    trap("A notebook makes any recursion quick.", "Only if the questions repeat.", "Sorting splits a list into halves, and no two halves are the same. There’d be nothing to look up."),
    explain("How do you know a notebook will help?", "Draw the first few questions. If the same one turns up twice, it’ll help.")),
], keep("notebook", "Same question, same answer. Write it down the first time.", "Two calls have the same label, but they should get different answers. What’s wrong?", ok("The label’s missing something", "Whatever makes them different has to be in it."), no("The notebook’s too small", "It’d still mix them up."), no("Nothing, take either", "One of them would be wrong.")),
  last("What has to be in the label for an answer you write down?", ok("Everything that could change the answer", "Then two that match really are the same [[subproblem]]."), no("Only the name of the function", "Then every question would get the first answer."), no("The answer", "You don’t know it yet. That’s why you’re looking.")));

const fibCode = `function ways(stair, notebook = new Map()) {
  if (stair < 2) return 1;
  if (notebook.has(stair)) return notebook.get(stair);
  const answer = ways(stair - 1, notebook) + ways(stair - 2, notebook);
  notebook.set(stair, answer);
  return answer;
}`;
const upCode = `function ways(stairs) {
  const found = [1, 1];
  for (let i = 2; i <= stairs; i += 1) {
    found[i] = found[i - 1] + found[i - 2];
  }
  return found[stairs];
}`;
const stairRow = (k: number, size = 6) => line(Array.from({ length: size + 1 }, (_, i) => (i <= k ? ways(size)[i] : "")), (i) => (i === k ? "now" : i === k - 1 || i === k - 2 ? (k > 1 ? "keep" : "plain") : i < k ? "good" : "plain"), { under: (i) => String(i) });
const notebooks = lesson("dp-fib", "From the top, or from the bottom", "write it with a notebook, then without any recursion", 6, "apprentice-reading", [
  part("top", "Three lines more", walk("top", "Ask from the top", js("Ways up the stairs", fibCode, [2], [3], [4], [5, 6]), [["Small enough to know", "One way to stair 0 or stair 1. It’s the [[base-case|base case]]."], ["Is it in the notebook?", "Then you’re done."], ["If not, work it out", "It hands the **same** notebook down, so everybody shares it."], ["Write it in", "Before you give the answer back."]], { title: "Add a notebook to a function", lead: "How many ways are there up some stairs, one or two at a time? The function asks itself about smaller stairs." }),
    trap("Make a new notebook inside the function.", "Then it’s always empty.", "Each call would get its own and never see anybody else’s. Hand the same one down, or keep it outside."),
    check("slow", "Without the notebook, 30 stairs is over two and a half million questions. With it?", ok("About 60", "Each stair’s worked out once, and looked up once or so more."), no("About a million", "Every repeat’s gone, and they were nearly all repeats."), no("About 5", "Every stair up to 30 has to be done once."))),
  part("bottom", "Or start small", say("You know which answers you’ll need: 0, 1, 2, 3 and so on up. So why ask from the top? Start at the bottom and fill them in. Now there’s no recursion at all. Either way, it’s called [[dynamic-programming|dynamic programming]]."),
    walk("up", "Fill it in", beside("The code and the answers", js("Filling it in", upCode, [2], [4], [4], [4], [6]), { kind: "cells", label: "Ways to each stair", frames: [stairRow(1), stairRow(2), stairRow(3), stairRow(4), stairRow(6)] }), [["Two you know", "One way each."], ["Add the two before it", "1 and 1 is 2."], ["Same again", "2 and 1 is 3."], ["And again", "3 and 2 is 5."], ["The last one’s your answer", "13 ways up six stairs."]]),
    { kind: "model", id: "climb", title: "Climb higher", text: "Each one’s the two before it, added up.", knobs: [{ id: "k", label: "Fill in up to stair", min: 1, max: 10, step: 1, start: 2 }], figure: ({ k }) => ({ kind: "cells", label: "Ways to each stair", frames: [stairRow(k, 10)] }), says: ({ k }) => (k < 2 ? "One way to stair 1." : `${ways(k)[k - 1]} and ${ways(k)[k - 2]} make ${ways(k)[k]}.`), goal: { text: "Find the first stair with more than 50 ways.", met: ({ k }) => k === 9, done: "55. The next one’s 89. These are the Fibonacci numbers, and they turn up in all sorts of places." } }),
  part("which", "Which way round?", sort("way", "From the top or from the bottom?", ["From the top", "From the bottom"], ["You only need a few of the answers, and you don’t know which", 0, "It only works out what gets asked for."], ["There are 100,000 stairs", 1, "From the top, it’d call itself 100,000 deep and fall over."], ["You need every answer anyway", 1, "A plain loop’s the simplest."], ["You’ve already got it working as recursion", 0, "Add the notebook and you’re done."]),
    explain("What’s the same both ways?", "Each answer’s worked out once, from smaller ones that are done. It’s only the order that’s different.")),
], keep("top-bottom", "From the top, look it up first. From the bottom, fill it in smallest first.", "You’re filling answers in from the bottom. What has to be true before you do number 7?", ok("Whatever 7 needs is already filled in", "For stairs that’s 6 and 5."), no("You’ve got a notebook with a label for 7", "That’s for later, once you know it."), no("You’ve worked out 8", "8 needs 7, not the other way round.")),
  last("What does writing answers down do to how long this takes?", ok("From doubling every couple of stairs to one bit of work a stair", "Each one’s done once."), no("It halves it", "It’s far better than that."), no("Nothing, you still need every answer", "You need each of them **once**.")));

/* ---------- Say it in a sentence ---------- */
const tolls = [0, 3, 2, 6, 1, 4];
/** Cheapest way to each gate, one or two at a time, paying at each gate you stop at. */
export const cheapest = (prices: readonly number[]) => prices.reduce<number[]>((best, price, i) => [...best, i === 0 ? 0 : price + Math.min(best[i - 1], best[i - 2] ?? Infinity)], []);
const cheap = cheapest(tolls);
const gates = (k: number, asked = false): RowsFrame => ({ rows: [named("To stop here", tolls, (i) => (i === k ? "now" : "plain"), { under: (i) => String(i) }), named("Cheapest to get here", tolls.map((_, i) => (i < k || (i === k && !asked) ? cheap[i] : "")), (i) => (i === k ? "now" : i < k && i >= k - 2 ? "keep" : i < k ? "good" : "plain"))] });
const sentence = lesson("technique-dp-state-design", "Say it in a sentence first", "work out what to write down before you write any code", 7, "markers", [
  part("say", "What does the box mean?", say("The hard part of [[dynamic-programming|dynamic programming]] is never the code. It’s deciding what each box **means**. So start with a sentence, and make it finish: “Box i holds…”", "A road has gates. You can go one gate or two at a time, and each gate you stop at costs something. What’s the cheapest way to the end?"),
    check("means", "Which sentence would help?", ok("Box i holds the cheapest way to get to gate i", "You can check it, you can fill it in, and the last box is your answer."), no("Box i holds the cost", "Of what? The gate? The trip? You’d be guessing."), no("Box i holds the best route", "Best how, and to where? Say exactly.")),
    order("steps", "Put the plan in order.", ["Say what box i holds", "Ask what the last move could’ve been", "Write box i using smaller boxes", "Fill in the ones with nothing smaller", "Fill in the rest, smallest first", "Only then think about using less space"], "Each one’s easy if you’ve done the one before.")),
  part("last", "Ask about the last move", say("You’re at gate i. You came from gate i − 1 or gate i − 2. Whichever was cheaper to get to, plus what this gate costs. That’s it."),
    drive("fill", "Fill it in", "Gates cost 3, 2, 6, 1 and 4. You start at gate 0, and that’s free.", { kind: "rows", label: "What each gate costs, and the cheapest way to it", frames: [gates(1, true), gates(2, true), gates(3, true), gates(4, true), gates(5, true), gates(5)] }, [
      ["Gate 1 costs 3. You can only come from gate 0.", ok("3", "0 and 3."), no("0", "You have to pay at gate 1.")],
      ["Gate 2 costs 2. You could come from gate 1, or straight from 0.", ok("2", "Straight from the start: 0 and 2."), no("5", "That’s if you stop at gate 1. You don’t have to.")],
      ["Gate 3 costs 6. Gate 1’s at 3 and gate 2’s at 2.", ok("8", "The cheaper one’s 2, and 6 more."), no("9", "That’s from gate 1."), no("6", "You’ve got to get there from somewhere.")],
      ["Gate 4 costs 1. Gate 2’s at 2 and gate 3’s at 8.", ok("3", "Jump over gate 3."), no("9", "That goes through the dear one.")],
      ["The last one costs 4. Gate 3’s at 8 and gate 4’s at 3.", ok("7", "0, 2, 4, 5. It costs 2 and 1 and 4."), no("12", "That’s from gate 3.")]], "The dear gate got skipped without anybody planning it.")),
  part("start", "The first box", say("The first box is where people slip. Go back to your sentence and read it out with 0 in it."),
    sort("zero", "What goes in box 0?", ["0", "1", "Nothing you could use"], ["The cheapest way to gate 0, where you already are", 0, "It costs nothing to stay put."], ["How many ways there are to be at the start", 1, "One way: do nothing. If you put 0, everything after it would be 0 too."], ["The fewest coins that make 0p", 0, "No coins."], ["The dearest thing you’ve bought, before you’ve bought anything", 2, "There isn’t one. Say so, or start from the first thing you buy."]),
    sort("join", "And how do you put the smaller ones together?", ["Add them", "Take the best", "Is any of them yes?"], ["How many ways?", 0, "Every way in gives you different ways."], ["What’s the cheapest?", 1, "You only need one, so take the smallest."], ["Can it be done at all?", 2, "One yes is enough."], ["What’s the most you could earn?", 1, "The biggest this time."]),
    { kind: "model", id: "gate", title: "Change a gate", text: "Gate 4 costs 1. What if it didn’t?", knobs: [{ id: "c", label: "Gate 4 costs", min: 0, max: 9, step: 1, start: 1 }], figure: ({ c }) => { const now = tolls.map((v, i) => (i === 4 ? c : v)), best = cheapest(now); return { kind: "rows", label: "What each gate costs, and the cheapest way to it", frames: [{ rows: [named("To stop here", now, (i) => (i === 4 ? "now" : "plain"), { under: (i) => String(i) }), named("Cheapest to get here", best, (i) => (i === 5 ? "good" : "plain"))] }] }; }, says: ({ c }) => { const now = tolls.map((v, i) => (i === 4 ? c : v)), best = cheapest(now); return `${best[5]} to the end, coming from gate ${best[4] <= best[3] ? 4 : 3}.`; }, goal: { text: "Make gate 3 the better way in.", met: ({ c }) => { const best = cheapest(tolls.map((v, i) => (i === 4 ? c : v))); return best[3] < best[4]; }, done: "Nobody told it to go another way. Each box only asks which of the two before it was cheaper." } },
    trap("I’ll write the loops and see what the boxes turn out to mean.", "Then every fix is a guess.", "If you can’t say what box 3 holds, you can’t tell whether it’s wrong."),
    explain("When do two different routes count as the same [[subproblem]]?", "When everything from here on is the same. It doesn’t matter how you got to gate 3, only that you’re there and what it cost.")),
], keep("box-means", "Say what a box holds. Ask what the last move was. Then fill it in.", "Box i holds “how many ways to pay i pence”. What’s box 0?", ok("1", "One way: hand over nothing."), no("0", "Then nothing would ever add up to more than 0."), no("Leave it out", "Box 1 needs it.")),
  last("Box i holds the least you have to pay to get to gate i, and you start at gate 0. What’s in box 0?", ok("0", "You’re already there, and it’s cost you nothing."), no("Infinity, because you haven’t moved", "Infinity means you can’t get there. You’re standing on it."), no("1, because there’s one way", "That’d be right if you were counting ways.")));

/* ---------- Only the last few ---------- */
/** The best stretch ending at each place, and the best anywhere so far. */
export function runs(values: readonly number[]) { let here = 0, best = -Infinity, from = 0; const out: { here: number; best: number; from: number; fresh: boolean; bestAt: [number, number] }[] = []; let bestAt: [number, number] = [0, 0]; values.forEach((v, i) => { const fresh = i === 0 || here < 0 || here + v < v; if (fresh) from = i; here = fresh ? v : here + v; if (here > best) { best = here; bestAt = [from, i]; } out.push({ here, best, from, fresh, bestAt }); }); return out; }
const moods = [-4, 3, -1, 5, -8, 2], moodRuns = runs(moods), minus = (v: number) => String(v).replace("-", "−");
const mood = (k: number, asked = false): RowsFrame => { const now = moodRuns[k]; return { rows: [{ ...named("Each day", moods, (i) => (i === k ? "now" : !asked && i >= now.from && i < k ? "keep" : "plain")), ...(!asked && { span: { from: now.from, to: k, label: "ending here" } }) }, named("Ending here", moods.map((_, i) => (i < k || (i === k && !asked) ? moodRuns[i].here : "")), (i) => (i === k ? "now" : "plain"))], count: { label: "best so far", value: minus(asked ? moodRuns[k - 1].best : now.best) } }; };
const kadane = `function bestStretch(days) {
  if (days.length === 0) return 0;
  let here = days[0], best = days[0];
  for (let i = 1; i < days.length; i += 1) {
    here = Math.max(days[i], here + days[i]);
    best = Math.max(best, here);
  }
  return best;
}`;
const lastFew = lesson("technique-rolling-sequence-dp", "Keep only what you’ll need", "find the best stretch of days, remembering two numbers", 7, "first-broken", [
  part("two", "Throw the rest away", say("Going up the stairs, each answer needed the **two** before it. You wrote all of them down and never looked at the old ones again. So keep two numbers, and shuffle them along."),
    walk("pair", "Two numbers, up six stairs", { kind: "cells", label: "The two numbers you keep", frames: [0, 1, 2, 5].map((k) => { const all = ways(7); return line([all[k], all[k + 1]], (i) => (i ? "now" : "keep"), { under: (i) => (i ? `stair ${k + 1}` : `stair ${k}`) }); }) }, [["Stair 0 and stair 1", "One way each."], ["Move along one", "The new one’s both of them added up. The old second one slides over."], ["And again", "Do both at the same time. If you overwrite one first, you’ve lost it."], ["Stair 5 and stair 6", "8 and 13. A million stairs would still be two numbers."]], { title: "You only need the last two", lead: "The ways up to each stair are the ways to the two stairs below it, added up." })),
  part("stretch", "The best few days in a row", say("A shop makes or loses money each day: −4, 3, −1, 5, −8, 2. Which run of days in a row was best? It’s [[dynamic-programming|dynamic programming]] again, so start with what a box means.", "Box i: **the best run that ends on day i.** Either it carries on from yesterday’s best run, or it starts fresh today."),
    drive("best", "Carry on, or start again?", "Day 0 lost 4. A run that ends there is worth −4.", { kind: "rows", label: "Six days, and the best run ending on each", frames: [mood(1, true), mood(2, true), mood(3, true), mood(4, true), mood(5, true), mood(5)] }, [
      ["Day 1 made 3. Yesterday’s run was at −4.", ok("Start again. 3", "Dragging a −4 along only hurts."), no("Carry on. −1", "3 on its own beats that.")],
      ["Day 2 lost 1. The run’s at 3.", ok("Carry on. 2", "2 beats starting with −1."), no("Start again. −1", "You’d be throwing away 3.")],
      ["Day 3 made 5.", ok("Carry on. 7", "That’s the best so far."), no("Start again. 5", "2 more for free is worth having.")],
      ["Day 4 lost 8.", ok("Carry on. −1", "It’s the better of two bad ones. And 7’s still your best."), no("Start again. −8", "−1 beats −8."), no("Stop here", "There might be a brilliant day coming.")],
      ["Day 5 made 2. The run’s at −1.", ok("Start again. 2", "2 beats 1. And the best is still 7."), no("Carry on. 1", "Drop the −1.")]], "Days 1 to 3, worth 7. Two numbers, one look at each day."),
    trap("The answer’s the last box.", "The best run might’ve ended ages ago.", "The last box says 2. The answer’s 7. So you need two numbers: the best ending **here**, and the best ending **anywhere**.")),
  part("code", "In code", walk("code", "Two numbers", js("The best few days in a row", kadane, [2], [3], [5], [6]), [["No days at all", "Decide what that means. Here it’s 0."], ["Start from the first day", "Both of them. Not from 0."], ["Start again, or carry on", "Whichever’s bigger."], ["Is that a new best?", "If not, keep the old one."]]),
    { kind: "model", id: "bad", feed: { title: "Carry on, or start again?", lead: "A shop makes or loses money each day. You want the best run of days in a row." }, title: "How bad would that bad day have to be?", text: "3, −1, 5, a bad day, then 6.", knobs: [{ id: "b", label: "The bad day", min: -12, max: 0, step: 1, start: -12, show: minus }], figure: ({ b }) => { const days = [3, -1, 5, b, 6], end = runs(days).at(-1)!; return { kind: "rows", label: "Five days, and the best run ending on each", frames: [{ rows: [{ ...named("Each day", days, (i) => (i >= end.bestAt[0] && i <= end.bestAt[1] ? "good" : "plain")), span: { from: end.bestAt[0], to: end.bestAt[1], label: "best" } }, named("Ending here", runs(days).map((one) => one.here))] }] }; }, says: ({ b }) => { const days = [3, -1, 5, b, 6], end = runs(days).at(-1)!; return `Best is ${end.best}${end.bestAt[1] === 4 && end.bestAt[0] === 0 ? ", and it’s worth getting through the bad day" : ", before the bad day"}.`; }, goal: { text: "Make it worth getting through the bad day.", met: ({ b }) => runs([3, -1, 5, b, 6]).at(-1)!.bestAt.join() === "0,4", done: "You had 7 coming in. Lose less than you’ve got, get back more than you lost, and it’s worth it." } },
    check("minus", "Every day lost money: −5, −2. What’s the best run?", ok("−2, the less bad day", "You have to pick at least one day. That’s why it starts from the first day and not from 0."), no("0, pick no days", "The question asked for a run, and nothing isn’t one. Starting from 0 gives you this by accident."), no("−7", "One day on its own is better.")),
    explain("What did you give up by keeping only two numbers?", "Which days they were. If you want that, remember where each run started as well.")),
], keep("here-anywhere", "Keep the best ending here, and the best ending anywhere.", "Your run’s at −3. Today made 4. What’s the best run ending today?", ok("4, start again", "−3 only drags it down."), no("1, carry on", "4 on its own is more."), no("−3", "That’s yesterday’s.")),
  last("You’ve seen 4 and then −7. The best ending here is −3, and the best anywhere is 4. Next comes a 2. What are they now?", ok("2, and 4", "Start again at 2. The 4 from before is still the best. That’s all [[dynamic-programming|dynamic programming]] needs to remember here."), no("−1, and 4", "2 on its own beats −1."), no("2, and 2", "The 4 still happened.")));

/* ---------- Boxes in rows and columns ---------- */
type Look = { row?: number; col?: number; from?: readonly (readonly [number, number])[]; good?: readonly (readonly [number, number])[]; upTo?: number; blank?: boolean };
/** Answers filled in a row at a time, up to one box, with the boxes it came from. */
function gridTable(values: readonly (readonly (number | string)[])[], names: readonly string[], head: readonly string[], { row = Infinity, col = Infinity, from = [], good = [] }: Look = {}): GridFrame {
  const has = (some: readonly (readonly [number, number])[], r: number, c: number) => some.some(([a, b]) => a === r && b === c);
  return { head, rows: values.map((cells, r) => ({ name: names[r], cells: cells.map((value, c): Cell => { const done = r < row || (r === row && c <= col); return { text: done ? String(value) : "", mark: r === row && c === col ? "now" : has(from, r, c) ? "keep" : has(good, r, c) ? "good" : "plain" }; }) })) };
}
const gridFig = (label: string, frames: readonly GridFrame[]): Figure => ({ kind: "grid", label, frames });
/** Ways to each square, going only right or down. A wall has none. */
export function mapWays(walls: readonly string[], rows: number, cols: number) { const out: number[][] = []; for (let r = 0; r < rows; r += 1) { out.push([]); for (let c = 0; c < cols; c += 1) out[r].push(walls.includes(`${r},${c}`) ? 0 : r === 0 && c === 0 ? 1 : (out[r - 1]?.[c] ?? 0) + (out[r][c - 1] ?? 0)); } return out; }
const nums = (k: number) => Array.from({ length: k }, (_, i) => String(i)), rowsOf = (k: number) => nums(k).map((i) => `Row ${i}`);
const town = (walls: readonly string[], look: Look = {}, rows = 3, cols = 4) => { const one = gridTable(mapWays(walls, rows, cols), rowsOf(rows), nums(cols), look); return { ...one, rows: one.rows.map((row, r) => ({ ...row, cells: row.cells.map((cell, c) => (walls.includes(`${r},${c}`) ? { text: cell.text === "" ? "" : "0", mark: (r === look.row && c === look.col ? "now" : "bad") as Mark } : cell)) })) }; };
const blocksFig = (frames: readonly GridFrame[]): Figure => gridFig("Street corners, and the ways to each", frames);
const fillOrder = lesson("dp-table-fill", "What’s ready to fill in?", "fill in a table in an order that always works", 5, "street", [
  part("streets", "Down and right", say("You’re walking across town, and you only ever go **right** or **down**. How many ways are there to each corner? You get to a corner from the one above or the one on the left. So add those two."),
    drive("fill", "Fill in the corners", "Along the top there’s one way to each: keep going right. The same down the side.", blocksFig([town([], { row: 0, col: 3 }), town([], { row: 1, col: 1, from: [[0, 1], [1, 0]] }), town([], { row: 1, col: 2, from: [[0, 2], [1, 1]] }), town([], { row: 2, col: 3, from: [[1, 3], [2, 2]] })]), [
      ["Row 1, column 0 is 1. What’s next to it, at row 1, column 1?", ok("2", "1 from above and 1 from the left."), no("1", "There are two ways in."), no("4", "Only the two next to it count.")],
      ["Row 1, column 2: 1 above, 2 on the left.", ok("3", "Every way to those two, and then one more step."), no("2", "You’ve got to count the one from above too.")],
      ["The last corner. 4 above, 6 on the left.", ok("10", "Ten ways across town."), no("24", "Add them. You come from one **or** the other.")]], "No corner needed anything that wasn’t filled in already.")),
  part("order", "Any order that’s ready", say("A box is ready when everything it needs is done. Here that’s above and left. So a row at a time works. So does a column at a time. Bottom to top doesn’t."),
    { kind: "model", id: "ready", feed: { title: "Which boxes could you fill in next?", lead: "Each box in a table needs the one above it and the one on its left. Some are ready to fill in, and some aren’t yet." }, title: "Which ones are ready?", text: "You’ve filled in some boxes. The yellow ones could go next.", knobs: [{ id: "k", label: "Filled in", min: 0, max: 12, step: 1, start: 0 }, { id: "w", label: "Going", min: 0, max: 1, step: 1, start: 0, show: (w) => (w ? "down each column" : "along each row") }], figure: ({ k, w }) => { const all = mapWays([], 3, 4), done = (r: number, c: number) => r < 0 || c < 0 || (w ? c * 3 + r : r * 4 + c) < k; return blocksFig([{ head: nums(4), rows: all.map((row, r) => ({ name: `Row ${r}`, cells: row.map((v, c) => ({ text: done(r, c) ? String(v) : "", mark: (done(r, c) ? "good" : done(r - 1, c) && done(r, c - 1) ? "now" : "plain") as Mark })) })) }]); }, says: ({ k, w }) => { const done = (r: number, c: number) => r < 0 || c < 0 || (w ? c * 3 + r : r * 4 + c) < k; let ready = 0; for (let r = 0; r < 3; r += 1) for (let c = 0; c < 4; c += 1) if (!done(r, c) && done(r - 1, c) && done(r, c - 1)) ready += 1; return k === 12 ? "All done." : `${ready} ${ready === 1 ? "box is" : "boxes are"} ready.`; }, goal: { text: "Get two boxes ready at once.", met: ({ k, w }) => { const done = (r: number, c: number) => r < 0 || c < 0 || (w ? c * 3 + r : r * 4 + c) < k; let ready = 0; for (let r = 0; r < 3; r += 1) for (let c = 0; c < 4; c += 1) if (!done(r, c) && done(r - 1, c) && done(r, c - 1)) ready += 1; return ready >= 2; }, done: "Either could go next. There isn’t one right order, only orders where everything’s ready." } },
    sort("way", "Each box needs these. Which way would you fill it in?", ["Top row first, left to right", "Bottom row first", "It can’t be done"], ["Above, and left", 0, "Both are done by the time you get there."], ["Below, and left", 1, "Start where there’s nothing below."], ["Above, and above-left", 0, "Everything it needs is in the row before."], ["The box on its left, and that one needs this one", 2, "They’re waiting for each other. The sentence for what a box means has to change."])),
  part("check", "Too soon", trap("If it’s in the wrong order, you’ll get an error.", "You’ll get a wrong number.", "An empty box usually starts at 0. Use it too soon and it adds 0, quite happily, and nothing complains."),
    check("early", "Your answers come out too small. The rule’s right. What would you look at?", ok("Whether something’s used before it’s filled in", "It’d count as 0 and make everything after it too small."), no("Whether the table’s too big", "Spare boxes don’t change the ones you use."), no("Whether you should’ve used recursion", "That gives the same answers. It just finds a good order by itself.")),
    explain("Why does asking from the top never have this trouble?", "If it needs something, it goes and gets it first. The order sorts itself out. That’s the nice thing about [[memoization]].")),
], keep("ready", "A box is ready when everything it needs is filled in.", "Each box needs the one on its **right**. Which way do you go along the row?", ok("Right to left", "So the one on the right’s always done."), no("Left to right", "You’d be reading empty boxes."), no("Either", "One of them reads boxes that aren’t filled in.")),
  last("When can you fill in a box?", ok("When everything it uses has been filled in", "That’s the only rule there is."), no("When you get to it, going left to right", "That works if it only needs what’s above and left."), no("Any time", "It’d use boxes with nothing in them yet.")));

const routeCode = `function routes(town) {
  if (town.length === 0 || town[0].length === 0) return 0;
  const ways = Array(town[0].length).fill(0);
  ways[0] = 1;
  for (const row of town) {
    for (let c = 0; c < row.length; c += 1) {
      if (row[c] === 1) ways[c] = 0;
      else if (c > 0) ways[c] += ways[c - 1];
    }
  }
  return ways[ways.length - 1];
}`;
const oneRow = (values: readonly (number | string)[], at: number) => line(values, (i) => (i === at ? "now" : i < at ? "good" : "keep"), { under: (i) => (i < at ? "this row" : i === at ? "" : "row above") });
const roadworks = lesson("technique-grid-counting-dp", "A road that’s closed", "count routes round a wall, keeping only one row", 6, "street", [
  part("wall", "Nobody gets through", say("One corner’s closed. How many ways are there to it? **None.** So put 0 there and carry on as before. You don’t have to find the routes that went through it and take them away. They never get counted."),
    walk("closed", "The middle’s closed", blocksFig([town(["1,1"], { row: 0, col: 2 }, 3, 3), town(["1,1"], { row: 1, col: 1 }, 3, 3), town(["1,1"], { row: 1, col: 2, from: [[0, 2], [1, 1]] }, 3, 3), town(["1,1"], { row: 2, col: 2, from: [[1, 2], [2, 1]] }, 3, 3)]), [["The top row’s fine", "One way to each."], ["Closed", "0, even though there’s a way to the corner above it **and** to the one on the left."], ["The next one along", "1 from above and 0 from the left. Only the way round the outside."], ["The far corner", "1 and 1. Two ways: over the top, or round the bottom."]], { title: "A closed road, and the ways round it", lead: "You only walk right or down. Each corner’s number is how many ways there are to get to it." }),
    { kind: "model", id: "wall", title: "Close a different corner", text: "Four across, three down. Where does it hurt most?", knobs: [{ id: "r", label: "Row", min: 0, max: 2, step: 1, start: 0 }, { id: "c", label: "Column", min: 0, max: 3, step: 1, start: 3 }], figure: ({ r, c }) => blocksFig([town([`${r},${c}`])]), says: ({ r, c }) => { const left = mapWays([`${r},${c}`], 3, 4)[2][3]; return left ? `${left} of the 10 ways are left.` : "No way through at all."; }, goal: { text: "Close one that isn’t the start or the end, and leave the fewest ways.", met: ({ r, c }) => { const left = mapWays([`${r},${c}`], 3, 4)[2][3]; return left === 4; }, done: "Six of the ten ways went through there." } }),
  part("row", "One row’s enough", say("Each corner only looks at the one above and the one on the left. So you don’t need the whole table. Keep **one row**, and write over it as you go along."),
    drive("over", "Write over it", "You’re starting row 1. What’s in front of you is still row 0: 1, 1, 1. The middle’s closed.", { kind: "cells", label: "One row, being written over", frames: [oneRow([1, 1, 1], 0), oneRow([1, 1, 1], 1), oneRow([1, 0, 1], 2), line([1, 0, 1], () => "good", { under: () => "this row" })] }, [
      ["Column 0. There’s nothing on its left.", ok("Leave it. The 1 from above is right", "No left means nothing to add."), no("Make it 0", "You can still come straight down."), no("Make it 2", "There’s only one way in.")],
      ["Column 1 is closed. It says 1, left over from the row above.", ok("Make it 0", "You have to **rub it out**. Skipping it leaves the old 1 there."), no("Skip it", "Then the 1 stays, and people walk through the wall.")],
      ["Column 2 says 1, from above. The left one’s 0 now.", ok("Leave it at 1", "1 and 0."), no("Make it 2", "That’d be using the old 1.")]], "What you haven’t got to is still the row above. What you’ve passed is this row. Exactly the two you need."),
    check("dir", "What if you went right to left?", ok("The one on the left would still be from the row above", "You’d be adding the wrong number. Left to right makes sure it’s this row’s."), no("It’d be the same", "The left one wouldn’t have been done yet."), no("It’d be quicker", "The same number of steps, and a wrong answer."))),
  part("code", "In code", walk("code", "One row, over and over", js("Counting routes", routeCode, [2], [3, 4], [7], [8], [11]), [["No town", "No ways."], ["Before the first row", "All 0, and a 1 to get you started."], ["Closed?", "Rub it out. This works for the starting corner too."], ["Open?", "It already has the number from above. Add the left."], ["The last one", "That’s the far corner."]]),
    trap("1 always means you can walk there.", "In this one, 1 means **closed**.", "In the island lesson 1 was land. Nobody’s wrong, they’re different maps. Read what the numbers mean before you write anything."),
    explain("What’s in the row halfway along?", "New answers up to where you are, and old ones after that. That’s the [[invariant]], and it’s why one row does it.")),
], keep("closed-zero", "A closed square has 0 ways. Rub out what was there.", "2 ways to the one above, 3 to the one on the left. This one’s open. How many?", ok("5", "Each way in brings its own routes."), no("6", "Add them, don’t times them."), no("3", "You need both.")),
  last("There are 2 ways to the corner above and 3 to the one on the left. This corner’s closed. What goes in it?", ok("0", "Nobody can get here, however many ways there are to the corners next to it."), no("5", "That’s if it were open."), no("2, from the row above", "That’s what’s left there if you forget to rub it out.")));

/* ---------- Coins ---------- */
export const coinRow = (kinds: readonly number[], upTo: number) => { const out: (number | "–")[] = [0]; for (let a = 1; a <= upTo; a += 1) { const best = Math.min(...kinds.map((coin) => (coin <= a && out[a - coin] !== "–" ? Number(out[a - coin]) + 1 : Infinity))); out.push(best === Infinity ? "–" : best); } return out; };
const threes = [1, 3, 4];
const coinLine = (k: number, kinds: readonly number[] = threes, size = 6, asked = false) => { const all = coinRow(kinds, size); return line(all.map((v, i) => (i < k || (i === k && !asked) ? v : "")), (i) => (i === k ? "now" : i < k && kinds.includes(k - i) ? "keep" : i < k ? "good" : "plain"), { under: (i) => `${i}p` }); };
const coinFig = (frames: readonly ReturnType<typeof coinLine>[]): Figure => ({ kind: "cells", label: "The fewest coins for each amount", frames });
const coinCode = `function fewestCoins(coins, amount) {
  const fewest = Array(amount + 1).fill(Infinity);
  fewest[0] = 0;
  for (let a = 1; a <= amount; a += 1) {
    for (const coin of coins) {
      if (coin <= a) fewest[a] = Math.min(fewest[a], fewest[a - coin] + 1);
    }
  }
  return fewest[amount] === Infinity ? -1 : fewest[amount];
}`;
const theFewest = lesson("coin-change", "The fewest coins, for any coins", "find the fewest coins when grabbing the biggest goes wrong", 6, "tray", [
  part("small", "Do the small ones first", say("Coins worth 1, 3 and 4, and you owe 6. Grabbing the biggest gives 4, 1, 1. You’ve seen that go wrong. So don’t grab. Work out **every** amount up to 6, starting from 0.", "What was the last coin you put down? A 1, a 3 or a 4. Take it away, and what’s left is an amount you’ve done."),
    drive("fill", "Fill it in", "0p takes no coins. 1p is a 1. 2p is two 1s.", coinFig([coinLine(3, threes, 6, true), coinLine(4, threes, 6, true), coinLine(5, threes, 6, true), coinLine(6, threes, 6, true), coinLine(6)]), [
      ["3p. Your last coin could be a 1 or a 3.", ok("1 coin", "Take away a 3 and there’s 0 left. 0 coins and 1 more."), no("3 coins", "That’s if you only use 1s.")],
      ["4p. The last coin could be any of them.", ok("1 coin", "The 4 on its own."), no("2 coins", "3 and 1 works. A 4’s better.")],
      ["5p. Take away 1, 3 or 4 and you’re at 4, 2 or 1.", ok("2 coins", "4p and 1p both take one coin. Add one more."), no("3 coins", "That’s from 2p."), no("1 coin", "There isn’t a 5.")],
      ["6p. You’d be left with 5, 3 or 2.", ok("2 coins", "3p takes one. One more makes it 3 and 3."), no("3 coins", "That’s what grabbing gives you. The 4 leaves 2p, and that’s two more."), no("6 coins", "That’s if you only had 1s.")]], "It looked at all three and took the best. It never had to be clever.")),
  part("other", "Any coins you like", { kind: "model", id: "kinds", feed: { title: "The fewest coins, whatever the coins are", lead: "Under each amount is the fewest coins that make it. A dash means it can’t be done." }, title: "Change the middle coin", text: "The others stay 2 and 7. There’s no 1.", knobs: [{ id: "m", label: "Middle coin", min: 3, max: 6, step: 1, start: 4 }], figure: ({ m }) => ({ kind: "cells", label: "The fewest coins for each amount", frames: [line(coinRow([2, m, 7], 12), (i) => (coinRow([2, m, 7], 12)[i] === "–" ? "bad" : "plain"), { under: (i) => `${i}p` })] }), says: ({ m }) => { const cant = coinRow([2, m, 7], 12).flatMap((v, i) => (v === "–" ? [i] : [])); return `With 2, ${m} and 7, you can’t make ${cant.length > 1 ? `${cant.slice(0, -1).map((i) => `${i}p`).join(", ")} or ` : ""}${cant.at(-1)}p.`; }, goal: { text: "Make it so 1p is the only one you can’t do.", met: ({ m }) => coinRow([2, m, 7], 12).filter((v) => v === "–").length === 1, done: "2 and 3 make everything from 2 up. A dash is a real answer: it says nobody could do it." } },
    check("cant", "Coins of 2 only, and you owe 3. What should come out?", ok("“It can’t be done”", "3 take away 2 is 1, and 1 can’t be done either."), no("0", "0 coins makes 0p."), no("2 coins", "That’s 4p.")),
    trap("Start every box at 0.", "Then everything’s free.", "0 means “no coins needed”. That’s true for 0p and nothing else. Start the rest at infinity, meaning “no way yet”.")),
  part("code", "In code", walk("code", "Every amount, every coin", js("The fewest coins", coinCode, [2, 3], [4], [5, 6], [9]), [["No way yet", "Except 0p, which takes none."], ["Smallest amount first", "So everything you need is done."], ["Try each coin as the last one", "One more than whatever’s left would take."], ["Still infinity?", "It can’t be done."]]),
    sort("which", "Grab, or fill in a table?", ["Grab", "Table"], ["1, 2, 5 and 10", 0, "Any pile of small ones worth 10 can be swapped for a 10. You can show it’s safe."], ["1, 3 and 4", 1, "6 catches it out."], ["Whatever coins somebody types in", 1, "You can’t promise anything about them."]),
    explain("Why is this better than trying every pile of coins?", "The piles multiply as the amount grows. There’s only ever one box for each amount. Once you know the best for 3p, it doesn’t matter which pile it was. That’s the [[subproblem]].")),
], keep("last-coin", "Try each coin as the last one. What’s left, you’ve already done.", "Coins 1, 5 and 6. You know 4p takes 4, 5p takes 1 and 9p takes 4. What’s 10p?", ok("2", "Last coin a 5, which leaves 5p. That took 1."), no("5", "That’s with a 6 last. It’s not the best of the three."), no("4", "9p takes 4, so ending on a 1 would be 5.")),
  last("Coins are 1, 3 and 4, and you owe 6. Why does grabbing the biggest go wrong?", ok("The 4 leaves 2, and only 1s fit in that. It never sees 3 and 3", "It can’t take the 4 back."), no("The coins have to be sorted first", "They were."), no("6 is even", "It gets 8 right.")));

/* ---------- Packing ---------- */
type Thing = { name: string; kg: number; worth: number };
const kit: readonly Thing[] = [{ name: "Torch", kg: 1, worth: 4 }, { name: "Tent", kg: 3, worth: 9 }, { name: "Stove", kg: 2, worth: 6 }, { name: "Rope", kg: 4, worth: 11 }];
export function packed(things: readonly Thing[], room: number) { const rows = [Array<number>(room + 1).fill(0)]; for (const { kg, worth } of things) { const old = rows.at(-1)!; rows.push(old.map((v, c) => (kg <= c ? Math.max(v, old[c - kg] + worth) : v))); } return rows; }
const packFrame = (row: number, col: number, from: readonly (readonly [number, number])[] = [], room = 5, good: Look["good"] = []): GridFrame => gridTable(packed(kit, room), ["None", ...kit.map((one) => one.name)], nums(room + 1).map((i) => `${i} kg`), { row, col, from, good });
const packFig = (frames: readonly GridFrame[]): Figure => gridFig("The most it can be worth, for each size of bag", frames);
/** What went in, read back from the last box. */
export function unpack(things: readonly Thing[], room: number) { const rows = packed(things, room), out: string[] = []; let c = room; for (let i = things.length; i > 0; i -= 1) if (rows[i][c] !== rows[i - 1][c]) { out.unshift(things[i - 1].name); c -= things[i - 1].kg; } return out; }
const packCode = `function pack(things, room) {
  const best = [Array(room + 1).fill(0)];
  for (const { weight, worth } of things) {
    const old = best[best.length - 1], row = [];
    for (let space = 0; space <= room; space += 1) {
      const leave = old[space];
      const take = weight <= space ? old[space - weight] + worth : 0;
      row.push(Math.max(leave, take));
    }
    best.push(row);
  }
  return best[things.length][room];
}`;
const packing = lesson("dp-knapsack", "What goes in the bag?", "pack the best bag when not everything fits", 8, "tray", [
  part("bag", "Take it or leave it", say("Your bag holds 5 kg. Torch: 1 kg, worth 4. Tent: 3 kg, worth 9. Stove: 2 kg, worth 6. Rope: 4 kg, worth 11. What do you take?", "The rope’s worth the most. Grab it and there’s room for the torch: 15. Is that the best?"),
    { kind: "guess", id: "best", ask: "What’s the most you can get into 5 kg?", min: 10, max: 25, step: 1, start: 20, unit: "", answer: packed(kit, 5)[4][5], near: 1, why: `${unpack(kit, 5).join(" and ")}. It’s easy to miss, and with thirty things there are a billion bags to try.` }),
  part("table", "Two choices for each thing", say("Box: **the most you can carry with only these things, in a bag this size.** For each thing there are two choices. Leave it, and it’s the box above. Take it, and it’s what the bag was worth with that much **less** room, plus this."),
    drive("fill", "Fill in some boxes", "The torch row’s done: 4, for any bag that can hold it.", packFig([packFrame(2, 2), packFrame(2, 3, [[1, 3], [1, 0]]), packFrame(2, 4, [[1, 4], [1, 1]]), packFrame(3, 5, [[2, 5], [2, 3]]), packFrame(4, 5, [[3, 5], [3, 1]])]), [
      ["The tent’s 3 kg, worth 9. In a 3 kg bag, leave it or take it?", ok("Take it: 9", "Leave it and you’ve only got the torch, worth 4."), no("Both: 13", "3 and 1 is 4 kg.")],
      ["Now a 4 kg bag.", ok("13", "Take the tent and there’s 1 kg over. The best 1 kg bag was worth 4."), no("9", "There’s 1 kg going spare."), no("4", "That’s if you leave the tent.")],
      ["The stove’s 2 kg, worth 6. A 5 kg bag. Above it says 13, and a 3 kg bag was worth 9.", ok("15", "9 and 6: tent and stove. It beats 13."), no("19", "That’s 13 and 6. But the 13 already filled 4 kg."), no("13", "Taking it’s better.")],
      ["The rope’s 4 kg, worth 11. Above says 15, and a 1 kg bag was worth 4.", ok("15 either way", "4 and 11 is 15 as well. The rope and torch are as good as the tent and stove."), no("26", "The 15’s already full."), no("11", "There’s a torch’s worth of room left.")]], "15. Two bags get there, and the table found both without trying all sixteen.")),
  part("read", "What’s in it?", say("The last box says how much. To find **what**, walk back up. If the number’s the same as the one above, you didn’t need that thing. If it’s different, you took it, so move left by its weight. It’s a bit like [[backtracking]], with nothing to undo."),
    walk("back", "Read it back", packFig([packFrame(4, 5), packFrame(4, 6, [], 5, [[3, 5]]), packFrame(4, 6, [], 5, [[3, 5], [2, 3]]), packFrame(4, 6, [], 5, [[3, 5], [2, 3], [1, 0]])]), [["15", "The same as above. No rope needed."], ["Still 15", "The one above says 13. So the **stove’s** in. It’s 2 kg: go up one and left two."], ["9", "The one above says 4. So the **tent’s** in. Left three."], ["0", "Nothing left. No torch."]]),
    { kind: "model", id: "room", feed: { title: "A slightly bigger bag", lead: "Torch, tent, stove and rope. Each one’s got a weight and a worth. What’s best changes with the size of the bag." }, title: "A different bag", text: "1 kg torch (4), 3 kg tent (9), 2 kg stove (6), 4 kg rope (11).", knobs: [{ id: "r", label: "Bag holds", min: 1, max: 10, step: 1, start: 5, show: (r) => `${r} kg` }], figure: ({ r }) => ({ kind: "rows", label: "What goes in", frames: [{ rows: [named("Things", kit.map((one) => one.name), (i) => (unpack(kit, r).includes(kit[i].name) ? "good" : "gone"), { under: (i) => `${kit[i].kg} kg` })], count: { label: "worth", value: packed(kit, r)[4][r] } }] }), says: ({ r }) => { const took = unpack(kit, r), kg = kit.filter((one) => took.includes(one.name)).reduce((sum, one) => sum + one.kg, 0); return `${took.join(", ")}. ${kg} kg of ${r}.`; }, goal: { text: "Find the bag where everything goes in.", met: ({ r }) => unpack(kit, r).length === 4, done: "10 kg. With room for everything, there’s nothing to choose." } }),
  part("code", "In code", walk("code", "A row for each thing", js("Packing a bag", packCode, [2], [3], [6], [7], [8], [12]), [["No things", "Every bag’s worth 0."], ["One thing at a time", "Each gets a row."], ["Leave it", "The same as the row above."], ["Take it", "From the row **above**, so it can’t be in there already."], ["The better one", "Write it in."], ["Everything, full bag", "The last box."]]),
    trap("Take whatever’s worth most for its weight.", "It’s a good guess, and it can lose.", "That’s fine for sand, where you can take half. A tent’s all or nothing, and it can leave a gap that nothing fits."),
    explain("Why does it need to know the size of the bag **and** which things?", "“The best bag” isn’t one question. After you’ve put in the tent, it’s “the best 2 kg bag, without the tent”. Both of those change the answer, so both go in the label.")),
], keep("leave-take", "Leave it: look above. Take it: look above, with less room, and add it.", "A 5 kg bag’s worth 10 so far, and a 2 kg one 5. Here’s something 3 kg, worth 6. What’s the 5 kg bag worth now?", ok("11", "5 and 6 beats 10."), no("16", "The 10 used the room you need."), no("10", "Taking it’s better by 1.")),
  last("What does the box in row i, column w mean?", ok("The most you can carry, using the first i things, in a bag that holds w", "Say it like that and [[dynamic-programming|the rest]] writes itself."), no("How many ways to fill a bag of size w", "That’s a different table."), no("What thing i weighs", "You were told that at the start.")));

/* ---------- Which way along the row ---------- */
/** One thing going into one row of answers, a box at a time. */
export function squeeze(row: readonly number[], kg: number, worth: number, back: boolean) { const now = [...row], steps: { at: number; from: number; row: number[] }[] = [], order = Array.from({ length: Math.max(0, row.length - kg) }, (_, i) => i + kg); if (back) order.reverse(); for (const at of order) { now[at] = Math.max(now[at], now[at - kg] + worth); steps.push({ at, from: at - kg, row: [...now] }); } return steps; }
const rowNow = (row: readonly (number | string)[], at?: number, from?: number) => line(row, (i) => (i === at ? "now" : i === from ? "keep" : "plain"), { under: (i) => `${i} kg` });
const onceCode = `function packOnce(things, room) {
  const best = Array(room + 1).fill(0);
  for (const { weight, worth } of things) {
    for (let space = room; space >= weight; space -= 1) {
      best[space] = Math.max(best[space], best[space - weight] + worth);
    }
  }
  return best[room];
}`;
const lamps = squeeze([0, 0, 0, 0, 0], 2, 3, true), lampsWrong = squeeze([0, 0, 0, 0, 0], 2, 3, false);
const whichWay = lesson("technique-capacity-dp", "Which way along the row?", "use one row, and choose whether something can be used twice", 7, "sorted-cards", [
  part("one", "One row again", say("Packing a bag, each row only looked at the row above. So keep one row, and write over it. But now it matters **which way you go along it**. There’s one lamp: 2 kg, worth 3. The bag holds 4 kg."),
    walk("wrong", "Small bags first", { kind: "cells", label: "One row of answers, being written over", frames: [rowNow([0, 0, 0, 0, 0]), ...lampsWrong.map((one) => rowNow(one.row, one.at, one.from))] }, [["Nothing packed", "Every bag’s worth 0."], ["2 kg", "The lamp fits. 3."], ["3 kg", "It fits here too. 3."], ["4 kg", "Look back 2 kg. That says 3, and 3 more makes **6**. But there’s only one lamp. You’ve packed it twice."]], { title: "How to pack the same lamp twice by accident", lead: "One lamp, 2 kg, worth 3. You keep one row of answers, and you write over it as you go." })),
  part("back", "Go backwards", drive("right", "Big bags first", "Same lamp, starting from the biggest bag.", { kind: "cells", label: "One row of answers, being written over", frames: [rowNow([0, 0, 0, 0, ""], 4, 2), rowNow([0, 0, 0, "", 3], 3, 1), rowNow([0, 0, "", 3, 3], 2, 0), rowNow(lamps.at(-1)!.row)] }, [
      ["4 kg. Look back at the 2 kg bag. Has the lamp been in it?", ok("No, so it’s 0 and 3 more: 3", "You haven’t got there yet. It’s still from before the lamp."), no("Yes, so it’s 6", "You’re coming from the other end this time.")],
      ["3 kg. Look back at the 1 kg bag.", ok("3", "0 and 3 more."), no("0", "The lamp fits in 3 kg.")],
      ["2 kg. Look back at the empty one.", ok("3", "And everything smaller can’t hold it."), no("6", "Only one lamp.")]], "3 all the way. The boxes you read are always ones you haven’t changed yet."),
    { kind: "model", id: "way", feed: { title: "Forwards or backwards?", lead: "One row of answers, one thing to pack. Go along it one way and it’s used once. Go the other way and it’s used as often as you like." }, title: "One thing, both ways", text: "A 3 kg thing, worth 7.", knobs: [{ id: "b", label: "Go", min: 0, max: 1, step: 1, start: 0, show: (b) => (b ? "small bags first" : "big bags first") }, { id: "r", label: "Bag holds", min: 3, max: 9, step: 1, start: 6, show: (r) => `${r} kg` }], figure: ({ b, r }) => { const row = squeeze(Array(r + 1).fill(0), 3, 7, !b).at(-1)!.row; return { kind: "cells", label: "The most each bag can be worth", frames: [rowNow(row, r)] }; }, says: ({ b, r }) => { const worth = squeeze(Array(r + 1).fill(0), 3, 7, !b).at(-1)!.row[r]; return `Worth ${worth}. That’s ${worth === 7 ? "one of them" : `${worth / 7} of them`}.`; }, goal: { text: "Pack three of them.", met: ({ b, r }) => b === 1 && r === 9, done: "Sometimes that’s a mistake. If there’s a whole shelf of them, it’s exactly right." } }),
  part("both", "Sometimes twice is fine", say("Coins are like that. You can use a 3p as many times as you like. So there you go forwards, **on purpose**. Same loop, other way round."),
    sort("which", "Which way along the row?", ["Big first", "Small first"], ["One of each thing in the shed", 0, "Each one goes in once or not at all."], ["As many of each coin as you want", 1, "Use the answer you’ve just made, so it can be used again."], ["Cutting a long plank into any lengths, as many as you like", 1, "The same length can come up again."], ["Picking players, each with a price", 0, "You can’t sign the same player twice."]),
    check("start", "In the bag, every box starts at 0. For exact coins they start at infinity. Why?", ok("A bag’s allowed to have space left. Coins have to come to exactly that much", "An empty 5 kg bag is fine and worth 0. No coins for 5p isn’t."), no("Infinity’s bigger", "It’s about what an untouched box means."), no("It doesn’t matter", "Start coins at 0 and everything’s free."))),
  part("code", "In code", walk("code", "One number’s difference", js("Pack each thing once", onceCode, [2], [3], [4], [5], [8]), [["One row", "Nothing in it yet."], ["Each thing", "Goes along the row once."], ["Big bags first", "`space -= 1`. Turn this round and it’s a different question."], ["Leave it or take it", "The box you read hasn’t seen this thing yet."], ["Done", "The full bag."]]),
    trap("Forwards or backwards is a matter of taste.", "It’s the rule.", "One says “once each” and the other says “as many as you like”. Neither gives you an error. One gives you a wrong answer."),
    explain("What’s in the box you read, going backwards?", "The best without this thing. You haven’t got to it yet, so it’s still the old row. That’s the [[invariant]].")),
], keep("once-many", "Big bags first: once each. Small bags first: as many as you like.", "Your answer’s come out double what it should be, with only one thing to pack. What happened?", ok("You went small bags first", "It used the thing it’d just packed."), no("The bag’s too big", "A bigger bag with one thing in is still one thing."), no("It started at infinity", "Then it would say infinity.")),
  last("One thing, 3 kg, worth 7. The bag holds 6 kg, and you can use each thing once. What’s it worth?", ok("7", "There’s only one. The other 3 kg stays empty."), no("14", "That’s packing it twice."), no("0, it isn’t full", "It doesn’t have to be full.")));

/* ---------- Two words ---------- */
export function shared(a: string, b: string) { const rows = [Array<number>(b.length + 1).fill(0)]; for (let i = 1; i <= a.length; i += 1) { rows.push([0]); for (let j = 1; j <= b.length; j += 1) rows[i].push(a[i - 1] === b[j - 1] ? rows[i - 1][j - 1] + 1 : Math.max(rows[i - 1][j], rows[i][j - 1])); } return rows; }
export function fixes(a: string, b: string) { const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)]; for (let i = 1; i <= a.length; i += 1) { rows.push([i]); for (let j = 1; j <= b.length; j += 1) rows[i].push(a[i - 1] === b[j - 1] ? rows[i - 1][j - 1] : 1 + Math.min(rows[i - 1][j - 1], rows[i - 1][j], rows[i][j - 1])); } return rows; }
/** The letters themselves, read back from the last box. */
export function sharedLetters(a: string, b: string) { const rows = shared(a, b), path: [number, number][] = []; let i = a.length, j = b.length, out = ""; while (i && j) { path.push([i, j]); if (a[i - 1] === b[j - 1]) { out = a[i - 1] + out; i -= 1; j -= 1; } else if (rows[i - 1][j] >= rows[i][j - 1]) i -= 1; else j -= 1; } return { out, path }; }
const words = (table: (a: string, b: string) => number[][], a: string, b: string, look: Look = {}) => gridTable(table(a, b), ["nothing", ...a], ["nothing", ...b], look);
const near = (r: number, c: number, match: boolean): Look => ({ row: r, col: c, from: match ? [[r - 1, c - 1]] : [[r - 1, c], [r, c - 1]] });
const wordFig = (label: string, frames: readonly GridFrame[]): Figure => gridFig(label, frames);
const lcsLabel = "Letters in common, for the start of each word", back = sharedLetters("CART", "CHAT");
const lcsCode = `function inCommon(a, b) {
  const box = [Array(b.length + 1).fill(0)];
  for (let i = 1; i <= a.length; i += 1) {
    box.push([0]);
    for (let j = 1; j <= b.length; j += 1) {
      if (a[i - 1] === b[j - 1]) box[i][j] = box[i - 1][j - 1] + 1;
      else box[i][j] = Math.max(box[i - 1][j], box[i][j - 1]);
    }
  }
  return box[a.length][b.length];
}`;
const pairsOf = [["CART", "CHAT"], ["PLANET", "PLATE"], ["STONE", "NOTES"], ["LISTEN", "SILENT"]] as const;
const common = lesson("dp-lcs", "What do two words have in common?", "find the longest thing two words share, in order", 7, "markers", [
  part("share", "In order, with gaps", say("CART and CHAT. Cross out letters from each until they match. What’s the longest you can be left with? C, A, T. They’re in the same **order** in both, with gaps in between.", "It’s how a computer shows what changed between two versions of a page. It finds the lines they share, and everything else is a change."),
    check("order", "TEA and EAT. What’s the longest they share, in order?", ok("EA", "E then A is in both."), no("TEA, they’ve got the same letters", "In EAT the T comes last."), no("T", "That’s in both, but EA’s longer."))),
  part("last", "Look at the last letters", say("Box: **how much the start of one shares with the start of the other.** Look at the last letter of each. If they match, use it, and it’s one more than without either. If not, one of them’s no use here. Drop whichever loses you less."),
    drive("fill", "CART and CHAT", "The edges are 0. Nothing in common with nothing.", wordFig(lcsLabel, [words(shared, "CART", "CHAT", { row: 1, col: 0 }), words(shared, "CART", "CHAT", near(1, 1, true)), words(shared, "CART", "CHAT", near(1, 2, false)), words(shared, "CART", "CHAT", near(2, 3, true)), words(shared, "CART", "CHAT", near(4, 4, true))]), [
      ["C and C.", ok("1", "They match. One more than the box up and to the left."), no("0", "They’re the same letter."), no("2", "It’s one letter in common.")],
      ["C, against CH. The last letters are C and H.", ok("1", "They don’t match. Drop the H and it’s C against C."), no("2", "H isn’t in the first one at all."), no("0", "You’ve still got the C.")],
      ["CA, against CHA. A and A.", ok("2", "One more than C against CH."), no("3", "C and A. The H is only in one.")],
      ["CART, against CHAT. T and T.", ok("3", "One more than CAR against CHA."), no("4", "The R and the H don’t match anything.")]], "Three letters. The last box is your answer."),
    { kind: "model", id: "words", title: "Try other words", text: "Green is the way back through the table. It turns up-left at every letter they share.", knobs: [{ id: "w", label: "Words", min: 0, max: 3, step: 1, start: 0, show: (w) => pairsOf[w].join(" and ") }], figure: ({ w }) => { const [a, b] = pairsOf[w]; return wordFig(lcsLabel, [words(shared, a, b, { good: sharedLetters(a, b).path })]); }, says: ({ w }) => { const [a, b] = pairsOf[w], both = sharedLetters(a, b).out; return `${both.length} in common: ${both}.`; }, goal: { text: "Find two words with all the same letters, that share the fewest in order.", met: ({ w }) => w === 2, done: "STONE and NOTES are the same five letters, and only a few of them line up." } }),
  part("which", "Which letters?", walk("back", "Walk back from the end", wordFig(lcsLabel, [words(shared, "CART", "CHAT", { good: back.path.slice(0, 1) }), words(shared, "CART", "CHAT", { good: back.path.slice(0, 2) }), words(shared, "CART", "CHAT", { good: back.path.slice(0, 3) }), words(shared, "CART", "CHAT", { good: back.path })]), [["T matches T", "Keep it. Go up and left."], ["R and A don’t", "Go to whichever’s bigger. That’s up."], ["A matches A", "Keep it."], ["Then C", "Read it backwards: C, A, T."]], { title: "How to find what two words share", lead: "Each box says how many letters two word beginnings have in common. Start from the last box and walk back." }),
    trap("The letters have to be next to each other.", "Only in order.", "Next to each other is a different question. In CART and CHAT, nothing longer than one letter is side by side in both.")),
  part("code", "In code", walk("code", "Two loops and one if", js("Letters in common", lcsCode, [2], [5], [6], [7], [10]), [["The edge", "Nothing shares nothing."], ["Every pair of beginnings", "A row for each letter of one, a column for each letter of the other."], ["They match", "One more than both without it."], ["They don’t", "Drop one or the other."], ["Both whole words", "The last box."]]),
    explain("If they match, why is it safe to use the match?", "It’s a swap again. If somebody’s best answer didn’t match these two, they could, and it’d be no shorter. It’s [[greedy]] for one step, and the table does the rest.")),
], keep("match-diagonal", "A match: one more than up-left. No match: the better of up and left.", "The last letters match, and up-left says 4. Up and left both say 4 as well. What goes here?", ok("5", "One more than up-left."), no("4", "You’d be ignoring the match."), no("8", "Only one letter’s been added.")),
  last("The last letters match. What goes in the box?", ok("One more than the box up and to the left", "That’s both words without this letter, and then this letter."), no("The bigger of the one above and the one on the left", "That’s when they don’t match."), no("0", "A match is good news.")));

const editLabel = "Fixes needed, for the start of each word";
const editCode = `function fixes(from, to) {
  const box = [Array.from({ length: to.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= from.length; i += 1) {
    box.push([i]);
    for (let j = 1; j <= to.length; j += 1) {
      const swap = box[i - 1][j - 1], drop = box[i - 1][j], add = box[i][j - 1];
      box[i][j] = from[i - 1] === to[j - 1] ? swap : 1 + Math.min(swap, drop, add);
    }
  }
  return box[from.length][to.length];
}`;
const typos = [["HORSE", "HOUSE"], ["TEH", "THE"], ["CAT", "CARTS"], ["KITTEN", "SITTING"], ["TEA", "EAT"]] as const;
const spelling = lesson("edit-distance", "How many typos apart?", "count the fewest changes that turn one word into another", 7, "apprentice-reading", [
  part("typo", "Did you mean…?", say("You type HOSE and your phone wonders if you meant HOUSE. It’s counting changes. You can **add** a letter, **drop** a letter, or **swap** one for another. HOSE to HOUSE is one: add a U."),
    check("cat", "CAT to CUTS. How many changes?", ok("2", "Swap the A for a U, and add an S."), no("1", "One change can’t do both."), no("3", "C and T can stay.")),
    { kind: "model", id: "pairs", feed: { title: "How far apart are two words?", lead: "You can add a letter, drop one, or swap one. The box in the bottom corner says how few changes it takes." }, title: "Try some words", text: "The last box is the answer.", knobs: [{ id: "w", label: "Words", min: 0, max: 4, step: 1, start: 0, show: (w) => typos[w].join(" to ") }], figure: ({ w }) => { const [a, b] = typos[w]; return wordFig(editLabel, [words(fixes, a, b, { good: [[a.length, b.length]] })]); }, says: ({ w }) => { const [a, b] = typos[w], far = fixes(a, b)[a.length][b.length]; return `${a} to ${b}: ${far} ${far === 1 ? "change" : "changes"}.`; }, goal: { text: "Find the pair that’s furthest apart.", met: ({ w }) => w === 3, done: "K to S, E to I, and a G on the end." } }),
  part("three", "Three ways to fix it", say("Box: **the fewest changes that turn the start of one into the start of the other.** If the last letters match, they cost nothing. If they don’t, you make one change, and there are only three to choose from."),
    walk("ways", "One box, three ways in", wordFig(editLabel, [words(fixes, "HOSE", "HOUSE", { row: 3, col: 3, from: [[2, 2]] }), words(fixes, "HOSE", "HOUSE", { row: 3, col: 3, from: [[2, 3]] }), words(fixes, "HOSE", "HOUSE", { row: 3, col: 3, from: [[3, 2]] })]), [["Up-left: swap", "HO is HO already. Swap the S for a U."], ["Up: drop", "Drop the S. Now it’s HO into HOU."], ["Left: add", "HOS into HO, then add a U."]], { title: "Three ways to fix the last letter", lead: "You’re turning HOS into HOU. The last letters don’t match, so one change has to be made." }),
    drive("fill", "HOSE to HOUSE", "The edges count up. From nothing to HOU is three letters added.", wordFig(editLabel, [words(fixes, "HOSE", "HOUSE", { row: 1, col: 0 }), words(fixes, "HOSE", "HOUSE", { row: 2, col: 2, from: [[1, 1]] }), words(fixes, "HOSE", "HOUSE", { row: 2, col: 3, from: [[1, 2], [1, 3], [2, 2]] }), words(fixes, "HOSE", "HOUSE", { row: 3, col: 4, from: [[2, 3]] }), words(fixes, "HOSE", "HOUSE", { row: 4, col: 5, from: [[3, 4]] })]), [
      ["H and H, then O and O. What does HO to HO cost?", ok("0", "They match, twice."), no("2", "Matching’s free."), no("1", "Nothing needs changing.")],
      ["HO to HOU. O and U don’t match. Up-left says 1, up says 2, left says 0.", ok("1", "Left’s the cheapest: HO to HO, then add a U."), no("0", "Something has to change."), no("3", "Take the cheapest of the three.")],
      ["HOS to HOUS. The S’s match.", ok("1", "Copy up-left. The S is free."), no("2", "There’s nothing new to pay for."), no("0", "The U still had to be added.")],
      ["HOSE to HOUSE.", ok("1", "E matches E. Still only the U."), no("2", "It’s free again.")]], "One change, and the phone puts HOUSE near the top.")),
  part("edge", "Don’t forget the edges", trap("The edges are all 0, like last time.", "Not this time.", "Last time a box said what two words share, and nothing shares nothing. This one says how much work it is, and making HOU out of nothing is three letters."),
    walk("code", "In code", js("Counting fixes", editCode, [2], [4], [6], [7]), [["From nothing", "0, 1, 2, 3… add every letter."], ["To nothing", "Drop every letter."], ["Three ways in", "They’re the three boxes you’ve just been looking at."], ["Match: free. If not: one more than the best", "That’s the whole thing."]]),
    explain("Why’s a match always free? Couldn’t it be cheaper to change it?", "Changing it costs 1, and leaving it costs 0. The boxes above and to the left are never more than one cheaper than the one up-left, and using them costs 1. So there’s nothing to gain. It’s the same [[subproblem]] with one less letter.")),
], keep("three-ways", "A match is free. If not, one more than the best of swap, drop and add.", "Up-left says 3, up says 2, left says 4, and the letters don’t match. What goes here?", ok("3", "One more than the 2."), no("2", "You have to pay for a change."), no("4", "That’s one more than up-left. There’s something cheaper.")),
  last("The last letters match. Why do you copy the box from up-left?", ok("The match costs nothing, so it’s whatever the rest cost", "Take the letter off both, and it’s the same amount of work."), no("A match makes the whole thing 0", "The rest of the word might still need fixing."), no("It’s one cheaper", "A match doesn’t give you anything back.")));

const pairCode = `function compare(a, b) {
  let shares = Array(b.length + 1).fill(0), fixes = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const nextShares = [0], nextFixes = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const match = a[i - 1] === b[j - 1];
      nextShares[j] = match ? shares[j - 1] + 1 : Math.max(shares[j], nextShares[j - 1]);
      nextFixes[j] = match ? fixes[j - 1] : 1 + Math.min(fixes[j - 1], fixes[j], nextFixes[j - 1]);
    }
    shares = nextShares; fixes = nextFixes;
  }
  return { shares: shares[b.length], fixes: fixes[b.length] };
}`;
const twoTables = (() => { const at = [0, 1, 2]; const one = (table: (a: string, b: string) => number[][], label: string) => wordFig(label, at.map((row) => words(table, "ab", "acb", { row, col: 9 }))); return { kind: "pair", label: "Two tables for the same two words", figures: [one(shared, "In common"), one(fixes, "Fixes")], frames: at.map(() => ({})) } satisfies Figure; })();
const sameButNot = lesson("technique-paired-prefix-dp", "Two tables that look the same", "tell what’s shared from what needs fixing, using two rows", 7, "sorted-cards", [
  part("two", "Side by side", say("You’ve got two tables for two words. They look alike and they’re filled in the same way. But one counts **good news** and the other counts **work**. Put them next to each other."),
    walk("both", "ab and acb", twoTables, [["The edges", "Nothing in common with nothing: 0, 0, 0, 0. But turning nothing into “acb” takes 0, 1, 2, 3."], ["The a", "It matches the first letter. They share 1 from then on. Fixes go up as the other word gets longer."], ["The b", "It matches the last letter. They share 2. And it’s only 1 fix: add the c."]], { title: "The same two words, two questions", lead: "One table counts the letters two words share. The other counts how many changes turn one into the other." }),
    sort("table", "Which table says this?", ["In common", "Fixes"], ["The edges are all 0", 0, "You can’t share anything with nothing."], ["The edges count up", 1, "Every letter has to be added or dropped."], ["No match: take the biggest next door", 0, "More in common is better."], ["No match: take the smallest next door, and add 1", 1, "Less work is better, and this one costs 1."], ["A match adds 1", 0, "One more letter shared."], ["A match costs nothing", 1, "Nothing to fix."])),
  part("rows", "Two rows will do", say("Each box looks up, left and up-left. So keep the row above and the row you’re on, and throw away the rest."),
    order("steps", "You’ve finished the row above. Put this row in order.", ["Start a new empty row", "Fill in its first box, for “nothing”", "Go left to right, looking at the old row and this one", "The new row becomes the old row"], "Two rows, however long the words are."),
    trap("Write over the old row, like with the closed road.", "You’d lose up-left.", "By the time you’re at a box, the one up-left has been written over. You’d have to save it in your hand first. Two rows is easier to get right."),
    { kind: "model", id: "space", title: "What do two rows save?", text: "Two pages with the same number of letters.", knobs: [{ id: "k", label: "Letters in each", min: 1, max: 5, step: 1, start: 1, show: (k) => n(10 ** k) }], figure: ({ k }) => { const all = (10 ** k + 1) ** 2, two = 2 * (10 ** k + 1); return { kind: "bars", label: "Boxes kept", max: all, frames: [{ bars: [{ label: "Whole table", value: all, shown: n(all), mark: "bad" }, { label: "Two rows", value: two, shown: n(two), mark: "good" }] }] }; }, says: ({ k }) => `${n(10 ** k)} letters each: ${n((10 ** k + 1) ** 2)} boxes, or ${n(2 * (10 ** k + 1))}.`, goal: { text: "Find where the whole table’s over a billion boxes.", met: ({ k }) => (10 ** k + 1) ** 2 > 1e9, done: "It’s still ten billion steps of work. You’ve saved the space, not the time." } }),
  part("code", "In code", walk("code", "Both at once", js("Both answers, two rows each", pairCode, [2], [4], [7], [8], [10]), [["The first rows", "Zeros for one, counting up for the other."], ["The first box of each new row", "0 and i. The edges again."], ["In common", "One more, or the biggest."], ["Fixes", "Free, or one more than the smallest."], ["Move down", "New becomes old."]]),
    check("lose", "You’ve kept two rows. Somebody asks **which** letters they share. Can you say?", ok("No, only how many", "Walking back needs the whole table. Keep it if they’ll ask."), no("Yes, read it off the last row", "That only has numbers in it."), no("Yes, it’s the letters that matched", "Some matched and still weren’t used.")),
    explain("How would you remember which edges are which?", "Say what a box means and read it with an empty word. “What do nothing and DOG share?” 0. “How do you turn nothing into DOG?” Three letters. Both are [[dynamic-programming|filled in]] the same way after that.")),
], keep("edges-say", "Read out what a box means with an empty word, and you’ve got the edges.", "CAT and an empty page. What do they share, and how many fixes from CAT to nothing?", ok("0, and 3", "Nothing shared. Drop three letters."), no("0, and 0", "The C, A and T don’t vanish for free."), no("3, and 3", "You can’t share letters with nothing.")),
  last("Nothing, and DOG. How many letters do they share, and how many fixes from one to the other?", ok("0, and 3", "Nothing in common, and three letters to add."), no("0, and 0", "The letters have to come from somewhere."), no("3, and 3", "An empty word has no letters to share.")));

/* ---------- Words with no spaces ---------- */
/** Which gaps you can stand in, having used only whole words. */
export function gaps(text: string, book: readonly string[]) { const can = Array<boolean>(text.length + 1).fill(false); can[0] = true; const steps: { at: number; can: boolean[]; used: string[] }[] = []; for (let i = 0; i < text.length; i += 1) { if (!can[i]) continue; const used = book.filter((word) => text.startsWith(word, i)); for (const word of used) can[i + word.length] = true; steps.push({ at: i, can: [...can], used }); } return { can, steps }; }
const gapRow = (text: string, book: readonly string[], k: number): RowsFrame => { const { steps } = gaps(text, book), now = k < 0 ? { at: 0, can: [true, ...Array(text.length).fill(false)], used: [] } : steps[k]; return { rows: [named("Letters", [...text]), named("Gaps", now.can.map((yes) => (yes ? "yes" : "·")), (i) => (i === now.at && k >= 0 ? "now" : now.can[i] ? "good" : "plain"), { under: (i) => String(i) })] }; };
const carBook = ["car", "ca", "rs"], gapFig = (frames: readonly RowsFrame[]): Figure => ({ kind: "rows", label: "The letters, and the gaps before and after them", frames });
const splitCode = `function canSplit(text, words) {
  const can = Array(text.length + 1).fill(false);
  can[0] = true;
  for (let gap = 0; gap < text.length; gap += 1) {
    if (!can[gap]) continue;
    for (const word of words) {
      if (text.startsWith(word, gap)) can[gap + word.length] = true;
    }
  }
  return can[text.length];
}`;
const hashes = [["cars", carBook], ["nowhere", ["no", "now", "here", "where"]], ["catsand", ["cat", "cats", "and", "sand"]], ["seaside", ["sea", "seas", "side", "sid"]], ["carbs", carBook]] as const;
const noSpaces = lesson("technique-boundary-feasibility-dp", "Words with the spaces taken out", "tell whether a run of letters can be cut into real words", 7, "card-drawer", [
  part("gap", "Stand in the gaps", say("Somebody’s written **cars** with no spaces, and your book has only three words in it: car, ca and rs. Can you cut it into words from the book?", "Car, and then… s. That’s not a word. So is it no? Don’t think about words. Think about the **gaps** between letters. Gap 0’s before the c, and gap 4’s after the s. Which gaps can you get to, using whole words?"),
    drive("cars", "Get to the end", "You’re standing in gap 0. You can always stand there.", gapFig([gapRow("cars", carBook, -1), gapRow("cars", carBook, 0), gapRow("cars", carBook, 1), gapRow("cars", carBook, 2)]), [
      ["Which words start at gap 0?", ok("ca and car", "They take you to gap 2 and gap 3. Keep **both**."), no("Only car, it’s longer", "The longest isn’t always the one you want."), no("rs", "The letters here are c and a.")],
      ["Gap 1’s no good, nothing gets there. Go to gap 2. What’s next: r, s.", ok("rs, which takes you to gap 4", "That’s the end."), no("Nothing", "rs is in the book."), no("car", "That starts back at the c.")],
      ["Gap 3 has only an s after it.", ok("Nothing starts here", "So car was a dead end. It didn’t matter, because you’d kept ca as well."), no("Go back and take car away", "It does no harm.")]], "Gap 4’s a yes. ca, rs. You never had to guess which word to use.")),
  part("rule", "One yes is enough", say("Box: **can you stand in this gap, having used only whole words?** It’s yes or no. How you got there doesn’t matter, and one way’s enough."),
    { kind: "model", id: "tags", feed: { title: "Where do the spaces go?", lead: "Some letters with the spaces taken out, and a tiny book of words. A yes means you can get to that gap using whole words." }, title: "Try some others", text: "A yes in the last gap means it can be done.", knobs: [{ id: "w", label: "Letters", min: 0, max: 4, step: 1, start: 0, show: (w) => hashes[w][0] }], figure: ({ w }) => { const [text, book] = hashes[w], { can } = gaps(text, book); return gapFig([{ rows: [named("Letters", [...text]), named("Gaps", can.map((yes) => (yes ? "yes" : "·")), (i) => (i === text.length ? (can[i] ? "good" : "bad") : can[i] ? "keep" : "plain"), { under: (i) => String(i) })] }]); }, says: ({ w }) => { const [text, book] = hashes[w], { can } = gaps(text, book); return `The book has ${book.slice(0, -1).join(", ")} and ${book.at(-1)}. ${can[text.length] ? "It can be done." : "It can’t."}`; }, goal: { text: "Find the one that can’t be done.", met: ({ w }) => !gaps(hashes[w][0], hashes[w][1]).can.at(-1), done: "car and ca both get you started, and there’s no way on from there." } },
    trap("There’s a word at the end, so it works.", "Only if you can get to where it starts.", "“xrs” ends in rs. But there’s no way to gap 1, so the rs is no use to you. It’s the stone you can’t reach."),
    check("count", "How many gaps does a 7-letter word have?", ok("8", "One before each letter, and one at the end."), no("7", "You’ve left out the end, and that’s the answer."), no("6", "The very start and the very end count."))),
  part("code", "In code", walk("code", "Gap by gap", beside("The code and the gaps", js("Can it be cut up?", splitCode, [2, 3], [5], [6, 7], [10]), gapFig([gapRow("cars", carBook, -1), gapRow("cars", carBook, 0), gapRow("cars", carBook, 1), gapRow("cars", carBook, 2)])), [["Only the start’s a yes", "One more box than there are letters."], ["Can’t stand here?", "Then nothing can start here."], ["Try every word", "Each one that fits makes a gap further on a yes."], ["The last gap", "Anything less isn’t the whole thing."]]),
    sort("what", "What would you keep in each box instead?", ["Yes or no", "A number", "The last word used"], ["Can it be done?", 0, "That’s this one."], ["How many different ways?", 1, "Add up the ways, like stairs."], ["Show me one way to do it", 2, "Then you can walk back from the end."], ["The fewest words", 1, "Like coins. Take the best and add one."]),
    explain("Why not always take the longest word?", "car looked better than ca, and it was a dead end. That’s [[greedy]] going wrong. Keeping every gap you can get to means you never have to choose.")),
], keep("gaps", "Keep every gap you can stand in. The last one’s the answer.", "The book has “now”, “no” and “here”. You’ve got “nowhere”. Longest first gives now. Then what?", ok("here, and you’re done", "This time longest first works. Next time it might not."), no("It can’t be done", "now, here."), no("Go back and use no", "Then you’d need “where”.")),
  last("“abx”, and the book has ab and x. You can stand in gap 2. There’s an x there. What does that tell you?", ok("You can get to gap 3, so the whole thing can be done", "ab takes you to 2, and x takes you to the end."), no("There are three ways to do it", "You’ve only kept yes or no."), no("Only that there’s an x in it", "You could get to where it starts. That’s what matters.")));

export const dynamicLessons: readonly KitLesson[] = [again, notebooks, sentence, lastFew, fillOrder, roadworks, theFewest, packing, whichWay, common, spelling, sameButNot, noSpaces];
