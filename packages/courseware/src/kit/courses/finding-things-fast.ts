import { drawerFor, evenings, firstYes, halve, halvingFrames, letterSum, mostLooks, row, scanFrames } from "../figures";
import type { CellsFrame, KitCourse, Term } from "../types";

const n = (value: number) => value.toLocaleString("en-GB", { maximumFractionDigits: 1 });
const terms: Term[] = [
  { id: "linear-search", word: "linear search", means: "Looking at things one at a time until you find the one you want.", more: "It works on anything, in any order. Nothing has to be set up first.", also: ["scan", "scanning"], lesson: "look-at-everything" },
  { id: "worst-case", word: "worst case", means: "The most work it could ever take, if your luck is as bad as it gets.", more: "People plan around this one, because it’s the promise you can keep every time.", lesson: "look-at-everything" },
  { id: "average-case", word: "average case", means: "The work it takes on a typical go, if the thing you want could be anywhere.", more: "For looking one at a time, that’s about half the list.", lesson: "look-at-everything" },
  { id: "input-size", word: "n", means: "Short for how many things there are. 300 coats means n is 300.", more: "It’s a letter so you can talk about any size at once.", lesson: "look-at-everything" },
  { id: "sorted", word: "sorted", means: "In order, from smallest to largest, or A to Z.", more: "Order is what lets one look tell you about things you haven’t looked at.", lesson: "put-it-in-order" },
  { id: "binary-search", word: "binary search", means: "Look in the middle, throw away the half it can’t be in, and do it again.", more: "It needs a sorted list. *Binary* only means it splits in two.".replace(/\*/g, ""), also: ["halving"], lesson: "put-it-in-order", machine: "half-and-half" },
  { id: "logarithm", word: "logarithm", means: "How many times you can halve something before one is left.", more: "Write it log₂. log₂ of 8 is 3, because 8, 4, 2, 1 is three halvings.", also: ["log"], lesson: "put-it-in-order" },
  { id: "invariant", word: "invariant", means: "Something that’s true before every step and still true after it.", more: "If you can name it, you can trust the loop without running it.", lesson: "never-lose-it" },
  { id: "index", word: "index", means: "A thing’s place in the list, counting from 0.", more: "The first is 0 and the last is one less than the length. Many small mistakes live in that one.", lesson: "never-lose-it" },
  { id: "overflow", word: "overflow", means: "When a number grows past the largest one its box can hold.", more: "In many languages it wraps round to a negative number and carries on without a word.", lesson: "never-lose-it" },
  { id: "monotonic", word: "one-way", means: "A yes-or-no question that changes its answer once and never changes back.", more: "The usual word is monotonic.", also: ["monotonic"], lesson: "the-first-one" },
  { id: "boundary", word: "boundary", means: "The spot where the answer flips from no to yes.", more: "Finding it is the whole job. Everything before it is a no, and everything from it on is a yes.", lesson: "the-first-one" },
  { id: "hash", word: "hash", means: "A recipe that turns a name into a number, the same way every time.", more: "A good one spreads names out evenly, so no drawer gets crowded.", also: ["hashing"], lesson: "know-where-it-is", machine: "drawer-finder" },
  { id: "hash-table", word: "hash table", means: "A row of drawers, with a hash to say which drawer each thing goes in.", more: "You’ll meet it as a dictionary in Python, or an object or Map in JavaScript.", also: ["hash map", "dictionary"], lesson: "know-where-it-is", machine: "drawer-finder" },
  { id: "collision", word: "collision", means: "Two different names landing in the same drawer.", more: "It isn’t a fault. With enough names it’s bound to happen, so the table has to cope.", lesson: "know-where-it-is" },
  { id: "load", word: "load", means: "How full the drawers are: things divided by drawers.", more: "Most tables get more drawers when this climbs, and move everything across.", also: ["load factor"], lesson: "know-where-it-is" },
  { id: "trade-off", word: "trade-off", means: "Giving up some of one thing to get more of another.", more: "Here it’s usually setting-up time against looking-up time.", lesson: "pick-the-right-one" },
];

/* ---------- 1. Look at everything ---------- */
const tickets = [7, 2, 9, 4, 6];
const scan = scanFrames(tickets, 4);

/* ---------- 2. Put it in order ---------- */
const rail = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35, 38, 41, 44];
const sizes = [1, 2, 4, 8, 16, 24, 32, 40, 48, 56, 64];
const growth = (at?: number) => ({
  kind: "chart" as const, label: "Most looks needed as the rail gets longer", x: { label: "Coats on the rail", max: 64 }, y: { label: "Looks", max: 64 },
  lines: [
    { id: "scan", label: "One at a time", points: sizes.map((size) => [size, size] as const) },
    { id: "halve", label: "Halving", points: Array.from({ length: 64 }, (_, i) => [i + 1, mostLooks(i + 1)] as const) },
  ],
  frames: [{ show: ["scan", "halve"], at }],
});

/* ---------- 3. Never lose it ---------- */
const findCode = `function find(list, wanted) {
  let lo = 0;
  let hi = list.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (list[mid] === wanted) return mid;
    if (list[mid] < wanted) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`;
const small = [3, 8, 12, 19, 24, 31, 40];
const trace = halve(small, 24);
const between = (lo: number, hi: number, mid?: number, good = false, looks = 0): CellsFrame => row(small, (i) => (i === mid ? (good ? "good" : "now") : i < lo || i > hi ? "gone" : "plain"), {
  under: String, count: { label: "Looks", value: looks },
  pointers: [{ at: lo, label: "lo" }, ...(mid === undefined ? [] : [{ at: mid, label: "mid" }]), { at: hi, label: "hi" }],
});
const [one, two, three] = trace.looks;
const limit = 2_147_483_647;

/* ---------- 4. The first one that counts ---------- */
const builds = Array.from({ length: 10 }, (_, i) => i + 1);
const broken = (index: number) => index >= 6;
const hunt = firstYes(builds.length, broken);
const huntFrames: CellsFrame[] = [
  row(builds, (i) => (i === 9 ? "bad" : "plain"), { count: { label: "Builds tested", value: 0 } }),
  ...hunt.looks.map((look, turn) => {
    const seen = hunt.looks.slice(0, turn + 1);
    return row(builds, (i) => {
      const checked = seen.some((one) => one.mid === i) || i === 9;
      if (i === look.mid) return broken(i) ? "bad" : "good";
      const ruledOut = seen.some((one) => (broken(one.mid) ? i > one.mid : i < one.mid));
      return ruledOut ? "gone" : checked ? "bad" : "plain";
    }, { count: { label: "Builds tested", value: turn + 1 }, pointers: [{ at: look.mid, label: "test" }] });
  }),
  row(builds, (i) => (i === hunt.at ? "bad" : i > hunt.at ? "gone" : "good"), { count: { label: "Builds tested", value: hunt.looks.length }, pointers: [{ at: hunt.at, label: "first" }] }),
];
const chapters = [30, 11, 23, 4, 20];

