import type { Entry, Field, Job } from "./types";

const row: Field = { kind: "numbers", id: "row", label: "Numbers", most: 10, least: 2 };
const num = (value: unknown) => (typeof value === "number" ? value : undefined);
const swap = (a: string, b: string) => ({ javascript: `[row[${a}], row[${b}]] = [row[${b}], row[${a}]];`, python: `row[${a}], row[${b}] = row[${b}], row[${a}]` });
const entries: readonly Entry[] = [
  { id: "bubble-sort", kind: "way", title: "Bubble sort", idea: "Go along swapping neighbours that are the wrong way round. The biggest floats to the end.", reach: "It’s nearly in order already, or you’re learning how sorting works.", time: "O(n²)", means: "Twice as many, four times as long. If it’s sorted already, one walk.", room: "Nothing extra", lesson: "bubble-sort", problems: ["bubble-sort"],
    acts: [{ id: "sort", title: "Sort", fields: [row], tall: "row", call: { javascript: "sort", python: "sort" }, mark: (name, at, vars) => (name === "row" && at > (num(vars.end) ?? Infinity) ? "good" : undefined),
      code: { javascript: `function sort(row) {
  for (let end = row.length - 1; end > 0; end -= 1) {
    let swapped = false; //= pass
    for (let i = 0; i < end; i += 1) {
      if (row[i] > row[i + 1]) { //= look
        ${swap("i", "i + 1").javascript} //= swap
        swapped = true;
      }
    }
    if (!swapped) break; //= early
  }
  return row; //= done
}`, python: `def sort(row):
    for end in range(len(row) - 1, 0, -1):
        swapped = False #= pass
        for i in range(end):
            if row[i] > row[i + 1]: #= look
                ${swap("i", "i + 1").python} #= swap
                swapped = True
        if not swapped: #= early
            break
    return row #= done` },
      notes: { pass: "Start from the front. Whatever’s biggest will end up at place {end}.", look: { yes: "{row[i]} and {row[i+1]} are the wrong way round.", no: "{row[i]} and {row[i+1]} are fine." }, swap: "Swap them.", early: { yes: "Nothing moved that time, so it’s all in order. Stop.", no: "The biggest one left is where it belongs." }, done: "In order." } }] },
  { id: "selection-sort", kind: "way", title: "Selection sort", idea: "Find the smallest one left and put it next. Then do it again.", reach: "Moving things is slow and looking is quick.", time: "O(n²)", means: "It always looks at everything left, even if it’s sorted.", room: "Nothing extra", lesson: "sorting-invariants",
    acts: [{ id: "sort", title: "Sort", fields: [row], tall: "row", call: { javascript: "sort", python: "sort" }, mark: (name, at, vars) => (name === "row" ? (at < (num(vars.start) ?? 0) ? "good" : at === num(vars.least) ? "keep" : undefined) : undefined),
      code: { javascript: `function sort(row) {
  for (let start = 0; start < row.length - 1; start += 1) {
    let least = start; //= pass
    for (let i = start + 1; i < row.length; i += 1) {
      if (row[i] < row[least]) { //= look
        least = i;
      }
    }
    ${swap("start", "least").javascript} //= swap
  }
  return row; //= done
}`, python: `def sort(row):
    for start in range(len(row) - 1):
        least = start #= pass
        for i in range(start + 1, len(row)):
            if row[i] < row[least]: #= look
                least = i
        ${swap("start", "least").python} #= swap
    return row #= done` },
      notes: { pass: "Who should be at place {start}? Say it’s {row[least]} for now.", look: { yes: "{row[i]} is smaller. Remember that one.", no: "{row[i]} isn’t smaller than {row[least]}." }, swap: "{row[start]} goes to place {start}, and stays there.", done: "In order." } }] },
  { id: "insertion-sort", kind: "way", title: "Insertion sort", idea: "Like sorting a hand of cards. Take the next one and slide it back to where it fits.", reach: "There are only a few, or it’s nearly in order. Real sorts use it for the last little bits.", time: "O(n²)", means: "Nearly in order is quick. Backwards is slow.", room: "Nothing extra", lesson: "sorting-invariants",
    acts: [{ id: "sort", title: "Sort", fields: [row], tall: "row", call: { javascript: "sort", python: "sort" }, mark: (name, at, vars) => (name === "row" && num(vars.next) !== undefined && at > num(vars.next)! ? "gone" : undefined),
      code: { javascript: `function sort(row) {
  for (let next = 1; next < row.length; next += 1) {
    let i = next; //= take
    while (i > 0 && row[i - 1] > row[i]) { //= look
      ${swap("i - 1", "i").javascript} //= swap
      i -= 1;
    }
  }
  return row; //= done
}`, python: `def sort(row):
    for next in range(1, len(row)):
        i = next #= take
        while i > 0 and row[i - 1] > row[i]: #= look
            ${swap("i - 1", "i").python} #= swap
            i -= 1
    return row #= done` },
      notes: { take: "Take {row[i]}. Everything before it is in order.", look: { yes: "The one before it is bigger.", no: "It fits here." }, swap: "Slide it back one.", done: "In order." } }] },
  { id: "merge-sort", kind: "way", title: "Merge sort", idea: "Split it in half until there’s nothing to sort, then join the halves back in order.", reach: "You need it quick every time, and equal ones have to stay in the order they came.", time: "O(n log n)", means: "Twice as many is a bit more than twice as long, always.", room: "As much again", lesson: "merge-sort", problems: ["merge-sort"],
    acts: [{ id: "sort", title: "Sort", fields: [row], call: { javascript: "sort", python: "sort" }, mark: (name, at, vars) => ((name === "left" && at < (num(vars.i) ?? 0)) || (name === "right" && at < (num(vars.j) ?? 0)) ? "gone" : undefined),
      code: { javascript: `function sort(row) { //= start
  if (row.length < 2) return row;
  const middle = Math.floor(row.length / 2);
  const left = sort(row.slice(0, middle));
  const right = sort(row.slice(middle)); //= halves
  const out = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) {
      out.push(left[i]); //= left
      i += 1;
    } else {
      out.push(right[j]); //= right
      j += 1;
    }
  }
  return [...out, ...left.slice(i), ...right.slice(j)]; //= done
}`, python: `def sort(row): #= start
    if len(row) < 2:
        return row
    middle = len(row) // 2
    left = sort(row[:middle])
    right = sort(row[middle:]) #= halves
    out = []
    i = 0
    j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]) #= left
            i += 1
        else:
            out.append(right[j]) #= right
            j += 1
    return out + left[i:] + right[j:] #= done` },
      notes: { start: "{len(row)} to sort here.", halves: "Both halves are in order now. Join them.", left: "{left[i]} is next, from the left.", right: "{right[j]} is next, from the right.", done: "One side’s empty, so the rest just follows. This part’s in order." } }] },
  { id: "quick-sort", kind: "way", title: "Quick sort", idea: "Pick one. Smaller ones go before it, bigger ones after. Then do the same to each side.", reach: "You want it quick most of the time and have no room to spare.", time: "O(n log n), usually", means: "Usually quick. A bad pick every time makes it as slow as bubble sort.", room: "Nearly nothing", lesson: "quick-sort", problems: ["quick-sort"],
    acts: [{ id: "sort", title: "Sort", fields: [row], tall: "row", call: { javascript: "sort", python: "sort" }, mark: (name, at, vars) => (name !== "row" || num(vars.low) === undefined ? undefined : at < num(vars.low)! || at > num(vars.high)! ? "gone" : at === num(vars.high) ? "bad" : at < (num(vars.edge) ?? 0) ? "keep" : undefined),
      code: { javascript: `function sort(row) {
  const part = (low, high) => { //= part
    if (low >= high) return;
    const pivot = row[high]; //= pick
    let edge = low;
    for (let i = low; i < high; i += 1) {
      if (row[i] < pivot) { //= look
        ${swap("i", "edge").javascript} //= swap
        edge += 1;
      }
    }
    ${swap("edge", "high").javascript} //= home
    part(low, edge - 1);
    part(edge + 1, high);
  };
  part(0, row.length - 1);
  return row; //= done
}`, python: `def sort(row):
    def part(low, high): #= part
        if low >= high:
            return
        pivot = row[high] #= pick
        edge = low
        for i in range(low, high):
            if row[i] < pivot: #= look
                ${swap("i", "edge").python} #= swap
                edge += 1
        ${swap("edge", "high").python} #= home
        part(low, edge - 1)
        part(edge + 1, high)
    part(0, len(row) - 1)
    return row #= done` },
      notes: { part: "Sort from place {low} to place {high}.", pick: "Pick the last one, {pivot}. Everything’s compared with that.", look: { yes: "{row[i]} is smaller, so it goes on the left.", no: "{row[i]} isn’t smaller. Leave it." }, swap: "Put it with the other small ones.", home: "{pivot} goes between them, and it never has to move again.", done: "In order." } }] },
];
/** Jumbled the same way every time, so two people see the same thing. */
export const jumble = (size: number) => { const out = Array.from({ length: size }, (_, i) => i + 1); let seed = 7; for (let i = size - 1; i > 0; i -= 1) { seed = (seed * 1103515245 + 12345) % 2147483648; const j = seed % (i + 1); [out[i], out[j]] = [out[j], out[i]]; } return out; };
export const ordering: Job = {
  id: "sort", title: "Put them in order", ask: "They’re in any old order. Make it smallest first.", chapter: "sorting",
  presets: [{ title: "Jumbled up", values: { row: [5, 2, 8, 1, 9, 3] } }, { title: "Nearly in order", values: { row: [1, 2, 3, 5, 4, 6, 7] } }, { title: "Backwards", values: { row: [9, 7, 6, 4, 3, 1] } }, { title: "With repeats", values: { row: [4, 2, 4, 1, 2, 4] } }],
  more: (size) => ({ row: jumble(size) }), moreIs: "a longer jumbled row",
  entries,
};
