import type { Entry, Field, Job } from "./types";

const some: Field = { kind: "numbers", id: "numbers", label: "Sales each day", most: 12, least: 2 }, size: Field = { kind: "number", id: "size", label: "Days in a row", min: 1, max: 8 };
const fits = (values: Record<string, unknown>) => [values.numbers, Math.min(values.size as number, (values.numbers as readonly number[]).length)];
const num = (value: unknown) => (typeof value === "number" ? value : undefined);
const best: readonly Entry[] = [
  { id: "add-each-stretch", kind: "way", title: "Add up each stretch", idea: "Go to every place a stretch can start, and add it all up from scratch.", reach: "The stretch is tiny, or you want something simple to check against.", time: "O(n × size)", means: "Longer stretches cost more, every single time.", room: "Nothing extra", lesson: "sliding-window",
    acts: [{ id: "best", title: "Find the best", fields: [some, size], args: fits, call: { javascript: "best", python: "best" }, mark: (name, at, vars) => (name === "numbers" && num(vars.start) !== undefined && (at < num(vars.start)! || at >= num(vars.start)! + num(vars.size)!) ? "gone" : undefined),
      code: { javascript: `function best(numbers, size) {
  let most = -Infinity;
  for (let start = 0; start + size <= numbers.length; start += 1) {
    let total = 0; //= start
    for (let i = start; i < start + size; i += 1) {
      total += numbers[i]; //= add
    }
    if (total > most) { //= better
      most = total;
    }
  }
  return most; //= done
}`, python: `def best(numbers, size):
    most = float("-inf")
    for start in range(len(numbers) - size + 1):
        total = 0 #= start
        for i in range(start, start + size):
            total += numbers[i] #= add
        if total > most: #= better
            most = total
    return most #= done` },
      notes: { start: "Start again from place {start}, at nothing.", add: "Add {numbers[i]}. That’s {total}.", better: { yes: "{total} is the best so far.", no: "{total} doesn’t beat {most}." }, done: "{most} is the best {size} in a row." } }] },
  { id: "sliding-window", kind: "way", title: "Slide the window", idea: "Add the one that comes in and take away the one that drops out.", reach: "You want something about every stretch of the same length.", time: "O(n)", means: "The length of the stretch doesn’t matter at all.", room: "Nothing extra", lesson: "sliding-window", problems: ["distinct-window"],
    acts: [{ id: "best", title: "Find the best", fields: [some, size], args: fits, call: { javascript: "best", python: "best" }, mark: (name, at, vars) => (name === "numbers" && num(vars.i) !== undefined && (at > num(vars.i)! || at <= num(vars.i)! - num(vars.size)!) ? "gone" : undefined),
      code: { javascript: `function best(numbers, size) {
  let total = 0;
  let most = -Infinity;
  for (let i = 0; i < numbers.length; i += 1) {
    total += numbers[i]; //= in
    if (i >= size) {
      total -= numbers[i - size]; //= out
    }
    if (i >= size - 1 && total > most) {
      most = total; //= better
    }
  }
  return most; //= done
}`, python: `def best(numbers, size):
    total = 0
    most = float("-inf")
    for i in range(len(numbers)):
        total += numbers[i] #= in
        if i >= size:
            total -= numbers[i - size] #= out
        if i >= size - 1 and total > most:
            most = total #= better
    return most #= done` },
      notes: { in: "{numbers[i]} comes in. That’s {total}.", out: "{numbers[i-size]} drops out at the back. That’s {total}.", better: "{total} is the best so far.", done: "{most} is the best {size} in a row." } }] },
];
export const stretching: Job = {
  id: "stretch", title: "Find the best stretch", ask: "Which few days in a row were the best?", chapter: "arrays",
  presets: [{ title: "Three days", values: { numbers: [4, 2, 9, 7, 1, 8, 3, 6], size: 3 } }, { title: "Five days", values: { numbers: [4, 2, 9, 7, 1, 8, 3, 6, 5, 2], size: 5 } }, { title: "The best comes last", values: { numbers: [1, 2, 1, 3, 2, 9, 8], size: 2 } }],
  more: (length) => ({ numbers: Array.from({ length }, (_, i) => (i * 7) % 10), size: Math.max(1, length / 4) }), moreIs: "a stretch a quarter as long as the row",
  entries: best,
};

