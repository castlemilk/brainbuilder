import type { Figure, KitLesson, NetFrame, NetLink, NetNode } from "../types";
import { check, depth, drive, explain, guess, keep, lesson, no, ok, part, say, shown, sort, trap } from "../algorithms/write";
import { list } from "../algorithms/plant";
import { js } from "../algorithms/run";

/* Every pizza: a tree of yes and no, and where you are in it. */
const menu = ["olives", "ham", "corn"], letters = ["O", "H", "C"];
export function choosing(count: number) { const steps: { way: string; done: number }[] = []; let done = 0; const go = (way: string) => { if (way.length === count) { done += 1; steps.push({ way, done }); return; } steps.push({ way, done }); go(`${way}y`); go(`${way}n`); }; go(""); return steps; }
const stops = choosing(3), pizza = (way: string) => [...way].flatMap((turn, i) => (turn === "y" ? [letters[i]] : [])).join("") || "plain";
function treeAt(way: string, extra?: string): NetFrame {
  const at = stops.findIndex((one) => one.way === way), seen = stops.slice(0, at + 1), nodes: NetNode[] = [], links: NetLink[] = [];
  for (const one of stops) {
    const deep = one.way.length, across = [...one.way].reduce((sum, turn) => sum * 2 + (turn === "n" ? 1 : 0), 0), been = seen.includes(one), last = deep === menu.length;
    nodes.push({ id: `/${one.way}`, text: been && last ? pizza(one.way) : "", x: ((across + 0.5) / 2 ** deep) * 100, y: 8 + (80 * deep) / menu.length, mark: one.way === way ? "now" : !been ? "plain" : last ? "good" : way.startsWith(one.way) ? "keep" : "gone" });
    if (deep) links.push({ from: `/${one.way.slice(0, -1)}`, to: `/${one.way}`, ...(deep === 1 && { label: one.way === "y" ? "yes" : "no" }) });
  }
  return { nodes, links, kept: [list("on the pizza", extra !== undefined ? [extra] : [...way].flatMap((turn, i) => (turn === "y" ? [menu[i]] : []))), list("finished", [String(seen.at(-1)!.done)])] };
}
const treeFigure: Figure = { kind: "net", label: "Every yes and no, for three toppings", tall: 0.6, frames: [treeAt("yy"), treeAt("yyy"), treeAt("yyn"), treeAt("yn"), treeAt("ynn")] };
const shape = `function go(at) {
  if (finished(at)) { keep a copy; return; }
  for (const choice of choices(at)) {
    if (!allowed(choice)) continue;
    do it;
    go(next);
    undo it;
  }
}`;
const ways = (count: number) => 2 ** count;

