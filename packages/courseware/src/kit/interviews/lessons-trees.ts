import type { Figure, KitLesson, NetFrame } from "../types";
import { check, depth, drive, explain, keep, lesson, no, ok, part, say, shown, sort, trap } from "../algorithms/write";
import { drawn, levels, list, t, type Look, type Tree } from "../algorithms/plant";
import { js } from "../algorithms/run";

/* The longest way through: what each one hands up, and what turns round there. */
const family = t("A", t("B", t("D", undefined, t("G")), t("E", t("H"))), t("C"));
export type Heard = { id: string; left: number; right: number; up: number; best: number };
export function wayUp(tree: Tree | undefined): Heard[] { const out: Heard[] = []; let best = 0; const deep = (one?: Tree): number => { if (!one) return 0; const left = deep(one.l), right = deep(one.r), up = 1 + Math.max(left, right); best = Math.max(best, left + right); out.push({ id: String(one.v), left, right, up, best }); return up; }; deep(tree); return out; }
const heard = wayUp(family), net = (label: string, frames: readonly NetFrame[], tall = 0.6): Figure => ({ kind: "net", label, tall, frames });
const upTo = (id: string, more: Look = {}): NetFrame => { const at = heard.findIndex((one) => one.id === id), done = heard.slice(0, at + 1); return drawn(family, { mark: (one) => (one === id ? "now" : done.some((two) => two.id === one) ? "good" : "plain"), note: (one) => { const said = done.find((two) => two.id === one); return said && String(said.up); }, count: { label: "Best", value: done.at(-1)?.best ?? 0 }, ...more }); };
const on = (id: string, after: string, more: Look = {}) => upTo(after, { mark: (one) => (one === id ? "now" : heard.slice(0, heard.findIndex((two) => two.id === after) + 1).some((two) => two.id === one) ? "good" : "plain"), ...more });
const lit = (from: string, to: string) => (["BD", "DG", "BE", "EH"].includes(from + to) ? { mark: "good" as const } : undefined);
const wayFigure = net("A tree of seven", [on("E", "H"), on("B", "E"), on("B", "E", { link: lit, count: { label: "Best", value: 4 } }), on("A", "C"), upTo("A", { mark: (one) => ("GDBEH".includes(one) ? "good" : "plain"), link: lit })]);

/* Rows, and who's waiting when each one starts. */
const rows = levels(family).map((row) => row.map(String));
const rowFrame = (row: number): NetFrame => drawn(family, { mark: (id) => (rows[row]?.includes(id) ? "now" : rows.slice(0, row).flat().includes(id) ? "good" : "plain"), kept: [list("waiting", rows[row] ?? [])] });
const shape = `function solve(node) {
  if (node === null) return 0;
  const left = solve(node.left);
  const right = solve(node.right);
  // Use left, right and node to
  // answer for this one.
  return 1 + Math.max(left, right);
}`;

