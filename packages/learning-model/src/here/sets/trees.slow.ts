import type { Tree } from "../linked";
import { numbers } from "../make";
import { above, sprout, type Slow } from "../slow";

type Piece = NonNullable<Tree>;
/** Any shape, with the values given one after another. */
function dressed(shape: Tree, values: readonly number[]): Tree { let at = 0; const copy = (node: Tree): Tree => node && { value: values[at++], left: copy(node.left), right: copy(node.right) }; return copy(shape); }
/** Any shape, with values from a range. They can repeat. */
const shaped = (seed: number, from: number, to: number, most = 9) => dressed(sprout(seed, most), numbers(most, from, to, seed + 3));
/** Any shape with at least one in it, and every value different. */
const distinct = (seed: number) => dressed(sprout(1 + (seed % 8) + 9 * seed), numbers(9, 0, 6, seed).map((extra, i) => i * 7 + extra).sort((a, b) => ((a * 13 + seed) % 11) - ((b * 13 + seed) % 11) || a - b));
/** Everybody, parents first. */
const all = (node: Tree): Piece[] => (node ? [node, ...all(node.left), ...all(node.right)] : []);
/** The values in the order left, me, right. */
const across = (node: Tree): number[] => (node ? [...across(node.left), node.value, ...across(node.right)] : []);
const deepest = (node: Tree) => Math.max(0, ...above(node).map((one) => one.length));
/** Every list of turns up to so many long, with left before right at each one. */
const turns = (most: number): string[] => (most ? ["", ...["l", "r"].flatMap((first) => turns(most - 1).map((rest) => first + rest))] : [""]);
/** The values on the way, if following the turns gets you to somebody. */
function follow(root: Tree, way: string): { values: number[]; end: Piece } | undefined { const values: number[] = []; let here = root; for (const turn of `${way}.`) { if (!here) return undefined; values.push(here.value); if (turn === ".") return { values, end: here }; here = turn === "l" ? here.left : here.right; } return undefined; }
const flipped = (node: Tree): Tree => node && { value: node.value, left: flipped(node.right), right: flipped(node.left) };
/** Everybody one link away. */
const beside = (root: Tree, one: Piece): Piece[] => all(root).filter((other) => [one.left, one.right].includes(other) || [other.left, other.right].includes(one));
/** Folders of any shape with these papers in them, left to right. */
function foldered(papers: readonly number[], seed: number): Tree { const picks = numbers(40, 0, 99, seed); let at = 0; const file = (some: readonly number[]): Tree => { const pick = picks[at++]; if (!some.length) return null; if (pick % 5 === 0) return pick % 2 ? { value: pick % 3, left: file(some), right: null } : { value: pick % 3, left: null, right: file(some) }; if (some.length === 1) return { value: some[0], left: null, right: null }; const cut = 1 + (pick % (some.length - 1)); return { value: pick % 3, left: file(some.slice(0, cut)), right: file(some.slice(cut)) }; }; return file(papers); }
/** A hanging sum of any shape. */
function hanging(seed: number): Tree { const picks = numbers(60, 0, 999, seed); let at = 0; const grow = (deep: number): Tree => { const pick = picks[at++]; return deep && pick % 3 ? { value: -1 - (picks[at++] % 4), left: grow(deep - 1), right: grow(deep - 1) } : { value: (pick % 13) - 6, left: null, right: null }; }; return grow(seed % 5); }
const spelled = (node: Piece): string => (node.left ? (node.value === -4 ? `Math.max(${spelled(node.left)}, ${spelled(node.right!)})` : `(${spelled(node.left)} ${{ [-1]: "+", [-2]: "-", [-3]: "*" }[node.value]} ${spelled(node.right!)})`) : `(${node.value})`);

