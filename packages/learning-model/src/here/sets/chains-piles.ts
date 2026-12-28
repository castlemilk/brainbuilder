import type { CodingProblem } from "../../coding";
import { chain } from "../linked";
import { letters, make, numbers } from "../make";

const boxes = "Each box is {value, next}, where next is another box or null. The chain’s given as its first box, or null if it’s empty.";

/** Chains to rewire, and piles to work through. */
export const problems: readonly CodingProblem[] = [
  make({
    id: "one-of-each", title: "One of each", category: "Linked Lists", difficulty: "Easy", fn: "oneOfEach", takes: ["first"],
    ask: "The numbers in a chain only ever go up or stay the same. Where one turns up more than once, keep it once.",
    exactly: `${boxes} The values are in order, smallest first, so any that are the same sit next to each other. Take boxes out until every value’s there once, and return the first box. The order doesn’t change. Do it by moving links, and don’t make any new boxes.`,
    limits: ["0 ≤ boxes ≤ 1,000", "Every value is between −1,000 and 1,000", "No value’s smaller than the one before it"],
    examples: [["Two that repeat", [chain([2, 2, 5, 8, 8, 8])], chain([2, 5, 8]), "There are two 2s and three 8s. One 2 goes and two 8s go, which leaves 2, 5, 8."], ["Nothing repeats", [chain([1, 4, 9])], chain([1, 4, 9]), "Every value’s there once already, so no box goes and the chain stays as it was."]], changes: true, approach: "links",
    cases: [["No boxes", [null], null], ["Only one box", [chain([6])], chain([6])], ["All the same", [chain([3, 3, 3, 3])], chain([3])], ["The last two are the same", [chain([1, 2, 2])], chain([1, 2])], ["Below 0 and at 0", [chain([-4, -4, 0, 0, 7])], chain([-4, 0, 7])], ["Repeats side by side with other repeats", [chain([1, 1, 2, 2, 3, 3])], chain([1, 2, 3])], ["One long run in the middle", [chain([1, 5, 5, 5, 5, 6])], chain([1, 5, 6])]],
    summary: "Stay where you are until the next box is different. Then step on.",
    practises: ["Take a box out by changing the link that points at it", "Know when to stay put and when to move on"],
    hints: ["The values are in order. So if a 5 turns up again, where will it be?", "Stand on a box and look at the next one. If it’s the same, which link would you change to get rid of it?", "Point this box past the next one, and don’t move yet, because there could be a third. Only step on when the next one’s different."],
    why: "Because the values are in order, every repeat is right behind the one it repeats. So you never need to remember what you’ve seen. Stand on a box and look at the one after it. If they match, make this box’s link skip over it. The box you skipped is still lying about, but nothing points at it, so it isn’t in the chain any more. Then look again before you move, because the new next one could match too. That’s the slip people make: they step on after every removal, and three in a row leaves two behind. Only step on when the next one’s different. The first box is never the one that goes, so you can hand it back at the end without a pretend box in front. Each turn of the loop either drops a box or steps past one, so it’s one trip along the chain.",
    steps: ["Stand on the first 2. The next one’s a 2 as well, so point past it to the 5.", "The next one’s now 5, which is different. Step on to it, and then on to the first 8.", "The next one’s an 8. Point past it. The next one’s still an 8, so point past that too.", "Nothing comes after this 8. You’re done, and the chain’s 2, 5, 8."],
    time: "O(n)", room: "O(1)", lessons: ["linked-list-pointers", "technique-linked-rewiring"],
    javascript: `function oneOfEach(first) {
  let here = first;
  while (here !== null && here.next !== null) {
    if (here.next.value === here.value) here.next = here.next.next;
    else here = here.next;
  }
  return first;
}`,
    python: `def oneOfEach(first):
    here = first
    while here is not None and here["next"] is not None:
        if here["next"]["value"] == here["value"]:
            here["next"] = here["next"]["next"]
        else:
            here = here["next"]
    return first`,
  }),
  make({
    id: "running-order", title: "The running order", category: "Linked Lists", difficulty: "Medium", fn: "runningOrder", takes: ["calls"],
    ask: "It’s the night of the show, and people keep changing the order of the acts. Follow every change, and say who goes on when.",
    exactly: "Each act has a number. You’re given a list of calls, to do in turn. [\"first\", act] puts that act at the front. [\"last\", act] puts it at the end. [\"before\", act, other] puts it right before the other act. [\"out\", act] takes it out. Nobody’s in the list to begin with. An act’s never in it twice: if one that’s already there is put somewhere, it moves. Taking out an act that isn’t there does nothing. In a “before”, the other act is always there already, and it’s never the act that’s moving. Return the numbers of the acts from first to last when all the calls are done. Aim for every call to take the same few steps, however many acts there are.",
    limits: ["0 ≤ calls.length ≤ 10,000", "1 ≤ act ≤ 100,000"],
    examples: [["Four calls", [[["last", 4], ["last", 7], ["first", 2], ["before", 9, 7]]], [2, 4, 9, 7], "4 then 7 go on the end, and 2 goes to the front: 2, 4, 7. Then 9 goes right before 7."], ["One moves and one goes", [[["last", 1], ["last", 2], ["last", 3], ["first", 3], ["out", 1]]], [3, 2], "3 was last. It moves to the front, so it’s 3, 1, 2. Then 1 comes out."]], approach: "links",
    cases: [["No calls", [[]], []], ["In and out again", [[["first", 5], ["out", 5]]], []], ["Taking out one that isn’t there", [[["last", 1], ["out", 8]]], [1]], ["The last one goes to the end again", [[["last", 1], ["last", 2], ["last", 2]]], [1, 2]], ["The first one goes to the front again", [[["last", 1], ["last", 2], ["first", 1]]], [1, 2]], ["Before the very first one", [[["last", 6], ["before", 3, 6]]], [3, 6]], ["It’s already right before it", [[["last", 1], ["last", 2], ["before", 1, 2]]], [1, 2]], ["Two neighbours change places", [[["last", 1], ["last", 2], ["last", 3], ["before", 3, 2]]], [1, 3, 2]], ["Out, and back in at the end", [[["last", 1], ["last", 2], ["out", 1], ["last", 1]]], [2, 1]]],
    big: { says: "1,000 acts and 2,000 changes", args: () => { const picks = numbers(2000, 0, 999); return [[...Array.from({ length: 1000 }, (_, i) => ["last", i + 1]), ...picks.map((at, i) => (i % 2 ? ["last", at + 1] : ["before", at + 1, ((at + 500) % 1000) + 1]))]]; } },
    summary: "Links that go both ways let you lift something out of the middle without a search.",
    practises: ["Join and unjoin a chain that’s linked both ways", "Keep a pretend box at each end so that every place has two neighbours"],
    hints: ["In a row, moving one act means shuffling everybody behind it along. What if each act only knew who was ahead of it and who was behind it?", "To lift an act out, its two neighbours need to be told about each other. To find it without a search, keep a note of where each act’s box is.", "Write two small jobs: unhook a box, and hook a box in before another one. Every call is one or both of those. Put a pretend box at each end so there’s always somebody on both sides."],
    why: "With a plain list you’d have to hunt for the act, and then everybody behind it shuffles along. That’s slow when there are lots of acts and lots of changes. In a chain that’s linked both ways, a box knows both of its neighbours, so lifting it out is two changes: the one ahead points at the one behind, and the one behind points back. Putting it in is four. None of that depends on how long the chain is. Finding the box doesn’t either, if you keep a map from each act’s number to its box. Two pretend boxes, one at each end, save you from a pile of special cases, because every real box always has somebody on both sides. The order matters when an act moves: unhook it first, and only then look for its new place. If you look first, the place could be the box you’re about to lift out.",
    steps: ["The two pretend ends point at each other. “Last 4” hooks 4 in before the pretend back.", "“Last 7” does the same, so it’s 4, 7. “First 2” hooks 2 in before whatever’s first, which is the 4.", "“Before 9, 7” looks up the box for 7. The one ahead of it is 4, so 9 goes between 4 and 7.", "Walk from the pretend front to the pretend back: 2, 4, 9, 7."],
    time: "O(1) for each call", room: "O(n)", lessons: ["technique-lru-recency", "linked-list-pointers"],
    javascript: `function runningOrder(calls) {
  const front = { act: 0, ahead: null, behind: null };
  const back = { act: 0, ahead: front, behind: null };
  front.behind = back;
  const boxes = new Map();

  function unhook(box) {
    box.ahead.behind = box.behind;
    box.behind.ahead = box.ahead;
  }
  function hookBefore(box, place) {
    box.ahead = place.ahead;
    box.behind = place;
    place.ahead.behind = box;
    place.ahead = box;
  }

  for (const [name, act, other] of calls) {
    if (boxes.has(act)) unhook(boxes.get(act));
    if (name === "out") {
      boxes.delete(act);
      continue;
    }
    if (!boxes.has(act)) boxes.set(act, { act, ahead: null, behind: null });
    const box = boxes.get(act);
    if (name === "first") hookBefore(box, front.behind);
    else if (name === "last") hookBefore(box, back);
    else hookBefore(box, boxes.get(other));
  }

  const out = [];
  for (let box = front.behind; box !== back; box = box.behind) out.push(box.act);
  return out;
}`,
    python: `class Box:
    def __init__(self, act):
        self.act = act
        self.ahead = None
        self.behind = None

def unhook(box):
    box.ahead.behind = box.behind
    box.behind.ahead = box.ahead

def hook_before(box, place):
    box.ahead = place.ahead
    box.behind = place
    place.ahead.behind = box
    place.ahead = box

def runningOrder(calls):
    front, back = Box(0), Box(0)
    front.behind = back
    back.ahead = front
    boxes = {}
    for call in calls:
        name, act = call[0], call[1]
        if act in boxes:
            unhook(boxes[act])
        if name == "out":
            boxes.pop(act, None)
            continue
        if act not in boxes:
            boxes[act] = Box(act)
        if name == "first":
            hook_before(boxes[act], front.behind)
        elif name == "last":
            hook_before(boxes[act], back)
        else:
            hook_before(boxes[act], boxes[call[2]])
    out = []
    box = front.behind
    while box is not back:
        out.append(box.act)
        box = box.behind
    return out`,
  }),
  make({
    id: "add-digit-chains", title: "Sums with very long numbers", category: "Linked Lists", difficulty: "Medium", fn: "addChains", takes: ["first", "second"],
    ask: "Two numbers are kept one digit to a box, with the ones first. Add them up, and give the answer the same way.",
    exactly: `Each box is {value, next}, where value is one digit from 0 to 9 and next is another box or null. The first box holds the ones, the next holds the tens, then the hundreds, and so on. So 352 is 2, then 5, then 3. You’re given the first box of each number. Return the first box of a new chain that holds their total, the same way round. Leave the two you were given as they were. Each number has at least one box, and its last box is never 0 unless the number is 0. The same goes for your answer.`,
    limits: ["1 ≤ boxes in each chain ≤ 1,000", "Every value is a digit from 0 to 9"],
    examples: [["Carrying in the middle", [chain([7, 4, 1]), chain([5, 8])], chain([2, 3, 2]), "That’s 147 + 85, which is 232. Ones first, it’s 2, then 3, then 2."], ["One more box than either", [chain([9, 9]), chain([1])], chain([0, 0, 1]), "99 + 1 is 100. The carry goes all the way along and needs a box of its own at the end."]], approach: "links",
    cases: [["Nothing and nothing", [chain([0]), chain([0])], chain([0])], ["Adding nothing", [chain([3, 0, 6]), chain([0])], chain([3, 0, 6])], ["No carrying", [chain([1, 2, 3]), chain([4, 5, 6])], chain([5, 7, 9])], ["The second one’s longer", [chain([5]), chain([6, 9, 2])], chain([1, 0, 3])], ["A new box from two of the same length", [chain([5, 5]), chain([5, 5])], chain([0, 1, 1])], ["A 0 in the middle of the answer", [chain([6, 0, 1]), chain([4, 9, 1])], chain([0, 0, 3])], ["Twenty digits, too long for an ordinary number", [chain([9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9]), chain([2])], chain([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1])]],
    summary: "Column by column, the way you’d do it on paper, with the carry in your pocket.",
    practises: ["Walk two chains together when one’s longer", "Build a chain from the back with a finger on its end"],
    hints: ["How would you add these on paper? Which end would you start from, and which end have you been given?", "Take one digit from each and add them. When it comes to more than 9, what do you write and what do you keep?", "Keep going for as long as there’s a digit left in either one, or a carry. When a chain’s run out, count it as 0."],
    why: "You can’t turn each chain into an ordinary number and add those. With 1,000 digits it wouldn’t fit in any normal number, and past about 16 digits JavaScript would quietly get it wrong. So add the way you would on paper, one column at a time. The digits come ones first, and that’s the end you’d start from anyway. In each column, add the two digits and the carry. What you write is what’s left after taking out the ten, and the new carry is 1 if there was a ten. When one chain’s run out, it counts as 0. The bit people forget is a carry with no digits left, as in 99 + 1, so a carry on its own keeps the loop going too. To build the answer, keep a finger on its last box and hang the new one from there. A pretend box at the start means the first real one isn’t a special case.",
    steps: ["7 + 5 is 12. Write 2 and carry 1.", "4 + 8 and the carry is 13. Write 3 and carry 1.", "The second number’s run out. 1 and the carry is 2. Write 2 and carry nothing.", "No digits and no carry, so stop. 2, 3, 2 is 232."],
    time: "O(n + m)", room: "O(1) besides the answer", lessons: ["linked-list-pointers", "challenge-merge-arrays"],
    javascript: `function addChains(first, second) {
  const start = { value: 0, next: null };
  let last = start, carry = 0;
  while (first !== null || second !== null || carry > 0) {
    let sum = carry;
    if (first !== null) {
      sum += first.value;
      first = first.next;
    }
    if (second !== null) {
      sum += second.value;
      second = second.next;
    }
    last.next = { value: sum % 10, next: null };
    last = last.next;
    carry = Math.floor(sum / 10);
  }
  return start.next;
}`,
    python: `def addChains(first, second):
    start = {"value": 0, "next": None}
    last, carry = start, 0
    while first is not None or second is not None or carry > 0:
        total = carry
        if first is not None:
            total += first["value"]
            first = first["next"]
        if second is not None:
            total += second["value"]
            second = second["next"]
        last["next"] = {"value": total % 10, "next": None}
        last = last["next"]
        carry = total // 10
    return start["next"]`,
  }),
  make({
    id: "two-stories-one-ending", title: "Two stories, one ending", category: "Linked Lists", difficulty: "Medium", fn: "firstSharedPage", takes: ["nextPage", "first", "second"],
    ask: "In this book, every page tells you which page to turn to next. Two people start in different places. Which is the first page that’s in both of their stories? Try to do it without writing down where you’ve been.",
    exactly: "Every page has a number, which is its place in the list, starting at 0. nextPage[i] is the page that page i sends you to, or −1 if the story ends there. It’s a chain with the links written as a list, so that two chains can share their ends. You’re given that list and the page each person starts on. Return the number of the first page they come to that’s in both stories, or −1 if there isn’t one. A page only ever sends you to one place, so once the two stories have joined they stay together. One person can start part way along the other’s story, and both can start on the same page. No story ever goes round in a circle.",
    limits: ["1 ≤ nextPage.length ≤ 50,000", "first and second are both pages in the list"],
    examples: [["One has further to go", [[1, 2, 4, 4, 5, -1], 0, 3], 4, "The first story goes 0, 1, 2, 4, 5. The second goes 3, 4, 5. Page 4 is the first one they share."], ["They never join", [[2, 3, -1, -1], 0, 1], -1, "One goes 0 then 2, and the other goes 1 then 3. They end on different pages, so they share nothing."]], approach: "links",
    cases: [["One page, and both start there", [[-1], 0, 0], 0], ["Both start on the same page", [[1, 2, -1], 0, 0], 0], ["One starts part way along the other", [[1, 2, 3, -1], 0, 2], 2], ["The other way round", [[1, 2, 3, -1], 3, 1], 3], ["The same way to go", [[2, 2, 3, -1], 0, 1], 2], ["They only share the last page", [[1, 4, 3, 4, -1], 0, 2], 4], ["Pages in no order", [[-1, 5, 0, 1, 2, 2], 3, 4], 2], ["Two that end straight away", [[-1, -1], 0, 1], -1]],
    big: { says: "3,500 pages", args: () => [Array.from({ length: 3500 }, (_, i) => (i === 1399 ? 3000 : i === 3499 ? -1 : i + 1)), 0, 1400] },
    summary: "Read your own story, then the other one. Now you’ve both read the same number of pages.",
    practises: ["Even up two chains of different lengths without counting", "Check that a loop ends when there’s no answer"],
    hints: ["If both stories were the same length, two people could turn pages together and stop when they’re on the same one. What spoils that here?", "One has more pages before the join. Could you make both of them read the same number of pages altogether?", "When somebody gets to the end of their story, send them to the start of the other one. Keep going until they’re on the same page."],
    why: "If you stopped at each page of one story and read all of the other to look for it, that’s every page times every page. Noting down the first story’s pages would be quick, but it takes room. Here’s a way that takes none. Two people read together, one page at a time. The trouble is that one has more pages before the join, so they miss each other. So when somebody gets to the end, send them to the start of the other story. Say there are 3 pages before the join in one story and 1 in the other, and 2 pages after it. The first person reads 3, then 2, and then 1. The second reads 1, then 2, and then 3. Those add up to the same, so they turn to the join at the same moment. If the stories never join, each person reads one whole story and then the other, so they both get to −1 together, and −1 is the answer you want. Count getting to −1 as a turn of its own for both of them. If one of them skips it and goes straight to the other story, they’ll never both be on −1, and with no join the loop won’t end.",
    steps: ["They start on 0 and 3. One turn each takes them to 1 and 4, then to 2 and 5.", "Next it’s 4 and −1. The second person’s story has ended, so next they go to page 0.", "They’re on 5 and 0, then −1 and 1. Now the first person’s has ended, so next they go to page 3.", "3 and 2, then 4 and 4. They’re on the same page, so that’s where the stories join."],
    time: "O(n + m)", room: "O(1)", lessons: ["technique-floyd-entry", "technique-fast-slow"],
    javascript: `function firstSharedPage(nextPage, first, second) {
  let one = first, two = second;
  while (one !== two) {
    one = one === -1 ? second : nextPage[one];
    two = two === -1 ? first : nextPage[two];
  }
  return one;
}`,
    python: `def firstSharedPage(next_page, first, second):
    one, two = first, second
    while one != two:
        one = second if one == -1 else next_page[one]
        two = first if two == -1 else next_page[two]
    return one`,
  }),
  make({
    id: "join-two-queues", title: "Two queues become one", category: "Linked Lists", difficulty: "Medium", fn: "joinQueues", takes: ["first", "second"],
    ask: "Two queues are each in order of ticket number, and there’s only one desk open now. Join them into one queue that’s in order, without printing anybody a new ticket.",
    exactly: `${boxes} You’re given two chains of ticket numbers, each in order with the smallest first. Join them into one chain that’s in order, and return its first box. Use the boxes you were given: only change where they point. One extra box to help you get started is fine, as long as it isn’t in the answer. If a number’s in both, keep both, with the one from the first chain in front. If one chain’s empty, the answer’s the other one.`,
    limits: ["0 ≤ boxes in each chain ≤ 1,000", "Every value is between −1,000 and 1,000", "Each chain’s in order already"],
    examples: [["Taking turns, but not evenly", [chain([3, 8, 20]), chain([5, 9, 11, 30])], chain([3, 5, 8, 9, 11, 20, 30]), "3 is smallest, so it goes first. Then 5 from the second, 8 from the first, 9 and 11 from the second, and so on."], ["One’s finished before the other starts", [chain([1, 2]), chain([7, 8, 9])], chain([1, 2, 7, 8, 9]), "Both of the first chain’s boxes go in, and then what’s left of the second goes on in one go."]], changes: true, approach: "links",
    cases: [["Both empty", [null, null], null], ["The first one’s empty", [null, chain([4, 6])], chain([4, 6])], ["The second one’s empty", [chain([4, 6]), null], chain([4, 6])], ["The second one starts it", [chain([5]), chain([2])], chain([2, 5])], ["The same numbers in both", [chain([1, 4, 4]), chain([1, 4])], chain([1, 1, 4, 4, 4])], ["All of the second goes in the middle", [chain([1, 10]), chain([3, 4, 5])], chain([1, 3, 4, 5, 10])], ["Below 0", [chain([-9, -2, 0]), chain([-5, 3])], chain([-9, -5, -2, 0, 3])]],
    summary: "Compare the two at the front, hook on the smaller, and stop when one queue’s empty.",
    practises: ["Build one chain out of two by moving links", "Hang the rest on in one go when a side runs out"],
    hints: ["Out of everybody in both queues, who could possibly go first? How many people do you have to look at to know?", "It’s one of the two at the front. Hook that one on to the end of the queue you’re making, and that side moves up by one.", "Keep a finger on the last box of the new queue, starting on a pretend one. When either side’s empty, point the last box at whatever’s left of the other."],
    why: "Both queues are in order, so the smallest number of all has to be at the front of one of them. That’s one comparison. Hook the smaller one on to the end of the new queue, move that side up by one, and you’ve got the same question again with one box fewer. When one side runs out, don’t carry on box by box. What’s left of the other is already in order and already joined up, so one link brings in the lot. When you take a box, step that side on to the next one straight away, before anything changes the link that gets you there. If you don’t, the rest of that queue’s lost. A pretend box at the start saves you from asking “is this the first one?” every time round. People who skip it end up writing the comparison twice. Using “less than or equal” is what puts the first queue’s box in front when there’s a tie.",
    steps: ["Put your finger on a pretend box. 3 and 5 are in front. 3’s smaller, so hook it on, and the first queue’s now 8, 20.", "8 or 5? Hook on 5. 8 or 9? Hook on 8. 20 or 9? Hook on 9.", "20 or 11? Hook on 11. 20 or 30? Hook on 20, and now the first queue’s empty.", "Point the 20 at what’s left of the second, which is the 30. Hand back whatever the pretend box points at, the 3."],
    time: "O(n + m)", room: "O(1)", lessons: ["technique-linked-rewiring", "challenge-merge-arrays"],
    javascript: `function joinQueues(first, second) {
  const start = { value: 0, next: null };
  let last = start;
  while (first !== null && second !== null) {
    if (first.value <= second.value) {
      last.next = first;
      first = first.next;
    } else {
      last.next = second;
      second = second.next;
    }
    last = last.next;
  }
  last.next = first !== null ? first : second;
  return start.next;
}`,
    python: `def joinQueues(first, second):
    start = {"value": 0, "next": None}
    last = start
    while first is not None and second is not None:
        if first["value"] <= second["value"]:
            last["next"] = first
            first = first["next"]
        else:
            last["next"] = second
            second = second["next"]
        last = last["next"]
    last["next"] = first if first is not None else second
    return start["next"]`,
  }),
  make({
    id: "shift-the-rota", title: "Shift the rota", category: "Linked Lists", difficulty: "Hard", fn: "shiftRota", takes: ["first", "places"],
    ask: "A rota’s a chain of people, and it goes round and round. Shift everybody along by so many places, forwards or backwards.",
    exactly: `${boxes} You’re given a chain and a whole number of places. If it’s above 0, that many boxes come off the end and go to the front, and they stay in the order they were in. If it’s below 0, that many come off the front and go to the end instead. The number can be bigger than the chain, and then it carries on round: shifting by the length of the chain leaves it as it was. Return the new first box. Move links, and don’t make new boxes.`,
    limits: ["0 ≤ boxes ≤ 1,000", "−1,000,000,000 ≤ places ≤ 1,000,000,000", "Every value is between −1,000 and 1,000"],
    examples: [["Two places on", [chain([1, 2, 3, 4, 5]), 2], chain([4, 5, 1, 2, 3]), "4 and 5 come off the end and go in front of the 1, still with 4 before 5."], ["One place back", [chain([1, 2, 3, 4]), -1], chain([2, 3, 4, 1]), "Below 0 goes the other way, so the 1 comes off the front and goes to the end."]], changes: true, approach: "links",
    cases: [["No boxes", [null, 3], null], ["Only one box", [chain([7]), 5], chain([7])], ["No places at all", [chain([1, 2, 3]), 0], chain([1, 2, 3])], ["Exactly once round", [chain([1, 2, 3]), 3], chain([1, 2, 3])], ["Further than once round", [chain([1, 2, 3]), 7], chain([3, 1, 2])], ["Back, further than once round", [chain([1, 2, 3, 4]), -6], chain([3, 4, 1, 2])], ["Back exactly once round", [chain([5, 6]), -2], chain([5, 6])], ["A very big number", [chain([1, 2, 3]), 1_000_000_000], chain([3, 1, 2])]],
    summary: "Join the ends into a ring, find where the new end should be, and cut it there.",
    practises: ["Turn a chain into a ring and cut it somewhere else", "Bring any number, even one below 0, into the range you need"],
    hints: ["How much of the chain really changes? Look at which boxes still point to the same place afterwards.", "Shifting 5 people by 7 is the same as shifting them by 2. And shifting back by 1 is the same as shifting on by 4.", "Join the last box to the first so it’s a ring. Then find the box that should be last, and cut the link after it."],
    why: "You could move one box at a time from the end to the front, but each one means a walk right along the chain, and a billion places would never finish. Look at what really changes. The boxes stay in the same order round the ring, and the only difference is where it’s cut. So count the boxes, and join the last to the first. If there are n and you’re shifting on by k, the last k come to the front, so the new end is box number n − k. Walk there, note the box after it, and cut. First bring k into the range from 0 to n − 1. The remainder after dividing by n does that, but watch out below 0. In Python, −6 % 4 is 2, which is what you want. In JavaScript, Java, C++ and Go it’s −2, so add n and take the remainder again. An empty chain has to be sent home first, because you can’t divide by 0. A shift of 0 needs nothing special: you walk to the old end and cut the link you made.",
    steps: ["Walk to the end and count: 5 boxes, and the last is the 5.", "2 is already between 0 and 4, so the shift’s 2. Join the 5 to the 1. Now it’s a ring.", "The new end is box number 5 − 2, which is the third. From the 1, two steps take you to the 3.", "The box after it is the 4, so that’s the new first. Cut the link after the 3, and it’s 4, 5, 1, 2, 3."],
    time: "O(n)", room: "O(1)", lessons: ["technique-linked-rewiring", "technique-modular-reversal"],
    javascript: `function shiftRota(first, places) {
  if (first === null) return null;
  let last = first, size = 1;
  while (last.next !== null) {
    last = last.next;
    size++;
  }
  const shift = ((places % size) + size) % size;
  last.next = first;
  let end = first;
  for (let i = 1; i < size - shift; i++) end = end.next;
  const start = end.next;
  end.next = null;
  return start;
}`,
    python: `def shiftRota(first, places):
    if first is None:
        return None
    last, size = first, 1
    while last["next"] is not None:
        last = last["next"]
        size += 1
    shift = places % size
    last["next"] = first
    end = first
    for _ in range(size - shift - 1):
        end = end["next"]
    start = end["next"]
    end["next"] = None
    return start`,
  }),
  make({
    id: "light-right-heavy", title: "Too light, spot on, too heavy", category: "Linked Lists", difficulty: "Medium", fn: "groupLoaves", takes: ["first", "target"],
    ask: "Loaves come off a belt in a chain, each with its weight. Put the light ones first, then any that are spot on, then the heavy ones. Apart from that, keep them in the order they came.",
    exactly: `${boxes} Given a chain of weights and a target, move the links so that every weight below the target comes first, then every weight that’s equal to it, then every weight above it. Inside each of the three groups, the boxes stay in the order they started in. So don’t put them in order of weight. Return the new first box. Any of the groups can be empty. Don’t make a new box for a loaf, though a few extra to help you are fine if they’re not in the answer.`,
    limits: ["0 ≤ boxes ≤ 1,000", "Every weight, and the target, is between −1,000 and 1,000"],
    examples: [["All three kinds", [chain([9, 4, 6, 2, 6, 8, 5]), 6], chain([4, 2, 5, 6, 6, 9, 8]), "4, 2 and 5 are below 6, and they stay in that order. Then both 6s, then 9 and 8."], ["None that’s spot on", [chain([7, 1, 8, 3]), 5], chain([1, 3, 7, 8]), "Nothing weighs 5, so the light ones 1 and 3 are followed straight away by 7 and 8."]], changes: true, approach: "links",
    cases: [["No loaves", [null, 5], null], ["Only one, and it’s heavy", [chain([9]), 5], chain([9])], ["All light", [chain([3, 1, 2]), 10], chain([3, 1, 2])], ["All spot on", [chain([5, 5, 5]), 5], chain([5, 5, 5])], ["All heavy", [chain([8, 6, 7]), 5], chain([8, 6, 7])], ["The heavy one’s not last to come", [chain([6, 9, 6, 1]), 6], chain([1, 6, 6, 9])], ["Spot on and heavy, no light ones", [chain([8, 5, 7, 5]), 5], chain([5, 5, 8, 7])], ["Below 0", [chain([0, -3, 4, -1]), -1], chain([-3, -1, 0, 4])]],
    summary: "Three short chains, joined up at the end. The only hard part is the joins.",
    practises: ["Deal one chain out into several without making new boxes", "Join chains together when any of them might be empty"],
    hints: ["If you had three tables in front of you, how would you do this with real loaves?", "Make three chains as you walk along, and always add to the end of one of them. What do you need to keep hold of for each?", "Give each one a pretend first box and a finger on its last box. At the end, join them from the back: finish off the heavy one, then hang it on the spot-on one, then hang that on the light one."],
    why: "Swapping loaves about inside one chain gets messy fast, and it loses the order they came in. So deal them on to three tables. Each table’s a chain with a pretend box at the front, and a finger on its last box. Walk along once, and hang each loaf on the end of the right one. Adding to the end is what keeps the order. Then join up. An empty group is what catches people out, because then there’s no last loaf to join from. The pretend boxes sort that out. When a table’s empty, its last box is still the pretend one, so joining from it works exactly as it would from a loaf, as long as you go from the back to the front. Hang heavy on spot-on first. Then “whatever the pretend spot-on box points at” is right even when there weren’t any. And the last heavy loaf has to point at nothing. It still points at whatever came after it on the belt, and if that’s been moved to the front, your chain goes round for ever.",
    steps: ["9 goes on the heavy table and 4 on the light one. 6 goes on spot-on, and 2 on light.", "The other 6 goes on spot-on, 8 on heavy and 5 on light. Light’s 4, 2, 5. Spot-on’s 6, 6. Heavy’s 9, 8.", "The 8 still points at the 5. Make it point at nothing.", "Point the last 6 at the 9, and then the 5 at the first 6. That’s 4, 2, 5, 6, 6, 9, 8."],
    time: "O(n)", room: "O(1)", lessons: ["technique-linked-rewiring", "technique-sorting-partition"],
    javascript: `function groupLoaves(first, target) {
  const light = { value: 0, next: null };
  const right = { value: 0, next: null };
  const heavy = { value: 0, next: null };
  let lightEnd = light, rightEnd = right, heavyEnd = heavy;
  for (let box = first; box !== null; box = box.next) {
    if (box.value < target) {
      lightEnd.next = box;
      lightEnd = box;
    } else if (box.value === target) {
      rightEnd.next = box;
      rightEnd = box;
    } else {
      heavyEnd.next = box;
      heavyEnd = box;
    }
  }
  heavyEnd.next = null;
  rightEnd.next = heavy.next;
  lightEnd.next = right.next;
  return light.next;
}`,
    python: `def groupLoaves(first, target):
    light = {"value": 0, "next": None}
    right = {"value": 0, "next": None}
    heavy = {"value": 0, "next": None}
    light_end, right_end, heavy_end = light, right, heavy
    box = first
    while box is not None:
        if box["value"] < target:
            light_end["next"] = box
            light_end = box
        elif box["value"] == target:
            right_end["next"] = box
            right_end = box
        else:
            heavy_end["next"] = box
            heavy_end = box
        box = box["next"]
    heavy_end["next"] = None
    right_end["next"] = heavy["next"]
    light_end["next"] = right["next"]
    return light["next"]`,
  }),
  make({
    id: "same-from-either-end", title: "The same from either end", category: "Linked Lists", difficulty: "Hard", fn: "sameBothWays", takes: ["first"],
    ask: "Would a chain read the same if you started at the other end? Find out without copying it anywhere.",
    exactly: `${boxes} Return true if the values are the same from last to first as they are from first to last, and false if they aren’t. An empty chain reads the same both ways, and so does a single box. Use the same small amount of room however long the chain is, so no second list, and no function that calls itself once for each box. You can change links while you’re working, but put them all back before you finish. The check only sees true or false, so make sure of that yourself.`,
    limits: ["0 ≤ boxes ≤ 1,000", "Every value is between −1,000 and 1,000"],
    examples: [["An odd number of boxes", [chain([4, 7, 1, 7, 4])], true, "From the front it’s 4, 7, 1, 7, 4, and from the back it’s 4, 7, 1, 7, 4. The 1’s in the middle and has nobody to match."], ["Spoiled near the end", [chain([4, 7, 7, 5])], false, "The middle two match, but the first is a 4 and the last is a 5, so it’s different backwards."]], approach: "links",
    cases: [["No boxes", [null], true], ["Only one box", [chain([3])], true], ["Two the same", [chain([6, 6])], true], ["Two that aren’t", [chain([6, 2])], false], ["An even number", [chain([1, 2, 2, 1])], true], ["Only wrong next to the middle", [chain([1, 2, 3, 4, 1])], false], ["The same numbers in the wrong places", [chain([1, 2, 1, 2])], false], ["Below 0", [chain([-1, 1])], false]],
    summary: "Turn the back half round, walk both halves together, then turn it back.",
    practises: ["Put two things you know together: finding the middle, and turning a chain round", "Leave what you were given the way you found it"],
    hints: ["In a row of numbers you’d put a finger at each end and walk inwards. What stops you doing that on a chain?", "The back finger can’t walk backwards. But what if the back half’s links pointed the other way?", "Find the middle with one slow walker and one fast one. Turn round everything from there on. Compare from both ends, and then turn it back."],
    why: "The hard part is that links only go forwards, so you can’t walk in from the back. Copying the values into a list would fix it, but that takes as much room as the chain. A function that calls itself for each box does too, because all those calls are waiting. So make the back half point the other way. Send off two walkers, one going twice as fast. When the fast one runs out, the slow one’s at the middle. Turn round everything from there, and now you’ve got a finger at each end and both can walk inwards. Compare until the one from the back runs out. With an odd number, both reach the middle box, and that always matches itself. Then turn the back half round again. The box before the middle has pointed at the middle all along, so nothing needs hooking up. Don’t return the moment you find a difference, or you’ll skip that last step and leave somebody else’s chain in bits.",
    steps: ["The walkers start on the first 4. After two turns the slow one’s on the 1 and the fast one’s on the last 4, so stop.", "Turn round from the 1 on. Now the last 4 points at the 7, that points at the 1, and the 1 points at nothing.", "Compare from both ends: 4 and 4, 7 and 7, then 1 and 1. The back finger’s run out and they all matched.", "Turn that half round again, so it’s 4, 7, 1, 7, 4 as before, and return true."],
    time: "O(n)", room: "O(1)", lessons: ["technique-fast-slow", "technique-linked-rewiring"],
    javascript: `function turnRound(first) {
  let before = null, here = first;
  while (here !== null) {
    const after = here.next;
    here.next = before;
    before = here;
    here = after;
  }
  return before;
}

function sameBothWays(first) {
  let slow = first, fast = first;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  const last = turnRound(slow);
  let left = first, right = last, same = true;
  while (right !== null) {
    if (left.value !== right.value) same = false;
    left = left.next;
    right = right.next;
  }
  turnRound(last);
  return same;
}`,
    python: `def turn_round(first):
    before, here = None, first
    while here is not None:
        after = here["next"]
        here["next"] = before
        before = here
        here = after
    return before

def sameBothWays(first):
    slow = fast = first
    while fast is not None and fast["next"] is not None:
        slow = slow["next"]
        fast = fast["next"]["next"]
    last = turn_round(slow)
    left, right, same = first, last, True
    while right is not None:
        if left["value"] != right["value"]:
            same = False
        left = left["next"]
        right = right["next"]
    turn_round(last)
    return same`,
  }),
  make({
    id: "lace-from-both-ends", title: "One from the front, one from the back", category: "Linked Lists", difficulty: "Very hard", fn: "laceChain", takes: ["first"],
    ask: "Take one from the front of a chain, then one from the back, then the next from the front, and so on until they’ve all gone. Join them up in that order.",
    exactly: `${boxes} Change the links so that the chain goes: the first box, the last, the second, the second from last, and so on, until every box has been used once. With an odd number of boxes, the middle one comes at the very end. Return the first box, which is always the one you started with. Use the boxes you were given. Don’t copy the values anywhere, and use the same small amount of room however long the chain is.`,
    limits: ["0 ≤ boxes ≤ 1,000", "Every value is between −1,000 and 1,000"],
    examples: [["Six boxes", [chain([1, 2, 3, 4, 5, 6])], chain([1, 6, 2, 5, 3, 4]), "1 from the front and 6 from the back, then 2 and 5, then 3 and 4."], ["Five, so there’s a middle", [chain([10, 20, 30, 40, 50])], chain([10, 50, 20, 40, 30]), "10 and 50, then 20 and 40. The 30’s in the middle with nobody to go with, so it’s last."]], changes: true, approach: "links",
    cases: [["No boxes", [null], null], ["Only one box", [chain([8])], chain([8])], ["Two boxes stay put", [chain([8, 9])], chain([8, 9])], ["Three boxes", [chain([1, 2, 3])], chain([1, 3, 2])], ["Four boxes", [chain([1, 2, 3, 4])], chain([1, 4, 2, 3])], ["All the same but one", [chain([5, 5, 5, 7])], chain([5, 7, 5, 5])], ["Values in no order", [chain([4, -1, 0, 9, 2, 2, -6])], chain([4, -6, -1, 2, 0, 2, 9])]],
    summary: "Cut it in half, turn the back half round, then lace the two together.",
    practises: ["Break one hard job into three you already know", "Put one chain inside another without losing hold of either"],
    hints: ["Taking from the front’s no trouble. Taking from the back means walking the whole way each time. How could you walk the back half in the order you want it?", "Turn the back half round. Then the last box is at the front of its own chain, and the second from last comes next.", "So there are three jobs: find the middle and cut there, turn the back half round, and take one from each in turn. Write down both next boxes before you change any link."],
    why: "Walking to the end for every other box takes about n² steps. But look at the order you want from the back half: last, second from last, third from last. That’s the back half turned round. So this is three jobs you’ve done before. Find the middle with a slow and a fast walker, and cut there, so that the front half has the same number or one more. Turn the back half round. Then lace them: one from the front, one from the back, over and over. In the lacing you change two links each time, and each one was the only way to the rest of its chain. So note both next boxes first. The cut matters as well. If the front half’s last box still points into the back half, you’ll have a chain that goes round and round. And because the front half’s never the shorter one, you can stop as soon as the back half runs out. An odd one in the middle is already hanging on the end.",
    steps: ["The slow walker goes 1, 2, 3 while the fast one goes 1, 3, 5. Cut after the 3. You’ve got 1, 2, 3 and 4, 5, 6.", "Turn the back half round: 6, 5, 4.", "Point the 1 at the 6 and the 6 at the 2. Then point the 2 at the 5 and the 5 at the 3.", "Point the 3 at the 4, and the 4 at what came after the 3, which is nothing. That’s 1, 6, 2, 5, 3, 4."],
    time: "O(n)", room: "O(1)", lessons: ["technique-linked-rewiring", "technique-fast-slow"],
    javascript: `function turnRound(first) {
  let before = null, here = first;
  while (here !== null) {
    const after = here.next;
    here.next = before;
    before = here;
    here = after;
  }
  return before;
}

function laceChain(first) {
  if (first === null) return null;
  let slow = first, fast = first;
  while (fast.next !== null && fast.next.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  let front = first, back = turnRound(slow.next);
  slow.next = null;
  while (back !== null) {
    const nextFront = front.next, nextBack = back.next;
    front.next = back;
    back.next = nextFront;
    front = nextFront;
    back = nextBack;
  }
  return first;
}`,
    python: `def turn_round(first):
    before, here = None, first
    while here is not None:
        after = here["next"]
        here["next"] = before
        before = here
        here = after
    return before

def laceChain(first):
    if first is None:
        return None
    slow = fast = first
    while fast["next"] is not None and fast["next"]["next"] is not None:
        slow = slow["next"]
        fast = fast["next"]["next"]
    front, back = first, turn_round(slow["next"])
    slow["next"] = None
    while back is not None:
        next_front, next_back = front["next"], back["next"]
        front["next"] = back
        back["next"] = next_front
        front, back = next_front, next_back
    return first`,
  }),
  make({
    id: "swap-with-your-neighbour", title: "Swap with your neighbour", category: "Linked Lists", difficulty: "Very hard", fn: "swapNeighbours", takes: ["first"],
    ask: "Dancers stand in a line, joined up in a chain. The first swaps places with the second, the third with the fourth, and so on to the end.",
    exactly: `${boxes} Put the boxes in twos from the front, and swap the places of the two in each pair. Every box is in one pair at most. If there’s an odd number, the last one stays where it is. Return the new first box. Swap the boxes themselves by moving links: don’t change any box’s value, and don’t make new boxes, apart from one to help you get started.`,
    limits: ["0 ≤ boxes ≤ 1,000", "Every value is between −1,000 and 1,000"],
    examples: [["One left over", [chain([1, 2, 3, 4, 5])], chain([2, 1, 4, 3, 5]), "1 and 2 swap, then 3 and 4 swap. 5 has nobody to swap with, so it stays."], ["Two pairs", [chain([7, 0, 9, 3])], chain([0, 7, 3, 9]), "7 and 0 are a pair, and so are 9 and 3. Each pair turns round where it is."]], changes: true, approach: "links",
    cases: [["No boxes", [null], null], ["Only one box", [chain([4])], chain([4])], ["Only one pair", [chain([4, 5])], chain([5, 4])], ["Three boxes", [chain([1, 2, 3])], chain([2, 1, 3])], ["Six boxes", [chain([1, 2, 3, 4, 5, 6])], chain([2, 1, 4, 3, 6, 5])], ["The same number in a pair", [chain([3, 3, 1, 2])], chain([3, 3, 2, 1])], ["Below 0", [chain([-1, -2, 0])], chain([-2, -1, 0])]],
    summary: "Three links change for every pair, and you have to be standing on the box before it.",
    practises: ["Change several links in an order that loses nothing", "Stand before the bit you’re changing, with a pretend box for the front"],
    hints: ["Draw two boxes in the middle of a chain, with one before them and one after. Which arrows are different once they’ve swapped?", "Three are: the one into the pair, the one between them, and the one out. So where do you have to be standing to change all three?", "Stand on the box before the pair, starting on a pretend one. Give both boxes in the pair a name before you touch anything. When you’ve swapped them, step on to the one that’s now second."],
    why: "Swapping the values would look the same on paper, but in real chains a box can hold a lot, and other things may be pointing at that very box. So move the links. Draw one pair with a box before it and a box after it, and you’ll see that exactly three arrows change. The one before has to point at the second, the second at the first, and the first at whatever came after. The way to go wrong is to change one of those and lose the only way to a box you still need. Give both boxes in the pair a name before you start, and then nothing can get lost. The arrow into the pair is the one people forget. Leave it, and the pair swaps but the chain before it still points at the old first one, so a box drops out. That’s why you stand on the box before. The first pair hasn’t got one, so put a pretend box there. After a swap, the first of the pair is now second, and it’s the box before the next pair.",
    steps: ["Stand on the pretend box. The pair’s 1 and 2.", "Point the 1 at the 3, the 2 at the 1, and the pretend box at the 2. Now it’s 2, 1, 3, 4, 5. Step on to the 1.", "The pair’s 3 and 4. Point the 3 at the 5, the 4 at the 3, and the 1 at the 4. Step on to the 3.", "There’s only one box after the 3, so there’s no pair. Hand back what the pretend box points at: 2, 1, 4, 3, 5."],
    time: "O(n)", room: "O(1)", lessons: ["technique-linked-rewiring", "linked-list-pointers"],
    javascript: `function swapNeighbours(first) {
  const start = { value: 0, next: first };
  let before = start;
  while (before.next !== null && before.next.next !== null) {
    const one = before.next, two = one.next;
    one.next = two.next;
    two.next = one;
    before.next = two;
    before = one;
  }
  return start.next;
}`,
    python: `def swapNeighbours(first):
    start = {"value": 0, "next": first}
    before = start
    while before["next"] is not None and before["next"]["next"] is not None:
        one = before["next"]
        two = one["next"]
        one["next"] = two["next"]
        two["next"] = one
        before["next"] = two
        before = one
    return start["next"]`,
  }),
  make({
    id: "who-sees-the-sea", title: "Who can see the sea?", category: "Stacks & Queues", difficulty: "Medium", fn: "whoSeesTheSea", takes: ["heights", "side"],
    ask: "Beach huts stand in a row with the sea at one end. Which huts can see it over all the others?",
    exactly: "You’re given the heights of the huts from left to right, and which end the sea’s at: “left” or “right”. A hut can see the sea if every hut between it and the sea is shorter than it is. One of the same height is enough to block the view. The hut nearest the sea can always see it. Return the places of the huts that can see the sea, counting from 0 at the left, and list them from left to right whichever end the sea’s at. Return an empty list if there are no huts.",
    limits: ["0 ≤ heights.length ≤ 50,000", "Every height is between 1 and 10,000", "side is always “left” or “right”"],
    examples: [["The sea’s on the right", [[4, 6, 3, 5, 2], "right"], [1, 3, 4], "2 is nearest. The 5 sees over it, and the 6 sees over everything. The 3 has the 5 in its way, and the 4 has the 6."], ["The same huts, with the sea on the left", [[4, 6, 3, 5, 2], "left"], [0, 1], "The 4’s nearest and the 6 sees over it. Everything after that has the 6 in the way."]],
    cases: [["No huts", [[], "left"], []], ["Only one hut", [[3], "right"], [0]], ["All the same height", [[5, 5, 5], "right"], [2]], ["All the same, from the other end", [[5, 5, 5], "left"], [0]], ["Taller the further back you go", [[1, 2, 3, 4], "left"], [0, 1, 2, 3]], ["Shorter the further back you go", [[1, 2, 3, 4], "right"], [3]], ["The same height, with a gap between", [[7, 2, 7, 1], "right"], [2, 3]]],
    big: { says: "3,000 huts, each taller than the last", args: () => [Array.from({ length: 3000 }, (_, i) => i + 1), "left"] },
    summary: "Walk away from the sea, and only remember the tallest hut you’ve passed.",
    practises: ["Choose which end to start from so that you only remember one thing", "Keep the tallest so far in place of checking everybody again"],
    hints: ["Stand at one hut. Do you need to know the height of every hut in front of it, or would one of them tell you enough?", "The tallest one in front is all that matters. Which end should you start from so that you always know it already?", "Start at the sea and walk away from it. A hut sees the sea if it’s taller than the tallest so far. Then make sure the list’s in the right order."],
    why: "Looking from each hut all the way to the sea means passing the same huts again and again. But if a hut can see over the tallest one in front of it, it can see over all of them, so that one height is all you need. Start at the sea and walk away from it, and the tallest so far is always exactly the tallest one in front. If this hut’s taller, it sees the sea, and it’s the new tallest. It has to be taller and not the same, or two huts of the same height would both count. When the sea’s on the right you find them from right to left, so turn the list round at the end. You might be asked to walk towards the sea instead, because the huts turn up in that order. Then you can’t tell who’ll be blocked later. Keep a pile of the ones that can still see. When a new hut comes, take off every one on top that isn’t taller, and put the new one on. What’s left on the pile at the end can see the sea.",
    steps: ["The sea’s on the right, so start at place 4. That hut’s 2 tall, with nothing in front. It sees, and the tallest is 2.", "Place 3 is 5, which is taller than 2. It sees, and the tallest is 5.", "Place 2 is 3, which isn’t taller than 5. It can’t see. Place 1 is 6, so it can, and the tallest is 6.", "Place 0 is 4, so it can’t. You found 4, 3, 1. Turn that round: 1, 3, 4."],
    time: "O(n)", room: "O(1) besides the answer", lessons: ["technique-monotonic-stack", "technique-prefix-suffix"],
    javascript: `function whoSeesTheSea(heights, side) {
  const out = [], step = side === "left" ? 1 : -1;
  let at = side === "left" ? 0 : heights.length - 1;
  let tallest = 0;
  while (at >= 0 && at < heights.length) {
    if (heights[at] > tallest) {
      out.push(at);
      tallest = heights[at];
    }
    at += step;
  }
  return side === "left" ? out : out.reverse();
}`,
    python: `def whoSeesTheSea(heights, side):
    out = []
    step = 1 if side == "left" else -1
    at = 0 if side == "left" else len(heights) - 1
    tallest = 0
    while 0 <= at < len(heights):
        if heights[at] > tallest:
            out.append(at)
            tallest = heights[at]
        at += step
    return out if side == "left" else out[::-1]`,
  }),
  make({
    id: "number-candles", title: "The biggest number left", category: "Stacks & Queues", difficulty: "Medium", fn: "biggestLeft", takes: ["digits", "cuts"],
    ask: "There’s a long number on top of a cake, made of candles. Pull out a certain number of them, and leave the biggest number you can.",
    exactly: "You’re given the digits as text, and how many candles to pull out. Pull out exactly that many. The ones you leave close up and stay in the order they were in. Return the biggest number that could be left, as text. If there are 0s at the front of what’s left, keep them, so the answer always has as many digits as there are candles left. There’s always at least one digit left.",
    limits: ["1 ≤ digits.length ≤ 50,000", "0 ≤ cuts < digits.length", "Every character is a digit from 0 to 9"],
    examples: [["Pull out three", ["4285317", 3], "8537", "Pulling out the 4 and the 2 puts the 8 in front. The last one to go is the 1, so that the 7 comes after 853."], ["Going down already", ["9641", 2], "96", "Every digit’s bigger than the one after it, so the best you can do is lose the two at the end."]], approach: "stack",
    cases: [["Pull out none", ["305", 0], "305"], ["Only one digit left", ["2791", 3], "9"], ["All the same", ["7777", 2], "77"], ["Going up all the way", ["12345", 2], "345"], ["0s at the front stay", ["0001", 2], "01"], ["The biggest is too far along", ["1119", 2], "19"], ["One big one behind three small ones", ["5432161", 3], "5461"], ["One from the middle and one off the end", ["7361", 2], "76"]],
    big: { says: "3,000 digits, pulling out 900", args: () => ["9".repeat(1200) + letters(1800, "1234567"), 900] },
    summary: "A smaller digit gives way to a bigger one behind it, for as long as you’re allowed to pull more out.",
    practises: ["Undo an earlier choice when something better turns up", "Say why the front of a number matters most"],
    hints: ["Two numbers are the same length. Which digit do you look at first to see which is bigger?", "So you want the front as big as it can be. When a bigger digit comes along, which ones before it would you rather not have?", "Build the answer one digit at a time. Before you put one down, pull out any smaller ones at the end, for as long as you’re allowed. If you still have some to pull out when you finish, they come off the end."],
    why: "However you choose, the answer’s the same length, so it’s the front that decides. A 9 in first place beats anything with an 8 there. So whenever a digit has a bigger one right behind it, losing it is a good move: the bigger one slides up a place, and everything before stays the same. Build the answer as a pile. When a digit comes, look at the top. If it’s smaller and you’re allowed to pull out another, take it off, and look again, because the next one down might be smaller too. Then put the new digit on. What’s on the pile never goes up from bottom to top unless you’ve already pulled out as many as you’re allowed. Don’t take off one that’s the same, because that uses one up and gains you nothing. At the end you may still have some to pull out, as with 9641. The digits never go up by then, so the last ones are the ones to lose. Each digit goes on once and comes off once at most, so it’s about 2n steps. Starting again from the front every time would be far more.",
    steps: ["Put down 4. 2 is smaller, so put that down as well. Now 8 comes. Take off the 2, then the 4. That’s two gone.", "Put down 8, then 5, then 3. Each is smaller than the one before, so nothing comes off.", "Put down 1. Then 7 comes. Take off the 1, and that’s all three gone. The 3 has to stay.", "Put down 7. What’s left is 8537."],
    time: "O(n)", room: "O(n)", lessons: ["technique-monotonic-stack", "greedy-choice"],
    javascript: `function biggestLeft(digits, cuts) {
  const kept = [];
  let left = cuts;
  for (const digit of digits) {
    while (left > 0 && kept.length > 0 && kept.at(-1) < digit) {
      kept.pop();
      left--;
    }
    kept.push(digit);
  }
  return kept.slice(0, kept.length - left).join("");
}`,
    python: `def biggestLeft(digits, cuts):
    kept = []
    left = cuts
    for digit in digits:
        while left > 0 and kept and kept[-1] < digit:
            kept.pop()
            left -= 1
        kept.append(digit)
    return "".join(kept[:len(kept) - left])`,
  }),
  make({
    id: "plates-in-order", title: "Put the plates in order", category: "Stacks & Queues", difficulty: "Medium", fn: "orderPlates", takes: ["plates"],
    ask: "A pile of plates is in a muddle. Get the biggest to the bottom and the smallest to the top, using only functions that call themselves. No loops, and no second pile.",
    exactly: "You’re given the sizes of the plates as a list. The first is at the bottom of the pile and the last is on top. Return the pile with the biggest at the bottom and the smallest on top, so the sizes never go up from first to last. Plates of the same size sit next to each other. Copy the list once at the start, so that you leave the one you were given alone. After that, you can only look at the top plate, take it off or put one on. Hold a plate in a variable if you need to, but don’t use a loop, a second list, or anything that sorts for you.",
    limits: ["0 ≤ plates.length ≤ 100", "Every size is between 1 and 1,000"],
    examples: [["Four in a muddle", [[2, 9, 4, 7]], [9, 7, 4, 2], "The 7 was on top. The 9 has to be at the bottom, then the 7, then the 4, with the 2 on top."], ["Two the same", [[5, 8, 5]], [8, 5, 5], "The 8 goes to the bottom, and both 5s sit on it. It doesn’t matter which 5 is which."]], approach: "stack",
    cases: [["No plates", [[]], []], ["Only one plate", [[6]], [6]], ["In order already", [[9, 6, 3, 1]], [9, 6, 3, 1]], ["Completely upside down", [[1, 2, 3, 4, 5]], [5, 4, 3, 2, 1]], ["All the same", [[4, 4, 4]], [4, 4, 4]], ["The biggest is on top", [[3, 2, 1, 10]], [10, 3, 2, 1]], ["The smallest is at the bottom", [[1, 8, 6, 3]], [8, 6, 3, 1]]],
    summary: "Take one off, trust the function to sort out the rest, then slip that one back in.",
    practises: ["Trust a function to do the same job on a smaller pile", "Use the calls that are waiting as somewhere to keep things"],
    hints: ["Take the top plate off and keep hold of it. If somebody put the rest in order for you, what would be left to do?", "Slip your plate in where it belongs. You can only get at the top, so what do you do when the plate on top is smaller than yours?", "Write two functions. One takes a plate off, calls itself on what’s left, and slips the plate back in. The other slips one plate in: if the top one’s smaller, lift that off, call itself, and put it back."],
    why: "Two small functions, and each does one step and leaves the rest to itself. The first puts a pile in order. A pile with nothing in it is already in order, so that’s where it stops. Otherwise it takes off the top plate, calls itself to put the rest in order, and slips the plate back in. The second does the slipping in, and it can count on the pile being in order already. If the pile’s empty, or the top plate’s as big as yours or bigger, put yours on top. If the top one’s smaller, it belongs above yours, so lift it off, slip yours in further down, and put it back. You might wonder where the plates are while all this is going on, if there’s no second pile. Each call that’s waiting has one in its hand, in its own variable. So there is a second pile, and it’s the pile of waiting calls. That’s why the room’s O(n) and not nothing. A plate can have to go past every other one, so it’s about n² steps in all.",
    steps: ["Take off the 7, the 4, the 9 and the 2, one call at a time, until there’s nothing left. Four calls are waiting, each holding a plate.", "The last call puts the 2 down. The one before it is holding the 9. The 2’s smaller, so lift it, put down the 9, and put the 2 back: 9, 2.", "Next is the 4. Lift the 2, and the 9’s bigger, so the 4 goes on it. Put the 2 back: 9, 4, 2.", "Last is the 7. Lift the 2 and the 4, put the 7 on the 9, then put back the 4 and the 2: 9, 7, 4, 2."],
    time: "O(n²)", room: "O(n) for the calls that are waiting", lessons: ["stack-queue-contracts", "technique-tree-recursion"],
    javascript: `function slipIn(pile, plate) {
  if (pile.length === 0 || pile.at(-1) >= plate) {
    pile.push(plate);
    return;
  }
  const top = pile.pop();
  slipIn(pile, plate);
  pile.push(top);
}

function settle(pile) {
  if (pile.length === 0) return;
  const top = pile.pop();
  settle(pile);
  slipIn(pile, top);
}

function orderPlates(plates) {
  const pile = [...plates];
  settle(pile);
  return pile;
}`,
    python: `def slip_in(pile, plate):
    if not pile or pile[-1] >= plate:
        pile.append(plate)
        return
    top = pile.pop()
    slip_in(pile, plate)
    pile.append(top)

def settle(pile):
    if not pile:
        return
    top = pile.pop()
    settle(pile)
    slip_in(pile, top)

def orderPlates(plates):
    pile = list(plates)
    settle(pile)
    return pile`,
  }),
  make({
    id: "goats-on-a-bridge", title: "Goats on a narrow bridge", category: "Stacks & Queues", difficulty: "Medium", fn: "goatsLeft", takes: ["goats"],
    ask: "Goats are walking along a bridge that’s too narrow to pass on. When two meet, the lighter one hops off into the river. Who’s left when nobody else is going to meet?",
    exactly: "You’re given a list of goats in the order they stand, from the left end of the bridge to the right. The size of each number is how heavy that goat is. A number above 0 is walking to the right, and one below 0 is walking to the left. They all walk at the same speed, so two going the same way never meet. When two meet, the lighter one hops off and the heavier one carries on, no lighter than before. If they weigh the same, both hop off. Return the goats that are left, in the order they stand, with their signs. Return an empty list if there are none.",
    limits: ["0 ≤ goats.length ≤ 10,000", "Every number is between −1,000 and 1,000, and never 0"],
    examples: [["One heavy goat clears the way", [[6, 3, 2, -5, 4]], [6, 4], "The −5 meets the 2 and then the 3, and both hop off. Then it meets the 6 and hops off itself. The 4 never meets anybody."], ["They weigh the same", [[8, -3, 3, -3, -8]], [], "The 8 sends off the first −3. The 3 and the second −3 both go. Then the 8 meets the −8, and they both go too."]], approach: "stack",
    cases: [["No goats", [[]], []], ["Walking away from each other", [[-4, 4]], [-4, 4]], ["All going the same way", [[2, 1, 3]], [2, 1, 3]], ["Two the same", [[7, -7]], []], ["The last one clears the lot", [[1, 2, 3, -9]], [-9]], ["The first one holds on", [[9, -1, -2, -3]], [9]], ["Already past each other", [[-2, -5, 1, 6]], [-2, -5, 1, 6]], ["It meets one its own weight after a lighter one", [[1, 5, 2, -5]], [1]]],
    big: { says: "3,000 goats", args: () => [Array.from({ length: 3000 }, (_, i) => (i < 1500 ? 3 : i < 2999 ? -3 : -2))] },
    summary: "A goat going left only ever meets whoever’s nearest on its left. Keep those on a pile.",
    practises: ["Keep the ones that could still meet somebody, newest on top", "Let one arrival settle several that are waiting"],
    hints: ["Look at the numbers side by side. Which two signs, and which way round, mean that those two are going to meet?", "Only one walking right with one walking left after it. When you get to one walking left, who does it meet first?", "Keep a pile of who’s still on the bridge. One walking left meets the top of the pile, and goes on meeting whoever’s on top until it’s gone, or the pile’s empty, or the top one’s walking left too."],
    why: "Two goats only meet if the one on the left is walking right and the one on the right is walking left. So go along the list, and keep a pile of the goats that are still on the bridge. One walking right can’t meet anybody you’ve already passed, so it goes on the pile. One walking left meets the nearest goat walking right, and that’s always the top of the pile, because everybody in between has gone. Then there are three ways it can go. If the top one’s lighter, it comes off, and yours carries on to the next. If they weigh the same, the top one comes off and yours goes too. If the top one’s heavier, yours goes. The part to get right is that it might meet a lot of them, so it’s a loop and not one check. It stops when yours has gone, when the pile’s empty, or when the top one’s walking left as well. Each goat goes on once and comes off once at most, so it’s about 2n steps. Going back to the start of the list after every meeting would be about n².",
    steps: ["6, 3 and 2 are all walking right, so they go on the pile.", "−5 is walking left. The top’s 2, which is lighter, so it comes off. The top’s now 3, and that comes off too.", "The top’s now 6, which is heavier than 5. So the −5 goes, and the 6 stays where it is.", "4 is walking right, so it goes on. The pile’s 6, 4, and that’s who’s left."],
    time: "O(n)", room: "O(n)", lessons: ["technique-monotonic-stack", "stack-queue-contracts"],
    javascript: `function goatsLeft(goats) {
  const bridge = [];
  for (const goat of goats) {
    let stays = true;
    while (stays && goat < 0 && bridge.length > 0 && bridge.at(-1) > 0) {
      const other = bridge.at(-1);
      if (other <= -goat) bridge.pop();
      if (other >= -goat) stays = false;
    }
    if (stays) bridge.push(goat);
  }
  return bridge;
}`,
    python: `def goatsLeft(goats):
    bridge = []
    for goat in goats:
        stays = True
        while stays and goat < 0 and bridge and bridge[-1] > 0:
            other = bridge[-1]
            if other <= -goat:
                bridge.pop()
            if other >= -goat:
                stays = False
        if stays:
            bridge.append(goat)
    return bridge`,
  }),
  make({
    id: "tidy-folder-path", title: "Tidy up a folder path", category: "Stacks & Queues", difficulty: "Hard", fn: "tidyPath", takes: ["path"],
    ask: "Somebody’s typed the way to a folder, and it wanders about: in and out of places, with slashes all over. Write the shortest path that ends up in the same place.",
    exactly: "A path is names with slashes between them. If it starts with a slash, it starts from the very top. If it doesn’t, it starts from wherever you are now. A single dot means “stay here”, and two dots mean “go up one”. Several slashes in a row count as one, and a slash at the end counts for nothing. Anything else is a folder’s name, and that includes three dots. Going up from the very top leaves you at the top. When a path doesn’t start from the top, going up can take you above where you began, so keep the double dots you need, and they’ll all be at the front. Return the tidy path, with one slash between names and none at the end. The very top on its own is “/”. If a path that starts from where you are comes back to where you are, return “.”. Don’t look at any real folders.",
    limits: ["1 ≤ path.length ≤ 10,000", "Every character is a letter, a digit, a dot, a slash, a hyphen or an underscore"],
    examples: [["From the very top", ["/home/ben//photos/./2019/../2020/"], "/home/ben/photos/2020", "The double slash counts as one, the dot does nothing, and 2019 gets cancelled by the two dots after it. The slash at the end goes."], ["From where you are", ["notes/../../music/jazz"], "../music/jazz", "Into notes and straight out again. Then up once more, above where you began, so that one’s kept."]], approach: "stack",
    cases: [["The very top", ["/"], "/"], ["Up from the very top", ["/../../etc"], "/etc"], ["Ending up where you started", ["a/b/../.."], "."], ["Only slashes and dots", ["///.//./"], "/"], ["Up twice, and nothing else", ["../.."], "../.."], ["Up, in, and up twice", ["../a/../../b"], "../../b"], ["Three dots is a name", ["/a/.../b/.."], "/a/..."], ["Names with dots in them", ["./.config/app.js"], ".config/app.js"], ["In and out until you’re back at the top", ["/a/b/../../.."], "/"]],
    summary: "Go in, and a name goes on the pile. Go up, and the last name comes off.",
    practises: ["Undo the latest thing with a pile", "Settle what happens when there’s nothing left to undo"],
    hints: ["Cut the path up at the slashes. What do you get where there were two in a row, and what should you do with it?", "Go through the pieces one at a time. When you meet two dots, which name do they cancel?", "Keep a pile of names. Two dots take the top one off. But if there’s no name on top, it depends where the path started: from the very top you ignore them, and otherwise you keep them."],
    why: "Two dots always cancel the last name you went into that hasn’t been cancelled yet, and the last one in is the first one out, so that’s a pile. Cut the path at every slash and look at the pieces. An empty piece comes from extra slashes, and a single dot means stay, so skip both of those. A name goes on the pile. Two dots take a name off. The hard part is when there’s no name to take off. If the path starts from the very top, there’s nowhere further up, so ignore them. If it doesn’t, they really do go somewhere, so put the two dots on the pile. After that you’ll want to check what’s on top, because two dots mustn’t cancel two other dots. That’s the mistake to look out for: “../..” is up twice, and it isn’t nothing. At the end, join up what’s on the pile. Put a slash in front if there was one to begin with. If there’s nothing at all to show, the answer’s one dot. Trying to do it by swapping bits of the text over and over gets slow, and it’s hard to get names like “...” right.",
    steps: ["Cut at the slashes. You get nothing, home, ben, nothing, photos, a dot, 2019, two dots, 2020, and nothing.", "Skip the empty piece, then put on home and ben. Skip the next empty piece and put on photos. Skip the dot.", "Put on 2019. Then two dots take it off again. Put on 2020, and skip the empty piece at the end.", "The pile’s home, ben, photos, 2020. It started with a slash, so it’s /home/ben/photos/2020."],
    time: "O(n)", room: "O(n)", lessons: ["stack-queue-contracts", "technique-stack-nesting"],
    javascript: `function tidyPath(path) {
  const fromTop = path.startsWith("/"), names = [];
  for (const piece of path.split("/")) {
    if (piece === "" || piece === ".") continue;
    if (piece !== "..") names.push(piece);
    else if (names.length > 0 && names.at(-1) !== "..") names.pop();
    else if (!fromTop) names.push("..");
  }
  const tidy = names.join("/");
  if (fromTop) return "/" + tidy;
  return tidy === "" ? "." : tidy;
}`,
    python: `def tidyPath(path):
    from_top = path.startswith("/")
    names = []
    for piece in path.split("/"):
        if piece == "" or piece == ".":
            continue
        if piece != "..":
            names.append(piece)
        elif names and names[-1] != "..":
            names.pop()
        elif not from_top:
            names.append("..")
    tidy = "/".join(names)
    if from_top:
        return "/" + tidy
    return "." if tidy == "" else tidy`,
  }),
  make({
    id: "biggest-clear-plot", title: "The biggest clear plot", category: "Stacks & Queues", difficulty: "Very hard", fn: "biggestPlot", takes: ["land"],
    ask: "A field’s been divided into squares, and some have trees in them. What’s the biggest rectangle you could fence off without a single tree inside?",
    exactly: "You’re given the field as a list of rows, each the same length. A 0 is a clear square and a 1 has a tree in it. Return how many squares there are in the biggest rectangle that’s all clear. Its sides run along the rows and columns, so it can’t be on a slant. It can be any shape of rectangle, even one square wide, and it can be the whole field. Return 0 if there isn’t a clear square, or if there are no rows.",
    limits: ["0 ≤ rows ≤ 200", "1 ≤ squares in a row ≤ 200", "Every square is 0 or 1"],
    examples: [["Across the bottom", [[[0, 1, 0, 0, 1], [1, 0, 0, 0, 0], [0, 0, 0, 0, 0]]], 8, "The last four squares of the bottom two rows are all clear. That’s 2 rows of 4, which is 8."], ["Tall and thin", [[[0, 1, 1], [0, 1, 0], [0, 1, 1], [0, 0, 1]]], 4, "The first column’s clear from top to bottom, so that’s 4. The two at the bottom only make 2."]], approach: "stack",
    cases: [["No rows", [[]], 0], ["One clear square", [[[0]]], 1], ["Trees everywhere", [[[1, 1], [1, 1]]], 0], ["Clear all over", [[[0, 0, 0], [0, 0, 0]]], 6], ["One row", [[[0, 0, 1, 0, 0, 0]]], 3], ["One tree in the middle", [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], 3], ["It doesn’t reach the bottom", [[[0, 0, 0], [0, 0, 0], [1, 0, 1]]], 6], ["Steps going down", [[[0, 1, 1, 1], [0, 0, 1, 1], [0, 0, 0, 1], [0, 0, 0, 0]]], 6]],
    big: { says: "20 rows of 200", args: () => { const trees = numbers(4000, 0, 400); return [Array.from({ length: 20 }, (_, row) => trees.slice(row * 200, row * 200 + 200).map((one) => (one === 0 ? 1 : 0)))]; } },
    summary: "Row by row, it’s a line of columns with different heights. And you know how to do that one.",
    practises: ["Turn a problem on a grid into one you can already do on a list", "Carry what you know from one row down to the next"],
    hints: ["The best rectangle has a bottom row. Suppose somebody told you which row that was. What would you need to know about each column?", "How many clear squares there are going up from that row before you hit a tree. That gives you a row of columns with different heights. What’s the biggest rectangle that fits under them?", "Keep one height for each column. For each new row, a clear square adds 1 and a tree sets it back to 0. Then find the biggest rectangle in those heights with a pile of columns that are waiting for a shorter one."],
    why: "Trying every rectangle is hopeless, because even a field with 120 rows of 50 has over nine million. Instead, take each row in turn and ask for the best rectangle that sits on it. All that matters then is how far up each column is clear. You don’t have to count that again for every row. If this square’s clear, it’s one more than it was for the row above, and if there’s a tree it’s 0. Now you’ve got a list of heights, and you want the biggest rectangle that fits under them. Keep a pile of columns that are still waiting for a shorter one. When a shorter one comes, each taller one on the pile has found where it stops on the right. On the left, it reaches back to whoever’s now below it on the pile. A pretend column of height 0 at the end clears out the rest. Each row costs one trip along it, so the whole thing’s about as much work as reading the field a few times. What trips people up is a tree halfway down. The height goes to 0 there, and doesn’t carry on from what was above it.",
    steps: ["The top row’s heights are 1, 0, 1, 1, 0. The best is the two in the middle: 2.", "The second row has a tree first, so that goes to 0. The heights are 0, 1, 2, 2, 1. Four columns are at least 1 tall, so that’s 4, and two are 2 tall, so that’s 4 as well.", "The bottom row’s all clear, so every height goes up by 1: 1, 2, 3, 3, 2.", "Two columns at 3 make 6. Four columns at 2 make 8. All five at 1 make 5. So it’s 8."],
    time: "O(rows × columns)", room: "O(columns)", lessons: ["technique-monotonic-stack"],
    javascript: `function biggestUnder(heights) {
  const waiting = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const height = i === heights.length ? 0 : heights[i];
    while (waiting.length > 0 && heights[waiting.at(-1)] >= height) {
      const tall = heights[waiting.pop()];
      const left = waiting.length > 0 ? waiting.at(-1) : -1;
      best = Math.max(best, tall * (i - left - 1));
    }
    waiting.push(i);
  }
  return best;
}

function biggestPlot(land) {
  if (land.length === 0) return 0;
  const heights = new Array(land[0].length).fill(0);
  let best = 0;
  for (const row of land) {
    for (let i = 0; i < row.length; i++) {
      heights[i] = row[i] === 0 ? heights[i] + 1 : 0;
    }
    best = Math.max(best, biggestUnder(heights));
  }
  return best;
}`,
    python: `def biggest_under(heights):
    waiting = []
    best = 0
    for i in range(len(heights) + 1):
        height = heights[i] if i < len(heights) else 0
        while waiting and heights[waiting[-1]] >= height:
            tall = heights[waiting.pop()]
            left = waiting[-1] if waiting else -1
            best = max(best, tall * (i - left - 1))
        waiting.append(i)
    return best

def biggestPlot(land):
    if not land:
        return 0
    heights = [0] * len(land[0])
    best = 0
    for row in land:
        for i in range(len(row)):
            heights[i] = heights[i] + 1 if row[i] == 0 else 0
        best = max(best, biggest_under(heights))
    return best`,
  }),
];