/* ---------- 5. Know where it is ---------- */
const names = ["Ana", "Bo", "Cy", "Di", "Eve", "Flo", "Gil"];
const drawersAfter = (count: number, now?: number) => {
  const held = Array.from({ length: 7 }, (_, drawer) => names.slice(0, count).filter((name) => drawerFor(name, 7) === drawer));
  return row(held.map((list) => list.join(" + ")), (i) => (i === now ? (held[i].length > 1 ? "bad" : "now") : held[i].length ? "keep" : "plain"), { under: String, count: { label: "Put away", value: count } });
};

export const findingThingsFast: KitCourse = {
  id: "finding-things-fast", version: 1, title: "Finding things fast", subject: "Software engineering", picture: "coat-rail",
  promise: "Know how to find anything in a pile of a million, and how to tell which way will be quickest.",
  opening: "Every search box, contacts list and map does the same small job: it finds one thing among a lot of things. There are three good ways to do it. By the end you’ll have worked all three with your own hands.",
  can: ["Say how much work a search takes before you run it", "Write a halving search that can’t miss", "Turn “find the first one that…” into a few quick checks", "Explain why a hash table hardly has to look", "Pick the right way for a real job, and say why"],
  terms,
  lessons: [
    {
      id: "look-at-everything", title: "Look at everything", promise: "say how much work a search will take before you run it", minutes: 6, picture: "coat-rail",
      sections: [
        { id: "ticket", title: "You’ve lost your ticket", blocks: [
          { kind: "say", text: ["It’s the end of the night and the cloakroom has 300 coats on one long rail. They went up in the order people arrived, so there’s no pattern to it. The attendant shrugs and starts at the left."] },
          { kind: "guess", id: "coats", ask: "If your luck is as bad as it gets, how many coats do they pick up before they’re holding yours?", min: 1, max: 300, step: 1, start: 90, unit: "coats", answer: 300, near: 12, why: "Yours could be the very last one. Without a ticket or any order, no coat tells you anything about the next." },
        ] },
        { id: "one-at-a-time", title: "One at a time", blocks: [
          { kind: "walk", id: "scan", feed: { title: "Five coats, no order", lead: "Your ticket says 4. The coats are hung any old how." }, title: "Looking for ticket 4", figure: { kind: "cells", label: "Five numbered tickets, checked from the left", frames: scan }, steps: [
            { title: "Five tickets, no order", text: "You want ticket 4. All you can do is start somewhere, so start at the left." },
            { title: "Not this one", text: "7 isn’t 4. That’s one look, and it only rules out one ticket." },
            { title: "Not this one either", text: "2 isn’t 4. Notice what you *didn’t* learn: 4 could still be anywhere to the right.".replace(/\*/g, "**") },
            { title: "Keep going", text: "9 isn’t 4. Three looks, three tickets gone." },
            { title: "There it is", text: "Fourth look. This is called a [[linear-search|linear search]], and it’s the most dependable tool in the box." },
          ] },
          { kind: "aside", tone: "why", title: "Why learn the slow one first?", text: "Because it’s the ruler. Every clever way to search is measured by how much of this it saves you." },
        ] },
        { id: "luck", title: "Good luck, bad luck", blocks: [
          { kind: "say", text: ["Sometimes yours is the first coat. Sometimes it’s the last. So there are three honest answers to “how long will it take?”, and people mostly plan around the [[worst-case|worst case]].", "Programmers call the number of things [[input-size|n]]. Slide it and watch all three answers move."] },
          { kind: "model", id: "sizes", feed: { title: "How bad can the queue get?", lead: "Coats hang in no order, so you check them one at a time." }, title: "How long is the rail?", text: "Change the number of coats.", knobs: [{ id: "n", label: "Coats", min: 10, max: 1000, step: 10, start: 300 }],
            figure: ({ n: coats }) => ({ kind: "bars", label: `Looks needed for ${coats} coats`, max: 1000, frames: [{ bars: [{ label: "Best luck", value: 1, mark: "good" }, { label: "Typical", value: (coats + 1) / 2, shown: `about ${n(Math.round((coats + 1) / 2))}` }, { label: "Worst luck", value: coats, mark: "bad" }] }] }),
            says: ({ n: coats }) => `With ${n(coats)} coats you’ll look at about ${n(Math.round((coats + 1) / 2))} on a typical night, and ${n(coats)} on the worst one.`,
            goal: { text: "Make the worst night exactly twice as bad as it was with 300 coats.", met: ({ n: coats }) => coats === 600, done: "Twice the coats, twice the work. That straight-line link is what makes this way slow on big lists." } },
          { kind: "depth", id: "doubling", feed: {}, question: "Why does twice the list mean twice the work?", levels: [
            "Because each look only rules out one coat. Twice as many coats need twice as many looks.",
            "Say each look takes one second. 300 coats is five minutes at worst, and 600 is ten. The time follows the length in a straight line, so the [[average-case|average case]] doubles too.",
            "The average number of looks is (n + 1) ÷ 2 when the thing is there and every place is equally likely. Double n and that very nearly doubles. Programmers write O(n), which is short for “grows in step with n”, and leave off the ÷ 2 because it doesn’t change the shape.",
          ] },
        ] },
        { id: "code", title: "The same thing in code", blocks: [
          { kind: "walk", id: "scan-code", title: "Read it alongside the tickets", figure: { kind: "pair", label: "A search loop and the list it’s reading", frames: [{}, {}, {}], figures: [
            { kind: "code", label: "A linear search", language: "javascript", code: "function find(list, wanted) {\n  for (let i = 0; i < list.length; i++) {\n    if (list[i] === wanted) return i;\n  }\n  return -1;\n}", frames: [{ lines: [2] }, { lines: [3] }, { lines: [5] }] },
            { kind: "cells", label: "The same five tickets", frames: [row(tickets, (i) => (i === 0 ? "now" : "plain"), { under: String }), row(tickets, (i) => (i === 3 ? "good" : i < 3 ? "gone" : "plain"), { under: String }), row(tickets, () => "gone", { under: String })] },
          ] }, steps: [
            { title: "Walk along the list", text: "`i` is your finger on the rail. It starts at 0, because that’s where lists start counting." },
            { title: "Stop when you find it", text: "If this one matches, hand back where it was. For ticket 4 that’s place 3." },
            { title: "Admit it’s not there", text: "If the loop runs out, the thing isn’t in the list. Lots of code uses `-1` to say so. This is the worst case too: every single one got looked at." },
          ] },
        ] },
        { id: "fair", title: "Is it a bad way to search?", blocks: [
          { kind: "trap", think: "Looking one at a time is what beginners do.", feed: {}, really: "It’s often the right answer.", why: "For a short list, or a list you’ll only search once, it’s hard to beat. There’s nothing to set up and nothing to get wrong." },
          { kind: "check", id: "missing", ask: "You search 80 unsorted names for one that isn’t there. How many do you look at?", choices: [
            { text: "About 40", why: "That’s the typical number when the name **is** there. When it isn’t, you can’t stop early." },
            { text: "All 80", right: true, why: "You can only be sure it’s missing once you’ve seen every name." },
            { text: "None, it isn’t there", why: "You only know that afterwards. The list can’t tell you up front." },
          ] },
          { kind: "explain", id: "say", ask: "A friend asks why their search got slow when their list grew. What do you tell them?", ours: "Each look only rules out one thing, so the work grows in step with the list. Ten times the list is ten times the looking." },
        ] },
      ],
      keeps: [
        { id: "scan-grows", idea: "Looking one at a time takes as many looks as there are things, in the worst case.", ask: "A list goes from 1,000 names to 4,000. What happens to the worst case when you look one at a time?", choices: [{ text: "Four times as many looks", right: true, why: "The work grows in step with the list." }, { text: "Two more looks", why: "That’s what halving would cost. One at a time pays for every extra name." }, { text: "It stays the same", why: "Every extra name is one more you might have to look at." }] },
      ],
    },
    {
      id: "put-it-in-order", title: "Put it in order", promise: "explain why halving finds one in a million in twenty looks", minutes: 8, picture: "sorted-cards",
      sections: [
        { id: "million", title: "A million coats", blocks: [
          { kind: "say", text: ["Now the coats hang in ticket order, and you’ve kept your ticket. The rail has a million coats on it. You can walk to any spot you like and read the number there."] },
          { kind: "guess", id: "looks", ask: "How many tickets do you have to read, even with the worst luck?", min: 1, max: 200, step: 1, start: 100, unit: "looks", answer: mostLooks(1_000_000), near: 4, why: "Twenty. Each look throws away half of what’s left, and a million only halves about twenty times before there’s one coat." },
        ] },
        { id: "middle", title: "Start in the middle", blocks: [
          { kind: "walk", id: "halving", feed: { title: "Fifteen coats, four looks", lead: "Now they hang in ticket order, and yours is 38." }, title: "Looking for ticket 38", figure: { kind: "cells", label: "Fifteen tickets in order", frames: halvingFrames(rail, 38) }, steps: [
            { title: "Fifteen tickets, in order", text: "They’re [[sorted]], smallest on the left. Don’t start at the end. Where would one look teach you the most?" },
            { title: "Read the middle one", text: "It says 23. Yours is 38, which is bigger, so it can’t be here or anywhere to the left. **Eight tickets gone in one look.**" },
            { title: "Middle of what’s left", text: "35. Still too small. Four more gone." },
            { title: "And again", text: "41. Too big this time, so throw away the right side." },
            { title: "Only one left", text: "38. Four looks for fifteen tickets. This is [[binary-search|binary search]]: look in the middle, drop the wrong half, repeat." },
          ] },
          { kind: "check", id: "next-look", ask: "Same fifteen tickets, but you want ticket 11. After reading 23 in the middle, which one do you read next?", choices: [
            { text: "20, the one just before it", why: "That only rules out one ticket. You’d be back to looking one at a time." },
            { text: "11, the middle of the left half", right: true, why: "Seven tickets are left, from 2 to 20. The middle one is 11, so that’s two looks and you’re done." },
            { text: "2, the first one", why: "It’s the smallest, so reading it rules out almost nothing." },
          ] },
        ] },
        { id: "shape", title: "Why it’s so quick", blocks: [
          { kind: "figure", id: "growth", figure: growth(64), caption: "At 64 coats, one at a time can take 64 looks. Halving takes 7. The gap keeps widening." },
          { kind: "model", id: "doubling", feed: { title: "Why a million isn’t scary", lead: "The coats are in order, so every look rules out half." }, title: "Double the rail", text: "Each notch doubles the number of coats.", knobs: [{ id: "k", label: "Doublings", min: 3, max: 30, step: 1, start: 6, show: (k) => n(2 ** k) }],
            figure: ({ k }) => ({ kind: "bars", label: `Looks needed for ${n(2 ** k)} coats`, max: 31, frames: [{ bars: [{ label: "One at a time", value: Math.min(31, 2 ** k), shown: n(2 ** k), mark: "bad" }, { label: "Halving", value: mostLooks(2 ** k), mark: "good" }] }] }),
            says: ({ k }) => `${n(2 ** k)} coats: one at a time could take ${n(2 ** k)} looks. Halving never needs more than ${mostLooks(2 ** k)}.`,
            goal: { text: "Get past a billion coats.", met: ({ k }) => k >= 30, done: "Over a billion coats and 31 looks. Doubling the rail only ever costs one more." } },
          { kind: "depth", id: "log", feed: { title: "How twenty looks can search a million" }, question: "Where does twenty come from?", levels: [
            "Halve a million over and over. After twenty goes, there’s less than one coat left.",
            "1,000,000, then 500,000, then 250,000… Twenty halvings gets you under 1. Counting halvings has a name: it’s the [[logarithm]].",
            "The most looks for n things is ⌊log₂ n⌋ + 1. For a million, log₂ is about 19.9, so that’s 19 + 1 = 20. Programmers write O(log n): add one look, and you can handle twice as much.",
          ] },
        ] },
        { id: "order", title: "It only works in order", blocks: [
          { kind: "trap", think: "Halving works on any list, it’s just faster.", feed: {}, really: "It only works when the list is in order.", why: "Reading 23 told you about the coats on its left **because** they were in order. Shuffle the rail and the middle coat tells you about itself and nothing else." },
          { kind: "check", id: "shuffled", ask: "Your list isn’t sorted. You read the middle one and it’s too small. What can you throw away?", choices: [
            { text: "Everything to its left", why: "Something bigger could easily be hiding on the left. Nothing put it anywhere in particular." },
            { text: "Only the one you read", right: true, why: "Without order, a look only tells you about the thing you looked at." },
            { text: "Everything to its right", why: "Even in a sorted list you’d keep the right side here, because that’s where the bigger ones are." },
          ] },
        ] },
        { id: "worth-it", title: "Is sorting worth it?", blocks: [
          { kind: "worked", id: "payoff", title: "A box of 1,000 unsorted cards", problem: "You’ll be looking things up in this box for a while. Sorting it takes roughly 10,000 comparisons. Is it worth it?", steps: [
            { say: "One at a time, a typical search takes about half the box: **500 looks**." },
            { say: `Halving never needs more than **${mostLooks(1000)} looks**, because 1,000 only halves about ten times.` },
            { say: "So how much does each search save?", yours: { ask: "How many looks does sorting save on each search?", choices: [{ text: "About 490", right: true, why: "500 one at a time, less 10 for halving." }, { text: "About 50", why: "Check the subtraction: 500 less 10." }, { text: "About 10,000", why: "That’s what the sorting costs. The saving is per search." }] } },
            { say: "Now set the saving against the cost.", yours: { ask: "After about how many searches has the sorting paid for itself?", choices: [{ text: "About 21", right: true, why: "10,000 ÷ 490 is a little over 20. Search less than that and it wasn’t worth it." }, { text: "Straight away", why: "The first search saves 490 looks, but you’ve already spent 10,000." }, { text: "About 1,000", why: "That’s the number of cards. Divide what it costs by what each search saves." }] } },
          ] },
          { kind: "machine", machine: "half-and-half", text: "Fifteen columns, sorted by height. Find the one you want with as few looks as you can." },
          { kind: "explain", id: "say", ask: "How would you explain halving to someone holding a phone book?", ours: "Open it in the middle. If your name comes later, the whole first half is useless, so ignore it and open the middle of what’s left. It only works because the names are in order." },
        ] },
      ],
      keeps: [
        { id: "halving-order", idea: "Halving needs the list to be in order. That’s what makes one look rule out half.", ask: "When can you use binary search?", choices: [{ text: "When the list is in order", right: true, why: "Order is what lets the middle one speak for a whole side." }, { text: "On any list", why: "In a shuffled list, the middle one only tells you about itself." }, { text: "Only on short lists", why: "It shines on long ones. A billion things takes about 30 looks." }] },
        { id: "doubling-one", idea: "Double the list and halving needs just one more look.", ask: "Halving takes 20 looks on a million things. What about two million?", choices: [{ text: "21", right: true, why: "The first look takes you back down to a million." }, { text: "40", why: "Twice the things isn’t twice the looks here. The first look halves it." }, { text: "20", why: "Close. It needs one more to get back to a million." }] },
      ],
    },
    {
      id: "never-lose-it", title: "Never lose it", promise: "write a halving search that can’t miss", minutes: 9, picture: "markers",
      sections: [
        { id: "history", title: "Easy to say, hard to write", blocks: [
          { kind: "say", text: ["You could explain halving to a ten-year-old. Writing it so it’s right every time took the experts a good deal longer.", "The first one appeared in print in 1946. It only worked for some lengths of list."] },
          { kind: "guess", id: "years", ask: "How many years until somebody published one that worked for every length?", min: 0, max: 30, step: 1, start: 3, unit: "years", answer: 16, near: 3, why: "It was 1962. The idea was never the hard part. The edges were." },
          { kind: "figure", id: "timeline", caption: "It didn’t end in 1962, either.", figure: { kind: "timeline", label: "How long it took to get right", events: [
            { when: "1946", title: "First published", body: "The first binary search appears in print. It has limits on which list lengths it can handle." },
            { when: "1962", title: "First one right for every length", body: "Sixteen years later, somebody publishes a version with no gaps." },
            { when: "1986", title: "A proof in a textbook", body: "Jon Bentley’s **Programming Pearls** proves its version correct, and tests it." },
            { when: "2006", title: "Still wrong", body: "Joshua Bloch reports that the same version, by then in Java’s own library for about nine years, breaks on huge lists. The sum in the middle gets too big." },
          ], frames: [{ at: 0 }] } },
        ] },
        { id: "promise", title: "Make a promise and keep it", blocks: [
          { kind: "say", text: ["The trick is to say one thing that has to stay true the whole way through: **if it’s in the list at all, it’s between lo and hi.** A promise like that is called an [[invariant]]. Every line below either sets it up or keeps it.", "Each place in the list has an [[index]], counted from 0. `lo` and `hi` are the two ends of where it could still be."] },
          { kind: "walk", id: "invariant", title: "Finding 24", figure: { kind: "pair", label: "The search and the list it’s reading", frames: [{}, {}, {}, {}, {}], figures: [
            { kind: "code", label: "Binary search", language: "javascript", code: findCode, frames: [{ lines: [2, 3] }, { lines: [5, 7] }, { lines: [5, 8] }, { lines: [5, 6] }, { lines: [4, 10] }] },
            { kind: "cells", label: "Seven numbers in order", frames: [between(0, 6), between(one.lo, one.hi, one.mid, false, 1), between(two.lo, two.hi, two.mid, false, 2), between(three.lo, three.hi, three.mid, true, 3), row(small, () => "gone", { under: String, count: { label: "Looks", value: 3 } })] },
          ] }, steps: [
            { title: "Set it up", text: "Before we’ve looked, 24 could be anywhere. So `lo` is the first place and `hi` is the last. The promise holds." },
            { title: "19 is too small", text: "24 can’t be at 3 or before it, so `lo` moves to 4. We stepped **past** the one we read, because we know it isn’t that one." },
            { title: "31 is too big", text: "24 can’t be at 5 or after it, so `hi` moves to 4. Now `lo` and `hi` point at the same place, and there’s still one to check." },
            { title: "Found it", text: "The middle of 4 and 4 is 4, and there’s 24. If the loop had stopped when `lo` and `hi` met, we’d have missed it. That’s why it says `<=`." },
            { title: "And if it isn’t there?", text: "Then `lo` steps past `hi`. There’s nowhere left it could be, so by the promise it’s not in the list. Return `-1` and mean it." },
          ] },
        ] },
        { id: "edges", title: "Try the awkward ones", blocks: [
          { kind: "worked", id: "edge-cases", title: "One item, and none", problem: "Most search bugs hide at the edges. Run the code in your head on two tiny lists.", steps: [
            { say: "Take the list `[5]` and look for 5. `lo` is 0 and `hi` is 0. The loop runs because 0 is at most 0, `mid` is 0, and it’s found." },
            { say: "Now look for 3 in that same list.", yours: { ask: "5 is too big. What does `hi` become?", choices: [{ text: "-1", right: true, why: "`mid - 1` is -1. Now `lo` is past `hi`, so the loop stops and it returns -1." }, { text: "0", why: "That’s `mid`. The code goes one further, because we know it isn’t that one." }, { text: "1", why: "`hi` moves left when the number’s too big." }] } },
            { say: "Last one: the empty list, `[]`.", yours: { ask: "What happens?", choices: [{ text: "The loop never runs, and it returns -1", right: true, why: "`hi` starts at -1, so `lo <= hi` is false straight away." }, { text: "It crashes on the first look", why: "It never takes a look. `hi` starts below `lo`." }, { text: "It returns 0", why: "0 would mean “it’s in the first place”, and there isn’t one." }] } },
          ] },
        ] },
        { id: "break-it", title: "Now break it", blocks: [
          { kind: "check", id: "forever", ask: "Someone tidies `hi = mid - 1` into `hi = mid`. What goes wrong?", choices: [
            { text: "It can go round forever", right: true, why: "Look for 3 in `[5]`. `lo`, `mid` and `hi` are all 0, and `hi = mid` leaves them at 0. Nothing changes, so nothing ends." },
            { text: "Nothing, it’s just one extra look", why: "Usually that’s all you’d notice, which is what makes it nasty. Try it on a one-item list." },
            { text: "It skips the right answer", why: "It keeps too much rather than too little, so it won’t skip. The trouble is that it can stop shrinking." },
          ] },
          { kind: "say", text: ["Then there’s the 2006 one. Many languages keep whole numbers in a box of a fixed size. In Java the biggest an `int` can be is 2,147,483,647. The old code found the middle with `(lo + hi) / 2`, and on a huge list `lo + hi` doesn’t fit. That’s [[overflow]]."] },
          { kind: "model", id: "too-big", title: "Where does adding break?", text: "This is the last look of a search near the far end of the list.", knobs: [{ id: "m", label: "Length of the list", min: 100, max: 2000, step: 100, start: 300, show: (m) => `${n(m)} million` }],
            figure: ({ m }) => { const sum = (m * 1e6 - 1) * 2; return { kind: "bars", label: "The biggest sum against the biggest number that fits", max: 4_000_000_000, frames: [{ bars: [{ label: "lo + hi", value: sum, shown: `${n(Math.round(sum / 1e6))} million`, mark: sum > limit ? "bad" : "good" }, { label: "Largest int", value: limit, shown: "2,147 million" }] }] }; },
            says: ({ m }) => ((m * 1e6 - 1) * 2 > limit ? "Too big. It wraps round to a negative number, and the search looks at a place that doesn’t exist." : "It fits, so the search works. Every test you’d think to run would pass."),
            goal: { text: "Find the length where it breaks.", met: ({ m }) => (m * 1e6 - 1) * 2 > limit, done: "A little over a billion items. `lo + (hi - lo) / 2` gives the same middle and never leaves the box, so that’s what our code does. JavaScript’s own numbers have more room, but the habit is worth keeping." } },
          { kind: "trap", think: "It passed all my tests, so it’s right.", feed: { lead: "A search that shipped with Java added two numbers and overflowed, once lists got long enough." }, really: "Tests show it works where you looked.", why: "That bug sat in Java’s library for about nine years. The promise is what covers the lists you didn’t try." },
          { kind: "explain", id: "say", ask: "What’s the promise, and why does it mean the search can’t miss?", ours: "If it’s in the list, it’s between lo and hi. Every step only throws away places it can’t be, so that stays true. When nothing’s left between them, it wasn’t there." },
        ] },
      ],
      keeps: [
        { id: "promise", idea: "If it’s in the list at all, it’s between lo and hi. Every step keeps that true.", ask: "What does the search promise the whole way through?", choices: [{ text: "If it’s there, it’s between lo and hi", right: true, why: "Each step only drops places it can’t be." }, { text: "The middle is always the answer", why: "Only the last middle is, and only if it’s there." }, { text: "lo is always smaller than hi", why: "They meet on the last look, and cross when it isn’t there." }] },
      ],
    },
    {
      id: "the-first-one", title: "The first one that counts", promise: "turn “find the first one that…” into a handful of checks", minutes: 9, picture: "first-broken",
      sections: [
        { id: "build", title: "Which one broke it?", blocks: [
          { kind: "say", text: ["Your app worked last month. Today it doesn’t. There have been 64 versions since, and one of them brought the bug in. Once it was in, it stayed in. Testing a version takes you ten minutes."] },
          { kind: "guess", id: "builds", ask: "You know version 64 is broken. How many do you have to test to find the first broken one?", min: 1, max: 64, step: 1, start: 32, unit: "tests", answer: Math.log2(64), near: 1, why: "Six. That’s an hour instead of a whole day. You’re not looking for a number this time, you’re looking for where “fine” turns into “broken”." },
          { kind: "aside", tone: "wild", title: "This one has a name", text: "Git, the tool most programmers keep their code in, does it for you. The command is `git bisect`." },
        ] },
        { id: "flip", title: "Look for the flip", blocks: [
          { kind: "walk", id: "bisect", feed: { title: "Which version broke it?", lead: "Something broke along the way, and every version since has had the bug." }, title: "Ten versions, first broken one", figure: { kind: "cells", label: "Ten versions of an app in order", frames: huntFrames }, steps: [
            { title: "What we know", text: "Version 10 is broken. The first broken one is somewhere from 1 to 10." },
            { title: "Test version 5", text: "It works, so 1 to 5 are all fine. The break came later." },
            { title: "Test version 8", text: "Broken. But don’t stop! 8 might be the first, or the break might have come sooner. **Keep 8 and look left.**" },
            { title: "Test version 7", text: "Broken as well. Keep it, and look left again." },
            { title: "Test version 6", text: "Works. So the break came after 6." },
            { title: "That’s the one", text: "6 is fine and 7 is broken, so 7 brought the bug in. The spot between them is the [[boundary]]." },
          ] },
          { kind: "check", id: "keep-it", ask: "When a test comes back broken, why don’t you throw that version away?", choices: [
            { text: "It could be the first broken one", right: true, why: "In the last lesson we were after an exact match, so a wrong one was out. Here a yes might be the very yes we want." },
            { text: "The test might be wrong", why: "Then you’d have a different problem. We trust the test, and we still keep it." },
            { text: "You need it to work out the middle", why: "The middle comes from the two ends, whatever they are." },
          ] },
        ] },
        { id: "one-way", title: "One-way questions", blocks: [
          { kind: "say", text: ["This works on more than versions. All you need is a yes-or-no question that flips **once** and never flips back. That’s a [[monotonic|one-way]] question. If the answer can wobble, one test tells you nothing about its neighbours."] },
          { kind: "sort", id: "one-way", ask: "Which of these could you halve?", bins: ["Flips once", "Can wobble"], items: [
            { text: "Has the bath overflowed by minute n?", bin: 0, why: "Once it has, it has." },
            { text: "Is it raining at minute n?", bin: 1, why: "Rain can stop and start again." },
            { text: "Is a ladder n metres long enough to reach the roof?", bin: 0, why: "If 4 metres reaches, 5 does too." },
            { text: "Is n an even number?", bin: 1, why: "It flips at every single step." },
            { text: "Is page n past the start of chapter 5?", bin: 0, why: "No until it starts, yes from there on." },
            { text: "Is the shop busy at hour n?", bin: 1, why: "It fills at lunch and empties again." },
          ] },
        ] },
        { id: "answers", title: "Search for the answer itself", blocks: [
          { kind: "say", text: ["Here’s the surprising part. There doesn’t have to be a list. You can halve the **possible answers**.", "A book has five chapters, 30, 11, 23, 4 and 20 pages long. You want to finish in 6 evenings. You never start a second chapter in the same evening. How few pages can you get away with each night?"] },
          { kind: "model", id: "pace", title: "Pages a night", text: "Try a few by hand first.", knobs: [{ id: "p", label: "Pages", min: 4, max: 30, step: 1, start: 12 }],
            figure: ({ p }) => ({ kind: "bars", label: `Evenings for each chapter at ${p} pages a night`, max: 8, frames: [{ bars: chapters.map((pages, i) => ({ label: `Chapter ${i + 1}, ${pages} pages`, value: Math.ceil(pages / p), shown: Math.ceil(pages / p) === 1 ? "1 evening" : `${Math.ceil(pages / p)} evenings` })) }] }),
            says: ({ p }) => { const total = evenings(chapters, p); return `${p} pages a night takes ${total} evenings. ${total <= 6 ? "That’s in time." : `That’s ${total - 6} too many.`}`; },
            goal: { text: "Find the fewest pages that still finishes in 6 evenings.", met: ({ p }) => p === 23, done: "23. At 22, chapter 3 spills into a second evening. And notice that “is this fast enough?” is a one-way question." } },
          { kind: "worked", id: "pace-halved", title: "Now let halving do it", problem: "The answer is somewhere from 1 to 30 pages. Ask one thing of each number you try: does it finish in 6 evenings?", steps: [
            { say: `Try the middle, 15. That takes ${evenings(chapters, 15)} evenings. Too slow, so the answer is 16 or more.` },
            { say: `Middle of 16 to 30 is 23. That takes ${evenings(chapters, 23)}. It works.`, yours: { ask: "23 works. What now?", choices: [{ text: "Keep 23 and look lower", right: true, why: "It might be the smallest that works. The range is now 16 to 23." }, { text: "Stop, that’s the answer", why: "It turns out to be, but you don’t know that yet. 16 to 22 haven’t been ruled out." }, { text: "Look higher", why: "Anything higher works too. You want the fewest." }] } },
            { say: `Middle of 16 to 23 is 19. That takes ${evenings(chapters, 19)}, so go up. Then 21 takes ${evenings(chapters, 21)}, and 22 takes ${evenings(chapters, 22)}.`, yours: { ask: "So what’s the answer?", choices: [{ text: "23", right: true, why: "22 is too slow and 23 is fast enough. Five tries, instead of up to thirty." }, { text: "22", why: "22 takes 7 evenings, one too many." }, { text: "21", why: "21 takes 7 evenings as well." }] } },
          ] },
          { kind: "explain", id: "say", ask: "What has to be true of a question before you can halve it?", ours: "It has to flip once. Everything before the boundary is a no and everything after is a yes, so one answer tells you about a whole side." },
        ] },
      ],
      keeps: [
        { id: "one-way", idea: "If a yes-or-no question flips once and stays flipped, you can halve your way to the flip.", ask: "Which of these can you halve to find where it changes?", choices: [{ text: "Has the parcel left by day n?", right: true, why: "Once it’s left, it’s left." }, { text: "Is it windy on day n?", why: "Wind comes and goes, so one day tells you nothing about the next." }, { text: "Is day n a Tuesday?", why: "It flips every week." }] },
      ],
    },
    {
      id: "know-where-it-is", title: "Know where it is", promise: "explain why a hash table hardly has to look", minutes: 8, picture: "card-drawer",
      sections: [
        { id: "no-looking", title: "What if you didn’t have to look?", blocks: [
          { kind: "say", text: ["Halving is quick, but it still hunts. Here’s a different idea: **work out** where something is from its name alone, then go straight there."] },
          { kind: "guess", id: "cards", ask: "A million names in a cabinet with plenty of drawers. How many cards do you read to find one of them?", min: 1, max: 20, step: 1, start: 12, unit: "cards", answer: 2, near: 1, why: "One or two. It hardly matters how many names there are, because you never go near the other drawers." },
          { kind: "figure", id: "drawer", figure: { kind: "picture", label: "A drawer of cards", picture: "card-drawer", spots: [
            { id: "front", x: 33, y: 78, label: "The drawer", body: "One of many. Each has a number on the front." },
            { id: "cards", x: 55, y: 48, label: "The cards", body: "Usually one or two. If two names share a drawer, you check both." },
            { id: "case", x: 80, y: 26, label: "The cabinet", body: "All the drawers together are the [[hash-table|hash table]]." },
          ], frames: [{ spots: ["front", "cards", "case"] }] }, caption: "Press the dots." },
        ] },
        { id: "recipe", title: "A recipe for a number", blocks: [
          { kind: "say", text: ["You need a recipe that turns a name into a drawer number. It must give the same answer every time. That recipe is a [[hash]].", "Ours is simple enough to do on paper. Number the letters, A is 1 and Z is 26. Add them up. Divide by 7 and keep the remainder, because there are 7 drawers."] },
          { kind: "walk", id: "fill", title: "Seven people, seven drawers", figure: { kind: "cells", label: "Seven drawers, numbered 0 to 6", frames: [drawersAfter(0), ...[1, 2, 6, 7].map((count) => drawersAfter(count, drawerFor(names[count - 1], 7))), drawersAfter(7, drawerFor("Eve", 7))] }, steps: [
            { title: "Seven empty drawers", text: "They’re numbered from 0, because a remainder can be 0." },
            { title: "Ana", text: `1 + 14 + 1 is ${letterSum("Ana")}. Divide by 7 and there’s ${drawerFor("Ana", 7)} left over. Ana goes in drawer ${drawerFor("Ana", 7)}.` },
            { title: "Bo", text: `2 + 15 is ${letterSum("Bo")}, which leaves ${drawerFor("Bo", 7)}. Drawer ${drawerFor("Bo", 7)}.` },
            { title: "Cy, Di, Eve and Flo", text: `Same recipe each time. Flo’s letters make ${letterSum("Flo")}, which leaves ${drawerFor("Flo", 7)}. So far everyone’s got a drawer to themselves.` },
            { title: "Gil lands on Cy", text: `Gil makes ${letterSum("Gil")}, which leaves ${drawerFor("Gil", 7)}. Cy’s already there. That’s a [[collision]], and it’s fine: both go in, and you check two cards instead of one.` },
            { title: "Now find Eve", text: `5 + 22 + 5 is ${letterSum("Eve")}, which leaves ${drawerFor("Eve", 7)}. Open drawer ${drawerFor("Eve", 7)}. There she is. **One look**, and you never read anybody else’s card.` },
          ] },
          { kind: "check", id: "ed", ask: "Where does Ed go? E is 5 and D is 4.", choices: [
            { text: "Drawer 2", right: true, why: "5 + 4 is 9, and 9 divided by 7 leaves 2. Ed shares with Ana." },
            { text: "Drawer 9", why: "There isn’t a drawer 9. Divide by 7 and keep what’s left over." },
            { text: "The first empty one", why: "Then you’d have to hunt for Ed later. The number has to come from the name." },
          ] },
        ] },
        { id: "crowded", title: "When drawers get crowded", blocks: [
          { kind: "say", text: ["Collisions cost a little, and they cost more as the drawers fill. How full they are is called the [[load]]."] },
          { kind: "model", id: "load", feed: { title: "How many cards in a drawer?", lead: "A recipe turns each name into a drawer number. More drawers, fewer names in each." }, title: "People and drawers", text: "Assume the hash spreads people evenly.", knobs: [{ id: "people", label: "People", min: 20, max: 400, step: 20, start: 200 }, { id: "drawers", label: "Drawers", min: 10, max: 200, step: 10, start: 20 }],
            figure: ({ people, drawers }) => ({ kind: "bars", label: "Cards you check to find somebody", max: 21, frames: [{ bars: [{ label: "Typical search", value: 1 + (people - 1) / (2 * drawers), shown: n(1 + (people - 1) / (2 * drawers)), mark: 1 + (people - 1) / (2 * drawers) <= 2 ? "good" : "bad" }, { label: "The goal", value: 2, shown: "2" }] }] }),
            says: ({ people, drawers }) => `About ${n(people / drawers)} people to a drawer, so you check about ${n(1 + (people - 1) / (2 * drawers))} cards to find one.`,
            goal: { text: "Keep all 200 people, and get it to 2 cards or fewer.", met: ({ people, drawers }) => people === 200 && 1 + (people - 1) / (2 * drawers) <= 2, done: "100 drawers does it. This is what a real table does for you: when it gets crowded it adds drawers and moves everyone across." } },
          { kind: "depth", id: "size", question: "Why doesn’t it slow down as the list grows?", levels: [
            "Because you go straight to the right drawer. How many other drawers there are doesn’t matter.",
            "The recipe takes the same time for any name, and the drawer holds only a card or two. If the drawers grow along with the people, that stays true at any size.",
            "With n things in m drawers and an even spread, finding one takes about 1 + (n − 1) ÷ 2m looks. Keep n ÷ m below a fixed number and that’s a constant, written O(1). It’s an average, though: if every name landed in one drawer, you’d be back to looking at them all.",
          ] },
        ] },
        { id: "catch", title: "What it can’t do", blocks: [
          { kind: "trap", think: "Hash tables are the fastest, so always use one.", feed: { lead: "A hash table is a row of drawers, with a rule for which drawer each thing goes in." }, really: "They’re the fastest at one question: “where’s this exact thing?”", why: "Drawers are in no useful order. Ask for everyone from A to C, or for whoever comes next after Di, and you’d have to open every drawer." },
          { kind: "figure", id: "versus", caption: "Neither one wins. They answer different questions.", figure: { kind: "compare", label: "A hash table next to a sorted list", sides: [
            { title: "Hash table", picture: "card-drawer", points: ["Finds an exact match in a look or two", "Can’t tell you what’s nearby", "Takes extra room, to keep drawers from crowding", "New things go in quickly"] },
            { title: "Sorted list", picture: "coat-rail", points: ["Finds an exact match in about log₂ n looks", "Finds the next one, the first one, or a range", "Takes no extra room", "New things have to be squeezed into place"] },
          ], frames: [{ points: 4 }] } },
          { kind: "machine", machine: "drawer-finder", text: "Put seven friends away and find them again. Then make the recipe worse, and see what happens." },
          { kind: "explain", id: "say", ask: "How can it find a name without searching?", ours: "It works out the drawer from the name, using the same recipe it used to put it away. So it goes straight there and only checks the card or two inside." },
        ] },
      ],
      keeps: [
        { id: "hash-why", idea: "A hash turns a name into a drawer number, so you go straight there.", ask: "Why is looking something up in a hash table so quick?", choices: [{ text: "The name tells you which drawer to open", right: true, why: "The same recipe that put it away finds it again." }, { text: "The names are kept in order", why: "They aren’t. That’s exactly what it gives up." }, { text: "It checks every drawer at once", why: "It only opens one." }] },
        { id: "hash-limit", idea: "A hash table can’t tell you what comes next, or give you a range.", ask: "Which question is a hash table bad at?", choices: [{ text: "Who’s between Kim and Lee?", right: true, why: "Drawers are in no useful order, so you’d have to open them all." }, { text: "What’s Kim’s number?", why: "That’s one exact name. It’s what the table is best at." }, { text: "Is Lee in here?", why: "Open one drawer and look." }] },
      ],
    },
    {
      id: "pick-the-right-one", title: "Pick the right one", promise: "choose the right way for a real job, and defend it", minutes: 8, picture: "tray",
      sections: [
        { id: "three", title: "Three good tools", blocks: [
          { kind: "say", text: ["You’ve got three ways now. None of them is best. Each one is a [[trade-off]] between the work you do up front and the work you do every time."] },
          { kind: "figure", id: "table", caption: "For a million things.", figure: { kind: "table", label: "Three ways to find one thing in a million", head: ["", "One at a time", "Halving", "Hash table"], rows: [
            ["Typical looks", "about 500,000", `at most ${mostLooks(1_000_000)}`, "1 or 2"],
            ["Set up first", "nothing", "put it in order", "put everything in drawers"],
            ["Exact match", "yes", "yes", "yes"],
            ["Ranges, or next one along", "yes, slowly", "yes", "no"],
            ["Best when", "it’s short, or you’ll look once", "it’s in order already, or you need ranges", "you look up exact things all day"],
          ], frames: [{}] } },
        ] },
        { id: "deciding", title: "Two questions decide it", blocks: [
          { kind: "walk", id: "decide", title: "Which way?", figure: { kind: "flow", label: "Choosing a way to search", nodes: [
            { id: "often", label: "Will you look more than a few times?", x: 50, y: 12 }, { id: "scan", label: "One at a time", detail: "No set-up", x: 16, y: 50 },
            { id: "range", label: "Do you need order, ranges or “the first one that…”?", x: 66, y: 50 }, { id: "halve", label: "Halving", detail: "Sort it once", x: 40, y: 88 }, { id: "hash", label: "Hash table", detail: "Drawers", x: 86, y: 88 },
          ], links: [{ from: "often", to: "scan", label: "No" }, { from: "often", to: "range", label: "Yes" }, { from: "range", to: "halve", label: "Yes" }, { from: "range", to: "hash", label: "No" }], frames: [{ lit: ["often"] }, { lit: ["often", "scan"] }, { lit: ["often", "range"] }, { lit: ["often", "range", "halve"] }, { lit: ["often", "range", "hash"] }] }, steps: [
            { title: "Start with how often", text: "Setting up only pays off if you’ll use it. So ask this first." },
            { title: "Just once? Look through it", text: "Sorting or filling drawers takes longer than one careful look. For a short list, that’s true even if you look often." },
            { title: "Often? Ask what you need back", text: "Are you after one exact thing, or something about its neighbours?" },
            { title: "Neighbours matter: halving", text: "Ranges, the closest match, the first one past a line. They all need order." },
            { title: "Exact things: hash table", text: "Same name in, same answer out, all day long. Drawers win." },
          ] },
          { kind: "check", id: "over-twenty", ask: "A shop’s site keeps showing “the cheapest one over £20”. It asks thousands of times a day. Which way?", choices: [
            { text: "Halving, with the prices in order", right: true, why: "“Over £20” is a one-way question once the prices are in order. Halve to the first yes." },
            { text: "A hash table on the price", why: "That finds things priced at exactly £20. It can’t tell you what comes next." },
            { text: "One at a time", why: "It’d work. You’d just pay for it thousands of times a day." },
          ] },
        ] },
        { id: "sort-them", title: "Your turn", blocks: [
          { kind: "sort", id: "jobs", ask: "What would you reach for?", bins: ["One at a time", "Halving", "Hash table"], items: [
            { text: "Check a password against a list of ten banned ones", bin: 0, why: "Ten things. Setting anything up would take longer." },
            { text: "Show every event between 2 and 5 pm", bin: 1, why: "It’s a range, so you want them in time order." },
            { text: "Look up a customer by their exact ID, thousands of times a minute", bin: 2, why: "Exact match, over and over." },
            { text: "Search one scanned file, once", bin: 0, why: "You’d read it all to set anything up. So just read it." },
            { text: "Find the first version that broke the app", bin: 1, why: "It flips once, so halve to the flip." },
            { text: "Count how often each word appears in a book", bin: 2, why: "One drawer per word, and add one each time you see it." },
          ] },
          { kind: "order", id: "speed", ask: "For an exact match in a million things, put these in order from fewest looks to most.", items: ["Hash table", "Halving a sorted list", "One at a time"], why: "One or two, then at most twenty, then about half a million." },
        ] },
        { id: "defend", title: "Defend your choice", blocks: [
          { kind: "worked", id: "library", title: "A library with 40,000 books", problem: "Staff scan barcodes all day to check books in and out. Once a week, someone prints every book added between two dates. How should it be stored?", steps: [
            { say: "Split it into the questions people really ask. There are two." },
            { say: "First, the barcode scan.", yours: { ask: "Which fits the barcode desk?", choices: [{ text: "Hash table on the barcode", right: true, why: "An exact match, all day long." }, { text: "One at a time", why: "About 20,000 looks for every scan. The queue would notice." }, { text: "Sorted by date added", why: "The desk has a barcode, not a date. That order doesn’t help." }] } },
            { say: "Then the weekly list.", yours: { ask: "And the dates?", choices: [{ text: "A list kept in date order", right: true, why: "Halve to the first date, then read along until the last." }, { text: "The same hash table", why: "It’d have to open every drawer to find the dates." }, { text: "It can’t be done", why: "It can. It just needs a different arrangement." }] } },
            { say: "So keep **both**: the books once, and two ways in. Databases do exactly this. They call each way in an index, and each one costs a little room and a little work whenever a book is added." },
          ] },
          { kind: "check", id: "once", ask: "You’ve been handed 5,000 unsorted receipts and asked if one of them is from the 9th. You’ll never look at them again. What do you do?", choices: [
            { text: "Sort them, then halve", why: "Sorting takes far more looks than reading them once." },
            { text: "Look through them once", right: true, why: "5,000 looks at worst, and nothing to set up. Slow and simple wins when it’s only once." },
            { text: "Put them in drawers by date", why: "You’d have to read every receipt to file it. By then you’d have found it." },
          ] },
          { kind: "explain", id: "say", ask: "Think of something you look up a lot. Which way does it use, and why does that suit it?", ours: "A phone’s contacts list is kept in order, because you scroll it and jump to a letter. When someone rings, it needs the name for one exact number, and that’s a job for a hash table or an index." },
        ] },
      ],
      keeps: [
        { id: "choose", idea: "Ask how often you’ll look, then whether you need order. Those two settle it.", ask: "You need every order placed last week, and you’ll ask often. What suits it?", choices: [{ text: "Keep them in date order and halve", right: true, why: "A range needs order." }, { text: "A hash table on the order number", why: "Great for one exact order. No help with a week of them." }, { text: "Look through them all each time", why: "It works, but you’ll pay for it every time you ask." }] },
      ],
    },
  ],
  sources: [
    { title: "Extra, Extra: Read All About It: Nearly All Binary Searches and Mergesorts are Broken", by: "Joshua Bloch, Google Research, 2006", url: "https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/", for: "The history and the number that got too big" },
  ],
};