export const plainly: Slow = {
  "marble-scores": { args: (seed) => [shaped(seed, -5, 9)], answer: (root: Tree) => turns(8).map((way) => follow(root, way)).filter((one) => one && !one.end.left && !one.end.right).map((one) => one!.values.reduce((a, b) => a + b, 0)) },
  "tunnels-to-all": { args: (seed) => [shaped(seed, -5, 9)], answer: (root: Tree) => above(root).map((one) => one.length - 1).reduce((a, b) => a + b, 0) },
  "hanging-sum": { args: (seed) => [hanging(seed)], answer: (root: Piece) => new Function(`return ${spelled(root)}`)() },
  "next-on-tour": { args: (seed) => { const root = distinct(seed), rooms = across(root); return [root, rooms[(seed >> 3) % rooms.length]]; }, answer: (root: Tree, room: number) => { const tour = across(root); return tour[tour.indexOf(room) + 1] ?? -1; } },
  "level-mobile": { args: (seed) => [shaped(seed, 0, 9, 7)], answer: (root: Tree) => all(root).every((one) => Math.abs(deepest(one.left) - deepest(one.right)) < 2) },
  "add-charts": { args: (seed) => [shaped(seed, -5, 9), shaped(seed * 31 + 4, -5, 9)], answer: (first: Tree, second: Tree) => { const build = (way: string): Tree => { const both = [follow(first, way), follow(second, way)].filter(Boolean).map((one) => one!.end.value); return both.length ? { value: both.reduce((a, b) => a + b), left: build(`${way}l`), right: build(`${way}r`) } : null; }; return build(""); } },
  "folds-in-half": { args: (seed) => { const half = shaped(seed, 0, 2, 5), folded: Tree = { value: 1, left: half, right: flipped(half) }, picks = all(folded), one = picks[seed % picks.length]; if (seed % 3 === 1) one.value += 1; if (seed % 3 === 2) [one.left, one.right] = [one.right, one.left]; return [seed % 7 ? folded : half]; }, answer: (root: Tree) => turns(6).every((way) => follow(root, way)?.end.value === follow(root, [...way].map((turn) => (turn === "l" ? "r" : "l")).join(""))?.end.value) },
  "one-snip": { args: (seed) => [shaped(seed, 1, 5)], answer: (root: Tree) => { const weight = (some: readonly Piece[]) => some.reduce((total, one) => total + one.value, 0), everyone = all(root); for (const top of everyone.slice(1)) { const falls = all(top), stays = everyone.filter((one) => !falls.includes(one)); if (weight(falls) === weight(stays)) return weight(falls); } return 0; } },
  "best-cave-walk": { args: (seed) => [shaped(seed + (seed % 9 ? 0 : 1), -9, 9)], answer: (root: Tree) => { let best = -Infinity; const walk = (here: Piece, been: readonly Piece[], total: number) => { best = Math.max(best, total); for (const next of beside(root, here)) if (!been.includes(next)) walk(next, [...been, next], total + next.value); }; for (const start of all(root)) walk(start, [start], start.value); return best; } },
  "news-on-day": { args: (seed) => { const root = distinct(seed), people = across(root); return [root, people[(seed >> 3) % people.length], (seed >> 2) % 5]; }, answer: (root: Tree, start: number, day: number) => { const ways = above(root), way = (who: number) => ways.find((one) => one.at(-1) === who)!; return across(root).filter((who) => { const a = way(who), b = way(start), same = a.filter((one) => b.includes(one)).length; return a.length + b.length - 2 * same === day; }).sort((a, b) => a - b); } },
  "no-notes-walk": { args: (seed) => [shaped(seed, -5, 9)], answer: (root: Tree) => across(root) },
  "one-long-line": { args: (seed) => [shaped(seed, -5, 9)], answer: (root: Tree) => across(root).reduceRight<Tree>((right, value) => ({ value, left: null, right }), null) },
  "hands-along-rows": { args: (seed) => [shaped(seed, -5, 9)], answer: (root: Tree) => { const rows: number[][] = []; for (const one of above(root)) (rows[one.length - 1] ??= []).push(one.at(-1)!); return rows.reduceRight<Tree>((below, row) => row.reduceRight<Tree>((right, value, i) => ({ value, left: i ? null : below, right }), null), null); } },
  "card-for-each-boss": { args: (seed) => [shaped(seed, -5, 9)], answer: (root: Tree) => all(root).flatMap((boss) => above(boss).map((one) => one.length - 1)).reduce((a, b) => a + b, 0) },
  "same-papers": { args: (seed) => { const papers = numbers(seed % 6, 0, 2, seed), others = seed % 5 === 1 ? papers.slice(1) : seed % 5 === 2 ? [...papers].reverse() : papers; return [foldered(papers, seed), foldered(others, seed + 50)]; }, answer: (first: Tree, second: Tree) => { const papers = (root: Tree) => all(root).filter((one) => !one.left && !one.right).map((one) => one.value).join(); return !first === !second && papers(first) === papers(second); } },
};
