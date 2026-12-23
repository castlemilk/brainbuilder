import type { CellsFrame, Choice, GridFrame, KitLesson, RowsFrame } from "../types";
import { beside, cells, distinctSteps, exclusiveProducts, js, line, mergeSteps, n, named, pairSteps, places, things, total } from "./run";

/* ---------- Array indexing ---------- */
const boxes = [3, 8, 12, 19, 24, 31, 40, 52];
const start = 1000, wide = 8;
/** Opens a gap at `place` by moving things along from the end, one at a time. */
function openUp(list: readonly number[], place: number, value: number): CellsFrame[] {
  const row: { id: string; text: string | number }[] = [...places(list), { id: "gap", text: "" }];
  const frames: CellsFrame[] = [{ cells: things(row, undefined, String), count: { label: "moved", value: 0 } }];
  for (let i = list.length; i > place; i -= 1) {
    [row[i], row[i - 1]] = [row[i - 1], row[i]];
    frames.push({ cells: things(row, (_, at) => (at === i ? "now" : at > i ? "keep" : "plain"), String), count: { label: "moved", value: list.length - i + 1 } });
  }
  row[place] = { id: "gap", text: value };
  frames.push({ cells: things(row, (id, at) => (id === "gap" ? "good" : at > place ? "keep" : "plain"), String), count: { label: "moved", value: list.length - place } });
  return frames;
}
const insertCode = `function insertAt(list, place, value) {
  for (let i = list.length; i > place; i--) {
    list[i] = list[i - 1];
  }
  list[place] = value;
}`;
const insertFrames = openUp([3, 8, 12, 19], 1, 5);

const arrayIndexing: KitLesson = {
  id: "array-indexing", title: "Array indexing", promise: "say why reading place 500 is as quick as reading place 1, and what that speed costs", minutes: 6, picture: "card-drawer",
  sections: [
    { id: "street", title: "A street of boxes", blocks: [
      { kind: "say", text: ["An [[array]] keeps its values in one unbroken row, and every box is the same size. That sounds like a small detail. It’s the whole trick.", "If you know where the row starts and how wide a box is, you never have to walk along it. You work out where to go, and go."] },
      { kind: "model", id: "address", feed: { title: "How a computer finds a box without counting", lead: "Every box is 8 wide, and the first starts at 1,000." }, title: "Jump to a box", text: "This row starts at address 1,000 and each box takes up 8. Pick a place.", knobs: [{ id: "i", label: "Place", min: 0, max: 7, step: 1, start: 2 }],
        figure: ({ i }) => ({ kind: "cells", label: "Eight boxes in a row, numbered from 0", frames: [line(boxes, (at) => (at === i ? "now" : "plain"), { under: String, count: { label: "is where it lives", value: n(start + i * wide) } })] }),
        says: ({ i }) => `1,000 + ${i} × 8 = ${n(start + i * wide)}. One sum, one jump, and you’re holding ${boxes[i]}.`,
        goal: { text: "Find the box that lives at 1,040.", met: ({ i }) => i === 5, done: "40 past the start, in steps of 8, is place 5. The computer does that sum every time you write `list[5]`." } },
      { kind: "check", id: "first-place", ask: "Why does the first box have [[index|place]] 0 and not 1?", choices: [
        { text: "It’s 0 boxes away from the start", right: true, why: "The number says how far to go. The first box is already there, so you go nowhere." },
        { text: "Computers can’t count from 1", why: "They can, and a few languages do. Counting from 0 just makes the sum shorter." },
        { text: "Box 0 is kept empty", why: "Nothing’s wasted. Box 0 holds your first value." },
      ] },
    ] },
    { id: "cost", title: "What the speed costs", blocks: [
      { kind: "say", text: ["The sum only works if the row has no gaps and nothing’s out of place. So when you slip something into the middle, everything after it has to budge up."] },
      { kind: "walk", id: "insert", feed: { title: "Making room for one more", lead: "A row with no gaps, and a 5 that belongs near the front." }, title: "Put 5 after the 3", figure: { kind: "cells", label: "A row of four values with one spare box at the end", frames: insertFrames }, steps: [
        { title: "One spare box", text: "5 belongs at place 1, but 8 is sitting there. The only free box is at the far end." },
        { title: "Start at the end", text: "19 moves along one. If you started from the other end you’d write over something you still need." },
        { title: "Then the next", text: "12 moves into the box 19 left." },
        { title: "And the next", text: "8 moves too. Now place 1 is free." },
        { title: "In it goes", text: "One new value, and three old ones had to move. The nearer the front you go, the more has to move." },
      ] },
      { kind: "guess", id: "front", ask: "A row holds 1,000 names. You add one at the very front. How many names have to move?", min: 0, max: 1000, step: 10, start: 300, unit: "names", answer: 1000, near: 20, why: "All of them. Every name after the gap shifts by one, and at the front that’s everybody." },
    ] },
    { id: "jobs", title: "What it’s good at", blocks: [
      { kind: "sort", id: "jobs", ask: "Which of these is one jump, and which means shuffling things along?", bins: ["One jump", "Shuffling along"], items: [
        { text: "Show the 40th photo", bin: 0, why: "You’ve got the place, so it’s one sum." },
        { text: "Take out the second song in a long playlist", bin: 1, why: "Everything after it closes the gap." },
        { text: "Change the score in box 3", bin: 0, why: "Jump there and write over it. Nothing else moves." },
        { text: "Put a name at the front of the line", bin: 1, why: "Everybody steps back one." },
        { text: "Drop the last item", bin: 0, why: "Nothing comes after it, so nothing moves." },
      ] },
      { kind: "trap", feed: {}, think: "Looking things up in an array is quick.", really: "Going to a place is quick. Finding a value isn’t.", why: "`list[500]` is one jump. “Which box holds 31?” is a different question, and unless the row’s in order you’d have to look in every box." },
      { kind: "depth", id: "constant", question: "Is it really the same for a million boxes?", levels: [
        "Yes. It’s one multiplication and one addition, however long the row is.",
        "The place goes into the same little sum whether it’s 3 or 3,000,000, so the work doesn’t grow with the list. Programmers write that as O(1), for “the same, whatever the size”.",
        "O(1) is about how the work grows, and not about seconds. A real computer keeps recently used memory close by, so walking along neighbours is quicker than jumping all over a huge array. Both are still one sum per read. It’s inserting that grows: O(n), because up to n values shift.",
      ] },
    ] },
    { id: "code", title: "Making room, in code", blocks: [
      { kind: "walk", id: "insert-code", title: "The same move, line by line", figure: beside("Code that inserts, and the row it works on", js("Inserting into an array", insertCode, [2], [3], [2, 3], [5]), { kind: "cells", label: "The same row", frames: [insertFrames[0], insertFrames[1], insertFrames[3], insertFrames[4]] }), steps: [
        { title: "Start past the end", text: "`list.length` is 4, and place 4 is the spare box. So `i` starts on the gap." },
        { title: "Pull one along", text: "Copy the value on the left into the gap. Now the gap is where that value was." },
        { title: "Keep going until you’re there", text: "`i` counts down and stops at `place`. Three values, three moves." },
        { title: "Fill the gap", text: "One write, and it’s in. The loop did all the work." },
      ] },
      { kind: "explain", id: "say", ask: "A friend keeps adding new messages to the front of a very long array and says it’s got slow. What’s going on?", ours: "Every message they add makes all the old ones shift along by one. Adding at the end wouldn’t move anything." },
    ] },
  ],
  keeps: [{ id: "read-vs-insert", idea: "Going to a place in an array is one sum. Slipping something in means moving everything after it.", ask: "In a long array, which costs the most?", choices: [{ text: "Adding a value at the front", right: true, why: "Every other value has to shift along one." }, { text: "Reading the last value", why: "That’s one sum and one jump." }, { text: "Changing the value in the middle", why: "You jump there and write over it. Nothing else moves." }] }],
  final: [{ ask: "Why is reading `list[i]` so quick?", choices: [{ text: "The place goes straight into a sum that says where to look", right: true, why: "Start of the row, plus the place times the width of a box. No looking along the row." }, { text: "It checks the earlier boxes very fast", why: "It never looks at them. It goes straight there." }, { text: "The computer remembers every value it’s read", why: "Computers do keep recent things close by, but reading a place is quick the very first time too." }] }],
};

