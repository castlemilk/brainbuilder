import type { Figure, KitLesson, Mark, NetFrame, NetLink, NetNode, RowsFrame } from "../types";
import { list } from "./plant";
import { js, named, n, total } from "./run";
import { check, drive, explain, keep, last, lesson, no, ok, order, part, say, sort, trap, walk } from "./write";

/* ---------- Totals in blocks ---------- */
const low = (i: number) => i & -i;
/** Block i holds the total of the last few numbers up to place i. How many is the biggest power of two that divides i. */
export function blocks(values: readonly number[]) { return values.map((_, k) => { const i = k + 1; return total(values.slice(i - low(i), i)); }); }
/** The blocks that make up the first k numbers, and the ones that change when number k does. */
export const covers = (k: number) => { const out: number[] = []; for (let i = k; i > 0; i -= low(i)) out.push(i); return out; };
export const touches = (k: number, size: number) => { const out: number[] = []; for (let i = k; i <= size; i += low(i)) out.push(i); return out; };
const jars = [3, 1, 4, 2, 5, 1, 2, 6];
type Show = { block?: number; on?: readonly number[]; stretch?: readonly [number, number]; label?: string; values?: readonly number[] };
const shelf = ({ block, on = [], stretch, label, values = jars }: Show = {}): RowsFrame => {
  const range = block ? ([block - low(block) + 1, block] as const) : stretch;
  return { rows: [
    named("Each day", values, (i): Mark => (range && i + 1 >= range[0] && i + 1 <= range[1] ? "keep" : "plain"), { under: (i) => String(i + 1), ...(range && { span: { from: range[0] - 1, to: range[1] - 1, label: label ?? "" } }) }),
    named("Blocks", blocks(values), (i): Mark => (i + 1 === block ? "now" : on.includes(i + 1) ? "good" : "plain"), { under: (i) => String(i + 1) }),
  ] };
};
const shelves = (frames: readonly RowsFrame[], label = "Eight days of sales, and the blocks that add them up"): Figure => ({ kind: "rows", label, frames });
const changed = jars.map((v, i) => (i === 1 ? 5 : v));
const blockCode = `class Totals {
  constructor(size) { this.block = Array(size + 1).fill(0); }
  add(day, more) {
    for (let i = day; i < this.block.length; i += i & -i) this.block[i] += more;
  }
  upTo(day) {
    let sum = 0;
    for (let i = day; i > 0; i -= i & -i) sum += this.block[i];
    return sum;
  }
}`;
const inBlocks = lesson("technique-fenwick-blocks", "Totals that keep up", "add up any stretch quickly, even while the numbers change", 8, "sorted-cards", [
  part("two", "Two easy ways, and what’s wrong with them", say("A shop writes down what it sells each day. You keep asking for the total of some stretch of days. And yesterday’s number keeps getting corrected.", "Add the stretch up every time, and asking is slow. Keep [[prefix-sum|running totals]], and asking is instant, but one correction changes every total after it."),
    { kind: "model", id: "cost", feed: { title: "Quick to ask, or quick to change?", lead: "You’ve got a long list of daily sales. You want the total of any stretch, and sometimes a day gets corrected." }, title: "Pick your trouble", text: "Numbers you touch, at worst, for one question and one correction.", knobs: [{ id: "k", label: "Days", min: 3, max: 14, step: 1, start: 3, show: (k) => n(2 ** k) }], figure: ({ k }) => ({ kind: "bars", label: "Ask once and correct once", max: 2 ** k + 2, frames: [{ bars: [{ label: "Add it up each time", value: 2 ** k + 1, shown: n(2 ** k + 1), mark: "bad" }, { label: "Running totals", value: 2 ** k + 2, shown: n(2 ** k + 2), mark: "bad" }, { label: "Blocks", value: Math.min(3 * k + 1, 2 ** k + 2), shown: n(3 * k + 1), mark: "good" }] }] }), says: ({ k }) => `${n(2 ** k)} days. The easy ways touch over ${n(2 ** k)} numbers. Blocks touch about ${3 * k + 1}.`, goal: { text: "Find where blocks are over a hundred times less work.", met: ({ k }) => 2 ** k > 100 * (3 * k + 1), done: "Neither job’s instant. Neither one’s slow." } }),
  part("shape", "Blocks of 1, 2, 4 and 8", say("So keep totals of **blocks**. Odd places hold one number. Places like 2 and 6 hold two. Place 4 holds four, place 8 holds all eight. Each block ends at its own place."),
    walk("build", "What each block holds", shelves([shelf({ block: 1 }), shelf({ block: 2 }), shelf({ block: 4 }), shelf({ block: 6 }), shelf({ block: 7 }), shelf({ block: 8 })]), [["Place 1", "One number, a 3."], ["Place 2", "Two numbers: 3 and 1."], ["Place 4", "Four of them, back to the start."], ["Place 6", "Only two: day 5 and day 6. Halve 6 and you get an odd number, so 2’s as big as it gets."], ["Place 7", "Odd, so just itself."], ["Place 8", "Everything."]], { title: "Blocks of 1, 2, 4 and 8", lead: "Eight days of sales. Under them there’s a second row, and each number in it adds up a block of days." }),
    check("twelve", "How many numbers would place 12 hold?", ok("4", "12 is 4 times 3, and 8 doesn’t go into it."), no("12", "Only places like 8 and 16 go all the way back."), no("2", "4 goes into 12 as well, and you take the biggest.")),
    say("In code that’s `i & -i`. It’s a trick with how numbers are stored, and it gives you exactly that: the biggest of 1, 2, 4, 8… that goes into i.")),
  part("ask", "Asking and changing", drive("ask", "The first seven days", "Hop backwards. Each hop takes off the block you’ve just used.", shelves([shelf({ stretch: [1, 7], label: "you want this" }), shelf({ block: 7, on: [7] }), shelf({ block: 6, on: [7, 6] }), shelf({ block: 4, on: [7, 6, 4] })]), [
      ["Start at block 7. How much does it cover?", ok("Only day 7", "That’s 2. You still need days 1 to 6."), no("All seven days", "7’s odd, so it’s one number.")],
      ["7 take away 1 is 6. What’s in block 6?", ok("Days 5 and 6", "That’s 6 more. You need days 1 to 4."), no("Days 1 to 6", "Block 6 holds two.")],
      ["6 take away 2 is 4.", ok("Block 4 has days 1 to 4, and you’re done", "10 more. 2 and 6 and 10 is 18."), no("Now go to 3", "Block 4 already has day 3 in it.")]], "Three looks for seven days. A stretch in the middle is two of these: up to the end, take away up to just before the start."),
    walk("fix", "Day 2 was really 5, not 1", shelves([shelf({ block: 2, values: jars }), shelf({ block: 2, on: touches(2, 8), values: changed }), shelf({ block: 4, on: [2, 4], values: changed }), shelf({ block: 8, on: [2, 4, 8], values: changed })]), [["It was 1", "So it’s gone up by 4. That’s what you pass along, **not** the 5."], ["Block 2", "Add 4."], ["2 and 2 is 4", "Block 4 has day 2 in it. Add 4."], ["4 and 4 is 8", "Block 8 does too. Then you’re off the end. Three changes, not eight."]]),
    trap("Day 2 is 5 now, so add 5.", "The old 1 is in there already.", "You’d be counting day 2 as 6. Add the **difference**. So you need to remember what it was before.")),
  part("code", "In code", walk("code", "Up to change, down to ask", js("Totals in blocks", blockCode, [2], [4], [8], [9]), [["Places start at 1", "Place 0 would never move: nothing plus nothing. So it’s left empty."], ["A change goes up", "Add the block’s size to get to the next block that has this day in it."], ["A question goes down", "Take the block’s size off to get to the part you haven’t got."], ["That’s the total from day 1", "For days 3 to 6, it’s up to 6 take away up to 2."]]),
    sort("use", "What would you use?", ["Running totals", "Blocks", "Neither"], ["The numbers never change", 0, "Nothing beats one take-away."], ["Changes and questions all day", 1, "Both stay quick."], ["You want the smallest in a stretch", 2, "You can’t take a smallest away from a smallest. That’s next."]),
    explain("Why are there so few hops?", "Every hop down takes off one of the 1s, 2s, 4s and 8s that make up the number. Up to a million, there are only about twenty.")),
], keep("blocks", "Ask by hopping down. Change by hopping up. Pass along the difference.", "You want the first 12 numbers. You’ve added block 12, which holds four. Where next?", ok("Block 8", "12 take away 4. It has the other eight."), no("Block 11", "Block 12’s already got number 11 in it."), no("Block 16", "That’s the way you go for a change.")),
  last("You’re adding up the first 6. You’ve used block 6, which holds two. Which one’s next?", ok("Block 4", "6 take away 2. It holds the four you haven’t got."), no("Block 5", "Block 6 has number 5 in it already."), no("Block 8", "Going up is for changes.")));

