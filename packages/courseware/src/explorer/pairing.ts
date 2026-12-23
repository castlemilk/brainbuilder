import type { Entry, Field, Job } from "./types";

const some: Field = { kind: "numbers", id: "numbers", label: "Numbers", most: 10, least: 2 }, inOrder: Field = { ...some, sorted: true }, wanted: Field = { kind: "number", id: "wanted", label: "Add up to", min: 0, max: 150 };
const num = (value: unknown) => (typeof value === "number" ? value : undefined);
const entries: readonly Entry[] = [
  { id: "every-pair", kind: "way", title: "Try every pair", idea: "Take each one in turn and add it to every one after it.", reach: "There are only a few, or you’re checking a cleverer way got it right.", time: "O(n²)", means: "Twice as many, four times as long.", room: "Nothing extra", lesson: "complexity-tradeoffs", problems: ["pair-indices"],
    acts: [{ id: "pair", title: "Find the pair", fields: [some, wanted], call: { javascript: "pair", python: "pair" }, mark: (name, at, vars) => (name === "numbers" && at < (num(vars.i) ?? 0) ? "gone" : undefined),
      code: { javascript: `function pair(numbers, wanted) { //= start
  for (let i = 0; i < numbers.length; i += 1) {
    for (let j = i + 1; j < numbers.length; j += 1) {
      if (numbers[i] + numbers[j] === wanted) { //= try
        return [i, j]; //= found
      }
    }
  }
  return []; //= none
}`, python: `def pair(numbers, wanted): #= start
    for i in range(len(numbers)):
        for j in range(i + 1, len(numbers)):
            if numbers[i] + numbers[j] == wanted: #= try
                return [i, j] #= found
    return [] #= none` },
      notes: { start: "You’re after two that make {wanted}. Try them all.", try: { yes: "{numbers[i]} and {numbers[j]} make {wanted}. Got it.", no: "{numbers[i]} and {numbers[j]} make {numbers[i]+numbers[j]}. No." }, found: "Places {i} and {j}.", none: "That’s every pair, and none of them make {wanted}." } }] },
  { id: "two-fingers", kind: "way", title: "Close in from both ends", idea: "A finger at each end. Too small? Move the left one. Too big? Move the right.", reach: "They’re already in order.", time: "O(n)", means: "Twice as many, twice as long.", room: "Nothing extra", lesson: "two-pointers", problems: ["pair-indices", "clean-palindrome"],
    acts: [{ id: "pair", title: "Find the pair", fields: [inOrder, wanted], call: { javascript: "pair", python: "pair" }, mark: (name, at, vars) => (name === "numbers" && (at < (num(vars.left) ?? 0) || at > (num(vars.right) ?? Infinity)) ? "gone" : undefined),
      code: { javascript: `function pair(numbers, wanted) {
  let left = 0;
  let right = numbers.length - 1; //= start
  while (left < right) {
    const sum = numbers[left] + numbers[right]; //= add
    if (sum === wanted) {
      return [left, right]; //= found
    }
    if (sum < wanted) {
      left += 1; //= up
    } else {
      right -= 1; //= down
    }
  }
  return []; //= none
}`, python: `def pair(numbers, wanted):
    left = 0
    right = len(numbers) - 1 #= start
    while left < right:
        sum = numbers[left] + numbers[right] #= add
        if sum == wanted:
            return [left, right] #= found
        if sum < wanted:
            left += 1 #= up
        else:
            right -= 1 #= down
    return [] #= none` },
      notes: { start: "The smallest and the biggest. You want {wanted}.", add: "{numbers[left]} and {numbers[right]} make {sum}.", found: "That’s it: places {left} and {right}.", up: "Too small. The left one can’t work with anybody, because you’ve just tried it with the biggest. Drop it.", down: "Too big. The right one can’t work with anybody, because you’ve just tried it with the smallest. Drop it.", none: "The fingers have met, so no two make {wanted}." } }] },
  { id: "remember", kind: "way", title: "Remember who’s gone by", idea: "Work out who you’re looking for, and check whether they’ve been past.", reach: "They’re in no order, and you can spare some room.", time: "O(n)", means: "Twice as many, twice as long.", room: "A note for each one", lesson: "technique-hash-membership", problems: ["pair-indices", "consecutive-span"],
    acts: [{ id: "pair", title: "Find the pair", fields: [some, wanted], call: { javascript: "pair", python: "pair" }, mark: (name, at, vars) => (name === "numbers" && at < (num(vars.i) ?? 0) ? "gone" : undefined),
      code: { javascript: `function pair(numbers, wanted) {
  const seen = new Map(); //= start
  for (let i = 0; i < numbers.length; i += 1) {
    const partner = wanted - numbers[i]; //= need
    if (seen.has(partner)) { //= been
      return [seen.get(partner), i]; //= found
    }
    seen.set(numbers[i], i); //= note
  }
  return []; //= none
}`, python: `def pair(numbers, wanted):
    seen = {} #= start
    for i in range(len(numbers)):
        partner = wanted - numbers[i] #= need
        if partner in seen: #= been
            return [seen[partner], i] #= found
        seen[numbers[i]] = i #= note
    return [] #= none` },
      notes: { start: "Start with an empty notebook.", need: "{numbers[i]} needs {partner} to make {wanted}.", been: { yes: "{partner} has been past already.", no: "{partner} hasn’t been past." }, found: "The notebook says where it was, so you’re done.", note: "Write down {numbers[i]}, and that it was at place {i}.", none: "That’s everybody, and no two make {wanted}." } }] },
];
export const pairing: Job = {
  id: "pair", title: "Find two that add up", ask: "Two of these add up to the number you want. Which two?", chapter: "hashing",
  presets: [{ title: "Two in the middle", values: { numbers: [2, 5, 8, 11, 16, 20], wanted: 19 } }, { title: "Jumbled up", values: { numbers: [11, 4, 20, 7, 15, 2, 9], wanted: 35 } }, { title: "No two do", values: { numbers: [2, 5, 8, 11, 14, 20], wanted: 18 } }],
  more: (size) => ({ numbers: Array.from({ length: size }, (_, i) => i * 2), wanted: 1 }), moreIs: "a longer row where no two do",
  entries,
};