/* ---------- Two pointers ---------- */
const prices = [2, 5, 8, 11, 14, 19], wanted = 25;
const hunt = pairSteps(prices, wanted);
const huntFrames: CellsFrame[] = hunt.map(({ left, right, sum }) => line(prices, (i) => (i === left || i === right ? (sum === wanted ? "good" : "now") : i < left || i > right ? "gone" : "plain"), { pointers: [{ at: left, label: "left" }, { at: right, label: "right" }], count: { label: sum === wanted ? "is exactly 25" : sum < wanted ? "is too small" : "is too big", value: sum } }));
const nudge = (sum: number, goes: number): readonly Choice[] => {
  const up = sum < wanted;
  return [
    { text: "Move left up", ...(up && { right: true as const }), why: up ? `${goes} was with the biggest price still in play and it wasn’t enough. So ${goes} can’t work with anything, and it’s out.` : `${sum} is already too big. Moving left up only makes it bigger.` },
    { text: "Move right down", ...(!up && { right: true as const }), why: up ? `${sum} is already too small. Moving right down only makes it smaller.` : `${goes} was with the smallest price still in play and it was too much. So ${goes} is out, whoever it’s with.` },
  ];
};
/** Every pair there could be, and which ones each move has ruled out. */
const pairGrid: GridFrame[] = hunt.map(({ left, right, sum }) => {
  const alive = (i: number, j: number) => i >= left && j <= right;
  return {
    head: prices.slice(1).map(String), count: { label: "pairs still possible", value: total(prices.map((_, i) => prices.filter((_, j) => j > i && alive(i, j)).length)) },
    rows: prices.slice(0, -1).map((a, i) => ({ name: String(a), cells: prices.slice(1).map((b, at) => { const j = at + 1; return j <= i ? { text: "" } : { text: String(a + b), mark: i === left && j === right ? (sum === wanted ? "good" as const : "now" as const) : alive(i, j) ? "plain" as const : "gone" as const }; }) })),
  };
});
const twoPointers: KitLesson = {
  id: "two-pointers", title: "Two pointers", promise: "find a pair in a sorted list without trying every pair", minutes: 7, picture: "markers",
  sections: [
    { id: "voucher", title: "A £25 voucher", blocks: [
      { kind: "say", text: ["You’ve got a voucher for exactly £25 and it has to go on two things. The prices are on a shelf in order, cheapest first. Which two?", "You could try every pair. It works, and it gets out of hand quickly."] },
      { kind: "guess", id: "pairs", ask: "If there were 100 things on the shelf, how many different pairs would there be to try?", min: 100, max: 10000, step: 50, start: 1000, unit: "pairs", answer: 4950, near: 500, why: "The first thing pairs with 99 others, the next with 98 new ones, and so on. That adds up to 4,950." },
    ] },
    { id: "fingers", title: "Put a finger on each end", blocks: [
      { kind: "drive", id: "pair", title: "Find the pair that makes 25", text: "Your left finger is on the cheapest and your right is on the dearest. 2 and 19 make 21.", figure: { kind: "cells", label: "Six prices in order", frames: huntFrames },
        turns: hunt.slice(0, -1).map(({ left, right, sum }) => ({ ask: `${prices[left]} + ${prices[right]} = ${sum}. Which finger do you move?`, choices: nudge(sum, sum < wanted ? prices[left] : prices[right]) })),
        done: "11 and 14. You looked at 5 pairs out of 15, and you never had to go back." },
      { kind: "say", text: ["Those fingers are called [[pointer|pointers]]. They’re only two numbers that hold a place in the list. What makes [[two-pointers|two pointers]] work is the rule for moving them."] },
    ] },
    { id: "nothing-missed", title: "How do you know you didn’t skip it?", blocks: [
      { kind: "walk", id: "ruled-out", feed: { title: "One look, a whole row gone", lead: "Every pair of six prices, added up. One of them makes 25." }, title: "What each move throws away", figure: { kind: "grid", label: "Every pair of prices and what it adds up to", frames: pairGrid }, steps: [
        { title: "All fifteen pairs", text: "Left finger’s price down the side, right finger’s price along the top. You start in the top right corner, at 21." },
        { title: "21 was too small", text: "Everything else in that row is smaller still. So moving left up throws away the **whole row**, and you’ve only looked once." },
        { title: "24 was too small", text: "Same again. Another row gone." },
        { title: "27 was too big", text: "Everything below it in that column is bigger. Moving right down throws away the whole column." },
        { title: "22 was too small, and there it is", text: "Each move clears a row or a column that couldn’t have held the answer. That’s the [[invariant]]: if there’s a pair, it’s still between your fingers." },
      ] },
      { kind: "check", id: "unsorted", ask: "Same shelf, but the prices are in no order at all. Does this still work?", choices: [
        { text: "No, a move could throw the answer away", right: true, why: "It’s the order that tells you the rest of the row is smaller. Without it, you’d be guessing." },
        { text: "Yes, it’ll just take longer", why: "It’d take the same number of moves. It could just walk straight past the answer." },
        { text: "Yes, if you start in the middle", why: "Where you start isn’t what makes it safe. The order is." },
      ] },
    ] },
    { id: "shapes", title: "Two ways to walk", blocks: [
      { kind: "figure", id: "shapes", figure: { kind: "compare", label: "Two shapes of two pointers", sides: [{ title: "In from both ends", points: ["Start at the first and the last", "Each move rules out an end", "Good for pairs in a sorted list, or checking something reads the same backwards"] }, { title: "Both the same way", points: ["Start together at the front", "One runs ahead, one marks a place", "Good for tidying a list as you go, or a stretch that grows and shrinks"] }], frames: [{ points: 3 }] }, caption: "Either way, neither finger ever goes back. That’s why it takes about one pass." },
      { kind: "trap", feed: {}, think: "The clever bit is having two variables.", really: "The clever bit is knowing which one can move.", why: "If you can’t say what a move rules out, two pointers are only two ways to get lost." },
      { kind: "explain", id: "say", ask: "Why is it safe to forget about 2 after one look?", ours: "2 was with the biggest price there was, and it still didn’t reach 25. Every other partner is smaller, so 2 can’t be in the answer." },
    ] },
  ],
  keeps: [{ id: "safe-move", idea: "A pointer can move when you can say what the move rules out.", ask: "Sorted list, looking for two numbers that add to 30. Your fingers are on 4 and 22. What’s next?", choices: [{ text: "Move the left finger up", right: true, why: "26 is too small, and 22 was the biggest partner 4 could have. So 4 is out." }, { text: "Move the right finger down", why: "That makes the total smaller, and it’s already too small." }, { text: "Move both", why: "Moving right throws away 22, and 22 might still be part of the answer." }] }],
  final: [{ ask: "What makes a two-pointer answer one you can trust?", choices: [{ text: "Every move only throws away things that can’t be the answer", right: true, why: "That’s the whole idea. If you can say what a move rules out, you can trust it." }, { text: "It uses two variables called left and right", why: "Names don’t make it safe. The rule for moving them does." }, { text: "Both pointers move every time", why: "Usually only one moves. Moving both could step over the answer." }] }],
};

