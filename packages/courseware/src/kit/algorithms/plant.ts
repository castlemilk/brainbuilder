import type { Count, Mark, NetFrame, NetLink, NetNode } from "../types";

/** A tree with at most two branches, and pictures of it. Every value is different, so a value can stand for its place. */
export type Tree = { v: string | number; l?: Tree; r?: Tree };
export const t = (v: string | number, l?: Tree, r?: Tree): Tree => ({ v, ...(l && { l }), ...(r && { r }) });
export type Look = {
  mark?: (id: string) => Mark | undefined; note?: (id: string) => string | undefined; link?: (from: string, to: string) => Partial<NetLink> | undefined;
  pointers?: Record<string, string | number | undefined>; count?: Count; kept?: NetFrame["kept"];
  /** Every value that'll ever be in it, smallest place first, so things stay put from one picture to the next. */ among?: readonly (string | number)[]; levels?: number;
};
export const inside = (tree: Tree | undefined): (string | number)[] => (tree ? [...inside(tree.l), tree.v, ...inside(tree.r)] : []);
export const before = (tree: Tree | undefined): (string | number)[] => (tree ? [tree.v, ...before(tree.l), ...before(tree.r)] : []);
export const after = (tree: Tree | undefined): (string | number)[] => (tree ? [...after(tree.l), ...after(tree.r), tree.v] : []);
export function levels(tree: Tree | undefined): (string | number)[][] { const out: (string | number)[][] = []; let row = tree ? [tree] : []; while (row.length) { out.push(row.map((one) => one.v)); row = row.flatMap((one) => [one.l, one.r].filter((two): two is Tree => !!two)); } return out; }
export const tall = (tree: Tree | undefined): number => (tree ? 1 + Math.max(tall(tree.l), tall(tree.r)) : 0);
export const flipped = (tree: Tree | undefined): Tree | undefined => tree && t(tree.v, flipped(tree.r), flipped(tree.l));
/** The same tree with one more in it, where it belongs. Nothing changes if it was there already. */
export const plant = (tree: Tree | undefined, v: number): Tree => (!tree ? t(v) : v < Number(tree.v) ? t(tree.v, plant(tree.l, v), tree.r) : v > Number(tree.v) ? t(tree.v, tree.l, plant(tree.r, v)) : tree);
export const grown = (values: readonly number[]) => values.reduce<Tree | undefined>(plant, undefined);
export function way(tree: Tree | undefined, v: number) { const path: number[] = []; let here = tree; while (here) { path.push(Number(here.v)); if (here.v === v) break; here = v < Number(here.v) ? here.l : here.r; } return path; }
/** The right branch comes up, and what was on its left goes across. */
export const turnLeft = (tree: Tree): Tree => (tree.r ? t(tree.r.v, t(tree.v, tree.l, tree.r.l), tree.r.r) : tree);

export function drawn(tree: Tree | undefined, { mark, note, link, pointers = {}, count, kept, among = inside(tree), levels: deep = tall(tree) }: Look = {}): NetFrame {
  const nodes: NetNode[] = [], links: NetLink[] = [], last = among.length - 1;
  const put = (one: Tree, depth: number) => {
    const id = String(one.v), said = note?.(id), at = among.findIndex((value) => String(value) === id);
    nodes.push({ id, text: id, x: last > 0 ? 7 + (86 * at) / last : 50, y: deep > 1 ? 12 + (74 * depth) / (deep - 1) : 40, mark: mark?.(id) ?? "plain", ...(said !== undefined && { note: said }) });
    for (const next of [one.l, one.r]) if (next) { links.push({ from: id, to: String(next.v), ...link?.(id, String(next.v)) }); put(next, depth + 1); }
  };
  if (tree) put(tree, 0);
  return { nodes, links, pointers: Object.entries(pointers).flatMap(([label, at]) => (at === undefined ? [] : [{ label, at: String(at) }])), ...(count && { count }), ...(kept && { kept }) };
}
export const list = (label: string, items: readonly (string | number)[]) => ({ label, items: items.map(String) });

/* ---------- Red and black ---------- */
type Red = { key: number; red: boolean; l: Red | null; r: Red | null };
export type Repair = "lands" | "turn left" | "turn right" | "split" | "done";
const isRed = (one: Red | null) => !!one?.red;
const plainly = (one: Red | null): Tree | undefined => (one ? t(one.key, plainly(one.l), plainly(one.r)) : undefined);
const redOnes = (one: Red | null): number[] => (one ? [...(one.red ? [one.key] : []), ...redOnes(one.l), ...redOnes(one.r)] : []);
/** Adds each key in turn, and keeps every shape the tree goes through on the way. */
export function redBlack(keys: readonly number[]) {
  let root: Red | null = null;
  const shapes: { adding: number; what: Repair; at?: number; tree: Tree; red: number[] }[] = [];
  for (const key of keys) {
    const snap = (what: Repair, at?: number) => shapes.push({ adding: key, what, at, tree: plainly(root)!, red: redOnes(root).filter((one) => one !== root!.key) });
    const add = (one: Red | null, hang: (next: Red) => void): Red => {
      if (!one) { const fresh = { key, red: true, l: null, r: null }; hang(fresh); snap("lands"); return fresh; }
      if (key < one.key) one.l = add(one.l, (next) => { one!.l = next; }); else if (key > one.key) one.r = add(one.r, (next) => { one!.r = next; });
      if (isRed(one.r) && !isRed(one.l)) { const was = one, up = one.r!; was.r = up.l; up.l = was; up.red = was.red; was.red = true; one = up; hang(one); snap("turn left", was.key); }
      if (isRed(one.l) && isRed(one.l!.l)) { const was = one, up = one.l!; was.l = up.r; up.r = was; up.red = was.red; was.red = true; one = up; hang(one); snap("turn right", was.key); }
      if (isRed(one.l) && isRed(one.r)) { one.red = !one.red; one.l!.red = false; one.r!.red = false; hang(one); snap("split", one.key); }
      return one;
    };
    root = add(root, (next) => { root = next; }); root.red = false; snap("done");
  }
  return shapes;
}

