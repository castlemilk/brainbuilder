import type { CellsFrame, KitLesson, NetFrame, NetLink, NetNode } from "../types";
import { beside, chain, chase, js, straight, things } from "./run";

/* ---------- Linked list pointers ---------- */
const clues = ["gate", "oak", "well", "shed", "pond", "barn"];
const slip: NetFrame[] = [
  chain(["3", "5", "12", "20", "9"], { links: straight(["3", "5", "12", "20"]), move: { "3": [8, 30], "5": [36, 30], "12": [64, 30], "20": [92, 30], "9": [50, 82] }, mark: (id) => (id === "9" ? "now" : "plain") }),
  chain(["3", "5", "12", "20", "9"], { links: [...straight(["3", "5", "12", "20"]), { from: "9", to: "12", mark: "good" }], move: { "3": [8, 30], "5": [36, 30], "12": [64, 30], "20": [92, 30], "9": [50, 82] }, mark: (id) => (id === "9" ? "now" : "plain") }),
  chain(["3", "5", "12", "20", "9"], { links: [{ from: "3", to: "5" }, { from: "5", to: "9", mark: "good" }, { from: "9", to: "12", mark: "good" }, { from: "12", to: "20" }], move: { "3": [8, 50], "5": [29, 50], "9": [50, 50], "12": [71, 50], "20": [92, 50] }, mark: (id) => (id === "9" ? "good" : "plain") }),
];
const lost = chain(["3", "5", "12", "20", "9"], { links: [{ from: "3", to: "5" }, { from: "5", to: "9", mark: "bad" }, { from: "12", to: "20", mark: "gone" }], move: { "3": [8, 30], "5": [36, 30], "12": [64, 30], "20": [92, 30], "9": [50, 82] }, mark: (id) => (id === "12" || id === "20" ? "gone" : id === "9" ? "now" : "plain") });
const linkedLists: KitLesson = {
  id: "linked-list-pointers", title: "Linked list pointers", promise: "slip something into a chain without losing the rest of it", minutes: 6, picture: "markers",
  sections: [
    { id: "hunt", title: "A treasure hunt", blocks: [
      { kind: "say", text: ["In a treasure hunt, each clue tells you where the next one is hidden. Nobody has a map of the whole thing. You can only follow it.", "A [[linked-list|linked list]] works like that. Each [[node|box]] holds a value and says where the next box is. The boxes can be anywhere."] },
      { kind: "model", id: "hops", feed: { title: "You can’t skip to clue six", lead: "Each clue only says where the next one is." }, title: "Get to a clue", text: "You’re at the gate. Pick where you want to be.", knobs: [{ id: "to", label: "Clue number", min: 1, max: 6, step: 1, start: 2 }],
        figure: ({ to }) => ({ kind: "net", label: "Six clues in a chain", arrows: true, tall: 0.2, frames: [chain(clues, { mark: (_, i) => (i === to - 1 ? "now" : i < to - 1 ? "keep" : "plain"), links: straight(clues).map((link, i) => ({ ...link, mark: i < to - 1 ? "now" as const : "plain" as const })), count: { label: to === 2 ? "clue followed" : "clues followed", value: to - 1 } })] }),
        says: ({ to }) => (to === 1 ? "You’re already there." : `${to - 1} ${to === 2 ? "clue" : "clues"} to follow to get to the ${clues[to - 1]}. There’s no way to jump.`),
        goal: { text: "Get to the last clue.", met: ({ to }) => to === 6, done: "Five links to follow. In an array you’d have gone straight there with one sum. This is what a chain gives up." } },
    ] },
    { id: "slip", title: "What it’s good at", blocks: [
      { kind: "say", text: ["Now the good part. To add a box in the middle of an array, everything after it moves. In a chain, nothing moves. You change two links.", "The order you change them in matters a lot."] },
      { kind: "drive", id: "slip", title: "Put 9 between 5 and 12", text: "9 is ready and waiting. 5 still points to 12.", figure: { kind: "net", label: "A chain of four boxes, and a new one", arrows: true, tall: 0.36, frames: slip }, turns: [
        { ask: "Which link do you make first?", choices: [{ text: "5 points to 9", why: "Then nothing points to 12 any more. 12 and 20 are still there, but nobody knows where." }, { text: "9 points to 12", right: true, why: "Now 9 knows where the rest is. 5 still points to 12 too, so nothing can get lost." }] },
        { ask: "And now?", choices: [{ text: "5 points to 9", right: true, why: "5’s old link isn’t needed any more, because 9 has it." }, { text: "12 points to 9", why: "Then 9 and 12 point at each other and you’d go round for ever. 20 would be lost." }] },
      ], done: "Two links changed and nothing moved. It’d be two links in a chain of a million, too, once you’re standing at 5." },
      { kind: "figure", id: "lost", figure: { kind: "net", label: "The same chain with the links changed in the wrong order", arrows: true, tall: 0.36, frames: [lost] }, caption: "The wrong way round. 12 and 20 are fine, but there’s no way left to reach them." },
    ] },
    { id: "choose", title: "Row or chain?", blocks: [
      { kind: "sort", id: "pick", ask: "Which would you use?", bins: ["A row (array)", "A chain (linked list)"], items: [
        { text: "Jump straight to page 212", bin: 0, why: "Jumping to a place is what a row does best." },
        { text: "Pull a card out of the middle while you’re holding it", bin: 1, why: "You’re already there, so it’s a link or two." },
        { text: "Look at every photo in order", bin: 0, why: "Either would do. A row’s usually quicker, because neighbours sit side by side in memory." },
        { text: "Keep moving things to the front", bin: 1, why: "In a row, every move to the front shifts everybody else." },
      ] },
      { kind: "trap", feed: {}, think: "Adding to a linked list is always quick.", really: "Changing the links is quick. Getting there might not be.", why: "If you have to walk 5,000 boxes to find the spot, that walk is the cost. Chains pay off when you’re already standing in the right place." },
      { kind: "check", id: "remove", ask: "You want to take 12 out of 5 → 12 → 20. What do you change?", choices: [
        { text: "5 points to 20", right: true, why: "One link. 12 still points at 20, but nobody can reach 12, so it’s out." },
        { text: "12 points to nothing", why: "Then 20 is lost, and 12 is still in the chain." },
        { text: "Move 20 into 12’s box", why: "That’s how a row would do it. In a chain, nothing has to move." },
      ] },
    ] },
  ],
  keeps: [{ id: "new-first", idea: "Join the new box to the rest of the chain first. Then point the chain at it.", ask: "You’re adding X between A and B. Which link comes first?", choices: [{ text: "X points to B", right: true, why: "While A still points to B, nothing can be lost." }, { text: "A points to X", why: "That drops your only link to B." }, { text: "B points to X", why: "The chain runs from A to B, so that’s backwards." }] }],
  final: [{ ask: "While you’re slipping a new box into a chain, what has to stay true?", choices: [{ text: "You can still reach everything that was in it", right: true, why: "Lose the only link to a box and you’ve lost everything after it as well." }, { text: "The new box can be reached, and that’s all", why: "It’s no good reaching the new one if the rest has gone." }, { text: "The two links are changed at the same moment", why: "They can’t be. That’s why the order matters." }] }],
};

