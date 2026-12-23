import type { Entry, Field, Job } from "./types";

const some: Field = { kind: "numbers", id: "numbers", label: "Numbers", most: 14, least: 1 }, inOrder: Field = { ...some, sorted: true }, wanted: Field = { kind: "number", id: "wanted", label: "Find", min: 0, max: 99 };
const num = (value: unknown) => (typeof value === "number" ? value : undefined);
const entries: readonly Entry[] = [
  { id: "linear-search", kind: "way", title: "Look at each one", idea: "Start at the front and look at each one until it’s there.", reach: "They’re in no order, or there are only a few of them.", time: "O(n)", means: "Twice as many, twice as long.", room: "Nothing extra", lesson: "linear-search", problems: ["linear-lookup"],
    acts: [{ id: "find", title: "Find it", fields: [some, wanted], call: { javascript: "find", python: "find" }, mark: (name, at, vars) => (name === "numbers" && at < (num(vars.i) ?? 0) ? "gone" : undefined),
      code: { javascript: `function find(numbers, wanted) { //= start
  for (let i = 0; i < numbers.length; i += 1) {
    if (numbers[i] === wanted) { //= look
      return i; //= found
    }
  }
  return -1; //= none
}`, python: `def find(numbers, wanted): #= start
    for i in range(len(numbers)):
        if numbers[i] == wanted: #= look
            return i #= found
    return -1 #= none` },
      notes: { start: "You’re after {wanted}. They could be in any order, so start at the front.", look: { yes: "{numbers[i]}. That’s it.", no: "{numbers[i]}. Not that one." }, found: "It’s at place {i}, so stop. Nobody asked about the rest.", none: "That’s all of them, and it isn’t here. You had to look at every one to be sure." } }] },
  { id: "binary-search", kind: "way", title: "Halve it", idea: "Look in the middle. Too small? Drop the left half. Too big? Drop the right.", reach: "They’re in order, and there are a lot of them.", time: "O(log n)", means: "Twice as many is one more look.", room: "Nothing extra", lesson: "binary-search-code", problems: ["binary-first", "rotated-lookup"],
    acts: [{ id: "find", title: "Find it", fields: [inOrder, wanted], call: { javascript: "find", python: "find" }, mark: (name, at, vars) => (name === "numbers" && (at < (num(vars.low) ?? 0) || at > (num(vars.high) ?? Infinity)) ? "gone" : undefined),
      code: { javascript: `function find(numbers, wanted) {
  let low = 0;
  let high = numbers.length - 1; //= start
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (numbers[mid] === wanted) { //= look
      return mid; //= found
    }
    if (numbers[mid] < wanted) {
      low = mid + 1; //= right
    } else {
      high = mid - 1; //= left
    }
  }
  return -1; //= none
}`, python: `def find(numbers, wanted):
    low = 0
    high = len(numbers) - 1 #= start
    while low <= high:
        mid = (low + high) // 2
        if numbers[mid] == wanted: #= look
            return mid #= found
        if numbers[mid] < wanted:
            low = mid + 1 #= right
        else:
            high = mid - 1 #= left
    return -1 #= none` },
      notes: { start: "It could be anywhere from place {low} to place {high}.", look: { yes: "The middle is {numbers[mid]}. That’s it.", no: "The middle is {numbers[mid]}, and you want {wanted}." }, found: "Place {mid}.", right: "Too small, and so is everything before it. Drop them all.", left: "Too big, and so is everything after it. Drop them all.", none: "Nothing’s left, so {wanted} isn’t here." } }] },
  { id: "jump-search", kind: "way", title: "Leap, then walk", idea: "Leap along in blocks until you’ve gone too far, then walk through the last one.", reach: "They’re in order, but going backwards is slow, like winding a tape.", time: "O(√n)", means: "Four times as many, twice as long.", room: "Nothing extra", lesson: "jump-search", problems: ["jump-lookup"],
    acts: [{ id: "find", title: "Find it", fields: [inOrder, wanted], call: { javascript: "find", python: "find" }, mark: (name, at, vars) => (name === "numbers" && (at < (num(vars.start) ?? 0) || (num(vars.i) !== undefined && at < num(vars.i)!)) ? "gone" : undefined),
      code: { javascript: `function find(numbers, wanted) {
  const leap = Math.floor(Math.sqrt(numbers.length)); //= start
  let start = 0;
  let end = leap;
  while (end < numbers.length && numbers[end - 1] < wanted) { //= leap
    start = end;
    end = start + leap;
  }
  for (let i = start; i < end && i < numbers.length; i += 1) {
    if (numbers[i] === wanted) { //= look
      return i; //= found
    }
  }
  return -1; //= none
}`, python: `def find(numbers, wanted):
    leap = int(len(numbers) ** 0.5) #= start
    start = 0
    end = leap
    while end < len(numbers) and numbers[end - 1] < wanted: #= leap
        start = end
        end = start + leap
    for i in range(start, min(end, len(numbers))):
        if numbers[i] == wanted: #= look
            return i #= found
    return -1 #= none` },
      notes: { start: "Leaps of {leap}, which is about the square root of how many there are.", leap: { yes: "The last one in this block is {numbers[end-1]}. Still too small, so leap.", no: "Stop leaping. If it’s anywhere, it’s in this block." }, look: { yes: "{numbers[i]}. That’s it.", no: "{numbers[i]}. Keep walking." }, found: "Place {i}.", none: "It isn’t in the only block it could have been in." } }] },
];
export const finding: Job = {
  id: "find", title: "Find one thing", ask: "There’s a row of numbers, and you want to know where one of them is.", chapter: "searching",
  presets: [{ title: "Near the end", values: { numbers: [4, 9, 15, 22, 31, 40, 57, 63, 78], wanted: 63 } }, { title: "Right at the front", values: { numbers: [4, 9, 15, 22, 31, 40, 57, 63, 78], wanted: 4 } }, { title: "It isn’t there", values: { numbers: [4, 9, 15, 22, 31, 40, 57, 63, 78], wanted: 50 } }],
  more: (size) => ({ numbers: Array.from({ length: size }, (_, i) => i * 2), wanted: size * 2 - 2 }), moreIs: "the last one in a longer row",
  entries,
};
