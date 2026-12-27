import { make, numbers } from "./make";

const bookings = (count: number, wide: number, long: number, seed = 7) => { const starts = numbers(count, 0, wide, seed), lengths = numbers(count, 1, long, seed + 3); return starts.map((from, i) => [from, from + lengths[i]]); };
/** Piles, halving and things that overlap. */
export const orderProblems = [
  make({
    id: "backwards-sums", title: "Sums written backwards", category: "Stacks & Queues", difficulty: "Medium", fn: "workOut", takes: ["tokens"],
    ask: "Each sign comes after the two things it works on, so “3 4 +” is 7. Work out the answer.",
    exactly: "Given a list of pieces, each a whole number or one of + - * /, return the value. A sign works on the two values just before it, with the earlier one on the left, and its answer takes their place. Dividing drops anything after the point, so −7 / 2 is −3. The list always makes sense, and nothing’s ever divided by 0.",
    limits: ["1 ≤ tokens.length ≤ 10,000", "Every value on the way is between −1,000,000,000 and 1,000,000,000"],
    examples: [["Two signs", [["2", "3", "+", "4", "*"]], 20, "The plus takes the 2 and the 3 and leaves 5. Then 5 × 4 is 20."], ["Order matters", [["9", "3", "-"]], 6, "The one that came first goes on the left, so it’s 9 − 3 and not 3 − 9."]],
    cases: [["Only a number", [["42"]], 42], ["A minus number", [["-3", "4", "+"]], 1], ["Dividing drops the rest", [["7", "2", "/"]], 3], ["Dividing below 0", [["-7", "2", "/"]], -3], ["The sign waits a long time", [["1", "2", "3", "4", "+", "+", "+"]], 10], ["Two halves", [["1", "2", "+", "3", "4", "+", "*"]], 21]],
    summary: "Whatever arrived last is what the next sign needs.",
    practises: ["Keep the unfinished things so that the newest comes off first", "Take the two off in the right order"],
    hints: ["Read along. When you meet a number, you can’t use it yet. Keep it.", "When you meet a sign, which two numbers does it want?", "Take the last two off, work it out, and put the answer back for the next sign."],
    why: "A number can’t be used until its sign turns up, so keep it. When a sign comes, it always wants the two most recent values, and that’s exactly what comes off the top of a pile. Take two off, work it out, and put the answer back, because a later sign might want it. The one catch is the order: the first you take off is the one that came second, so it goes on the right. For plus and times nobody would notice. For minus and divide they would. At the end there’s one value left, and that’s the answer.",
    steps: ["2 and 3 go on the pile.", "Plus takes off 3, then 2, and puts back 5.", "4 goes on. The pile’s 5, 4.", "Times takes both and puts back 20. That’s the only thing left."],
    time: "O(n)", room: "O(n)", lessons: ["stack-queue-contracts"],
    javascript: `function workOut(tokens) {
  const pile = [];
  for (const token of tokens) {
    if (!["+", "-", "*", "/"].includes(token)) {
      pile.push(Number(token));
      continue;
    }
    const right = pile.pop(), left = pile.pop();
    if (token === "+") pile.push(left + right);
    else if (token === "-") pile.push(left - right);
    else if (token === "*") pile.push(left * right);
    else pile.push(Math.trunc(left / right));
  }
  return pile[0];
}`,
    python: `def workOut(tokens):
    pile = []
    for token in tokens:
        if token not in ["+", "-", "*", "/"]:
            pile.append(int(token))
            continue
        right = pile.pop()
        left = pile.pop()
        if token == "+":
            pile.append(left + right)
        elif token == "-":
            pile.append(left - right)
        elif token == "*":
            pile.append(left * right)
        else:
            pile.append(int(left / right))
    return pile[0]`,
  }),
  make({
    id: "biggest-poster", title: "The biggest poster", category: "Stacks & Queues", difficulty: "Hard", fn: "biggestPoster", takes: ["heights"],
    ask: "Boards of different heights stand side by side. What’s the biggest rectangle you could stick on them without it going over the top?",
    exactly: "Given the heights of boards that are each 1 wide and stand side by side, return the area of the largest upright rectangle that fits entirely on them. It can cover any number of boards in a row, and it can only be as tall as the shortest of those. Return 0 if there are no boards.",
    limits: ["0 ≤ heights.length ≤ 50,000", "Every height is between 0 and 10,000"],
    examples: [["Two tall ones", [[2, 1, 5, 6, 2, 3]], 10, "The 5 and the 6 are side by side. A poster 5 tall and 2 wide is 10."], ["Low and wide", [[2, 2, 2, 2]], 8, "All four are 2 tall, so one poster can cover the lot: 2 × 4."]],
    cases: [["No boards", [[]], 0], ["One board", [[4]], 4], ["Going up", [[1, 2, 3, 4]], 6], ["Going down", [[4, 3, 2, 1]], 6], ["A gap in the middle", [[3, 0, 3]], 3], ["Low ones on both sides", [[1, 4, 4, 4, 1]], 12], ["The short one wins", [[2, 1, 2]], 3]],
    big: { says: "2,000 boards", args: () => [Array.from({ length: 2000 }, (_, i) => i + 1)] },
    summary: "A board waits until something shorter comes along, and that’s when you know how far it reaches.",
    practises: ["Keep things waiting until you know their answer", "Find the nearest shorter one on both sides in one pass"],
    hints: ["Suppose the poster’s exactly as tall as one particular board. How far could it stretch each way?", "It stretches until it meets something shorter. So for each board you want the nearest shorter one on each side.", "Keep boards waiting while they get taller. When a shorter one comes, the waiting ones that are taller have met their right end."],
    why: "The best poster’s exactly as tall as some board, or you could make it taller. So for each board, ask how far a poster that tall could stretch: left and right until something shorter. Looking each time is slow. Instead, keep a pile of boards still waiting to meet something shorter. They’re in order, each taller than the one below. When a shorter board arrives, every taller one on the pile has just met its right end, so take it off. Its left end is whatever’s now on top of the pile, because that’s the nearest one that’s shorter. Each board goes on once and comes off once. A pretend board of height 0 at the end clears out whatever’s left.",
    steps: ["2 waits. 1 is shorter, so 2 comes off: 1 wide, area 2. Then 1 waits.", "5 waits, then 6 waits. They’re getting taller.", "2 is shorter. 6 comes off: area 6. 5 comes off, and it reaches over the 6 as well: 5 × 2 is 10.", "3 waits. At the end they all come off, and nothing beats 10."],
    time: "O(n)", room: "O(n)", lessons: ["technique-monotonic-stack"],
    javascript: `function biggestPoster(heights) {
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
}`,
    python: `def biggestPoster(heights):
    waiting = []
    best = 0
    for i in range(len(heights) + 1):
        height = heights[i] if i < len(heights) else 0
        while waiting and heights[waiting[-1]] >= height:
            tall = heights[waiting.pop()]
            left = waiting[-1] if waiting else -1
            best = max(best, tall * (i - left - 1))
        waiting.append(i)
    return best`,
  }),
  make({
    id: "smallest-boat", title: "The smallest boat", category: "Searching", difficulty: "Medium", fn: "smallestBoat", takes: ["parcels", "days"],
    ask: "Parcels have to go in the order they’re queued, one boatload a day. What’s the smallest boat that gets them all across in time?",
    exactly: "Given the weights of parcels in a queue and a number of days, return the smallest weight limit a boat could have and still take them all within that many days. It makes one trip a day, takes parcels from the front of the queue in order, and never carries more than its limit. A parcel can’t be split.",
    limits: ["1 ≤ parcels.length ≤ 50,000", "1 ≤ days ≤ parcels.length", "Every weight is between 1 and 500"],
    examples: [["Three days", [[3, 2, 2, 4, 1, 4], 3], 6, "3 and 2, then 2 and 4, then 1 and 4. A boat that holds 5 would need a fourth day."], ["One day", [[1, 2, 3], 1], 6, "They all have to go at once, so it has to hold everything."]],
    cases: [["One parcel", [[7], 1], 7], ["A day for each", [[5, 1, 9, 2], 4], 9], ["All the same", [[2, 2, 2, 2], 2], 4], ["One heavy one", [[1, 1, 10, 1, 1], 3], 10], ["They have to stay in order", [[4, 1, 4, 1], 2], 5], ["Ten in five days", [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5], 15]],
    big: { says: "300 parcels, up to 500 each", args: () => [numbers(300, 1, 500), 3] },
    summary: "You can’t work the answer out, but you can check a guess. So halve the guesses.",
    practises: ["Search through possible answers instead of through a list", "Show that once one works, everything bigger does too"],
    hints: ["Could you check whether a boat of one particular size is big enough?", "If a boat that holds 10 is enough, what about one that holds 11?", "The answer’s between the heaviest parcel and all of them together. Try the middle."],
    why: "There isn’t a sum that gives you the answer, but a guess is easy to check: load the boat until the next parcel won’t fit, start a new day, and count the days. And the guesses are in order. If one size is enough, every bigger one is, and if one’s too small, so is every smaller one. So somewhere there’s a line between no and yes, and halving finds the first yes. The smallest it could be is the heaviest parcel, because that has to fit. The biggest you’d ever need is everything at once. Each check’s one walk along the queue, and there are only about log of the range of them.",
    steps: ["The heaviest is 4 and they weigh 16 altogether, so try 10. It takes 2 days, so it’s enough.", "Now it’s between 4 and 10. Try 7: 3 days, and that’s enough.", "Try 5: 3 and 2, then 2, then 4 and 1, then 4. Four days is too many.", "Try 6: three days. 6 works and 5 doesn’t."],
    time: "O(n log w)", room: "O(1)", lessons: ["technique-lower-bound"],
    javascript: `function smallestBoat(parcels, days) {
  function daysFor(limit) {
    let used = 1, load = 0;
    for (const parcel of parcels) {
      if (load + parcel > limit) {
        used++;
        load = 0;
      }
      load += parcel;
    }
    return used;
  }
  let low = 0, high = 0;
  for (const parcel of parcels) {
    low = Math.max(low, parcel);
    high += parcel;
  }
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (daysFor(mid) <= days) high = mid;
    else low = mid + 1;
  }
  return low;
}`,
    python: `def smallestBoat(parcels, days):
    def daysFor(limit):
        used, load = 1, 0
        for parcel in parcels:
            if load + parcel > limit:
                used += 1
                load = 0
            load += parcel
        return used

    low, high = max(parcels), sum(parcels)
    while low < high:
        mid = low + (high - low) // 2
        if daysFor(mid) <= days:
            high = mid
        else:
            low = mid + 1
    return low`,
  }),
  make({
    id: "join-bookings", title: "Join up the bookings", category: "Greedy", difficulty: "Medium", fn: "joinBookings", takes: ["bookings"],
    ask: "You’ve got a list of bookings, each with a start and an end. Join up any that overlap or touch, so you can see when the room’s really taken.",
    exactly: "Given a list of [start, end] pairs with start before end, join every group that overlaps or touches into one pair, and return the pairs in order of when they start. [1, 3] and [3, 5] touch, so they join into [1, 5]. Return an empty list if there are no bookings.",
    limits: ["0 ≤ bookings.length ≤ 10,000", "0 ≤ start < end ≤ 1,000,000"],
    examples: [["Two that overlap", [[[1, 3], [2, 6], [8, 10]]], [[1, 6], [8, 10]], "The first two overlap between 2 and 3, so they’re really one booking from 1 to 6."], ["They touch", [[[4, 5], [1, 4]]], [[1, 5]], "One ends just as the other starts, so the room’s never free in between."]],
    cases: [["No bookings", [[]], []], ["Only one", [[[2, 4]]], [[2, 4]]], ["None overlap", [[[5, 6], [1, 2]]], [[1, 2], [5, 6]]], ["One inside another", [[[1, 10], [2, 3], [4, 5]]], [[1, 10]]], ["The same twice", [[[1, 2], [1, 2]]], [[1, 2]]], ["A chain of them", [[[3, 5], [1, 3], [5, 9]]], [[1, 9]]], ["Two groups, jumbled", [[[8, 9], [1, 4], [7, 8], [2, 5]]], [[1, 5], [7, 9]]]],
    big: { says: "1,500 bookings", args: () => [bookings(1500, 900_000, 60)] },
    summary: "In order of when they start, you only ever have to look at the last one you made.",
    practises: ["Choose an order that makes the next step easy", "Remember that a short one can sit inside a long one"],
    hints: ["If they were in order of when they start, what could the next one overlap with?", "Only the group you’re building. Either it joins that, or it starts a new one.", "When it joins, the end is whichever’s later. It might finish before the one it’s inside."],
    why: "In a jumble, any booking could overlap any other. Put them in order of when they start, and the next one can only join the group you’re building now: everything before that group has already ended. So there’s one question each time: does it start after the group ends? If so, begin a new group. If not, it joins, and the group’s end becomes the later of the two. That last bit catches people out, because a short booking can be completely inside a long one, and then the end mustn’t move back.",
    steps: ["In order of start: 1 to 3, 2 to 6, 8 to 10.", "Begin with 1 to 3.", "2 to 6 starts before 3, so it joins. The end’s now 6.", "8 to 10 starts after 6, so it’s a new group."],
    time: "O(n log n)", room: "O(n)", lessons: ["greedy-intervals"],
    javascript: `function joinBookings(bookings) {
  const inOrder = [...bookings].sort((a, b) => a[0] - b[0]), out = [];
  for (const [start, end] of inOrder) {
    const last = out.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}`,
    python: `def joinBookings(bookings):
    out = []
    for start, end in sorted(bookings):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out`,
  }),
  make({
    id: "rooms-needed", title: "How many rooms?", category: "Greedy", difficulty: "Medium", fn: "roomsNeeded", takes: ["meetings"],
    ask: "Here’s everybody’s meetings for the day. How many rooms do you need so that nobody has to wait?",
    exactly: "Given a list of [start, end] pairs with start before end, return the fewest rooms that let every meeting happen at its own time. A meeting that starts just as another ends can use the same room. Return 0 if there are no meetings.",
    limits: ["0 ≤ meetings.length ≤ 10,000", "0 ≤ start < end ≤ 1,000,000"],
    examples: [["Two at once", [[[0, 30], [5, 10], [15, 20]]], 2, "The long one takes a room all day. The two short ones can share the other."], ["One after another", [[[7, 10], [2, 4], [4, 7]]], 1, "Each starts just as the last one ends, so one room will do."]],
    cases: [["No meetings", [[]], 0], ["Only one", [[[1, 2]]], 1], ["All at the same time", [[[1, 5], [1, 5], [1, 5]]], 3], ["Three in the middle", [[[1, 10], [2, 9], [3, 8], [11, 12]]], 3], ["Each overlaps the next", [[[1, 3], [2, 5], [4, 7], [6, 8]]], 2], ["None overlap", [[[1, 2], [5, 6], [3, 4]]], 1], ["One ends as two start", [[[1, 4], [4, 6], [4, 5]]], 2]],
    big: { says: "1,500 meetings", args: () => [bookings(1500, 100_000, 40_000)] },
    summary: "You need as many rooms as there are meetings going on at the busiest moment.",
    practises: ["Split each thing into its start and its end", "Count up at a start and down at an end"],
    hints: ["At one moment, how many rooms are in use?", "That number only changes when a meeting starts or ends.", "Put the starts in order and the ends in order, and walk along both. When they’re at the same time, let one out before you let one in."],
    why: "The number of rooms is the number of meetings going on at the busiest moment. That count only changes at a start or an end, so those are the only moments to look at. It doesn’t matter which meeting an end belongs to, only that a room came free, so the starts and the ends can be put in order separately. Walk along the starts. Before each one, count off every meeting that’s ended by then. What’s left, and this one, is how many rooms are in use. An end at the same time as a start comes off first, because that room can be used again straight away.",
    steps: ["Starts are 0, 5, 15. Ends are 10, 20, 30.", "At 0, nothing’s ended. One room.", "At 5, still nothing. Two rooms.", "At 15, the one that ended at 10 is out. Two rooms again, so the most is 2."],
    time: "O(n log n)", room: "O(n)", lessons: ["greedy-intervals"],
    javascript: `function roomsNeeded(meetings) {
  const starts = meetings.map((one) => one[0]).sort((a, b) => a - b);
  const ends = meetings.map((one) => one[1]).sort((a, b) => a - b);
  let ended = 0, most = 0;
  for (let i = 0; i < starts.length; i++) {
    while (ends[ended] <= starts[i]) ended++;
    most = Math.max(most, i + 1 - ended);
  }
  return most;
}`,
    python: `def roomsNeeded(meetings):
    starts = sorted(one[0] for one in meetings)
    ends = sorted(one[1] for one in meetings)
    ended = most = 0
    for i, start in enumerate(starts):
        while ends[ended] <= start:
            ended += 1
        most = max(most, i + 1 - ended)
    return most`,
  }),
];