/* ---------- Reversing ---------- */
const four = ["A", "B", "C", "D"];
/** After `done` boxes have been turned round. */
const turning = (done: number, more: { after?: boolean; flipped?: boolean } = {}): NetFrame => {
  const behind = more.flipped ? done + 1 : done;
  const links: NetLink[] = straight(four).flatMap(({ from, to }, i): NetLink[] => (i < behind - 1 || (i === behind - 1 && i + 1 < behind) ? [{ from: to, to: from, mark: "good" }] : i < behind ? [] : [{ from, to }]));
  return chain(four, { links, mark: (_, i) => (i < done ? "good" : i === done ? "now" : "plain"), pointers: { ...(done > 0 && { previous: four[done - 1] }), ...(done < 4 && { current: four[done] }), ...(more.after && done < 3 && { after: four[done + 1] }) }, y: 60 });
};
const reverseCode = `let previous = null;
let current = head;
while (current !== null) {
  const after = next[current];
  next[current] = previous;
  previous = current;
  current = after;
}
return previous;`;
const rewiring: KitLesson = {
  id: "technique-linked-rewiring", title: "Turn a chain round", promise: "turn a whole chain round, one link at a time, and never drop any of it", minutes: 7, picture: "markers",
  sections: [
    { id: "round", title: "Turn the arrows round", blocks: [
      { kind: "say", text: ["A [[linked-list|chain]] runs A, B, C, D. You want it to run D, C, B, A. No box has to move. You only have to turn each arrow round.", "The catch is that you’re standing on the chain while you do it."] },
      { kind: "drive", id: "one", title: "Turn one arrow", text: "You’re at B. A’s already done. B still points on to C, and everything after C hangs from that one arrow.", figure: { kind: "net", label: "A chain of four boxes, partly turned round", arrows: true, tall: 0.26, frames: [turning(1), turning(1, { after: true }), turning(1, { after: true, flipped: true }), turning(2)] }, turns: [
        { ask: "What’s the first thing to do?", choices: [{ text: "Point B at A", why: "That’s the aim, but B’s arrow is the only way to C. Turn it now and C and D are gone." }, { text: "Remember where C is", right: true, why: "`after` keeps hold of C. Now it’s safe to change B’s arrow." }, { text: "Move on to C", why: "Then B’s arrow never gets turned." }] },
        { ask: "C’s safe. Now what?", choices: [{ text: "Point B at A", right: true, why: "B is turned. C isn’t joined to anything behind it, and that’s fine, because you’re holding it." }, { text: "Point C at B", why: "One at a time. If you turn C now, you lose D." }] },
        { ask: "B’s done. Where do the markers go?", choices: [{ text: "Both back to the start", why: "The start’s finished. All the work left is ahead of you." }, { text: "previous to B, current to C", right: true, why: "Same picture as before, one step further along. That’s what makes it a loop." }] },
      ], done: "Remember, turn, step. Do that for each box and the chain’s reversed." },
    ] },
    { id: "whole", title: "All of it", blocks: [
      { kind: "walk", id: "whole", feed: { title: "Turning a chain round", lead: "Four boxes, and every arrow has to point the other way." }, title: "A, B, C, D becomes D, C, B, A", figure: { kind: "net", label: "A chain being turned round", arrows: true, tall: 0.26, frames: [0, 1, 2, 3, 4].map((done) => turning(done)) }, steps: [
        { title: "Nothing turned yet", text: "`current` is on A. There’s nothing behind it, so `previous` is empty." },
        { title: "A’s done", text: "A points at nothing, because it’ll be the end. Notice there are **two chains** now: the bit you’ve turned, and the bit you haven’t." },
        { title: "B’s done", text: "B points at A. The turned part grows by one, and the rest shrinks by one." },
        { title: "C’s done", text: "Same again. At every moment you’re holding the front of both parts, so nothing’s ever lost." },
        { title: "All four", text: "`current` has run off the end. `previous` is on D, and D is the new front. Hand that back." },
      ] },
      { kind: "walk", id: "code", title: "Four lines in a loop", figure: beside("Code that turns a chain round, and the chain", js("Reversing a linked list", reverseCode, [1, 2], [4], [5], [6, 7], [9]), { kind: "net", label: "The same chain", arrows: true, tall: 0.5, frames: [turning(0), turning(1, { after: true }), turning(1, { after: true, flipped: true }), turning(2), turning(4)] }), steps: [
        { title: "Two markers", text: "`previous` is the front of the turned part. It starts empty." },
        { title: "Remember", text: "Keep hold of the next box before you touch anything." },
        { title: "Turn", text: "Write over the arrow. This is the line that would lose the chain if you hadn’t done the one above." },
        { title: "Step", text: "Both markers move along by one." },
        { title: "Hand back the new front", text: "Not `current`, which is empty by now. `previous`." },
      ] },
    ] },
    { id: "edges", title: "Small things that bite", blocks: [
      { kind: "order", id: "loop", ask: "Put one round of the loop in order.", items: ["Remember the next box", "Point this box backwards", "Move previous to this box", "Move current to the one you remembered"], why: "Swap the last two and `previous` would land on the wrong box." },
      { kind: "trap", feed: { title: "Turn the arrows, not the boxes" }, think: "Swap the values round and you’ve reversed it.", really: "It’d read right, and it isn’t the same thing.", why: "Something else in the program might be holding on to box B. If you swap what’s inside, it’s suddenly holding a different value. Turn the arrows and every box is still itself." },
      { kind: "check", id: "zero", ask: "The boxes are kept by number, and the first one’s number 0. Why is `while (current)` a bug?", choices: [
        { text: "0 counts as false in JavaScript, so it stops before it starts", right: true, why: "Ask the question you mean: `current !== null`. When the boxes are real objects there’s no number 0, and `while (current)` is fine." },
        { text: "It’d go round for ever", why: "It’s the opposite. It never goes round at all." },
        { text: "It isn’t one, it’s just shorter", why: "It’s shorter, and it breaks on box 0." },
      ] },
    ] },
  ],
  keeps: [{ id: "remember-turn-step", idea: "To turn a chain round: remember the next one, turn this one, step along.", ask: "You’re turning a chain round and you’re about to change B’s arrow. What must you already have?", choices: [{ text: "Hold of whatever B points to now", right: true, why: "That arrow’s the only way there." }, { text: "The length of the chain", why: "You never need it. You stop when you run out." }, { text: "A copy of the chain", why: "No copy needed. Two markers and one thing to remember." }] }],
  final: [{ ask: "Box 2 points to box 5. The box before it is box 1. You want box 2 to point back to box 1. What has to happen first?", choices: [{ text: "Remember box 5", right: true, why: "Once you change the arrow, there’s no other way to find it." }, { text: "Change the arrow, then read where to go next from box 2", why: "By then box 2 says box 1, so you’d go backwards." }, { text: "Swap what’s inside boxes 1 and 2", why: "Nothing inside the boxes changes. Only the arrows do." }] }],
};

