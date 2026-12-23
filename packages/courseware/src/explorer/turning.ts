import type { Entry, Field, Job } from "./types";

const row: Field = { kind: "numbers", id: "row", label: "In a row", most: 10, least: 2 }, by: Field = { kind: "number", id: "by", label: "Turn by", min: 0, max: 12 };
const entries: readonly Entry[] = [
  { id: "turn-one-at-a-time", kind: "way", title: "One step at a time", idea: "Take the last one off, move everybody along, and put it at the front. Do that again and again.", reach: "You’re only turning by one or two.", time: "O(n × turns)", means: "Every turn moves everybody.", room: "Nothing extra", lesson: "technique-modular-reversal",
    acts: [{ id: "turn", title: "Turn it", fields: [row, by], call: { javascript: "turn", python: "turn" },
      code: { javascript: `function turn(row, by) {
  for (let turns = 0; turns < by; turns += 1) {
    const last = row[row.length - 1]; //= lift
    for (let i = row.length - 1; i > 0; i -= 1) {
      row[i] = row[i - 1]; //= shift
    }
    row[0] = last; //= front
  }
  return row; //= done
}`, python: `def turn(row, by):
    for turns in range(by):
        last = row[-1] #= lift
        for i in range(len(row) - 1, 0, -1):
            row[i] = row[i - 1] #= shift
        row[0] = last #= front
    return row #= done` },
      notes: { lift: "Lift out {last}, the last one.", shift: "{row[i]} moves along to place {i}.", front: "And {last} goes in at the front. That’s one turn.", done: "Done." } }] },
  { id: "three-flips", kind: "way", title: "Three flips", idea: "Turn the whole row round, then turn each part back the right way.", reach: "You’ve no room for a second row.", time: "O(n)", means: "How far you turn it doesn’t matter.", room: "Nothing extra", lesson: "technique-modular-reversal", problems: ["rotate-array"],
    acts: [{ id: "turn", title: "Turn it", fields: [row, by], call: { javascript: "turn", python: "turn" }, mark: (name, at, vars) => (name === "row" && typeof vars.left === "number" && typeof vars.right === "number" && at >= vars.left && at <= vars.right ? undefined : name === "row" && typeof vars.left === "number" ? "gone" : undefined),
      code: { javascript: `function turn(row, by) {
  const flip = (left, right) => { //= flip
    while (left < right) {
      [row[left], row[right]] = [row[right], row[left]]; //= swap
      left += 1;
      right -= 1;
    }
  };
  const k = by % row.length; //= start
  flip(0, row.length - 1);
  flip(0, k - 1);
  flip(k, row.length - 1);
  return row; //= done
}`, python: `def turn(row, by):
    def flip(left, right): #= flip
        while left < right:
            row[left], row[right] = row[right], row[left] #= swap
            left += 1
            right -= 1
    k = by % len(row) #= start
    flip(0, len(row) - 1)
    flip(0, k - 1)
    flip(k, len(row) - 1)
    return row #= done` },
      notes: { start: "Turning by {by} comes to the same as turning by {k}.", flip: "Turn round the part from place {left} to place {right}.", swap: "Swap the ones at {left} and {right}.", done: "Three flips, and it’s turned." } }] },
  { id: "second-row", kind: "way", title: "Copy into a second row", idea: "Work out where each one ends up, and put it straight there.", reach: "You can spare a second row, and want it to be easy to read.", time: "O(n)", means: "Each one moves once.", room: "A whole second row", lesson: "technique-modular-reversal", problems: ["rotate-array"],
    acts: [{ id: "turn", title: "Turn it", fields: [row, by], call: { javascript: "turn", python: "turn" },
      code: { javascript: `function turn(row, by) {
  const out = new Array(row.length).fill(null); //= start
  for (let i = 0; i < row.length; i += 1) {
    const to = (i + by) % row.length;
    out[to] = row[i]; //= put
  }
  return out; //= done
}`, python: `def turn(row, by):
    out = [None] * len(row) #= start
    for i in range(len(row)):
        to = (i + by) % len(row)
        out[to] = row[i] #= put
    return out #= done` },
      notes: { start: "An empty row, just as long.", put: "{row[i]} goes from place {i} to place {to}.", done: "Done. The old row hasn’t changed." } }] },
];
export const turning: Job = {
  id: "turn", title: "Turn a row round", ask: "Everybody moves along a few places, and whoever falls off the end comes back at the front.", chapter: "arrays",
  presets: [{ title: "By two", values: { row: [1, 2, 3, 4, 5, 6], by: 2 } }, { title: "Nearly all the way", values: { row: [1, 2, 3, 4, 5, 6], by: 5 } }, { title: "More than once round", values: { row: [1, 2, 3, 4], by: 6 } }],
  more: (size) => ({ row: Array.from({ length: size }, (_, i) => i), by: size / 2 }), moreIs: "turning a longer row half way",
  entries,
};

