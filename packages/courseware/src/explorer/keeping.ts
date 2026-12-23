import type { Act, Entry, Field, Job, Values } from "./types";

const row: Field = { kind: "numbers", id: "row", label: "In a row", most: 9, least: 1 }, place: Field = { kind: "number", id: "place", label: "Place", min: 0, max: 8 }, value: Field = { kind: "number", id: "value", label: "New number", min: 0, max: 99 };
const inside = (values: Values, extra = 0) => { const numbers = values.row as readonly number[]; return Math.min(values.place as number, numbers.length - 1 + extra); };
const chained = (numbers: readonly number[]) => [...numbers].reverse().reduce<object | null>((next, value) => ({ value, next }), null);

const array: readonly Act[] = [
  { id: "put", title: "Put one in", fields: [row, place, value], args: (values) => [values.row, inside(values, 1), values.value], call: { javascript: "putIn", python: "put_in" },
    code: { javascript: `function putIn(row, place, value) { //= start
  row.push(null); //= room
  for (let i = row.length - 1; i > place; i -= 1) {
    row[i] = row[i - 1]; //= shift
  }
  row[place] = value; //= put
  return row;
}`, python: `def put_in(row, place, value): #= start
    row.append(None) #= room
    for i in range(len(row) - 1, place, -1):
        row[i] = row[i - 1] #= shift
    row[place] = value #= put
    return row` },
    notes: { start: "{value} wants to go in at place {place}. Somebody’s already there.", room: "Make room at the end first.", shift: "{row[i]} moves along to place {i}.", put: "Now place {place} is free, so {value} goes in." } },
  { id: "take", title: "Take one out", fields: [row, place], args: (values) => [values.row, inside(values)], call: { javascript: "takeOut", python: "take_out" },
    code: { javascript: `function takeOut(row, place) { //= start
  for (let i = place; i < row.length - 1; i += 1) {
    row[i] = row[i + 1]; //= shift
  }
  row.pop(); //= end
  return row;
}`, python: `def take_out(row, place): #= start
    for i in range(place, len(row) - 1):
        row[i] = row[i + 1] #= shift
    row.pop() #= end
    return row` },
    notes: { start: "{row[place]} has to go, and a row can’t have a gap in it.", shift: "{row[i]} moves up to place {i}.", end: "There’s one left over at the end, so drop it." } },
  { id: "read", title: "Read one", fields: [row, place], args: (values) => [values.row, inside(values)], call: { javascript: "read", python: "read" },
    code: { javascript: `function read(row, place) { //= start
  const found = row[place]; //= found
  return found;
}`, python: `def read(row, place): #= start
    found = row[place] #= found
    return found` },
    notes: { start: "You want what’s in place {place}.", found: "Straight there: {found}. It’s one look, however long the row is." } },
];
const chain: readonly Act[] = [
  { id: "put", title: "Put one in", fields: [row, place, value], args: (values) => [chained(values.row as readonly number[]), inside(values, 1), values.value], call: { javascript: "putIn", python: "put_in" }, hide: ["place", "value"],
    code: { javascript: `function putIn(first, place, value) { //= start
  if (place === 0) { //= front
    return { value: value, next: first }; //= first
  }
  let before = first;
  for (let i = 0; i < place - 1; i += 1) {
    before = before.next; //= walk
  }
  const fresh = { value: value, next: before.next }; //= fresh
  before.next = fresh; //= join
  return first;
}`, python: `def put_in(first, place, value): #= start
    if place == 0: #= front
        return {"value": value, "next": first} #= first
    before = first
    for i in range(place - 1):
        before = before["next"] #= walk
    fresh = {"value": value, "next": before["next"]} #= fresh
    before["next"] = fresh #= join
    return first` },
    notes: { start: "{value} wants to be number {place} along. There’s no going straight there, only following links.", front: { yes: "At the very front. That’s the easy one." }, first: "The new one points at the old first, and that’s all. Nobody moved.", walk: "Follow the link.", fresh: "Here’s {value}. It points at whoever comes next, **before** anything else changes.", join: "Turn one link, and it’s in. Nobody had to move." } },
  { id: "take", title: "Take one out", fields: [row, place], args: (values) => [chained(values.row as readonly number[]), inside(values)], call: { javascript: "takeOut", python: "take_out" }, hide: ["place"],
    code: { javascript: `function takeOut(first, place) { //= start
  if (place === 0) {
    return first.next; //= front
  }
  let before = first;
  for (let i = 0; i < place - 1; i += 1) {
    before = before.next; //= walk
  }
  before.next = before.next.next; //= skip
  return first;
}`, python: `def take_out(first, place): #= start
    if place == 0:
        return first["next"] #= front
    before = first
    for i in range(place - 1):
        before = before["next"] #= walk
    before["next"] = before["next"]["next"] #= skip
    return first` },
    notes: { start: "Number {place} along has to go. You need to be standing on the one **before** it.", front: "It’s the first, so just start from the second.", walk: "Follow the link.", skip: "Point past it. Nothing leads there any more, so it’s gone." } },
  { id: "read", title: "Read one", fields: [row, place], args: (values) => [chained(values.row as readonly number[]), inside(values)], call: { javascript: "read", python: "read" }, hide: ["place"],
    code: { javascript: `function read(first, place) { //= start
  let node = first;
  for (let i = 0; i < place; i += 1) {
    node = node.next; //= walk
  }
  return node.value; //= found
}`, python: `def read(first, place): #= start
    node = first
    for i in range(place):
        node = node["next"] #= walk
    return node["value"] #= found` },
    notes: { start: "You want number {place} along. All you have is the first one.", walk: "Not there yet. Follow the link.", found: "Here it is. Every one before it had to be visited on the way." } },
];
const entries: readonly Entry[] = [
  { id: "array", kind: "thing", title: "Array", idea: "Everything in a row, side by side, and every place has a number.", reach: "You often ask for “number 5”, or walk the whole thing from end to end.", time: "O(1) to read, O(n) to put one in", means: "Reading is one look. Putting one in near the front moves everybody behind it.", room: "Just the things themselves", lesson: "array-indexing", problems: ["rotate-array", "deduplicate-run"], acts: array },
  { id: "linked-list", kind: "thing", title: "Linked list", idea: "Each one knows who’s next, and that’s all it knows.", reach: "Things come and go in the middle, and you’re already standing next to them.", time: "O(n) to reach, O(1) to change", means: "Getting there means following links. Once you’re there, it’s one link to turn.", room: "A link for everything", lesson: "linked-list-pointers", problems: ["reverse-links", "middle-link"], acts: chain },
];
export const keeping: Job = {
  id: "keep", title: "Keep things in order", ask: "You’ve got a few things that go in order. How do you keep them, so it’s easy to change your mind?", chapter: "arrays",
  presets: [{ title: "Near the front", values: { row: [3, 8, 12, 5, 9, 1], place: 1, value: 7 } }, { title: "At the end", values: { row: [3, 8, 12, 5, 9, 1], place: 5, value: 7 } }, { title: "The very front", values: { row: [3, 8, 12, 5, 9, 1], place: 0, value: 7 } }],
  more: (size) => ({ row: Array.from({ length: size }, (_, i) => i), place: 1, value: 7 }), moreIs: "a longer row, near the front",
  entries,
};