/* ---------- Fast and slow ---------- */
const letters = "ABCDEFGHI".split("");
const race = (length: number, step: number): NetFrame => {
  const ids = [...letters.slice(0, length), "end"], fast = Math.min(length, step * 2);
  return chain(ids, { pointers: { slow: ids[step], fast: ids[fast] }, mark: (id, i) => (id === "end" ? "gone" : i === step ? "now" : i === fast ? "keep" : "plain"), count: { label: step === 1 ? "step each" : "steps each", value: step }, y: 60 });
};
const middleOf = (length: number) => Math.floor(length / 2);
const fastSlow: KitLesson = {
  id: "technique-fast-slow", title: "Find the middle without counting", promise: "find the middle of a chain in one go, without counting it", minutes: 6, picture: "markers",
  sections: [
    { id: "walkers", title: "Two walkers", blocks: [
      { kind: "say", text: ["You want the middle box of a [[linked-list|chain]]. You don’t know how long it is, and you can only follow arrows.", "You could walk it once to count and again to stop halfway. Or you could bring a friend who walks twice as fast."] },
      { kind: "model", id: "race", feed: { title: "Find the middle without counting", lead: "One walker takes one step. The other takes two." }, title: "Walk them along", text: "Slow goes one box at a time. Fast goes two.", knobs: [{ id: "length", label: "Boxes", min: 3, max: 9, step: 1, start: 6 }, { id: "step", label: "Steps", min: 0, max: 4, step: 1, start: 1 }],
        figure: ({ length, step }) => ({ kind: "net", label: `A chain of ${length} boxes with two walkers`, arrows: true, tall: 0.26, frames: [race(length, Math.min(step, middleOf(length)))] }),
        says: ({ length, step }) => { const at = Math.min(step, middleOf(length)), over = at * 2 >= length - 1; return over ? `Fast has nowhere left to go, and slow is on ${letters[at]}. That’s ${length % 2 ? "the middle" : "the second of the two middles"}.` : `Fast is on ${letters[at * 2]}, twice as far along as slow.`; },
        goal: { text: "Find the middle of a chain of 7.", met: ({ length, step }) => length === 7 && step >= 3, done: "D. Fast covered the whole chain, so slow had covered half. Nobody counted anything." } },
    ] },
    { id: "even", title: "When there are two middles", blocks: [
      { kind: "say", text: ["Seven boxes have a middle. Six don’t: C and D are both as close as you can get. Which one you land on depends on when you stop."] },
      { kind: "walk", id: "six", title: "Six boxes", figure: { kind: "net", label: "Six boxes with two walkers", arrows: true, tall: 0.26, frames: [0, 1, 2, 3].map((step) => race(6, step)) }, steps: [
        { title: "Both on A", text: "Same start. That matters, and you’ll see why." },
        { title: "One step each", text: "Slow’s on B. Fast is on C." },
        { title: "Two", text: "Slow’s on C. Fast is on E, and there’s still a box after it, so they go again." },
        { title: "Three", text: "Fast has stepped off the end. Slow’s on D, the **second** of the two middles." },
      ] },
      { kind: "check", id: "first-middle", ask: "How would you land on C, the first of the two?", choices: [
        { text: "Stop one step sooner, when fast can’t make two full steps", right: true, why: "Check there are two boxes ahead of fast, and not one. Then slow stops on C." },
        { text: "Let slow go first", why: "Then slow would be further along, not less." },
        { text: "Make fast take three steps", why: "Then slow would stop about a third of the way." },
      ] },
      { kind: "trap", feed: {}, think: "The middle is box number length ÷ 2.", really: "Only if the boxes are stored in the order they’re joined.", why: "In a chain, the box after number 0 might be number 3. The middle of the **chain** is about following arrows, and not about box numbers." },
    ] },
    { id: "try", title: "Now with box numbers", blocks: [
      { kind: "worked", id: "numbers", title: "Boxes out of order", problem: "Four boxes, joined like this: 0 → 3 → 1 → 2. Both walkers start on box 0.", steps: [
        { say: "First step. Slow follows one arrow, from 0 to 3. Fast follows two, from 0 to 3 to 1." },
        { say: "Fast is on box 1 and there’s an arrow out of it, so they go again.", yours: { ask: "Where’s slow now?", choices: [{ text: "Box 1", right: true, why: "The arrow out of 3 goes to 1." }, { text: "Box 4", why: "There’s no box 4. Follow the arrow, not the number." }, { text: "Box 2", why: "That’s one arrow too many." }] } },
        { say: "Fast goes from 1 to 2, and then off the end.", yours: { ask: "So what’s the answer?", choices: [{ text: "Box 1", right: true, why: "In chain order it goes 0, 3, 1, 2. The two middles are 3 and 1, and you land on the second." }, { text: "Box 2", why: "That’s halfway by number. In the chain, it’s the last one." }, { text: "They missed it", why: "Slow’s right there. Wherever slow is when fast runs out is the middle." }] } },
      ] },
      { kind: "explain", id: "say", ask: "Why is slow always in the middle when fast gets to the end?", ours: "Fast always goes twice as far. So when fast has done the whole chain, slow has done half of it." },
    ] },
  ],
  keeps: [{ id: "half", idea: "If one walker goes twice as fast, the other’s halfway when it finishes.", ask: "Nine boxes, A to I. Where’s slow when fast reaches the end?", choices: [{ text: "E", right: true, why: "Four steps each: fast goes A to I, slow goes A to E." }, { text: "D", why: "That’s three steps. Fast would only be at G." }, { text: "I", why: "That’s where fast is." }] }],
  final: [{ ask: "The chain runs 4 → 0 → 7 → 2. Using the rule that lands on the second middle, which box do you get?", choices: [{ text: "Box 7", right: true, why: "The two middles are 0 and 7, and this rule lands on the second." }, { text: "Box 0", why: "That’s the first of the two middles." }, { text: "Box 2", why: "That’s halfway by number, but it’s the last one in the chain." }] }],
};

