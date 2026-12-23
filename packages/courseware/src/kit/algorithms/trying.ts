import type { Figure, GridFrame, KitLesson, Mark, NetFrame, NetLink, NetNode } from "../types";
import { list } from "./plant";
import { beside, js, n } from "./run";
import { check, drive, explain, keep, last, lesson, no, ok, order, part, say, sort, trap, walk } from "./write";

const net = (label: string, frames: readonly NetFrame[], tall = 0.56): Figure => ({ kind: "net", label, tall, frames });

/* ---------- Take it or leave it ---------- */
/** Every stop of a search for things that add up to a total. A stop's name is its yeses and noes so far. */
type Stop = { way: string; total: number; end?: "found" | "over" | "out" };
export function pickings(values: readonly number[], wanted: number) {
  const stops: Stop[] = [];
  const visit = (way: string, total: number) => {
    const end = total === wanted ? "found" as const : total > wanted ? "over" as const : way.length === values.length ? "out" as const : undefined;
    stops.push({ way, total, ...(end && { end }) });
    if (end) return;
    visit(`${way}y`, total + values[way.length]); visit(`${way}n`, total);
  };
  visit("", 0); return stops;
}
const taken = (values: readonly number[], way: string) => values.filter((_, i) => way[i] === "y");
const coins = [1, 3, 4], tries = pickings(coins, 4);
const spot = (way: string) => tries.findIndex((one) => one.way === way);
/** The whole tree is faintly there from the start, so you can see how much is left. */
function tried(k: number, back?: string): NetFrame {
  const seen = tries.slice(0, k + 1), here = back ?? seen.at(-1)!.way, nodes: NetNode[] = [], links: NetLink[] = [];
  for (const one of tries) {
    const depth = one.way.length, across = [...one.way].reduce((sum, turn) => sum * 2 + (turn === "n" ? 1 : 0), 0), been = seen.includes(one);
    const mark: Mark = one.way === here ? "now" : !been ? "plain" : one.end === "found" ? "good" : one.end === "over" ? "bad" : here.startsWith(one.way) ? "keep" : "gone";
    nodes.push({ id: `/${one.way}`, text: been ? String(one.total) : "", x: ((across + 0.5) / 2 ** depth) * 100, y: 10 + (78 * depth) / coins.length, mark });
    if (depth) links.push({ from: `/${one.way.slice(0, -1)}`, to: `/${one.way}`, ...(depth === 1 && { label: one.way === "y" ? "take 1" : "leave 1" }) });
  }
  return { nodes, links, kept: [list("in your hand", taken(coins, here)), list("found", seen.filter((one) => one.end === "found").map((one) => taken(coins, one.way).join(" + ")))] };
}
const bag = [2, 3, 5, 7, 8, 9, 11, 12], everything = 2 ** (bag.length + 1) - 1;
const downUp = lesson("backtracking-prune", "Go down, come back up", "try every choice without losing your place, and skip the hopeless ones", 6, "coat-rail", [
  part("choose", "Take it or leave it", say("You’ve got coins worth 1, 3 and 4. Which handfuls come to exactly 4? For each coin there’s one question: take it, or leave it? Two answers for each of three coins. Draw all of them and you get a tree."),
    walk("down", "Down, then back", net("A tree of choices for three coins", [tried(0), tried(spot("yy")), tried(spot("yny")), tried(spot("ynn")), tried(spot("nny")), tried(tries.length - 1, "")]), [["Nothing yet", "Your hand’s empty. The first question’s about the 1."], ["Take the 1, take the 3", "That’s 4. Write it down. There’s no point adding more."], ["Back up one", "Put the 3 **back**. You’ve still got the 1. Try the 4 and it’s 5, which is too much."], ["Leave that one too", "Only the 1, and no coins left to ask about. Back up again."], ["Leave the 1 and the 3", "Take only the 4. That’s another one."], ["Back at the top", "Every way’s been tried, and nothing was tried twice. Two answers."]], { title: "How to try everything without getting lost", lead: "Coins worth 1, 3 and 4. Which ones add up to 4? You take or leave each one in turn." })),
  part("cut", "Don’t go down there", say("If you’re already over, more coins won’t bring you back. So don’t look any further down that branch. That’s called pruning, like cutting a branch off a tree."),
    { kind: "model", id: "cut", feed: { title: "Skip the hopeless ones", lead: "Eight coins, and you want some that add up to a total. As soon as you’re over, stop going that way." }, title: "How much do you skip?", text: "Eight coins: 2, 3, 5, 7, 8, 9, 11 and 12.", knobs: [{ id: "w", label: "Total you want", min: 5, max: 50, step: 5, start: 40 }], figure: ({ w }) => ({ kind: "bars", label: "Stops you make", max: everything, frames: [{ bars: [{ label: "Try everything", value: everything, mark: "bad" }, { label: "Stop when you’re over", value: pickings(bag, w).length, mark: "good" }] }] }), says: ({ w }) => `To find ${w}: ${n(everything)} stops if you never cut, ${n(pickings(bag, w).length)} with.`, goal: { text: "Find a total where cutting saves more than 400 stops.", met: ({ w }) => everything - pickings(bag, w).length > 400, done: "The smaller the total, the sooner you’re over, and the bigger the branch you cut." } },
    check("minus", "One of the coins is worth minus 2. You’re at 6 and you want 4. Can you stop?", ok("No, the minus 2 could bring you back", "Being over only means hopeless if everything left adds more."), no("Yes, 6 is over 4", "6 and minus 2 is exactly 4."), no("Yes, coins can’t help now", "This one can."))),
  part("own", "Undo is the trick", trap("[[backtracking|Backtracking]] means starting again.", "You only undo the last thing.", "You had 1 and 3. You put back the 3 and kept the 1. Starting from an empty hand each time would do the same work over and over."),
    order("four", "Put one stop in order.", ["Is this an answer, or hopeless? Then stop", "Take the next coin", "Try everything that follows from that", "Put the coin back", "Try everything that follows from leaving it"], "Take, explore, put back. Then the other choice starts from the same place."),
    explain("What makes this better than listing every handful first and checking them?", "You find out early. One look at a branch that’s already over saves you every handful below it.")),
], keep("take-explore-undo", "Take it, see where it goes, put it back. Skip anything that can’t work.", "You want 5 and you’re holding 7. All the coins left are worth something. What do you do?", ok("Go back up", "Nothing below here can help."), no("Keep going, in case", "Every coin takes you further over."), no("Empty your hand", "Only undo the last one.")),
  last("What’s the difference between trying everything and [[backtracking]]?", ok("You undo one choice at a time, and skip branches that can’t work", "You keep your place, and you never look below a dead end."), no("You try things in a random order", "The order’s as steady as it gets."), no("You keep every answer in a big table", "That’s a different idea, and it’s coming up.")));