/* ---------- Which cursor can safely move next? ---------- */
const [one, two] = [[1, 4, 4], [2, 4, 7]];
const merging = mergeSteps(one, two);
const mergeFrame = (a: readonly number[], b: readonly number[]) => ({ i, j, out }: { i: number; j: number; out: readonly number[] }): RowsFrame => ({ rows: [
  named("First line", a, (at) => (at < i ? "gone" : at === i ? "now" : "plain")),
  named("Second line", b, (at) => (at < j ? "gone" : at === j ? "now" : "plain")),
  { name: "Through the door", cells: Array.from({ length: a.length + b.length }, (_, at) => ({ text: at < out.length ? String(out[at]) : "", mark: at === out.length - 1 ? "good" as const : at < out.length ? "keep" as const : "plain" as const })) },
] });
const take = (from: "a" | "b" | "tie", why: string, wrong: string): readonly Choice[] => [
  { text: "Take from the first line", ...(from === "b" ? {} : { right: true as const }), why: from === "b" ? wrong : why },
  { text: "Take from the second line", ...(from === "b" ? { right: true as const } : {}), why: from === "b" ? why : wrong },
];
const repeats = [1, 2, 4, 4, 4, 7];
const tidy: RowsFrame[] = (() => {
  const out: number[] = [], frames: RowsFrame[] = [];
  const draw = (at: number, kept: boolean) => frames.push({ rows: [named("The list", repeats, (i) => (i === at ? (kept ? "now" : "bad") : i < at ? "gone" : "plain")), { name: "Kept", cells: Array.from({ length: 6 }, (_, i) => ({ text: i < out.length ? String(out[i]) : "", mark: kept && i === out.length - 1 ? "good" as const : i < out.length ? "keep" as const : "plain" as const })) }] });
  repeats.forEach((value, at) => { const keep = out.at(-1) !== value; if (keep) out.push(value); draw(at, keep); });
  return [frames[0], frames[2], frames[3], frames[5]];
})();
const said = [..."never odd or even"].filter((letter) => letter !== " ");
const mirror: CellsFrame[] = [0, 1, 6].map((step) => line(said, (i) => (i === step || i === said.length - 1 - step ? "now" : i < step || i > said.length - 1 - step ? "keep" : "plain"), { pointers: [{ at: step, label: "left" }, { at: said.length - 1 - step, label: "right" }] })).concat(line(said, () => "good"));
const mergeCode = `function merge(a, b) {
  const out = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) out.push(a[i++]);
    else out.push(b[j++]);
  }
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}`;

const sequenceCursors: KitLesson = {
  id: "technique-sequence-cursors", title: "Two lines, one door", promise: "join sorted lists, clear out repeats and check for mirrors in a single pass", minutes: 8, picture: "sorted-cards",
  sections: [
    { id: "door", title: "Only the fronts", blocks: [
      { kind: "say", text: ["Two lines of people are waiting, each already in order from shortest to tallest. You’ve got to let them through one door so that everybody comes out in order.", "You can only see the front of each line. Is that enough?"] },
      { kind: "drive", id: "merge", title: "Let them through", text: "The fronts are 1 and 2. Smallest goes first.", figure: { kind: "rows", label: "Two sorted lines joining into one", frames: merging.map(mergeFrame(one, two)) }, turns: [
        { ask: "1 or 2?", choices: take("a", "1 goes. Nobody behind either front could be smaller, because both lines are in order.", "2 would go through ahead of 1, and then 1 has nowhere to go.") },
        { ask: "4 or 2?", choices: take("b", "2 goes. The first line’s finger hasn’t moved, because nobody left it.", "4 can wait. There’s still a 2 out here.") },
        { ask: "4 or 4. It’s a tie.", choices: [
          { text: "Take one from the first line", right: true, why: "One goes and the other stays for next time. Always taking the first line’s on a tie keeps equals in the order they came." },
          { text: "Let both 4s through and move both", why: "It’d come out right here, but it’s a second rule you don’t need, and it breaks when a line has two 4s in a row." },
          { text: "Let one through and skip the other", why: "Then a real person’s vanished. Both 4s are in the line, so both have to come out." },
        ] },
        { ask: "4 or 4 again.", choices: take("tie", "Same rule, same line. Now the first line’s empty.", "It’d be sorted, but you’ve changed your rule for ties halfway through.") },
        { ask: "The first line’s empty. What now?", choices: [{ text: "Stop here", why: "4 and 7 are still outside. Forgetting the leftovers is the most common slip there is." }, { text: "Let the rest of the second line through", right: true, why: "They’re already in order and there’s nobody left to compare them with. In goes the 4." }] },
        { ask: "And the last one?", choices: [{ text: "Take 7", right: true, why: "Done." }, { text: "Check it against 4 first", why: "The 4s have all gone through. 7 has nobody left to wait for." }] },
      ], done: "1, 2, 4, 4, 4, 7. Six people, six moves, and you only ever looked at the two in front." },
    ] },
    { id: "why", title: "Why the front’s enough", blocks: [
      { kind: "depth", id: "front", question: "How can two people tell you about the whole line?", levels: [
        "Because each line’s in order, its front is the smallest it’s got left. The smaller of two smallests is the smallest of all.",
        "Say the fronts are 4 and 2. Everybody behind the 4 is 4 or more. Everybody behind the 2 is 2 or more. So nobody anywhere is smaller than 2, and it can go.",
        "The thing that stays true is this: what’s come out is sorted, and nothing still waiting is smaller than the last one out. Taking the smaller front keeps it true, and each move lets exactly one through. So m + n things take m + n moves: O(m + n).",
      ] },
      { kind: "walk", id: "merge-code", title: "The door, in code", figure: beside("A merge and the lines it’s joining", js("Merging two sorted arrays", mergeCode, [3], [5], [6], [8, 9]), { kind: "rows", label: "The same two lines", frames: [merging[0], merging[1], merging[2], merging[6]].map(mergeFrame(one, two)) }), steps: [
        { title: "A finger on each front", text: "`i` and `j` are [[pointer|pointers]]: places, not values. Both start at 0." },
        { title: "Take from the first", text: "`<=` is the tie rule: when they’re equal, the first line goes. `i++` moves that finger, and only that one." },
        { title: "Or from the second", text: "Otherwise the second line’s is smaller." },
        { title: "Let the leftovers in", text: "One of these two loops does nothing. You don’t know which, so you write both." },
      ] },
    ] },
    { id: "tidy", title: "Same fingers, different rule", blocks: [
      { kind: "walk", id: "compact", title: "Keep one of each", figure: { kind: "rows", label: "A sorted list and the values kept from it", frames: tidy }, steps: [
        { title: "One finger reads", text: "This list’s in order, so repeats are always next to each other. Compare each one with the **last one you kept**." },
        { title: "4 is new", text: "The last one kept was 2, so 4 goes in." },
        { title: "4 isn’t", text: "The last one kept is 4 already. Read on and keep nothing." },
        { title: "One of each", text: "You never had to look back through everything you’d kept. The one at the end was enough." },
      ] },
      { kind: "check", id: "gap", ask: "What does that rule do with 2, 1, 2?", choices: [
        { text: "Keeps 2 and 1", why: "That needs to remember everything it’s seen. This rule only remembers the last one." },
        { text: "Keeps all three", right: true, why: "The second 2 comes after a 1, so it looks new. It only clears repeats that are side by side, which is why the list has to be sorted." },
        { text: "Goes wrong and stops", why: "It runs fine. It just answers a different question from the one you might have meant." },
      ] },
    ] },
    { id: "mirror", title: "In from both ends", blocks: [
      { kind: "walk", id: "mirror", feed: { title: "Does it read the same backwards?", lead: "“Never odd or even”, with the spaces taken out." }, title: "Never odd or even", figure: { kind: "cells", label: "Fourteen letters with a finger at each end", frames: mirror }, steps: [
        { title: "A finger on each end", text: "First letter, last letter. N and n match, if you don’t mind about capitals." },
        { title: "Step in together", text: "e and e. If they’d been different, you could stop right there and say no." },
        { title: "Until they meet", text: "Seven pairs for fourteen letters. When the fingers meet or cross, there’s nothing left that could prove you wrong." },
        { title: "It’s a mirror", text: "Something that reads the same both ways is called a palindrome." },
      ] },
      { kind: "sort", id: "which-rule", ask: "Which rule fits the job?", bins: ["Take the smaller front", "Compare with the last kept", "In from both ends"], items: [
        { text: "Join two sorted price lists", bin: 0, why: "Two sorted lines, one door." },
        { text: "Squash “aaabbc” into a3 b2 c1", bin: 1, why: "Each letter either matches the last group or starts a new one." },
        { text: "Is “level” the same backwards?", bin: 2, why: "Match the outsides first and work in." },
        { text: "Clear repeats from a sorted list", bin: 1, why: "In a sorted list, repeats sit side by side." },
      ] },
    ] },
  ],
  keeps: [{ id: "leftovers", idea: "When you join two sorted lists, take the smaller front, move only that finger, and don’t forget the leftovers.", ask: "You’re joining 3, 9 and 5, 6, 8. After 3, 5, 6 and 8 have come out, what’s next?", choices: [{ text: "Add the 9 that’s left", right: true, why: "The other list’s empty, so whatever’s left goes on the end." }, { text: "Stop, one list’s finished", why: "The 9 would be lost." }, { text: "Compare 9 with 8 again", why: "8 has already gone. There’s nothing left to compare with." }] }],
  final: [{ ask: "You’re merging 2, 5 with 2, 3. Both fronts are 2. What do you do?", choices: [{ text: "Take one of the 2s, move that finger, and compare again", right: true, why: "The other 2 is still waiting, so it goes next. Both come out." }, { text: "Take one 2 and move both fingers", why: "That loses a 2. It’s the right move for a list with no repeats, and this isn’t one." }, { text: "Take the 5 next, since you took from that line last time", why: "There’s still a 2 at the other front. Always compare the two fronts again." }] }],
};