const left: Field = { kind: "numbers", id: "left", label: "One line", sorted: true, most: 7, least: 0 }, right: Field = { kind: "numbers", id: "right", label: "The other", sorted: true, most: 7, least: 0 };
export const joining: Job = {
  id: "join", title: "Join two lines", ask: "Two lines, each in order. Make them one line that’s in order too.", chapter: "arrays",
  presets: [{ title: "Taking turns", values: { left: [1, 4, 9], right: [2, 4, 6] } }, { title: "One’s all smaller", values: { left: [1, 2, 3], right: [7, 8, 9, 10] } }, { title: "One’s empty", values: { left: [], right: [2, 5, 6] } }],
  more: (size) => ({ left: Array.from({ length: size / 2 }, (_, i) => i * 2), right: Array.from({ length: size / 2 }, (_, i) => i * 2 + 1) }), moreIs: "two longer lines",
  entries: [
    { id: "merge", kind: "way", title: "Compare the two at the front", idea: "The smaller of the two at the front goes next. Every time.", reach: "Both are already in order. It’s how merge sort puts its halves together.", time: "O(n)", means: "Each one’s picked up once.", room: "A new line for the answer", lesson: "challenge-merge-arrays", problems: ["merge-runs"],
      acts: [{ id: "join", title: "Join them", fields: [left, right], call: { javascript: "join", python: "join" }, mark: (name, at, vars) => ((name === "left" && at < (num(vars.i) ?? 0)) || (name === "right" && at < (num(vars.j) ?? 0)) ? "gone" : undefined),
        code: { javascript: `function join(left, right) {
  const out = []; //= start
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) { //= compare
      out.push(left[i]); //= left
      i += 1;
    } else {
      out.push(right[j]); //= right
      j += 1;
    }
  }
  while (i < left.length) {
    out.push(left[i]); //= rest
    i += 1;
  }
  while (j < right.length) {
    out.push(right[j]); //= rest
    j += 1;
  }
  return out; //= done
}`, python: `def join(left, right):
    out = [] #= start
    i = 0
    j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]: #= compare
            out.append(left[i]) #= left
            i += 1
        else:
            out.append(right[j]) #= right
            j += 1
    while i < len(left):
        out.append(left[i]) #= rest
        i += 1
    while j < len(right):
        out.append(right[j]) #= rest
        j += 1
    return out #= done` },
        notes: { start: "Only the two at the front matter.", compare: { yes: "{left[i]} or {right[j]}? The first line goes, even when they’re the same.", no: "{left[i]} or {right[j]}? The second line’s is smaller." }, left: "{left[i]} goes next.", right: "{right[j]} goes next.", rest: "The other line’s empty, so everybody left just follows on.", done: "One line, in order." } }] },
    { id: "tip-in-and-sort", kind: "way", title: "Tip them together and sort", idea: "Put one after the other and sort the lot.", reach: "They weren’t in order to begin with.", time: "O(n log n)", means: "It forgets that they were already in order.", room: "A new line for the answer", lesson: "challenge-merge-arrays",
      acts: [{ id: "join", title: "Join them", fields: [left, right], call: { javascript: "join", python: "join" },
        code: { javascript: `function join(left, right) {
  const out = [...left, ...right]; //= tip
  for (let i = 1; i < out.length; i += 1) {
    for (let j = i; j > 0 && out[j - 1] > out[j]; j -= 1) { //= check
      [out[j - 1], out[j]] = [out[j], out[j - 1]]; //= swap
    }
  }
  return out; //= done
}`, python: `def join(left, right):
    out = left + right #= tip
    for i in range(1, len(out)):
        j = i
        while j > 0 and out[j - 1] > out[j]: #= check
            out[j - 1], out[j] = out[j], out[j - 1] #= swap
            j -= 1
    return out #= done` },
        notes: { tip: "One after the other. Now sort it, as if you knew nothing about it.", check: { no: "That one’s fine where it is." }, swap: "Swap places {j-1} and {j}.", done: "One line, in order, with a lot more work." } }] },
  ],
};
const num = (value: unknown) => (typeof value === "number" ? value : undefined);