/* ---------- Put it back ---------- */
const undoCode = `function handfuls(coins, wanted) {
  const found = [], hand = [];
  function visit(i, total) {
    if (total === wanted) { found.push([...hand]); return; }
    if (total > wanted || i === coins.length) return;
    hand.push(coins[i]);
    visit(i + 1, total + coins[i]);
    hand.pop();
    visit(i + 1, total);
  }
  visit(0, 0);
  return found;
}`;
const putBack = lesson("technique-backtracking-undo", "Put it back the way you found it", "write a search that shares one hand and never spoils it", 7, "tray", [
  part("hand", "One hand for everybody", say("There’s one hand, and every stop in the tree uses it. That’s quick, because nothing gets copied. But it only works if each stop leaves it **exactly** as it was."),
    drive("run", "Be the search", "Coins 1, 3 and 4. You want 4. Always try taking first.", net("A tree of choices for three coins", [tried(spot("y")), tried(spot("yy")), tried(spot("yy"), "y"), tried(spot("yny")), tried(spot("yny"), "yn")]), [
      ["You’ve taken the 1. What now?", ok("Take the 3", "Taking comes before leaving, every time."), no("Leave the 3", "That’s next, after you’ve seen where taking it goes."), no("Put the 1 back", "You’ve not finished with it.")],
      ["1 and 3 make 4. What do you write down?", ok("A copy: 1, 3", "Your hand’s about to change. The answer mustn’t change with it."), no("“Whatever’s in my hand”", "In a moment that’ll be something else."), no("Nothing yet", "It’s an answer. Keep it.")],
      ["You’re back with only the 1. How did the 3 leave?", ok("It was put back when that try ended", "Every take has a put back."), no("It ran out", "It’s still a coin. It’s just not in your hand."), no("You started again with a 1", "You never let go of the 1.")],
      ["You’ve left the 3 and taken the 4. That’s 5.", ok("Too much. Put the 4 back", "Then leave it, and see."), no("Write it down, it’s close", "You want exactly 4."), no("Put everything back", "One at a time.")]], "Every stop hands back exactly the hand it was given. That’s the whole promise.")),
  part("code", "In code", walk("code", "One stop", beside("The code and the tree", js("Finding handfuls", undoCode, [6], [7], [4], [8], [9], [5]), net("A tree of choices", [tried(spot("y")), tried(spot("yy")), tried(spot("yy")), tried(spot("yy"), "y"), tried(spot("yn")), tried(spot("yny"))])), [["Take it", "The 1 goes in the hand."], ["Go and see", "It asks the same question about the next coin. That’s [[recursion]]."], ["That’s an answer", "`[...hand]` makes a copy of it."], ["Put it back", "Whatever happened down there, the 3 comes out again."], ["Now leave it", "Same total, next coin."], ["Over, or out of coins", "Nothing to do. Just go back."]]),
    trap("`found.push(hand)` does the same thing.", "Then every answer turns into the same empty list.", "It stores the hand itself, not what’s in it now. Later on every coin gets put back, so every answer you kept is empty."),
    check("leave", "Somebody deletes the `hand.pop()` line. What goes wrong?", ok("Coins you’ve finished with turn up in later answers", "The 3 never leaves, so it’s in your hand when you try the 4."), no("It never stops", "It still runs out of coins."), no("Nothing, it’s only tidying", "Everything after it depends on that."))),
  part("edges", "The odd ones", check("zero", "What if you want 0?", ok("One answer: an empty hand", "It’s right before you’ve done anything."), no("No answers", "An empty hand adds up to 0."), no("It goes on for ever", "It stops at the first question.")),
    sort("safe", "You’re over the total. Safe to stop?", ["Yes", "No"], ["Every price is more than nothing", 0, "More things can only make it worse."], ["Some are refunds", 1, "A refund could bring you back."], ["Some are free", 0, "Free doesn’t help you get back down."], ["It’s temperature changes, up and down", 1, "The next one could go down."]),
    explain("Why copy only when you’ve found an answer?", "You pass hundreds of stops and keep a few. Copying at every stop would be work you throw away.")),
], keep("give-back", "Leave it how you found it. Copy it when you want to keep it.", "Every answer in your list is the same, and it’s empty. What happened?", ok("You stored the hand, not a copy", "They’re all the same list, and it’s been emptied."), no("There were no answers", "Then the list would have nothing in it at all."), no("You put things back too early", "Then you’d have some answers missing something.")),
  last("You’re at 8 and you want 6. Some of what’s left might be negative. Can you give up on this branch?", ok("No, a minus 2 would get you there", "You can only stop when nothing left can bring it down."), no("Yes, 8 is over 6", "Over isn’t hopeless if something can take away."), no("Write it down, it’s past 6", "It has to be exactly 6.")));