/* ---------- Heaps ---------- */
export type Item = { id: string; n: number };
export const items = (values: readonly number[]): Item[] => values.map((n, i) => ({ id: `h${i}`, n }));
const up = (i: number) => Math.floor((i - 1) / 2);
const traded = (heap: readonly Item[], a: number, b: number) => { const next = [...heap]; [next[a], next[b]] = [next[b], next[a]]; return next; };
/** Every state while a new one works its way up. */
export function rise(heap: readonly Item[], item: Item) { let now = [...heap, item], at = heap.length; const steps = [{ heap: now, at }]; while (at > 0 && now[at].n < now[up(at)].n) { now = traded(now, at, up(at)); at = up(at); steps.push({ heap: now, at }); } return steps; }
/** Every state after the last one's been put on top and works its way down. */
export function sink(heap: readonly Item[]) { let now = [...heap], at = 0; const steps = [{ heap: now, at }]; for (;;) { const least = [2 * at + 1, 2 * at + 2].filter((i) => i < now.length).reduce((best, i) => (now[i].n < now[best].n ? i : best), at); if (least === at) return steps; now = traded(now, at, least); at = least; steps.push({ heap: now, at }); } }
export const takeTop = (heap: readonly Item[]) => sink(heap.length > 1 ? [heap.at(-1)!, ...heap.slice(1, -1)] : []);
export const push = (heap: readonly Item[], item: Item) => rise(heap, item).at(-1)!.heap;
export const pop = (heap: readonly Item[]) => takeTop(heap).at(-1)!.heap;
export const heaped = (values: readonly number[]) => items(values).reduce<Item[]>((heap, item) => push(heap, item), []);
export function heapDrawn(heap: readonly Item[], { mark, count, kept, deep }: { mark?: (i: number, item: Item) => Mark | undefined; count?: Count; kept?: NetFrame["kept"]; deep?: number } = {}): NetFrame {
  const rows = deep ?? Math.floor(Math.log2(Math.max(1, heap.length))) + 1;
  return {
    nodes: heap.map((item, i) => { const depth = Math.floor(Math.log2(i + 1)), place = i + 1 - 2 ** depth; return { id: item.id, text: String(item.n), x: ((place + 0.5) / 2 ** depth) * 100, y: rows > 1 ? 12 + (74 * depth) / (rows - 1) : 40, mark: mark?.(i, item) ?? "plain" }; }),
    links: heap.slice(1).map((item, i) => ({ from: heap[up(i + 1)].id, to: item.id })), ...(count && { count }), ...(kept && { kept }),
  };
}

/* ---------- Letters ---------- */
export type Twig = { path: string; word: boolean; next: Twig[] };
export function twigs(words: readonly string[]): Twig {
  const root: Twig = { path: "", word: false, next: [] };
  for (const word of words) { let here = root; for (let i = 1; i <= word.length; i += 1) { let next = here.next.find((one) => one.path === word.slice(0, i)); if (!next) { next = { path: word.slice(0, i), word: false, next: [] }; here.next.push(next); here.next.sort((a, b) => (a.path < b.path ? -1 : 1)); } here = next; } here.word = true; }
  return root;
}
export const reach = (root: Twig, path: string): Twig | undefined => (root.path === path ? root : root.next.map((one) => (path.startsWith(one.path) ? reach(one, path) : undefined)).find(Boolean));
export const wordsUnder = (twig: Twig | undefined): string[] => (twig ? [...(twig.word ? [twig.path] : []), ...twig.next.flatMap(wordsUnder)] : []);
export function twigsDrawn(root: Twig, { mark, kept, count, deep }: { mark?: (twig: Twig) => Mark | undefined; kept?: NetFrame["kept"]; count?: Count; deep?: number } = {}): NetFrame {
  const depthOf = (one: Twig): number => 1 + Math.max(0, ...one.next.map(depthOf)), rows = deep ?? depthOf(root), nodes: NetNode[] = [], links: NetLink[] = [];
  const ends = (one: Twig): number => one.next.length ? one.next.reduce((sum, next) => sum + ends(next), 0) : 1, all = ends(root); let used = 0;
  const put = (one: Twig): number => { const y = 12 + (74 * one.path.length) / (rows - 1); const xs = one.next.map((next) => { links.push({ from: `/${one.path}`, to: `/${next.path}` }); return put(next); }); const x = xs.length ? (xs[0] + xs.at(-1)!) / 2 : ((used++ + 0.5) / all) * 100; nodes.push({ id: `/${one.path}`, text: one.path.at(-1) ?? "start", x, y, mark: mark?.(one) ?? "plain", ...(one.word && { note: one.path }) }); return x; };
  put(root); return { nodes, links, ...(kept && { kept }), ...(count && { count }) };
}