const numbers: Field = { kind: "numbers", id: "numbers", label: "Numbers", most: 7, least: 2 };
export const without: Job = {
  id: "without", title: "Everything except me", ask: "For each number, multiply all the **others** together. No dividing.", chapter: "arrays",
  presets: [{ title: "Four numbers", values: { numbers: [2, 3, 4, 5] } }, { title: "With a nought", values: { numbers: [3, 0, 2, 4] } }, { title: "Two noughts", values: { numbers: [3, 0, 2, 0] } }],
  more: (size) => ({ numbers: Array.from({ length: size }, () => 1) }), moreIs: "a longer row",
  entries: [
    { id: "start-over", kind: "way", title: "Start over each time", idea: "For each place, go through the whole row and skip yourself.", reach: "The row’s short.", time: "O(n²)", means: "Twice as many, four times as long.", room: "Just the answer", lesson: "technique-prefix-suffix",
      acts: [{ id: "without", title: "Work it out", fields: [numbers], call: { javascript: "without", python: "without" },
        code: { javascript: `function without(numbers) {
  const out = [];
  for (let i = 0; i < numbers.length; i += 1) {
    let product = 1; //= start
    for (let j = 0; j < numbers.length; j += 1) {
      if (j !== i) {
        product *= numbers[j]; //= times
      }
    }
    out.push(product); //= put
  }
  return out; //= done
}`, python: `def without(numbers):
    out = []
    for i in range(len(numbers)):
        product = 1 #= start
        for j in range(len(numbers)):
            if j != i:
                product *= numbers[j] #= times
        out.append(product) #= put
    return out #= done` },
        notes: { start: "Place {i}. Start again from 1.", times: "Times {numbers[j]}. That’s {product}.", put: "{product} is everything except {numbers[i]}.", done: "Done, and most of those sums were done more than once." } }] },
    { id: "there-and-back", kind: "way", title: "There and back", idea: "Walk along carrying everything to your left. Walk back carrying everything to your right.", reach: "Every place needs to know about everybody else.", time: "O(n)", means: "Two walks, however long the row is.", room: "Just the answer", lesson: "technique-prefix-suffix", problems: ["products-without-self"],
      acts: [{ id: "without", title: "Work it out", fields: [numbers], call: { javascript: "without", python: "without" },
        code: { javascript: `function without(numbers) {
  const out = [];
  let carried = 1;
  for (let i = 0; i < numbers.length; i += 1) {
    out.push(carried); //= left
    carried *= numbers[i];
  }
  carried = 1; //= turn
  for (let i = numbers.length - 1; i >= 0; i -= 1) {
    out[i] *= carried; //= right
    carried *= numbers[i];
  }
  return out; //= done
}`, python: `def without(numbers):
    out = []
    carried = 1
    for i in range(len(numbers)):
        out.append(carried) #= left
        carried *= numbers[i]
    carried = 1 #= turn
    for i in range(len(numbers) - 1, -1, -1):
        out[i] *= carried #= right
        carried *= numbers[i]
    return out #= done` },
        notes: { left: "Everything to the left of {numbers[i]} makes {carried}.", turn: "Now turn round, and carry 1 again.", right: "Everything to its right makes {carried}. Put them together: {out[i]}.", done: "Two walks, and every place knows about all the others." } }] },
  ],
};