/* ---------- Cycle entrance ---------- */
/** A tail and a loop. The loop sits on the right, with the way in at its left. */
function lasso(tail: number, loop: number, look: { pointers?: Record<string, number>; mark?: (i: number) => NetNode["mark"]; count?: NetFrame["count"] } = {}): NetFrame {
  const total = tail + loop, centre = 74, room = tail ? 46 : 0;
  const nodes = Array.from({ length: total }, (_, i): NetNode => {
    const turn = Math.PI + ((i - tail) / loop) * Math.PI * 2;
    return { id: `n${i}`, text: String(i), x: i < tail ? 6 + (i * room) / tail : centre + Math.cos(turn) * 19, y: i < tail ? 52 : 52 + Math.sin(turn) * 36, mark: look.mark?.(i) ?? "plain" };
  });
  return { nodes, links: Array.from({ length: total }, (_, i) => ({ from: `n${i}`, to: `n${i + 1 < total ? i + 1 : tail}` })), pointers: Object.entries(look.pointers ?? {}).map(([label, at]) => ({ label, at: `n${at}` })), ...(look.count && { count: look.count }) };
}
const hunt = chase(2, 3);
const chaseFrames = hunt.steps.map(({ slow, fast }, step) => lasso(2, 3, { pointers: { slow, fast }, mark: (i) => (i === slow && slow === fast && step ? "good" : i === slow ? "now" : i === fast ? "keep" : "plain"), count: { label: step === 1 ? "step" : "steps", value: step } }));
const backFrames = hunt.walk.map(({ front, back }, step) => lasso(2, 3, { pointers: { front, slow: back }, mark: (i) => (i === front && front === back ? "good" : i === front || i === back ? "now" : "plain"), count: { label: step === 1 ? "step each" : "steps each", value: step } }));
const floyd: KitLesson = {
  id: "technique-floyd-entry", title: "Where does the loop start?", promise: "tell if a chain goes round in circles, and find the spot where the circle starts", minutes: 8, picture: "markers",
  sections: [
    { id: "round", title: "Going round in circles", blocks: [
      { kind: "say", text: ["Somebody’s made a mistake, and the last [[node|box]] in a [[linked-list|chain]] points back at an earlier one. Follow it and you’ll go round for ever.", "You could write down every box you visit. Or you could send two walkers and see if they bump into each other."] },
      { kind: "walk", id: "meet", feed: { title: "If it’s a loop, they’ll meet", lead: "One walker takes one step. The other takes two." }, title: "Send them off", figure: { kind: "net", label: "A chain with a loop at the end", arrows: true, tall: 0.44, frames: chaseFrames }, steps: [
        { title: "Both at the start", text: "Boxes 0 and 1 lead into a loop: 2, 3, 4, and back to 2." },
        { title: "One step", text: "Slow’s on 1. Fast is already in the loop." },
        { title: "Two", text: "Slow’s just got to the loop. Fast is ahead of it, which on a loop means it’s also **behind** it, and catching up." },
        { title: "They meet", text: "Both on 3. That can only happen if there’s a loop. On a straight chain, fast would have run off the end." },
      ] },
      { kind: "check", id: "jump", ask: "Could fast jump over slow and never land on it?", choices: [
        { text: "No, the gap closes by exactly one each time", right: true, why: "Fast gains one box per step. A gap of 3 goes 2, 1, 0. It can’t skip 0." },
        { text: "Yes, if the loop has an even number of boxes", why: "It doesn’t matter how big the loop is. The gap shrinks by one, so it always hits nothing." },
        { text: "Yes, but only once", why: "Not even once. One at a time is as small as a gap can shrink." },
      ] },
    ] },
    { id: "where", title: "Finding the way in", blocks: [
      { kind: "say", text: ["They met on box 3. But the loop starts at box 2. Meeting tells you there’s a loop. It doesn’t tell you where the way in is.", "There’s one more trick, and it looks like magic."] },
      { kind: "walk", id: "back", title: "Send one back to the start", figure: { kind: "net", label: "The same chain, with one walker sent back", arrows: true, tall: 0.44, frames: backFrames }, steps: [
        { title: "One goes home", text: "Leave slow where they met. Put another walker at the very start. From now on **both go one step at a time**." },
        { title: "One step each", text: "Front’s on 1. Slow’s on 4." },
        { title: "And there it is", text: "They meet on box 2, and that’s the way in. It works every time." },
      ] },
      { kind: "model", id: "sizes", title: "Try other shapes", text: "Change the lead-in and the loop. Yellow is where fast and slow meet. Green’s the way in.", knobs: [{ id: "tail", label: "Boxes before the loop", min: 1, max: 5, step: 1, start: 2 }, { id: "loop", label: "Boxes in the loop", min: 2, max: 6, step: 1, start: 4 }],
        figure: ({ tail, loop }) => { const { meet, entrance } = chase(tail, loop); return { kind: "net", label: "A chain with a loop", arrows: true, tall: 0.5, frames: [lasso(tail, loop, { mark: (i) => (i === entrance ? "good" : i === meet ? "now" : "plain"), pointers: meet === entrance ? { "both": meet } : { "they meet": meet, "way in": entrance } })] }; },
        says: ({ tail, loop }) => { const { meet, entrance, steps } = chase(tail, loop); return `They meet on box ${meet} after ${steps.length - 1} steps. ${meet === entrance ? "This time that’s the way in as well." : `The way in is box ${entrance}, ${tail} ${tail === 1 ? "step" : "steps"} from the start and ${tail} on from where they met.`}`; },
        goal: { text: "Find a shape where they meet exactly at the way in.", met: ({ tail, loop }) => tail % loop === 0, done: "It happens when the lead-in is a whole number of times round the loop. The rest of the time, meeting isn’t the answer." } },
      { kind: "depth", id: "why", question: "Why does the second walk work?", levels: [
        "From where they met, going the length of the lead-in brings you to the way in. The walker from the start does exactly that distance too.",
        "When they meet, fast has gone twice as far as slow. The extra is a whole number of times round the loop. So slow has gone a whole number of loops as well.",
        "Say slow has taken d steps. Fast has taken 2d, and the difference, d, is a multiple of the loop’s length. The way in is t steps from the start. Walk t more from the meeting place and slow has done d + t in all. The d is whole laps, so it stands where t steps would put it: the way in.",
      ] },
    ] },
    { id: "careful", title: "What to compare", blocks: [
      { kind: "trap", feed: {}, think: "Same value means same box.", really: "Two boxes can both hold a 5.", why: "Check if it’s the same **box**, and not the same number inside. Otherwise a straight chain with two 5s in it looks like a loop." },
      { kind: "order", id: "plan", ask: "Put the whole hunt in order.", items: ["Send slow and fast off from the start", "Stop when they land on the same box", "Put a walker back at the start", "Walk both one step at a time", "Stop when they meet again: that’s the way in"], why: "If fast runs off the end in the first part, there’s no loop and you can stop there." },
      { kind: "explain", id: "say", ask: "A friend says they’ve found where the loop starts because that’s where the walkers met. What do you tell them?", ours: "Meeting only proves there’s a loop. To find where it starts, send one back to the beginning and walk both one step at a time until they meet again." },
    ] },
  ],
  keeps: [{ id: "two-phases", idea: "Meeting proves there’s a loop. Send one walker back to the start, walk both one step at a time, and they meet at the way in.", ask: "Slow and fast have just met. What do you do to find where the loop begins?", choices: [{ text: "Send one to the start and walk both at one step", right: true, why: "They’re the same distance from the way in, give or take whole laps." }, { text: "Nothing, that’s it", why: "They can meet anywhere on the loop." }, { text: "Keep going at one and two steps", why: "They’d just meet at the same spot again." }] }],
  final: [{ ask: "The chain goes 0 → 1 → 2 → 3 and back to 1. The walkers met on box 3. You send one back to box 0 and move both one step at a time. Where do they meet?", choices: [{ text: "Box 1", right: true, why: "One step each: 0 goes to 1, and 3 goes to 1. That’s the way in." }, { text: "Box 3", why: "That’s where the first part ended." }, { text: "Box 0", why: "Box 0 isn’t in the loop, so the other walker can never get there." }] }],
};