/* ---------- Challenge: merge ---------- */
const [low, high] = [[1, 3, 5], [2, 4, 6]];
const small = mergeSteps(low, high);
const mergeChallenge: KitLesson = {
  id: "challenge-merge-arrays", title: "Challenge: merge two sorted arrays", promise: "write a merge that never loses anything, even when one side is empty", minutes: 9, picture: "sorted-cards",
  sections: [
    { id: "job", title: "The job", blocks: [
      { kind: "say", text: ["You get two arrays, each already in order. Hand back one array with everything in it, in order. This little job sits in the middle of merge sort, and of every app that shows two people’s photos in one timeline."] },
      { kind: "walk", id: "watch", title: "Watch it once", figure: { kind: "rows", label: "1, 3, 5 joining 2, 4, 6", frames: [0, 1, 2, 6].map((at) => mergeFrame(low, high)(small[at])) }, steps: [
        { title: "Two fronts", text: "1 and 2. You never need to look past them." },
        { title: "The smaller one goes", text: "1 goes in, and its finger moves on to 3. The other stays put." },
        { title: "Compare again", text: "3 or 2. This time it’s the second list’s turn." },
        { title: "All six", text: "Six values, six moves." },
      ] },
    ] },
    { id: "plan", title: "Plan it before you write it", blocks: [
      { kind: "order", id: "plan", ask: "Put the steps in the order your code will need them.", items: ["Put a finger at the start of each array", "While both have something left, compare the fronts", "Push the smaller one and move its finger", "Push whatever’s left in either array", "Hand back the result"], why: "The leftovers come after the main loop. Inside it, there’s always something on both sides." },
      { kind: "check", id: "empty", ask: "What should happen if the first array is empty?", choices: [
        { text: "You get the second array back", right: true, why: "The main loop never runs, and the leftovers step does all the work. No special case needed." },
        { text: "It needs its own `if` at the top", why: "It wouldn’t hurt, but the leftovers step already deals with it." },
        { text: "You get an empty array", why: "Then everything in the second array has gone missing." },
      ] },
      { kind: "guess", id: "compare", ask: "One array has 400 things and the other has 600. About how many get pushed onto the result?", min: 0, max: 5000, step: 50, start: 2400, unit: "pushes", answer: 1000, near: 50, why: "One push each. It grows with the two lengths added together, which is written O(m + n)." },
      { kind: "trap", think: "Easier to stick them together and sort.", really: "That works. It also throws away the order you were given.", why: "Sorting starts from nothing, so it costs more as the lists grow. The two [[array|arrays]] are already in order, and a merge spends that instead of wasting it." },
    ] },
  ],
  keeps: [{ id: "merge-cost", idea: "Merging two sorted lists takes about one step for each thing in them.", ask: "Two sorted lists, 1,000 names each. About how many steps to merge them?", choices: [{ text: "2,000", right: true, why: "Every name goes through once." }, { text: "1,000,000", why: "That’d be comparing every name with every other. The order saves you from it." }, { text: "1,000", why: "There are 2,000 names, and each one has to be moved." }] }],
  final: [{ ask: "How does the work grow when you merge two sorted arrays?", choices: [{ text: "With the two lengths added together", right: true, why: "Each thing goes through once. That’s O(m + n)." }, { text: "With the longer of the two", why: "The shorter one’s things have to be moved as well." }, { text: "Like sorting the whole lot from scratch", why: "Sorting costs more, because it doesn’t use the order you’ve already got." }] }],
};

