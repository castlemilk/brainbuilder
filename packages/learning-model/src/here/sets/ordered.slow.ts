import type { Tree } from "../linked";
import { letters, numbers } from "../make";
import { above, stretches, sum, type Slow } from "../slow";

/** A search tree from the first number, the smaller ones and the bigger ones. */
const split = (values: readonly number[]): Tree => (values.length ? { value: values[0], left: split(values.filter((one) => one < values[0])), right: split(values.filter((one) => one > values[0])) } : null);
const inOrder = (node: Tree): number[] => (node ? [...inOrder(node.left), node.value, ...inOrder(node.right)] : []);
const parentFirst = (node: Tree): number[] => (node ? [node.value, ...parentFirst(node.left), ...parentFirst(node.right)] : []);
const some = (count: number, seed: number) => [...new Set(numbers(count, -9, 20, seed))];
/** Puts one number in, starting from the top. */
const put = (node: Tree, value: number): Tree => (!node ? { value, left: null, right: null } : value < node.value ? { ...node, left: put(node.left, value) } : { ...node, right: put(node.right, value) });
const relabel = (node: Tree, to: (value: number) => number): Tree => node && { value: to(node.value), left: relabel(node.left, to), right: relabel(node.right, to) };
const shuffle = <T>(list: T[], seed: number) => { numbers(list.length, 0, 1000, seed).forEach((pick, i) => { const j = pick % (i + 1); [list[i], list[j]] = [list[j], list[i]]; }); return list; };
/** These numbers in a tree of any shape, in no order. */
const anyShape = (values: readonly number[], seed: number): Tree => { if (!values.length) return null; const cut = 1 + (seed % values.length); return { value: values[0], left: anyShape(values.slice(1, cut), seed * 3 + 1), right: anyShape(values.slice(cut), seed * 5 + 2) }; };
/** Different short words. */
const list = (count: number, longest: number, among: string, seed: number) => [...new Set(numbers(count, 1, longest, seed).map((long, i) => letters(long, among, seed * 13 + i)))];