export const tryingLesson: KitLesson = lesson("do-it-undo-it", "Do it, then undo it", "list every way to do something, without missing one or doing one twice", 11, "fallen-tower", [
  part("spot", "How you’d know", say("They ask for **every** way, or **all** the arrangements, or **is there any way at all** with rules about what goes next to what. And the numbers are **small**: 10 or 20 things, not thousands.", "Small numbers are the biggest clue there is. If n is 15, they already know the answer’s going to be slow."),
    sort("tell", "Would you try everything?", ["Try everything", "There’s a quicker way"], ["List every way to seat 6 friends in a row", 0, "They want them all, so you can’t avoid making them all."], ["How many ways are there to seat 20 friends in a row?", 1, "They only want how many. That’s one sum."], ["Fill in a number puzzle", 0, "Try a digit, carry on, and take it back if you get stuck."], ["The longest stretch of a million days without rain", 1, "A million’s far too many to try everything."], ["Every way to split £5 between 3 people in whole pounds", 0, "Every way, and it’s small."], ["The shortest way out of a maze", 1, "Fewest steps is a ripple. Trying every path would take for ever."])),
  part("one", "One small choice at a time", say("Olives, ham and corn. **List every pizza you could order.** Don’t think about pizzas. Think about olives: yes, or no? Whichever you say, what’s left is the same question with one topping fewer.", "That’s [[recursion]] again. Going down a way, coming back up and trying the next has a name: **backtracking**."),
    guess("count", "Three toppings, and each is yes or no. How many different pizzas?", ways(3), "pizzas", "Two choices, three times over: 2 × 2 × 2. Each new topping doubles it, so 20 toppings is over a million.", { min: 1, max: 20, start: 6, near: 0 })),
  part("undo", "Coming back up", drive("undo", "Every pizza", "You’ve said yes to olives and yes to ham. They’re both on.", treeFigure, [
      ["Corn: yes or no?", ok("Yes first", "That’s olives, ham and corn. There’s nothing left to ask, so it’s finished. Keep a copy."), no("It doesn’t matter, only do one", "You need both. Do yes now, and no when you come back.")],
      ["That one’s finished. You want the one with no corn. What do you do before you go down there?", ok("Take the corn off", "Then it’s how it was before you said yes."), no("Nothing, go on down", "The corn’s still on. You’d make the same pizza twice.")],
      ["Both ways for corn are done. You step back up to ham. What now?", ok("Take the ham off, and do the rest without it", "Every step up takes off what that step put on."), no("Stop", "There are six more."), no("Start again from olives", "You’re already on olives. They stay on for two more.")],
      ["Olives, no ham. Corn yes, then corn no. What have you got when you say no?", ok("Only olives", "The ham went when you stepped back. So did the corn."), no("A plain one", "You haven’t stepped back past olives yet.")],
    ], "Down, back, down, back. Every pizza once, and at the end there’s nothing on it, exactly as you found it."),
    { kind: "program", id: "pizza-code", title: "In code", text: "Find the line that puts one on and the line that takes it off. They’re always a pair.", problem: "every-topping" }),
  part("shape", "The shape to remember", shown("shape", js("Trying everything", shape, [2, 5, 6, 7]), "Do it, go on, undo it. What changes from one question to the next is what a choice is, and what’s allowed."),
    sort("slips", "What goes wrong?", ["Something extra left in", "Every answer’s empty at the end", "Far too slow", "Nothing"], ["You forget to undo", 0, "What you tried last time’s still there for the next one."], ["You keep the list itself, and not a copy", 1, "It’s one list. When you’ve undone everything, it’s empty, and so are all your answers."], ["You check the rules only when it’s finished", 2, "You could’ve stopped at the second step, and you carried on to the tenth."], ["You undo in the opposite order from how you did it", 3, "That’s exactly what you should do."])),
  part("prune", "Stop early", say("You can’t make trying everything quick. But you can **stop as soon as it can’t work**. If you’re after things that add up to 10 and you’re at 12 already, nothing below here is worth a look.", "The same goes for repeats. If two things are the same, sort them first. Then at each place, don’t try a value you’ve already tried there."),
    check("where", "You’re tracing a word in a letter grid. Where’s the best place to check the letter?", ok("As soon as you step on a square", "A wrong letter ends that path there and then, and most of them end on the first step."), no("When the path’s as long as the word", "You’d walk every path of that length, and nearly all are wrong from the start."), no("Before you begin", "You don’t know which squares you’ll use yet.")),
    check("marks", "In that grid, you mark squares you’ve used. When does a mark come off?", ok("When you step back off the square", "Another path might need it. The mark’s only for this path."), no("Never, like flooding an island", "An island only needs visiting once. Here, the same square can be in lots of different paths."), no("When you’ve found the word", "Then all the paths before that would’ve been blocked for no reason.")),
    { kind: "program", id: "trace-code", title: "In code", text: "Everything that could stop it is checked before it goes any further.", problem: "word-in-grid" }),
  part("say", "How to say it", trap("Exponential means I’ve got it wrong.", "Not if they want every answer.", "There are 2ⁿ pizzas, and nobody can list 2ⁿ things in fewer than 2ⁿ steps. Say that, and say why n has to be small. If they only wanted **how many**, or the **best** one, look for something quicker."),
    depth("cost", "“What’s the complexity?”", "“O(n × 2ⁿ).”", "“There are two choices for each of n things, so 2ⁿ results, and copying each one costs up to n. That’s O(n × 2ⁿ) time. Besides the output, the space is O(n): one path, and n calls deep.”", "“A quick way to work these out is **choices to the power of how deep**, times the work at each end. Orderings are different, because there’s one fewer choice each time. That’s n!, and past about 10 it’s hopeless.”"),
    explain("Explain how you’d list every way to order four books on a shelf.", "“I fill the shelf from the left. At each place I try every book that isn’t used yet: put it there, mark it used, and fill the rest. When I come back, I take it off and unmark it, then try the next. When all four places are full I copy the shelf into the answer. There are 4 × 3 × 2 × 1 = 24, so it’s O(n × n!) time, and O(n) space for the shelf and the calls.”")),
], [keep("pair", "Do it, go on, undo it. The first and last are a pair.", "Your list of answers has things in it that shouldn’t be there. What did you forget?", ok("To undo a choice when you came back", "It was still there for the next try."), no("To sort the answers", "That’d change their order and not what’s in them."), no("To stop at the end", "Then it’d never finish.")),
  keep("copy", "Keep a copy. You’re about to change it.", "You get the right number of answers, and they’re all empty. Why?", ok("They’re all the same list", "You kept the list itself, and then undid everything in it."), no("You never added anything", "Then there’d be nothing on the way down either."), no("The rules were too strict", "Then you’d have fewer answers.")),
  keep("small-n", "If n’s about 15, they’re expecting you to try everything.", "A question says there are at most 12 people. What does that tell you?", ok("Trying every way is probably fine", "2¹² is only about 4,000."), no("It should be O(log n)", "Nobody’d bother telling you it’s that small."), no("Nothing", "The limits are always worth reading. They’re nearly a hint."))]);