/* ---------- Three reversals ---------- */
const horses = places(["red", "blue", "gold", "mint", "pink"]);
const turned = <T,>(list: readonly T[], steps: number) => { const k = list.length ? steps % list.length : 0; return [...list.slice(list.length - k), ...list.slice(0, list.length - k)]; };
const flip = <T,>(list: readonly T[], from: number, to: number) => [...list.slice(0, from), ...list.slice(from, to + 1).reverse(), ...list.slice(to + 1)];
const evens = places([2, 4, 6, 8, 10]);
const block = (id: string) => (["t3", "t4"].includes(id) ? "now" as const : "keep" as const);
const flips = [evens, flip(evens, 0, 4), flip(flip(evens, 0, 4), 0, 1), flip(flip(flip(evens, 0, 4), 0, 1), 2, 4)];
const modularReversal: KitLesson = {
  id: "technique-modular-reversal", title: "Three flips make a turn", promise: "turn a list round by any amount with three flips and no spare list", minutes: 6, picture: "markers",
  sections: [
    { id: "carousel", title: "A carousel", blocks: [
      { kind: "say", text: ["Five horses on a carousel. Each turn moves everybody along one, and whoever’s last comes round to the front."] },
      { kind: "model", id: "turns", feed: { title: "How many turns is no turns?", lead: "Five horses. Each turn, the last one comes round to the front." }, title: "Turn it", text: "Slide to turn the carousel.", knobs: [{ id: "steps", label: "Turns", min: 0, max: 14, step: 1, start: 2 }],
        figure: ({ steps }) => ({ kind: "cells", label: "Five horses in a ring, laid out in a row", frames: [{ cells: things(turned(horses, steps), (id) => (id === "t0" ? "now" : "plain")), count: { label: steps === 1 ? "turn" : "turns", value: steps } }] }),
        says: ({ steps }) => (steps === 0 ? "Nobody’s moved yet." : steps % 5 === 0 ? `${steps} turns, and everybody’s back where they started.` : steps < 5 ? `The last ${steps === 1 ? "horse has" : `${steps} have`} come round to the front.` : `${steps} turns looks the same as ${steps % 5}. The other ${steps - (steps % 5)} went all the way round.`),
        goal: { text: "Find a number of turns above 5 that changes nothing.", met: ({ steps }) => steps === 10, done: "10 is twice round. Only the remainder matters: `steps % 5`." } },
      { kind: "check", id: "big", ask: "You’re asked for 1,000,003 turns of those five horses. How many do you really have to do?", choices: [
        { text: "3", right: true, why: "1,000,000 is a whole number of times round five. That leaves 3." },
        { text: "1,000,003", why: "You’d get there, and you’d do 200,000 full laps for nothing." },
        { text: "None", why: "That’d be right for 1,000,000. The last 3 still count." },
      ] },
    ] },
    { id: "flips", title: "Nothing but flips", blocks: [
      { kind: "say", text: ["Turning by 2 means the last two come to the front, and everybody keeps their order. You could move them one at a time. Here’s a way that’s just three flips."] },
      { kind: "walk", id: "flips", feed: { title: "Three flips make a turn", lead: "Move the last two to the front, using nothing but flips." }, title: "Turn by 2", figure: { kind: "cells", label: "Five values in two groups", frames: flips.map((list) => ({ cells: things(list, block, String) })) }, steps: [
        { title: "Two groups", text: "2, 4, 6 stay together. 8, 10 have to end up in front." },
        { title: "Flip the lot", text: "Now the right group’s in front. But both groups are backwards." },
        { title: "Flip the first group back", text: "Two values, places 0 and 1. That group’s done." },
        { title: "Flip the second group back", text: "Places 2 to 4. Everybody’s where they belong, and it all happened [[in-place|in place]]." },
      ] },
      { kind: "worked", id: "seven", title: "Now a longer one", problem: "Seven values, 1 to 7, turned right by 10.", steps: [
        { say: "Take off the full laps first. 10 % 7 is 3, so the last three come to the front." },
        { say: "Flip everything: 7, 6, 5, 4, 3, 2, 1.", yours: { ask: "Which places do you flip next?", choices: [{ text: "0 to 2", right: true, why: "The group that came to the front has 3 in it, so it’s places 0, 1 and 2. Now it reads 5, 6, 7." }, { text: "0 to 3", why: "That’s four values. The front group has 3, and counting starts at 0, so it ends at place 2." }, { text: "4 to 6", why: "Those three came from the front of the list. The group you want is the one that’s now at the start." }] } },
        { say: "5, 6, 7, then 4, 3, 2, 1.", yours: { ask: "And the last flip?", choices: [{ text: "3 to 6", right: true, why: "5, 6, 7, 1, 2, 3, 4. Done." }, { text: "0 to 6", why: "That turns the whole lot backwards again." }, { text: "4 to 6", why: "That leaves the 4 behind. The second group starts right after the first, at place 3." }] } },
      ] },
    ] },
    { id: "edges", title: "Where it trips up", blocks: [
      { kind: "trap", feed: {}, think: "An empty list is nothing to worry about.", really: "`steps % 0` isn’t a number.", why: "With no horses there’s no lap to take off. In JavaScript you get `NaN`, and in Python it stops with an error. Check for an empty list before you take the remainder." },
      { kind: "depth", id: "why", question: "Why does flipping twice put a group right?", levels: [
        "Backwards, then backwards again, is forwards.",
        "The big flip does two things: it swaps the groups over, and it turns each one backwards. You wanted the first. The two small flips undo the second.",
        "Call the groups A and B. Flipping A then B gives you B backwards then A backwards. Flip each part on its own and you’ve got B then A. Each value moves at most twice, so it’s O(n) steps and only a couple of extra variables, whatever the number of turns.",
      ] },
      { kind: "explain", id: "say", ask: "What’s the first flip for, and what are the other two for?", ours: "The first gets the two groups onto the right sides, but backwards. The other two turn each group the right way round." },
    ] },
  ],
  keeps: [{ id: "laps", idea: "Only the remainder matters. Then flip everything, flip the front group, flip the rest.", ask: "You turn a list of 6 by 20. How many places does everything really move?", choices: [{ text: "2", right: true, why: "18 is three full laps, and 2 is left." }, { text: "20", why: "Most of that is going all the way round." }, { text: "4", why: "20 divided by 6 is 3 with 2 left over." }] }],
  final: [{ ask: "1 to 6, turned right by 8. You’ve flipped the whole thing. What’s left to flip?", choices: [{ text: "Places 0 to 1, then places 2 to 5", right: true, why: "8 is one lap and 2 more, so the front group has two in it. You end up with 5, 6, 1, 2, 3, 4." }, { text: "Places 0 to 2, then places 3 to 5", why: "That’s a front group of three. 8 leaves 2 over, not 3." }, { text: "The whole thing again", why: "Two whole flips put it back as it was, and nothing’s turned." }] }],
};