export const plainly: Slow = {
  "leaving-the-club": {
    args: (seed) => [split(some(seed % 11, seed)), (seed % 30) - 9],
    answer: (root: Tree, leaving: number) => {
      const without = (node: Tree): Tree => {
        if (!node) return null;
        if (node.value !== leaving) return { value: node.value, left: without(node.left), right: without(node.right) };
        if (!node.left || !node.right) return node.left ?? node.right;
        // The one that takes over was written down somewhere. Write it first and leave out both.
        const next = Math.min(...inOrder(node.right));
        return { value: next, left: node.left, right: split(parentFirst(node.right).filter((one) => one !== next)) };
      };
      return without(root);
    },
  },
  "short-price-tree": { args: (seed) => [some(seed % 14, seed).sort((a, b) => a - b)], answer: (prices: number[]) => { const grow = (list: number[]): Tree => { if (!list.length) return null; const middle = list.find((one) => { const before = list.filter((other) => other < one).length, after = list.length - 1 - before; return after === before || after === before + 1; })!; return { value: middle, left: grow(list.filter((one) => one < middle)), right: grow(list.filter((one) => one > middle)) }; }; return grow(prices); } },
  "quiz-third-place": { args: (seed) => { const values = some(1 + (seed % 11), seed); return [split(values), 1 + (seed % values.length)]; }, answer: (root: Tree, place: number) => inOrder(root).reverse()[place - 1] },
  "tree-from-its-list": { args: (seed) => [parentFirst(split(some(seed % 12, seed)))], answer: (values: number[]) => split(values) },
  "grow-the-same-tree": { args: (seed) => { const first = some(seed % 8, seed); if (seed % 3 === 0) return [first, some(seed % 8, seed + 1)]; const second = [...first]; if (seed % 3 === 1) shuffle(second, seed); else for (let i = 1; i < second.length; i += 1) if ((second[i] < first[0]) !== (second[i - 1] < first[0]) && i > 1) [second[i - 1], second[i]] = [second[i], second[i - 1]]; return [first, second]; }, answer: (first: number[], second: number[]) => JSON.stringify(first.reduce(put, null as Tree)) === JSON.stringify(second.reduce(put, null as Tree)) },
  "pass-on-the-way-down": { args: (seed) => { const values = some(5 + (seed % 9), seed), three = shuffle([...values], seed * 3); return [split(values), three[0], three[1], three[2]]; }, answer: (root: Tree, oneEnd: number, middle: number, otherEnd: number) => above(root).some((way) => { const at = way.indexOf(middle), one = way.indexOf(oneEnd), other = way.indexOf(otherEnd); return at >= 0 && one >= 0 && other >= 0 && Math.min(one, other) < at && at < Math.max(one, other); }) },
  "swapped-badges": { args: (seed) => { const values = some(3 + (seed % 9), seed), [a, b] = shuffle([...values], seed * 3); return [relabel(split(values), (value) => (value === a ? b : value === b ? a : value))]; }, answer: (root: Tree) => { const wrong = inOrder(root), right = [...wrong].sort((a, b) => a - b); return relabel(root, (value) => right[wrong.indexOf(value)]); } },
  "best-tidy-part": { args: (seed) => { const values = some(1 + (seed % 10), seed), kind = seed % 3; if (kind === 0) return [anyShape(numbers(1 + (seed % 8), -3, 3, seed), seed)]; return [relabel(split(values), (value) => (kind === 1 && value === values[seed % values.length] ? (seed % 29) - 9 : value))]; }, answer: (root: Tree) => { const parts = (node: Tree): Tree[] => (node ? [node, ...parts(node.left), ...parts(node.right)] : []); return Math.max(...parts(root).map(inOrder).filter((list) => list.every((one, i) => i === 0 || one > list[i - 1])).map(sum)); } },
  "smaller-tickets-behind": { args: (seed) => [numbers(seed % 12, -4, 6, seed)], answer: (tickets: number[]) => tickets.map((one, i) => tickets.slice(i + 1).filter((other) => other < one).length) },
  "what-the-parrot-said": { args: (seed) => [letters(seed % 11, "abc", seed), Array.from({ length: seed % 6 }, (_, i) => letters(1 + ((seed + i) % 4), "abc", seed * 7 + i))], answer: (squawk: string, bits: string[]) => { const inside = new Set(stretches(squawk).map(({ from, to }) => squawk.slice(from, to + 1))); return bits.map((bit) => inside.has(bit)); } },
  "words-hiding-in-a-line": { args: (seed) => [letters(seed % 12, "abc", seed), list(seed % 9, 4, "abc", seed)], answer: (line: string, words: string[]) => { const inside = new Set(stretches(line).map(({ from, to }) => line.slice(from, to + 1))); return words.filter((word) => inside.has(word)); } },
  "most-shared-start": { args: (seed) => { const names = list(seed % 8, 5, "ab", seed); return [seed % 2 ? names : [...names, ...names.slice(0, 2)]]; }, answer: (names: string[]) => { const starts = [...new Set(names.flatMap((name) => [...name].map((_, i) => name.slice(0, i + 1))))], shared = (start: string) => names.filter((name) => name.slice(0, start.length) === start).length; return starts.sort((a, b) => shared(b) - shared(a) || b.length - a.length || (a < b ? -1 : 1))[0] ?? ""; } },
  "short-peg-labels": { args: (seed) => { const names = list(seed % 9, 5, "abc", seed); return [names.filter((name) => !names.some((other) => other !== name && other.startsWith(name)))]; }, answer: (names: string[]) => names.map((name) => [...name].map((_, i) => name.slice(0, i + 1)).find((start) => names.filter((other) => other.startsWith(start)).length === 1)) },
  "words-made-of-words": { args: (seed) => [list(seed % 10, 6, "ab", seed)], answer: (words: string[]) => { const ways = (text: string): number[] => (text ? words.filter((word) => text.startsWith(word)).flatMap((word) => ways(text.slice(word.length)).map((used) => used + 1)) : [0]); return words.filter((word) => ways(word).some((used) => used > 1)); } },
  "repair-desk": { args: (seed) => [numbers(seed % 9, 0, 9, seed), numbers(seed % 13, 0, 29, seed + 1).map((pick) => (pick % 3 === 0 ? ["add", Math.floor(pick / 3)] : [pick % 3 === 1 ? "look" : "take"]))], answer: (jobs: number[], calls: [string, number?][]) => { const waiting = [...jobs], out: number[] = []; for (const [name, job] of calls) { if (name === "add") { waiting.push(job!); continue; } waiting.sort((a, b) => a - b); out.push(waiting[0] ?? -1); if (name === "take") waiting.shift(); } return out; } },
  "nearly-in-order": { args: (seed) => { const places = seed % 5, late = numbers(seed % 12, 0, places, seed + 2), right = numbers(seed % 12, -9, 9, seed).sort((a, b) => a - b); return [right.map((time, i) => [i + late[i], time]).sort((a, b) => a[0] - b[0]).map(([, time]) => time), places]; }, answer: (times: number[]) => [...times].sort((a, b) => a - b) },
};
