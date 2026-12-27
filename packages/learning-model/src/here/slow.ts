import { type Chain, type Tree } from "./linked";
import { numbers } from "./make";

/** For each problem: how to make the arguments for a small case from a number, and the slowest, plainest way to answer it. */
export type Slow = Record<string, { args: (seed: number) => unknown[]; answer: (...args: never[]) => unknown }>;
/** Every unbroken stretch of a list or some text, both ends included. */
export const stretches = <T>(list: ArrayLike<T> & { slice(a: number, b: number): unknown }) => { const out: { from: number; to: number }[] = []; for (let from = 0; from < list.length; from += 1) for (let to = from; to < list.length; to += 1) out.push({ from, to }); return out; };
export const sum = (list: readonly number[]) => list.reduce((all, one) => all + one, 0);
/** Starts and ends. */
export const spans = (seed: number) => { const starts = numbers(seed % 8, 0, 20, seed), long = numbers(seed % 8, 1, 6, seed + 1); return starts.map((from, i) => [from, from + long[i]]); };
/** A tree of any shape, with every value different until there are lots. */
export function sprout(seed: number, most = 9): Tree { let root: Tree = null; for (const pick of numbers(seed % most, 0, 1023, seed)) { const fresh: Tree = { value: (pick * 7) % 1024, left: null, right: null }; if (!root) { root = fresh; continue; } let here: NonNullable<Tree> = root, turn = pick; for (;;) { const side = turn % 2 ? "left" : "right"; turn >>= 1; if (!here[side]) { here[side] = fresh; break; } here = here[side]!; } } return root; }
/** Every one in a tree, each with everyone above it first. */
export const above = (node: Tree, over: number[] = []): number[][] => (node ? [[...over, node.value], ...above(node.left, [...over, node.value]), ...above(node.right, [...over, node.value])] : []);
export const flat = (first: Chain): number[] => (first ? [first.value, ...flat(first.next)] : []);