/* ---------- Everything but me ---------- */
const stock = [3, 0, -2, 4];
const both = exclusiveProducts(stock);
const blank = (list: readonly number[], length: number) => Array.from({ length }, (_, i) => (i < list.length ? list[i] : ""));
const forward: RowsFrame[] = [{ rows: [named("Numbers", stock), named("Answers", blank([], 4))], count: { label: "in your hand", value: 1 } }, ...both.forward.map(({ carried, out }, at): RowsFrame => ({ rows: [named("Numbers", stock, (i) => (i === at ? "now" : i < at ? "keep" : "plain")), named("Answers", blank(out, 4), (i) => (i === at ? "good" : i < at ? "keep" : "plain"))], count: { label: "in your hand after", value: carried } }))];
const backward: RowsFrame[] = [{ rows: [named("Numbers", stock), named("Answers", both.forward[3].out, () => "keep")], count: { label: "in your hand", value: 1 } }, ...both.back.map(({ carried, out }, step): RowsFrame => { const at = 3 - step; return { rows: [named("Numbers", stock, (i) => (i === at ? "now" : i > at ? "keep" : "plain")), named("Answers", out, (i) => (i >= at ? "good" : "keep"))], count: { label: "in your hand after", value: carried } }; })];
const days = [4, 1, 6, 2, 5, 3], running = days.reduce<number[]>((sums, day) => [...sums, sums.at(-1)! + day], [0]);
const productOf = (list: readonly number[]) => list.reduce((all, value) => all * value, 1) || 0;
const five = [2, 3, 1, 4, 5];
const prefixSuffix: KitLesson = {
  id: "technique-prefix-suffix", title: "Everything except me", promise: "give every place an answer built from everything except itself", minutes: 8, picture: "sorted-cards",
  sections: [
    { id: "except", title: "Leave yourself out", blocks: [
      { kind: "say", text: ["Here’s a row of numbers. For each place, you want all the **others** multiplied together. So with 2, 3 and 4, the answers are 12, 8 and 6."] },
      { kind: "check", id: "divide", ask: "First idea: multiply everything once, then divide each number back out. When does that fall over?", choices: [
        { text: "When one of the numbers is 0", right: true, why: "The total is 0, and you can’t divide by 0 to find out what the rest came to." },
        { text: "When there’s a negative number", why: "Negatives divide out fine." },
        { text: "When there are lots of numbers", why: "It’d still be one pass. The total could get huge, but that’s true of any way of doing it." },
      ] },
      { kind: "model", id: "split", feed: { title: "Everything except you is two pieces", lead: "For each place, multiply all the others." }, title: "Pick a place", text: "Everything that isn’t you is either on your left or on your right.", knobs: [{ id: "i", label: "Place", min: 0, max: 4, step: 1, start: 0 }],
        figure: ({ i }) => ({ kind: "cells", label: "Five numbers, with the left and right parts marked", frames: [line(five, (at) => (at === i ? "gone" : at < i ? "keep" : "good"), { under: String, count: { label: "is the answer", value: productOf(five.filter((_, at) => at !== i)) } })] }),
        says: ({ i }) => `Left of it: ${i ? five.slice(0, i).join(" × ") : "nothing, so 1"}. Right of it: ${i < 4 ? five.slice(i + 1).join(" × ") : "nothing, so 1"}. ${productOf(five.slice(0, i))} × ${productOf(five.slice(i + 1))} = ${productOf(five.filter((_, at) => at !== i))}.`,
        goal: { text: "Find the place with the biggest answer.", met: ({ i }) => i === 2, done: "120. Leaving out the 1 costs you nothing, so that’s the biggest there is." } },
    ] },
    { id: "passes", title: "Once there, once back", blocks: [
      { kind: "say", text: ["Working out both sides from scratch for every place means multiplying the same numbers again and again. Carry a running answer in your hand and you only need two walks."] },
      { kind: "walk", id: "there", title: "Left to right", figure: { kind: "rows", label: "Four numbers and the answers so far", frames: forward }, steps: [
        { title: "Start with 1 in your hand", text: "Nothing’s on the left of the first place, and multiplying by 1 changes nothing." },
        { title: "Write, then multiply", text: "Put down what you’re holding: 1. **Then** multiply by this place’s 3. That order is what leaves the 3 out of its own answer." },
        { title: "Next", text: "Put down 3. Then multiply by 0, so now you’re holding 0." },
        { title: "Next", text: "Put down 0. There’s a zero to its left, so that’s right." },
        { title: "Halfway", text: "Every answer now holds everything to its left. It’s only missing the right." },
      ] },
      { kind: "walk", id: "back", title: "And back again", figure: { kind: "rows", label: "The same four numbers on the way back", frames: backward }, steps: [
        { title: "Start with 1 again", text: "Nothing’s on the right of the last place." },
        { title: "Multiply it in", text: "0 × 1 is 0, so the last answer stays 0. Then pick up the 4." },
        { title: "Next", text: "0 × 4 is 0. Then multiply by −2, and you’re holding −8." },
        { title: "Here’s the zero’s own place", text: "3 × −8 is −24. It’s the only answer that isn’t 0, because it’s the only place that leaves the 0 out." },
        { title: "Done", text: "0, −24, 0, 0. Two walks, no dividing, and the zero never caused any trouble." },
      ] },
      { kind: "trap", feed: { title: "Write first, or multiply first?" }, think: "Multiply first, then write it down. Same thing.", really: "Then every answer has itself in it.", why: "What’s in your hand has to be everything **before** this place at the moment you write. Pick this one up after, not before." },
      { kind: "check", id: "left-pass", ask: "Going left to right over 5, 2, 3, what do you write at the last place?", choices: [
        { text: "10", right: true, why: "5 × 2. Everything to its left, and not itself." },
        { text: "30", why: "That’s got the 3 in it. Write first, then multiply." },
        { text: "3", why: "That’s the number itself, which is the one thing that has to stay out." },
      ] },
    ] },
    { id: "totals", title: "The same trick for totals", blocks: [
      { kind: "say", text: ["Keep a running total for every place and you’ve got a [[prefix-sum|prefix sum]]. It answers “how much between here and there?” with one take-away."] },
      { kind: "model", id: "range", feed: { title: "Any stretch, one take-away", lead: "Kilometres walked each day, with a running total underneath." }, title: "How far between two days?", text: "The bottom row is the total before each day.", knobs: [{ id: "from", label: "From day", min: 1, max: 6, step: 1, start: 2 }, { id: "for", label: "For how many days", min: 1, max: 6, step: 1, start: 3 }],
        figure: ({ from, for: length }) => { const end = Math.min(6, from + length - 1); return { kind: "rows", label: "Six days and their running totals", frames: [{ rows: [named("Each day", days, (i) => (i + 1 >= from && i + 1 <= end ? "now" : "plain"), { span: { from: from - 1, to: end - 1 } }), named("Total before each day, and at the end", running, (i) => (i === from - 1 || i === end ? "good" : "plain"))] }] }; },
        says: ({ from, for: length }) => { const end = Math.min(6, from + length - 1); return `Days ${from} to ${end}: ${running[end]} − ${running[from - 1]} = ${running[end] - running[from - 1]} km.`; },
        goal: { text: "Find a stretch that comes to exactly 13 km.", met: ({ from, for: length }) => { const end = Math.min(6, from + length - 1); return running[end] - running[from - 1] === 13; }, done: "One subtraction, and you’d need only one for a stretch of a thousand days as well." } },
      { kind: "explain", id: "say", ask: "Why do you start with 1 in your hand and not 0?", ours: "Because nothing’s been multiplied yet, and multiplying by 1 changes nothing. Starting with 0 would turn every answer into 0." },
    ] },
  ],
  keeps: [{ id: "write-then-carry", idea: "“Everything but me” is everything on the left times everything on the right. Write first, then pick this one up.", ask: "What are the everything-but-me products of 0, 7, 2?", choices: [{ text: "14, 0, 0", right: true, why: "Only the first place leaves the 0 out, and it gets 7 × 2." }, { text: "0, 0, 0", why: "The first answer doesn’t include the 0. It’s 7 × 2." }, { text: "You can’t, there’s a 0", why: "Only dividing has trouble with 0. This never divides." }] }],
  final: [{ ask: "What do you get for 0, 7, 0, leaving each one out in turn and multiplying the rest?", choices: [{ text: "0, 0, 0", right: true, why: "With two zeros, there’s always at least one still in." }, { text: "7, 0, 7", why: "Leave out the first 0 and there’s still another one. 7 × 0 is 0." }, { text: "You can’t work it out without dividing", why: "You only ever multiply: what’s on the left, times what’s on the right." }] }],
};