/* ---------- The smallest in a stretch ---------- */
const row = [8, 3, 6, 2, 7, 9, 4, 5];
/** Leaves in the second half, and each one above is the smaller of its two. */
export function smallest(values: readonly number[]) { const size = values.length, tree = Array<number>(2 * size).fill(Infinity); values.forEach((v, i) => { tree[size + i] = v; }); for (let p = size - 1; p > 0; p -= 1) tree[p] = Math.min(tree[2 * p], tree[2 * p + 1]); return tree; }
/** The boxes that exactly cover a stretch, from `from` up to but not including `to`. */
export function boxes(size: number, from: number, to: number) { const out: number[] = []; let l = size + from, r = size + to; while (l < r) { if (l % 2) out.push(l++); if (r % 2) out.push(--r); l >>= 1; r >>= 1; } return out; }
const above = (leaf: number) => { const out = [leaf]; while (out.at(-1)! > 1) out.push(out.at(-1)! >> 1); return out; };
const span = (id: number, size = 8): [number, number] => { let a = id, b = id; while (a < size) { a *= 2; b = 2 * b + 1; } return [a - size, b - size]; };
const drawnTree = (values: readonly number[], mark: (id: number) => Mark = () => "plain", shown?: (id: number) => string, kept?: NetFrame["kept"]): NetFrame => {
  const tree = smallest(values), nodes: NetNode[] = [], links: NetLink[] = [];
  for (let id = 1; id < 16; id += 1) { const depth = Math.floor(Math.log2(id)), place = id - 2 ** depth; nodes.push({ id: `b${id}`, text: shown ? shown(id) : String(tree[id]), x: ((place + 0.5) / 2 ** depth) * 100, y: 10 + 25 * depth, mark: mark(id), ...(depth === 3 && { note: String(place) }) }); if (id > 1) links.push({ from: `b${id >> 1}`, to: `b${id}` }); }
  return { nodes, links, ...(kept && { kept }) };
};
const treeFig = (frames: readonly NetFrame[]): Figure => ({ kind: "net", label: "Eight numbers, with the smaller of each two above them", tall: 0.52, frames });
const risen = row.map((v, i) => (i === 3 ? 9 : v)), climb = above(11), covering = boxes(8, 1, 6);
const inside = (id: number, from: number, to: number) => { const [a, b] = span(id); return a >= from && b < to; };
const seeking = (k: number): NetFrame => drawnTree(row, (id) => (covering.slice(0, k).includes(id) ? "good" : id === covering[k] ? "now" : id >= 8 && inside(id, 1, 6) ? "keep" : "plain"), undefined, [list("got", covering.slice(0, k).map((id) => smallest(row)[id]))]);
const treeCode = `class Smallest {
  constructor(values) {
    this.size = 1;
    while (this.size < values.length) this.size *= 2;
    this.box = Array(2 * this.size).fill(Infinity);
    values.forEach((value, i) => { this.box[this.size + i] = value; });
    for (let p = this.size - 1; p > 0; p -= 1) this.fix(p);
  }
  fix(p) { this.box[p] = Math.min(this.box[2 * p], this.box[2 * p + 1]); }
  set(i, value) {
    let p = this.size + i;
    this.box[p] = value;
    while (p > 1) { p = Math.floor(p / 2); this.fix(p); }
  }
  between(from, to) {
    let left = this.size + from, right = this.size + to, best = Infinity;
    while (left < right) {
      if (left % 2 === 1) best = Math.min(best, this.box[left++]);
      if (right % 2 === 1) best = Math.min(best, this.box[--right]);
      left = Math.floor(left / 2); right = Math.floor(right / 2);
    }
    return best;
  }
}`;
const smallestIn = lesson("technique-segment-tree", "The smallest in any stretch", "answer “what’s the smallest between here and here?” while the numbers change", 9, "card-drawer", [
  part("why", "Why the last trick won’t work", say("Eight shops, eight prices. You ask for the cheapest between shop 1 and shop 5. And prices keep changing.", "Last time you took one total away from another. Try that with a smallest. The cheapest up to shop 5 is 2. The cheapest up to shop 0 is 8. Take one from the other and you’ve got nonsense."),
    check("two", "“Cheapest so far” is 1 after the first price and still 1 after the third. Can you tell the cheapest of prices 2 and 3?", ok("No, the 1 hides them", "They could be 9 and 4, or 9 and 7. “Cheapest so far” says 1 either way."), no("Yes, it’s 1", "The 1 was the first price."), no("Yes, take one away from the other", "1 take away 1 is nothing to do with it."))),
  part("tree", "The smaller of each two", say("So build upwards. Look at the prices in twos and write the smaller one above. Then do that row, and the next. The top has the smallest of all. It’s a [[tree]], and each box answers for everything under it."),
    walk("build", "Build it from the bottom", treeFig([drawnTree(row, (id) => (id >= 8 ? "now" : "plain"), (id) => (id >= 8 ? String(smallest(row)[id]) : "")), drawnTree(row, (id) => (id >= 4 && id < 8 ? "now" : "plain"), (id) => (id >= 4 ? String(smallest(row)[id]) : "")), drawnTree(row, (id) => (id === 2 || id === 3 ? "now" : "plain"), (id) => (id >= 2 ? String(smallest(row)[id]) : "")), drawnTree(row, (id) => (id === 1 ? "now" : "plain"))]), [["Eight prices", "The small numbers under them say which shop."], ["In twos", "8 and 3 gives 3. 6 and 2 gives 2."], ["In fours", "3 and 2 gives 2."], ["All eight", "2. That’s 7 comparisons for the whole thing."]], { title: "The smaller of each two", lead: "Eight prices along the bottom. Each box above says which of the two under it is smaller." })),
  part("ask", "Ask about a stretch", drive("cover", "Cheapest from shop 1 to shop 5", "Use as few boxes as you can, and only ones that are **completely** inside.", treeFig([seeking(0), seeking(1), seeking(2), seeking(3)]), [
      ["Shop 1’s on its own at the edge. Use the box above it?", ok("No, just shop 1. That box has shop 0 in it", "Take the 3."), no("Yes, it’s higher up", "Shop 0 isn’t in your stretch.")],
      ["Shops 2 and 3 are left, and 4 and 5. Two boxes cover those.", ok("Take both", `They say ${smallest(row)[covering[1]]} and ${smallest(row)[covering[2]]}. Start with this one.`), no("Use the top box", "It has shops 0, 6 and 7 in it."), no("Look at all four prices", "You could, but the boxes know already.")],
      ["One more box.", ok(`Take the ${smallest(row)[covering[2]]}`, "Now everything from 1 to 5 is covered, once each."), no("Stop, 2 is small enough", "You can’t know until you’ve looked.")]], "3, 2 and 7. The smallest’s 2. Three boxes for five prices, and never more than two on any level."),
    check("half", "In code you say **from** 1 **up to but not** 6. Why like that?", ok("Lengths and joins come out neat", "6 take away 1 is 5 shops. And 1 up to 6 and then 6 up to 8 meet without sharing anything."), no("It’s quicker", "It’s the same."), no("Shop 6 is special", "It’s just the first one you don’t want.")),
    { kind: "model", id: "stretch", feed: { title: "Any stretch, a few boxes", lead: "Eight prices along the bottom, and each box above knows the smallest one under it. Which boxes do you need for your stretch?" }, title: "Pick any stretch", text: "Green boxes cover it exactly.", knobs: [{ id: "f", label: "From", min: 0, max: 7, step: 1, start: 2 }, { id: "l", label: "How many", min: 1, max: 8, step: 1, start: 1 }], figure: ({ f, l }) => { const to = Math.min(8, f + l), used = boxes(8, f, to); return treeFig([drawnTree(row, (id) => (used.includes(id) ? "good" : id >= 8 && inside(id, f, to) ? "keep" : "plain"))]); }, says: ({ f, l }) => { const to = Math.min(8, f + l), used = boxes(8, f, to); return `${to - f === 1 ? `Shop ${f}` : `Shops ${f} to ${to - 1}`}: ${used.length === 1 ? "one box" : `${used.length} boxes`}, and the smallest is ${Math.min(...row.slice(f, to))}.`; }, goal: { text: "Find six or more shops that need four boxes.", met: ({ f, l }) => Math.min(8, f + l) - f >= 6 && boxes(8, f, Math.min(8, f + l)).length === 4, done: "Awkward at both ends, and still only four." } }),
  part("change", "Change a price", walk("fix", "Shop 3 goes from 2 to 9", treeFig([drawnTree(row, (id) => (id === 11 ? "now" : "plain")), ...climb.map((id, k) => drawnTree(risen, (one) => (one === id ? "now" : climb.slice(0, k).includes(one) ? "good" : "plain"), (one) => String(climb.indexOf(one) > k ? smallest(row)[one] : smallest(risen)[one])))]), [["It was the cheapest", "Every box above it says 2."], ["Now it’s 9", "Those boxes are wrong."], ["Ask both again", "6 and 9. It’s 6 now."], ["And again", "3 and 6. It’s 3."], ["And the top", `3 and ${smallest(risen)[3]}. It’s 3. Four boxes changed, and nothing else was looked at.`]]),
    trap("Keep whichever’s smaller, the old one or the new one.", "Then the 2 never goes away.", "It’s gone up. Look at **both** boxes underneath and work it out again."),
    order("set", "Put changing a price in order.", ["Write the new price at the bottom", "Go up one", "Write the smaller of the two boxes under you", "Keep going until you’ve done the top"], "One path from bottom to top. A million prices is about twenty boxes.")),
  part("code", "In code", walk("code", "The whole thing", js("Smallest in a stretch", treeCode, [3, 4, 5], [7], [13], [18, 19], [20]), [["Make room", "Round up to 1, 2, 4, 8… and fill the spares with infinity. It’s bigger than any price, so it never wins."], ["Build upwards", "Each box is the smaller of the two under it. Box p has 2p and 2p + 1 under it."], ["Fix the way up", "Halve the number to go up one."], ["Take the odd ones out", "A left edge that’s a right-hand child can’t use its parent. Take it on its own. The same for the right edge."], ["Go up a level", "Everything between is handled by boxes that are twice as big."]]),
    check("fill", "What if the spare spaces were filled with 0?", ok("The smallest would keep coming out as 0", "Nobody’s selling anything for 0. Fill it with something that never wins."), no("Nothing, they’re spare", "The boxes above them would all say 0."), no("It’d be quicker", "And wrong.")),
    sort("other", "Would a tree like this work?", ["Yes", "No"], ["The biggest in a stretch", 0, "The bigger of each two."], ["The total of a stretch", 0, "The sum of each two."], ["The middle price in a stretch", 1, "Knowing the middle of each half doesn’t give you the middle of both."]),
    explain("What does it need, for a tree like this to work?", "The answer for two stretches side by side has to come straight from the answer for each. Smallest, biggest and total all do.")),
], keep("smaller-two", "Each box is the smaller of the two below. Change one, and fix the way up.", "The cheapest price goes **up**. Which boxes might be wrong?", ok("Every box straight above it", "They might all have been saying that price."), no("None, it only matters when prices fall", "Those boxes still say the old one."), no("All of them", "Boxes to either side never had it in them.")),
  last("Prices 8, 3, 6, 2, 7. Shop 3 goes from 2 to 9. What does the box above shops 2 and 3 say, and the top?", ok("6, and then 3", "6 and 9 gives 6. Then 3 beats 6, and beats 7."), no("9, and then 9", "Shop 2’s still 6."), no("2, and then 2", "Nobody sells it for 2 any more.")),
  last("5, −2, 4, 8. You change place 1 to 6. What’s the smallest from place 1 up to but not 3?", ok("4", "Places 1 and 2 are 6 and 4."), no("−2", "That’s been changed."), no("6", "Place 2 counts as well.")),
  last("Numbers that never change, and lots of questions about totals. What’s quickest?", ok("Running totals", "One take-away for each question. There’s nothing to repair."), no("A tree like this", "It works. It’s built for changes you haven’t got."), no("Smallest so far, and take away", "Smallest doesn’t take away.")));

export const rangeLessons: readonly KitLesson[] = [inBlocks, smallestIn];