export const treesLesson: KitLesson = lesson("ask-each-side", "Ask each side", "answer nearly any question about a tree by asking the two smaller ones", 12, "card-drawer", [
  part("spot", "How you’d know", say("They’ll tell you it’s a [[tree]]. What they won’t tell you is **which way to go round it**, and there are only two choices.", "**Ask each side.** Go down, get an answer from the left and one from the right, and make your own from those. It’s called [[dfs|depth-first search]], and it’s written with [[recursion]].", "**Go row by row.** Everything one step down, then two. That’s [[bfs|breadth-first search]], and it wants a [[queue]]."),
    sort("tell", "Which way round?", ["Ask each side", "Row by row"], ["How tall is it?", 0, "One more than the taller side."], ["What’s the nearest one to the top with nobody under it?", 1, "Rows find the nearest first, so you can stop as soon as you see one."], ["Is the left side a mirror of the right?", 0, "Compare the two sides, then the sides of those."], ["What would you see looking from the right?", 1, "It’s the last one in each row."], ["Do these add up to 20 on some way down?", 0, "Take this one off the 20, and ask each side for the rest."], ["What’s the average of each row?", 1, "It says each row."])),
  part("sentence", "Say what it hands back", say("Here’s what makes these easy. Before any code, finish this sentence: **“Given a box, my function hands back…”**", "Then **believe it**. Pretend it already works for the left side and the right side. All that’s left is what to do with their two answers. You never have to follow it all the way down in your head."),
    shown("shape", js("How tall is it?", shape, [2, 3, 4]), "“Given a box, hands back how tall it is from there.” Nothing’s 0 tall. Everybody else is one more than their taller side."),
    check("believe", "“Hands back how many there are, from here down.” The left says 3 and the right says 4. What do you hand back?", ok("8", "Three, four, and yourself."), no("7", "You’ve left yourself out."), no("4", "That’s for how tall it is. This one’s counting."))),
  part("aside", "When what you hand up isn’t the answer", say("Now the one that trips people up. **What’s the longest path in the tree?** It can go up and down again, and it needn’t go through the top.", "Every path has a highest box, where it turns round. If it turns at **you**, it’s as long as your left side is deep plus your right side is deep. But the box above you can’t use that. It needs to know how deep **you** go."),
    drive("way", "The longest way through", "The number on each one is what it’s handed up: how deep it goes. G’s got nobody under it, so it handed up 1.", wayFigure, [
      ["D’s done the same and handed up 2, and H handed up 1. You’re on E. What does E hand up?", ok("2", "One more than its deeper side, which is H’s 1."), no("1", "That’s H’s. E adds itself."), no("0", "Only nobody hands up 0.")],
      ["You’re on B. D said 2, and E said 2. How long’s the path that turns round here?", ok("4 links", "Two down to G and two down to H. That’s the best so far, so note it."), no("3 links", "That’s what B hands up. It can only pass on one side."), no("5 links", "That’s how many boxes are on it. The links are one fewer.")],
      ["So what does B hand up to A?", ok("3", "A path coming from above can’t go down both sides. It gets the deeper one, and B."), no("4", "That path has already turned round. A can’t use it.")],
      ["A hears 3 from B and 1 from C. How long’s the path that turns at A?", ok("4 links, which only matches the best", "So the answer’s 4, from B or from A."), no("3 links", "You can use both sides when you’re the one it turns at.")],
    ], "4. **Hand up** what the one above needs. **Keep on the side** what the question asked."),
    { kind: "program", id: "way-code", title: "In code", text: "Two different things happen to `left` and `right`. One line keeps the best, and the other hands something up.", problem: "longest-way" }),
  part("rows", "Row by row", say("For rows, keep a line of who’s waiting. **When a row starts, everybody waiting is in that row**, so take that many and no more."),
    drive("rows", "Count the row before you start", "Only A’s waiting. That’s a row of one.", net("The same tree, a row at a time", [rowFrame(0), rowFrame(1), rowFrame(2)]), [
      ["A comes out. Who joins the line?", ok("B, then C", "Left first, so the row comes out left to right."), no("Everybody under A", "Only the ones just below. The rest wait for their own turn.")],
      ["Two are waiting. B comes out, and D and E go in at the back. Is the row finished?", ok("No, C’s still to come", "You counted two when it started. That’s one done."), no("Yes, D’s next", "D’s in the line, but it’s in the next row. That’s why you count first.")],
    ], "A, then B and C, then D and E, then G and H. Count first, and the rows fall out."),
    { kind: "program", id: "rows-code", title: "In code", text: "Find the place where it makes sure it only takes one row.", problem: "tree-rows" }),
  part("search", "If it’s in order", trap("To check a tree’s in order, compare each one with the two below it.", "They can all pass and it can still be wrong.", "Put a 4 to the left of an 8, on the right side of a 5. 4 is less than 8, so that looks fine. But it’s on the bigger side of 5. **Everybody above has a say**, so pass down the lowest and highest a box is allowed to be."),
    check("bounds", "You go left from a box holding 5. It was allowed anything from 2 to 9. What’s the left side allowed?", ok("Between 2 and 5", "It still has to beat the 2, and now it has to stay under 5 as well."), no("Anything under 5", "Somebody higher up said it has to be over 2."), no("Between 5 and 9", "That’s the right side."))),
  part("say", "How to say it", depth("cost", "“What’s the complexity?”", "“O(n) time, and O(h) space, where h is how tall it is.”", "“I visit each node once and do a fixed amount there, so it’s O(n). The recursion holds one call for each level, so the space is the height. For a balanced tree that’s O(log n). If it’s one long line it’s O(n).”", "“Row by row it’s the **width** instead, because the queue holds a whole row. In a full tree the bottom row’s half of everything, so that’s O(n).”"),
    explain("Explain how you’d find the longest path in a tree.", "“Every path has a highest node. At each node, the longest path that turns there is the left depth plus the right depth. So I write a function that returns depth, and as it goes it updates a best with left plus right. It returns one plus the larger of the two, because a path from above can only go down one side. One visit each, so O(n) time and O(h) space for the call stack.”")),
], [keep("hands-back", "Say what it hands back, then believe it.", "You’re writing something for a tree and you’re lost. What do you do?", ok("Finish the sentence “given a box, it hands back…”", "Then all you’ve got to do is join two answers."), no("Follow every call down on paper", "It gets long very quickly, and it doesn’t tell you what to write."), no("Turn it into a list first", "That loses who’s under who.")),
  keep("up-or-aside", "Hand up what the one above needs. Keep the answer on the side.", "For the longest path, what does each box hand up?", ok("How deep it goes", "The one above adds that to its other side."), no("The longest path so far", "The one above can’t make a longer one out of that."), no("Both sides added together", "That path’s already turned round.")),
  keep("count-first", "Count who’s waiting, and that’s the row.", "You’re going row by row. How do you know where a row ends?", ok("Count the queue when the row starts", "Nobody from the next row is in it yet."), no("When a box has nobody under it", "That can happen in the middle of a row."), no("When the queue’s empty", "That’s when the whole tree’s done."))]);