/* ---------- Sliding window ---------- */
const steps = [3, 6, 2, 8, 5, 1, 4], size = 3;
const sums = steps.slice(size - 1).map((_, i) => total(steps.slice(i, i + size)));
const sliding: CellsFrame[] = sums.map((sum, i) => line(steps, (at) => (at === i + size - 1 && i ? "now" : at === i - 1 ? "gone" : at >= i && at < i + size ? "keep" : "plain"), { span: { from: i, to: i + size - 1 }, count: { label: "in the window", value: sum } }));
const bag = [3, 6, 2, 8, 1], limit = 12;
type Stretch = { left: number; right: number; best: number };
const packed: Stretch[] = (() => { const out: Stretch[] = [{ left: 0, right: 0, best: 1 }]; let { left, right, best } = out[0]; while (right < bag.length - 1 || total(bag.slice(left, right + 1)) > limit) { if (total(bag.slice(left, right + 1)) > limit) left += 1; else right += 1; if (total(bag.slice(left, right + 1)) <= limit) best = Math.max(best, right - left + 1); out.push({ left, right, best }); } return out; })();
const packFrames: CellsFrame[] = packed.map(({ left, right }) => { const sum = total(bag.slice(left, right + 1)); return line(bag, (i) => (i < left ? "gone" : i > right ? "plain" : sum > limit ? "bad" : "keep"), { span: { from: left, to: right }, count: { label: sum > limit ? "kg, too heavy" : "kg", value: sum } }); });
const packTurn = ({ left, right, best }: Stretch, next: Stretch) => {
  const sum = total(bag.slice(left, right + 1)), over = sum > limit, after = total(bag.slice(next.left, next.right + 1));
  return { ask: over ? `${sum} kg is over the limit. What do you do?` : `${sum} kg, and the limit’s ${limit}. What do you do?`, choices: [
    { text: "Let the next one in", ...(over ? {} : { right: true as const }), why: over ? "It’s already too heavy. Everything weighs something, so adding more can’t help." : `In comes ${bag[next.right]}. That’s ${after} kg${after > limit ? ", which is too much." : next.best > best ? `, and ${next.best} in a row is the longest so far.` : "."}` },
    { text: "Drop the one on the left", ...(over ? { right: true as const } : {}), why: over ? `Out goes ${bag[left]}. ${after} kg${after > limit ? " is still too much." : " fits again."}` : "It still fits. Dropping one now could only make the stretch shorter." },
  ] };
};
const slidingWindow: KitLesson = {
  id: "sliding-window", title: "Sliding window", promise: "keep track of a moving stretch without adding it all up again", minutes: 8, picture: "markers",
  sections: [
    { id: "three-days", title: "Best three days", blocks: [
      { kind: "say", text: ["Seven days of walking, in kilometres. Which three days in a row were your best?", "You could add up days 1 to 3, then 2 to 4, then 3 to 5. But look at how much those overlap."] },
      { kind: "walk", id: "slide", feed: { title: "One in, one out", lead: "Seven days of walking. Which three in a row were the best?" }, title: "Slide it along", figure: { kind: "cells", label: "Seven days with a frame round three of them", frames: sliding }, steps: [
        { title: "Add up the first three", text: "3 + 6 + 2 is 11. This is the only time you add up a whole window." },
        { title: "Slide one along", text: "8 comes in on the right. 3 falls out on the left. 11 + 8 − 3 = **16**. The 6 and the 2 didn’t change, so why add them again?" },
        { title: "Again", text: "5 in, 6 out. 15." },
        { title: "Again", text: "1 in, 2 out. 14." },
        { title: "And the last", text: "4 in, 8 out. 10. The best was 16, on days 2 to 4." },
      ] },
      { kind: "model", id: "saving", feed: { title: "What an overlap is worth", lead: "Adding up every window from scratch, or one in and one out." }, title: "How much does it save?", text: "Make the window wider and watch the two ways part company.", knobs: [{ id: "k", label: "Window, in days", min: 2, max: 60, step: 1, start: 7 }],
        figure: ({ k }) => ({ kind: "bars", label: "Additions needed over a year", max: 18360, frames: [{ bars: [{ label: "Add it all up each time", value: (365 - k + 1) * k, mark: "bad" }, { label: "One in, one out", value: k + 2 * (365 - k), mark: "good" }] }] }),
        says: ({ k }) => `A year of ${k}-day windows: ${n((365 - k + 1) * k)} sums from scratch, or ${n(k + 2 * (365 - k))} by sliding.`,
        goal: { text: "Find the width where starting over costs ten times as much.", met: ({ k }) => (365 - k + 1) * k >= 10 * (k + 2 * (365 - k)), done: "The wider the window, the more it overlaps with the last one, and the more you’d be repeating." } },
    ] },
    { id: "stretchy", title: "A window that stretches", blocks: [
      { kind: "say", text: ["Sometimes you don’t know how wide the window should be. You know what it’s allowed to hold. Either way it’s called a [[sliding-window|sliding window]].", "Parcels go past on a belt. Your trolley takes 12 kg, and you can only take parcels that are next to each other. What’s the most you can take in one go?"] },
      { kind: "drive", id: "trolley", title: "Most parcels, 12 kg", text: "The first parcel’s on. It weighs 3 kg.", figure: { kind: "cells", label: "Five parcels on a belt, with a frame round the ones you have", frames: packFrames }, turns: packed.slice(0, -1).map((now, i) => packTurn(now, packed[i + 1])), done: "Three in a row is the most. The right side only ever moved right, and so did the left, so nothing got weighed twice." },
      { kind: "check", id: "rule", ask: "What tells you it’s time to move the left side?", choices: [
        { text: "The window breaks the rule", right: true, why: "While it’s allowed, growing can only help. Once it isn’t, shrinking is the only way back." },
        { text: "It’s got to three things", why: "The width isn’t fixed here. It’s as wide as the rule lets it be." },
        { text: "Every time the right side moves", why: "That’s the fixed kind of window. This one keeps what it can." },
      ] },
    ] },
    { id: "when", title: "When it doesn’t work", blocks: [
      { kind: "trap", feed: {}, think: "Any “best stretch” problem is a sliding window.", really: "Only if shrinking can fix what’s wrong.", why: "The trolley works because every parcel weighs something. If one of them could weigh less than nothing, dropping it would make the load **heavier**, and you wouldn’t know which way to go." },
      { kind: "sort", id: "fits", ask: "Would a sliding window do it?", bins: ["Yes", "No"], items: [
        { text: "The busiest hour in a day of door counts", bin: 0, why: "A fixed window: one minute in, one minute out." },
        { text: "The longest run of songs that fits in 30 minutes", bin: 0, why: "Songs last longer than nothing, so dropping one always helps." },
        { text: "The three tallest people in a crowd", bin: 1, why: "They don’t have to stand next to each other, so there’s no stretch to slide." },
        { text: "The best run of days for a shop that sometimes loses money", bin: 1, why: "Dropping a bad day makes the total go up, so there’s no clear moment to shrink." },
      ] },
      { kind: "explain", id: "say", ask: "Why doesn’t moving two edges take as long as checking every stretch?", ours: "Each edge only moves forward. So each thing comes in once and goes out at most once, and that’s about two steps each, however many stretches there are." },
    ] },
  ],
  keeps: [{ id: "in-out", idea: "When windows overlap, change the answer by what came in and what went out.", ask: "Four days add up to 20. You slide along one: 7 comes in and 4 goes out. What’s the new total?", choices: [{ text: "23", right: true, why: "20 + 7 − 4. The three days in the middle didn’t change." }, { text: "27", why: "That’s with the 7 in and nothing out, so it’d be five days." }, { text: "You’d have to add them all up", why: "You only need the old total, what came in and what left." }] }],
  final: [{ ask: "Why is sliding quicker than adding up each window?", choices: [{ text: "You only deal with what came in and what went out", right: true, why: "Everything in the middle was already counted." }, { text: "It starts the count again at each place", why: "That’s the slow way. Sliding keeps the count going." }, { text: "It sorts the list first", why: "No sorting. The order things came in is what a window’s about." }] }],
};