/* ---------- Least recently used ---------- */
const desk = (order: string, look: (id: string) => "now" | "good" | "bad" | "plain" = () => "plain"): CellsFrame => ({ cells: things([...order].map((id) => ({ id, text: id })), look), pointers: [{ at: 0, label: "just used" }, { at: order.length - 1, label: "longest ago" }] });
const unhook: NetFrame[] = (() => {
  const ids = ["front", "A", "B", "C", "back"], text = { front: "front", back: "back" };
  const two = (list: readonly string[], mark?: NetLink["mark"]): NetLink[] => list.slice(1).flatMap((to, i) => [{ from: list[i], to, bend: 0.16, mark }, { from: to, to: list[i], bend: 0.16, mark }]);
  const at = { front: [8, 62], A: [29, 62], B: [50, 62], C: [71, 62], back: [92, 62] } as const;
  return [
    chain(ids, { text, move: at, links: two(ids), mark: (id) => (id === "C" ? "now" : ["front", "back"].includes(id) ? "gone" : "plain") }),
    chain(ids, { text, move: { ...at, C: [71, 14] }, links: [...two(["front", "A", "B"]), ...two(["B", "back"], "good")], mark: (id) => (id === "C" ? "now" : ["front", "back"].includes(id) ? "gone" : "plain") }),
    chain(ids, { text, move: { front: [8, 62], C: [29, 62], A: [50, 62], B: [71, 62], back: [92, 62] }, links: [...two(["front", "C", "A"], "good"), ...two(["A", "B", "back"])], mark: (id) => (id === "C" ? "good" : ["front", "back"].includes(id) ? "gone" : "plain") }),
  ];
})();
const lru: KitLesson = {
  id: "technique-lru-recency", title: "Keep what you used last", promise: "keep only what’s been used lately, and never search for what to throw away", minutes: 8, picture: "card-drawer",
  sections: [
    { id: "desk", title: "A small desk", blocks: [
      { kind: "say", text: ["Your desk holds three books. Everything else is in the library, and fetching one is slow. When you need a fourth, one has to go back.", "Which one? The one you haven’t touched for longest is a good bet. Phones and browsers make the same bet all day long."] },
      { kind: "drive", id: "desk", title: "Run the desk", text: "You’ve got A, B and C. You used A most recently, and C longest ago.", figure: { kind: "cells", label: "Three books, most recently used first", frames: [desk("ABC"), desk("CAB", (id) => (id === "C" ? "good" : "plain")), desk("DCA", (id) => (id === "D" ? "good" : "plain")), desk("DCA", (id) => (id === "D" ? "now" : "plain")), desk("BDC", (id) => (id === "B" ? "good" : "plain"))] }, turns: [
        { ask: "You read something in C. What happens?", choices: [{ text: "C goes to the front", right: true, why: "It’s the one you used last, so now it’s the safest. Everybody else steps back." }, { text: "Nothing, it was already there", why: "Then you’d throw C out next, right after using it." }] },
        { ask: "Now you need D. The desk’s full. What goes?", choices: [{ text: "C, it was at the back before", why: "It was. Then you used it, and it moved to the front." }, { text: "B, it’s at the back now", right: true, why: "B’s gone longest without being touched. D goes in at the front." }, { text: "A, it came first", why: "It’s about when you last **used** it, and not when it arrived." }] },
        { ask: "You read D again. What changes?", choices: [{ text: "Nothing moves", right: true, why: "D’s already at the front. Same rule, nothing to do." }, { text: "D is on the desk twice", why: "Each book’s there once. Using it again only says when." }] },
        { ask: "You need B back. What goes?", choices: [{ text: "D, it’s newest", why: "Newest is the last one you’d want to lose." }, { text: "A", right: true, why: "A’s at the back. B comes in at the front, even though it was here before." }] },
      ], done: "Every time you use something, it moves to the front. So whatever’s at the back is always the one to drop, and you never have to look for it." },
    ] },
    { id: "two", title: "Two things at once", blocks: [
      { kind: "say", text: ["There are two jobs here. **Find** a book by name. **Reorder** the books. No single thing you’ve met does both quickly, so you use two and keep them in step."] },
      { kind: "figure", id: "pair", figure: { kind: "compare", label: "What each half does", sides: [{ title: "Drawers by name", points: ["Finds any book straight away", "Has no idea which was used longest ago"] }, { title: "A chain in order", points: ["The back of it is always the one to drop", "Finding a book means walking along it"] }], frames: [{ points: 2 }] }, caption: "So each drawer in the [[hash-map|hash map]] holds a pointer to a box in the chain. One finds it, and the other moves it." },
      { kind: "walk", id: "unhook", feed: { title: "Jump to the front of the queue", lead: "A chain with arrows both ways. C is about to go to the front." }, title: "Move C to the front", figure: { kind: "net", label: "A chain with links both ways", arrows: true, tall: 0.36, frames: unhook }, steps: [
        { title: "The drawer takes you straight to C", text: "No walking. Each box points both ways, so C knows who’s in front of it and who’s behind." },
        { title: "Unhook it", text: "Join B to what came after C. That’s two arrows. It’s why the chain goes both ways: with one-way arrows you’d have to walk to find B." },
        { title: "Hook it in at the front", text: "Four more arrows. The number of books never matters, so it takes the same time for three or three million." },
      ] },
      { kind: "check", id: "dummies", ask: "What are the two grey boxes at the ends for?", choices: [
        { text: "So every real box has a neighbour on both sides", right: true, why: "Without them, the first and last books need their own special code. With them, there are no special cases." },
        { text: "They hold the oldest and newest books", why: "They hold nothing. The books are always between them." },
        { text: "They’re spare space for more books", why: "New books get their own box. These two never move." },
      ] },
    ] },
    { id: "slips", title: "Where it goes wrong", blocks: [
      { kind: "sort", id: "counts", ask: "Does this count as using it?", bins: ["Yes, move it to the front", "No"], items: [
        { text: "You look something up and it’s there", bin: 0, why: "That’s the most common way it gets used." },
        { text: "You look something up and it isn’t there", bin: 1, why: "There’s nothing to move." },
        { text: "You change the value of something that’s there", bin: 0, why: "It’s the same thing with new contents, and you’ve just touched it." },
        { text: "You drop the one at the back", bin: 1, why: "It’s gone. The others stay in the order they were." },
      ] },
      { kind: "trap", feed: {}, think: "Drop it from the chain and it’s gone.", really: "The drawer’s still pointing at it.", why: "Take it out of **both**. Leave it in the drawers and you’ll “find” something you threw away, and the drawers will never stop filling up." },
      { kind: "explain", id: "say", ask: "Why isn’t a hash map enough on its own?", ours: "It can find anything by name, but it can’t tell you which one was used longest ago without looking at all of them." },
    ] },
  ],
  keeps: [{ id: "find-and-order", idea: "A hash map finds it. A two-way chain keeps the order. The back of the chain is always the one to drop.", ask: "Room for two. You add A, add B, then look at A. Now you add C. What gets dropped?", choices: [{ text: "B", right: true, why: "Looking at A made it newer than B." }, { text: "A", why: "It came first, but you used it since." }, { text: "C", why: "It’s only just got here." }] }],
  final: [{ ask: "There’s room for two. B was used last, and A before that. You look A up and it’s there. Then you add C. Which one’s dropped?", choices: [{ text: "B", right: true, why: "Looking A up put it in front of B, so B’s at the back." }, { text: "A", why: "It was at the back until you used it." }, { text: "C", why: "C’s the newest thing there." }] }],
};

export const chainLessons: readonly KitLesson[] = [linkedLists, rewiring, fastSlow, floyd, lru];