/* ---------- Two the same ---------- */
type Tile = { way: string; text: string; skip?: true; full?: true };
/** Every way to lay out some tiles, tile by tile, and where a twin gets skipped. */
export function layouts(letters: readonly string[], skipTwins = true) {
  const items = [...letters].sort(), used = items.map(() => false), out: Tile[] = [], words: string[] = [];
  const visit = (way: string, word: string) => {
    if (word.length === items.length) { out.at(-1)!.full = true; words.push(word); return; }
    items.forEach((letter, i) => {
      if (used[i]) return;
      if (skipTwins && i > 0 && items[i - 1] === letter && !used[i - 1]) { out.push({ way: way + i, text: letter, skip: true }); return; }
      used[i] = true; out.push({ way: way + i, text: letter }); visit(way + i, word + letter); used[i] = false;
    });
  };
  visit("", ""); return { items, tiles: out, words };
}
const tileName = (i: number) => (i < 2 ? `A${i + 1}` : "B");
function laid(upTo: string | undefined, skipping = true): NetFrame {
  const all = layouts(["B", "A", "A"], skipping), last = upTo === undefined ? all.tiles.length - 1 : all.tiles.findIndex((one) => one.way === upTo), ends = all.tiles.filter((one) => one.full || one.skip), here = all.tiles[last]?.way;
  const across = (way: string) => { const mine = ends.map((one, i) => (one.way.startsWith(way) ? i : -1)).filter((i) => i >= 0); return ((mine.reduce((sum, i) => sum + i, 0) / mine.length + 0.5) / ends.length) * 100; };
  const nodes: NetNode[] = [{ id: "/", text: "start", x: across(""), y: 10, mark: last < 0 ? "now" : "keep" }], links: NetLink[] = [];
  all.tiles.forEach((one, i) => {
    const seen = i <= last;
    nodes.push({ id: `/${one.way}`, text: seen ? tileName(Number(one.way.at(-1))) : "", x: across(one.way), y: 10 + 26 * one.way.length, mark: !seen ? "plain" : one.skip ? "bad" : one.way === here ? "now" : one.full ? "good" : here?.startsWith(one.way) ? "keep" : "gone" });
    links.push({ from: `/${one.way.slice(0, -1)}`, to: `/${one.way}` });
  });
  return { nodes, links, kept: [list("words", all.tiles.slice(0, last + 1).filter((one) => one.full).map((one) => [...one.way].map((i) => all.items[Number(i)]).join("")))] };
}
const factorial = (k: number): number => (k < 2 ? 1 : k * factorial(k - 1));
const twinCode = `function arrange(letters) {
  const items = [...letters].sort(), used = items.map(() => false);
  const word = [], found = [];
  function visit() {
    if (word.length === items.length) { found.push(word.join("")); return; }
    for (let i = 0; i < items.length; i += 1) {
      if (used[i]) continue;
      if (i > 0 && items[i] === items[i - 1] && !used[i - 1]) continue;
      used[i] = true; word.push(items[i]);
      visit();
      word.pop(); used[i] = false;
    }
  }
  visit();
  return found;
}`;
const twins = lesson("technique-duplicate-permutations", "Two tiles the same", "list every arrangement once, even when some tiles match", 7, "sorted-cards", [
  part("tiles", "A, A and B", say("You’ve got three letter tiles: A, A and B. How many different words can you lay out? With three different letters it’s six. But swap the two A’s and nobody could tell."),
    walk("same", "Try it without thinking", net("Every layout of three tiles", [laid("0", false), laid("012", false), laid("1", false), laid("102", false), laid(undefined, false)], 0.5), [["Start with an A", "Call them A1 and A2, so we can tell which is which."], ["A1, A2, B", "The word’s AAB."], ["Start with the **other** A", "It’s a different tile and the same letter."], ["A2, A1, B", "AAB again. This whole branch is a copy."], ["Six ways, three words", "Everything came out twice."]], { title: "Why you get everything twice", lead: "Two tiles say A and one says B. You’re listing every word you can lay out." })),
  part("rule", "One rule fixes it", say("This is [[backtracking]] with one more rule. Put matching tiles next to each other. Then: **don’t use the second A while the first one’s still on the table.** If they look the same, always pick up the first."),
    drive("skip", "Lay them out", "A1, A2 and B, sorted. You’re picking the first tile.", net("Layouts, skipping twins", [laid(""), laid("0"), laid("01"), laid("021"), laid("1")], 0.5), [
      ["Which A do you start with?", ok("A1", "It’s the first one on the table."), no("A2", "A1’s right there, and it looks the same."), no("Both", "One tile at a time.")],
      ["A1’s down. Can A2 go next?", ok("Yes, A1 isn’t on the table any more", "That’s how you get two A’s in one word."), no("No, never use A2", "Then you could never spell AAB.")],
      ["AAB’s done. After A1, B, what’s left?", ok("A2, which makes ABA", "A1’s in use, so A2’s allowed."), no("Nothing", "There’s still a tile.")],
      ["Back at the start. A1’s on the table again. Start with A2?", ok("Skip it", "Everything that starts with A has been done. This is the copy."), no("Yes, it’s a different tile", "It makes the same words.")]], "Then B first gives BAA. Three words, once each."),
    { kind: "model", id: "how", feed: { title: "Matching tiles save a lot of work", lead: "You’re listing every way to lay out some letter tiles, and some of them are the same." }, title: "How many are copies?", text: "Eight tiles or fewer, and some of them match.", knobs: [{ id: "k", label: "Tiles", min: 4, max: 8, step: 1, start: 5 }, { id: "m", label: "That match", min: 1, max: 4, step: 1, start: 2 }], figure: ({ k, m }) => ({ kind: "bars", label: "Layouts", max: factorial(k), frames: [{ bars: [{ label: "If you don’t skip", value: factorial(k), shown: n(factorial(k)), mark: "bad" }, { label: "Different words", value: factorial(k) / factorial(m), shown: n(factorial(k) / factorial(m)), mark: "good" }] }] }), says: ({ k, m }) => (m === 1 ? `${k} different tiles make ${n(factorial(k))} words, and none are copies.` : `${k} tiles with ${m} the same: ${n(factorial(k) / factorial(m))} words. Without skipping you’d make each one ${factorial(m)} times.`), goal: { text: "Get every word to turn up 24 times.", met: ({ m }) => m === 4, done: "Four matching tiles can be shuffled 24 ways, and nobody can see any of them." } }),
  part("code", "In code", walk("code", "Pick a tile", js("Every layout, once", twinCode, [2], [7], [8], [9, 10], [11]), [["Sort them first", "So matching tiles are next to each other. It works on a copy."], ["Already down?", "Skip it."], ["A twin still on the table?", "Skip this one. `!used[i - 1]` is the whole rule."], ["Put it down and carry on", "Mark it as used."], ["Pick it up again", "The word and the mark both go back."]]),
    trap("If it’s the same letter as the last one, skip it.", "Then you’d lose AAB.", "Only skip it when its twin **isn’t being used**. If the twin’s in the word already, you want the second one."),
    check("empty", "How many ways to lay out no tiles?", ok("One, the empty word", "There’s one way to do nothing."), no("None", "The code finds one, and it’s right to."), no("It breaks", "It’s finished before it starts, and writes down an empty word.")),
    explain("Why not make them all and throw out copies at the end?", "You’d still have to make them. Skipping means the copies never get built.")),
], keep("first-twin", "When things match, always use the first one that’s free.", "5, 5 and 9, sorted. The first 5’s already in your list. Can the second one go in?", ok("Yes", "Its twin’s in use, so it isn’t a copy."), no("No, it’s a repeat", "Repeats are fine. Copies of the whole thing aren’t."), no("Only at the end", "Anywhere, as long as the first one’s in.")),
  last("Sorted tiles 2, 2 and 5. You’ve already put down the first 2. Can the other 2 go next?", ok("Yes, because the first one’s in use", "You only skip it when its twin’s still waiting."), no("No, repeats always get skipped", "Then you’d never use both."), no("Use the first 2 again instead", "It’s already down.")));