/* ---------- No repeats ---------- */
const text = "abcbde", noRepeats = distinctSteps(text);
const lastRow = (last: ReadonlyMap<string, number>, letters: readonly string[]) => letters.map((letter) => last.get(letter) ?? "");
const letterFrames = (word: string, runs: ReturnType<typeof distinctSteps>, letters: readonly string[]): RowsFrame[] => runs.map(({ left, right, letter, last, seen, before }) => ({ count: { label: right - left ? "letters in the window" : "letter in the window", value: right - left + 1 }, rows: [
  named("The word", [...word], (i) => (i === right ? "now" : i < left ? (seen === i && i >= before ? "bad" : "gone") : i <= right ? "keep" : "plain"), { span: { from: left, to: right }, under: String }),
  { name: "Last place each letter was seen", cells: cells(lastRow(last, letters), (i) => (letters[i] === letter ? "now" : "plain"), (i) => letters[i]) },
] }));
const abba = distinctSteps("abba"), pick = "pwwkew", ends = distinctSteps(pick);
const distinctWindow: KitLesson = {
  id: "technique-distinct-window", title: "No letter twice", promise: "find the longest stretch with no repeats in a single pass", minutes: 8, picture: "markers",
  sections: [
    { id: "no-repeats", title: "The longest stretch", blocks: [
      { kind: "say", text: ["Take a word. What’s the longest stretch of it where no letter turns up twice? You’ll want a [[sliding-window|sliding window]] and a good memory. In “abcbde” there’s one of four letters. See if you can spot it."] },
      { kind: "model", id: "ends", title: "Pick where it ends", text: "For each ending place, here’s the longest stretch with no repeats.", knobs: [{ id: "right", label: "Ends at place", min: 0, max: 5, step: 1, start: 1 }],
        figure: ({ right }) => ({ kind: "cells", label: `The word ${pick}`, frames: [line([...pick], (i) => (i >= ends[right].left && i <= right ? "keep" : "plain"), { under: String, span: { from: ends[right].left, to: right }, count: { label: right - ends[right].left ? "letters" : "letter", value: right - ends[right].left + 1 } })] }),
        says: ({ right }) => `Ending at place ${right}, the longest is “${pick.slice(ends[right].left, right + 1)}”.`,
        goal: { text: "Find the longest one in the whole word.", met: ({ right }) => right - ends[right].left + 1 === 3, done: "Three letters. The answer for the whole word is the best of these, so you only need one per ending place." } },
    ] },
    { id: "watch", title: "Remember where you saw it", blocks: [
      { kind: "walk", id: "walk", feed: { title: "A window that hates repeats", lead: "Find the longest stretch of “abcbde” with no letter twice." }, title: "abcbde", figure: { kind: "rows", label: "A word, a window, and where each letter was last seen", frames: letterFrames(text, noRepeats, ["a", "b", "c", "d", "e"]) }, steps: [
        { title: "a", text: "New, so it’s in. Write down where you saw it: place 0." },
        { title: "b", text: "New. The window’s two wide." },
        { title: "c", text: "New. Three wide, and that’s the best so far." },
        { title: "b again", text: "You last saw b at place 1, and that’s inside the window. So the left edge jumps to **just past it**, place 2. No need to step there one at a time." },
        { title: "d", text: "New. The window grows again." },
        { title: "e", text: "New. “cbde” is four letters, and that’s the longest." },
      ] },
      { kind: "check", id: "why-past", ask: "When b turns up again, why not start the window over from the new b?", choices: [
        { text: "You’d throw away the c for nothing", right: true, why: "The clash was between the two b’s. Anything after the first b is still fine." },
        { text: "Because b might come up a third time", why: "It might, and you’d deal with it then." },
        { text: "It’d be slower", why: "It’d be just as quick. It’d just miss longer stretches." },
      ] },
    ] },
    { id: "stale", title: "Old news", blocks: [
      { kind: "say", text: ["There’s one place this goes wrong, and it’s caught nearly everybody who’s ever written it. The word is “abba”."] },
      { kind: "walk", id: "abba", title: "abba", figure: { kind: "rows", label: "The word abba, a window, and where each letter was last seen", frames: letterFrames("abba", abba, ["a", "b"]) }, steps: [
        { title: "a", text: "In it goes." },
        { title: "b", text: "In it goes. Two wide." },
        { title: "b again", text: "Last seen at place 1, so the left edge jumps to 2." },
        { title: "a again. Careful.", text: "a was last seen at place 0. “Just past it” is place 1. But the left edge is already at 2, and going **back** to 1 would let both b’s in. That a is old news, so stay put." },
      ] },
      { kind: "trap", feed: {}, think: "If you’ve seen it before, jump past it.", really: "Only if it’s still inside the window.", why: "The left edge never goes backwards. In code that’s `left = Math.max(left, last + 1)`, and the `max` is the whole fix." },
      { kind: "sort", id: "edge", ask: "The window starts at place 4. What does the left edge do when the next letter was…", bins: ["Jumps", "Stays"], items: [
        { text: "last seen at place 6", bin: 0, why: "It’s inside the window, so the edge goes to 7." },
        { text: "last seen at place 1", bin: 1, why: "That one left the window long ago." },
        { text: "never seen before", bin: 1, why: "No clash. The window grows." },
        { text: "last seen at place 4", bin: 0, why: "Place 4 is the first one in the window. The edge goes to 5." },
      ] },
      { kind: "depth", id: "best", question: "How do you know the best one wasn’t missed?", levels: [
        "For every place the stretch could end, you’ve kept the longest one that’s allowed. The best has to be one of those.",
        "Any stretch with no repeats has to end somewhere. At that ending place, your window reaches as far left as it can without a repeat, so it’s at least as long.",
        "The left edge sits just past the latest clash for this ending place, so nothing longer can end here. Both edges only move right, so it’s one pass: O(n) time, and one remembered place for each different letter.",
      ] },
      { kind: "explain", id: "say", ask: "What’s the `max` protecting you from?", ours: "A letter you saw before the window started. Without it, the left edge would go backwards and let an old repeat in again." },
    ] },
  ],
  keeps: [{ id: "never-back", idea: "The left edge jumps just past the repeat, and it never goes back.", ask: "The window starts at place 5. The next letter was last seen at place 2. Where does the left edge go?", choices: [{ text: "It stays at 5", right: true, why: "Place 2 is outside the window, so there’s no clash." }, { text: "Place 3", why: "That’s going backwards, and it’d let old letters in again." }, { text: "Place 6", why: "Nothing’s wrong with what’s in the window, so there’s no reason to drop anything." }] }],
  final: [{ ask: "The word is “pwwp”. After the second w, the left edge is at place 2. The next letter is p, last seen at place 0. Where’s the left edge now?", choices: [{ text: "Still at 2, and the window is “wp”", right: true, why: "The old p is outside the window, so there’s no clash to fix." }, { text: "At 1, and the window is “wwp”", why: "That’s going backwards, and it lets both w’s in." }, { text: "At 3, with only the p", why: "You’d be dropping the w for no reason." }] }],
};

export const arrayLessons: readonly KitLesson[] = [arrayIndexing, twoPointers, sequenceCursors, mergeChallenge, modularReversal, prefixSuffix, slidingWindow, distinctWindow];