const word: Field = { kind: "word", id: "word", label: "Word", most: 14 };
export const lettering: Job = {
  id: "letters", title: "Longest run with no repeats", ask: "How far can you get along this word without meeting a letter twice?", chapter: "hashing",
  presets: [{ title: "A short one", values: { word: "abcaef" } }, { title: "Bookkeeper", values: { word: "bookkeeper" } }, { title: "All different", values: { word: "duplicate" } }],
  more: (size) => ({ word: Array.from({ length: size }, (_, i) => String.fromCharCode(97 + (i % 26))).join("") }), moreIs: "a longer word",
  entries: [
    { id: "each-start", kind: "way", title: "Start from every letter", idea: "From each letter, walk until one comes up twice.", reach: "The word’s short.", time: "O(n²)", means: "Long runs get walked again and again.", room: "The letters in one run", lesson: "technique-distinct-window",
      acts: [{ id: "longest", title: "Find the longest", fields: [word], call: { javascript: "longest", python: "longest" }, mark: (name, at, vars) => (name === "word" && num(vars.start) !== undefined && at < num(vars.start)! ? "gone" : undefined),
        code: { javascript: `function longest(word) {
  let best = 0;
  for (let start = 0; start < word.length; start += 1) {
    const seen = new Set(); //= start
    let i = start;
    while (i < word.length && !seen.has(word[i])) {
      seen.add(word[i]); //= add
      i += 1;
    }
    best = Math.max(best, i - start); //= stop
  }
  return best; //= done
}`, python: `def longest(word):
    best = 0
    for start in range(len(word)):
        seen = set() #= start
        i = start
        while i < len(word) and word[i] not in seen:
            seen.add(word[i]) #= add
            i += 1
        best = max(best, i - start) #= stop
    return best #= done` },
        notes: { start: "Start again from “{word[start]}”.", add: "“{word[i]}” is new.", stop: "That run was {i-start} long. The best is {best}.", done: "The longest is {best}." } }] },
    { id: "distinct-window", kind: "way", title: "Drag the back along", idea: "Keep going forwards. When a letter comes up twice, pull the back just past the first one.", reach: "You want the longest stretch that keeps a rule.", time: "O(n)", means: "Each letter comes in once and goes out once.", room: "A note for each letter", lesson: "technique-distinct-window", problems: ["distinct-window"],
      acts: [{ id: "longest", title: "Find the longest", fields: [word], call: { javascript: "longest", python: "longest" }, mark: (name, at, vars) => (name === "word" && at < (num(vars.left) ?? 0) ? "gone" : undefined),
        code: { javascript: `function longest(word) {
  const last = new Map();
  let left = 0;
  let best = 0;
  for (let i = 0; i < word.length; i += 1) {
    const letter = word[i]; //= next
    if (last.has(letter) && last.get(letter) >= left) {
      left = last.get(letter) + 1; //= pull
    }
    last.set(letter, i);
    best = Math.max(best, i - left + 1); //= best
  }
  return best; //= done
}`, python: `def longest(word):
    last = {}
    left = 0
    best = 0
    for i in range(len(word)):
        letter = word[i] #= next
        if letter in last and last[letter] >= left:
            left = last[letter] + 1 #= pull
        last[letter] = i
        best = max(best, i - left + 1) #= best
    return best #= done` },
        notes: { next: "Next is “{letter}”.", pull: "There’s one of those in the run already. Pull the back to place {left}, just past it.", best: "This run is {i-left+1} long. The best is {best}.", done: "The longest is {best}." } }] },
  ],
};