/* ---------- Queens ---------- */
const clash = (path: readonly number[], row: number, col: number) => path.some((c, r) => c === col || r - c === row - col || r + c === row + col);
export function queens(size: number, limit = Infinity) {
  const path: number[] = [], boards: number[][] = []; let put = 0;
  const place = (row: number) => { if (row === size) { boards.push([...path]); return; } for (let col = 0; col < size && boards.length < limit; col += 1) { if (clash(path, row, col)) continue; put += 1; path.push(col); place(row + 1); path.pop(); } };
  place(0); return { boards, put };
}
const board = (path: readonly number[], size = 4, last: Mark = "now", good = false): GridFrame => ({ rows: Array.from({ length: size }, (_, r) => ({ name: `Row ${r}`, cells: Array.from({ length: size }, (_, c) => (path[r] === c ? { text: "Q", mark: (good ? "good" : r === path.length - 1 ? last : "keep") as Mark } : { text: "", mark: (r >= path.length && clash(path, r, c) ? "gone" : "plain") as Mark })) })), head: Array.from({ length: size }, (_, c) => String(c)) });
const boardFig = (label: string, frames: readonly GridFrame[]): Figure => ({ kind: "grid", label, frames });
const sums = (which: 0 | 1): GridFrame => ({ head: ["0", "1", "2", "3"], rows: [0, 1, 2, 3].map((r) => ({ name: `Row ${r}`, cells: [0, 1, 2, 3].map((c) => { const key = which ? r + c : r - c; return { text: String(key).replace("-", "−"), mark: (key === (which ? 3 : 0) ? "now" : "plain") as Mark }; }) })) });
const queenCode = `function queens(size) {
  const cols = new Set(), down = new Set(), up = new Set();
  const board = [], found = [];
  function place(row) {
    if (row === size) { found.push([...board]); return; }
    for (let col = 0; col < size; col += 1) {
      if (cols.has(col) || down.has(row - col) || up.has(row + col)) continue;
      cols.add(col); down.add(row - col); up.add(row + col); board.push(col);
      place(row + 1);
      board.pop(); cols.delete(col); down.delete(row - col); up.delete(row + col);
    }
  }
  place(0);
  return found;
}`;
const queenLesson = lesson("technique-constraint-queens", "Queens that can’t see each other", "check a choice against everything before it with three quick looks", 8, "markers", [
  part("board", "One in each row", say("Put four queens on a four by four board so none of them can take another. A queen goes any distance along her row, her column, or a slant.", "There can only be one in a row, so that’s how you’ll go: row 0, row 1, and on down. If you get stuck, you go back up. It’s [[backtracking]]. The grey squares are the ones somebody can already reach."),
    drive("place", "Place them", "Row 0 first, trying columns from the left.", boardFig("A four by four board", [board([1]), board([1, 3]), board([1, 3, 0]), board([1, 3, 0, 2], 4, "good", true)]), [
      ["The first queen’s in column 1. Which square’s left in row 1?", ok("Column 3", "0 and 2 are on her slants, and 1’s under her."), no("Column 0", "That’s one step down the slant."), no("Column 2", "That’s the other slant.")],
      ["Queens in 1 and 3. Where in row 2?", ok("Column 0", "It’s the only one nobody can reach."), no("Column 1", "The first queen’s right above it."), no("Column 2", "It’s on the second queen’s slant.")],
      ["One row left.", ok("Column 2", "And that’s all four."), no("Column 1", "Under the first queen, and on a slant from row 2."), no("There’s nowhere, go back", "Look along the last row again.")]], "1, 3, 0, 2. There’s only one other answer, and it’s this one in a mirror."),
    check("stuck", "If you’d started in column 0, you’d get stuck. What then?", ok("Move the last queen you placed along, and only go further back if you have to", "Undo one step at a time. Most of the board’s fine."), no("Clear the board", "You’d lose everything you’d worked out."), no("Put two in one row", "They’d see each other."))),
  part("slant", "Naming a slant", say("Columns have numbers. Slants can too. Go down one and across one, and row take away column **doesn’t change**. Go down one and back one, and row plus column doesn’t change."),
    walk("names", "Every slant has a number", { kind: "pair", label: "Both kinds of slant, numbered", figures: [boardFig("Row take away column", [sums(0), sums(0)]), boardFig("Row plus column", [sums(1), sums(1)])], frames: [{}, {}] }, [["Row take away column", "The yellow squares are all 0. They’re one slant, going down to the right."], ["Row plus column", "The yellow squares are all 3. That’s a slant going the other way."]], { title: "Give every slant a number", lead: "A queen can move along a slant. How do you tell whether two squares are on the same one?" }),
    check("same", "One queen’s at row 1, column 3. Another’s at row 3, column 1. Same slant?", ok("Yes, both add up to 4", "Row plus column matches."), no("Yes, both take away to minus 2", "1 take away 3 is minus 2, but 3 take away 1 is 2."), no("No, different columns", "Slants cross columns."))),
  part("code", "In code", walk("code", "Three looks instead of a search", js("Placing queens", queenCode, [2], [7], [8], [9], [10]), [["Three sets", "Columns taken, and both kinds of slant."], ["Three looks", "However many queens there are. No going back through them all."], ["Put her down", "Her column and both slants are taken now."], ["Next row", "It’ll try everything that can follow."], ["Take her off", "**All** of it: the column and both slants, not only the queen."]]),
    { kind: "model", id: "size", title: "What does checking early save?", text: "One queen in each row. How many do you put down before you’ve found every answer?", knobs: [{ id: "s", label: "Board", min: 4, max: 8, step: 1, start: 4, show: (s) => `${s} by ${s}` }], figure: ({ s }) => ({ kind: "bars", label: "Boards or queens tried", max: s ** s, frames: [{ bars: [{ label: "Fill every row, then check", value: s ** s, shown: n(s ** s), mark: "bad" }, { label: "Check as you go", value: queens(s).put, shown: n(queens(s).put), mark: "good" }] }] }), says: ({ s }) => `${s} by ${s}: ${n(s ** s)} full boards to check, or ${n(queens(s).put)} queens put down. ${queens(s).boards.length} ways work.`, goal: { text: "Find the board where checking early saves you more than ten million.", met: ({ s }) => s ** s - queens(s).put > 1e7, done: "Two queens that clash rule out every board that has both of them." } },
    trap("Take the queen off and you’re done.", "Her column and slants have to go too.", "Forget one and you’ve got a ghost: nobody’s there, and the square’s still off limits."),
    explain("What do the three sets save you?", "Looking back at every queen for every square. It’s the same answer in three looks, on any size of board.")),
], keep("name-it", "Give each rule a number, keep the numbers in a set, and undo them all together.", "A queen’s at row 2, column 5. Is row 4, column 7 on her slant?", ok("Yes, both take away to minus 3", "Two down and two across."), no("Yes, both add to the same", "7 and 11."), no("No", "Two down, two across: that’s a slant.")),
  last("A queen’s at row 1, column 3. Can she reach row 3, column 1?", ok("Yes, row plus column is 4 for both", "That’s the slant that goes down and to the left."), no("Yes, row take away column is minus 2 for both", "It’s minus 2 for one and 2 for the other."), no("No, they’re in different columns", "Slants go across columns.")));

export const tryingLessons: readonly KitLesson[] = [downUp, putBack, twins, queenLesson];
