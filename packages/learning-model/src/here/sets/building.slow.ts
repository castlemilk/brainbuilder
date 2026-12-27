import { numbers } from "../make";
import { sum, type Slow } from "../slow";

/** Every way to pick some of a list, or none of it, keeping them in order. */
const picks = <T>(list: readonly T[]): T[][] => list.reduce<T[][]>((all, one) => [...all, ...all.map((some) => [...some, one])], [[]]);

export const plainly: Slow = {
  "exact-money": { args: (seed) => [[...new Set(numbers(seed % 5, 1, 7, seed))], seed % 17], answer: (coins: number[], price: number) => { const ways = (at: number, left: number): number => { if (at === coins.length) return left === 0 ? 1 : 0; let all = 0; for (let paid = 0; paid <= left; paid += coins[at]) all += ways(at + 1, left - paid); return all; }; return ways(0, price); } },
  "heavier-each-time": {
    args: (seed) => [numbers(seed % 9, 1, 8, seed)],
    answer: (weights: number[]) => {
      const total = (places: number[]) => sum(places.map((at) => weights[at]));
      const sooner = (a: number[], b: number[]) => { for (let back = 1; back <= Math.min(a.length, b.length); back += 1) if (a.at(-back) !== b.at(-back)) return a.at(-back)! < b.at(-back)!; return false; };
      const rising = picks(weights.map((_, at) => at)).filter((places) => places.every((at, i) => i === 0 || weights[places[i - 1]] < weights[at]));
      return rising.reduce((best, one) => (total(one) > total(best) || (total(one) === total(best) && sooner(one, best)) ? one : best), []).map((at) => weights[at]);
    },
  },
  "rain-on-the-wall": { args: (seed) => [numbers(seed % 10, 0, 6, seed)], answer: (heights: number[]) => sum(heights.map((height, i) => Math.min(Math.max(...heights.slice(0, i + 1)), Math.max(...heights.slice(i))) - height)) },
  "crate-tower": { args: (seed) => { const sizes = numbers(3 * (seed % 8), 1, 6, seed); return [Array.from({ length: seed % 8 }, (_, i) => sizes.slice(3 * i, 3 * i + 3))]; }, answer: (crates: number[][]) => Math.max(...picks([...crates].sort((a, b) => a[2] - b[2])).filter((tower) => tower.every((crate, i) => i === 0 || crate.every((size, way) => tower[i - 1][way] < size))).map((tower) => sum(tower.map((crate) => crate[2])))) },
  "lost-spaces": { args: (seed) => [numbers(1 + (seed % 9), 0, 2, seed).join(""), [...new Set(Array.from({ length: seed % 7 }, (_, i) => numbers(1 + ((seed + i) % 4), 0, 2, seed + 11 * i + 3).join("")))]], answer: (digits: string, known: string[]) => { let best = -1; for (let cuts = 0; cuts < 2 ** (digits.length - 1); cuts += 1) { const pieces = [...digits].map((one, i) => (i && (cuts >> (i - 1)) % 2 ? ` ${one}` : one)).join("").split(" "); if (pieces.every((one) => known.includes(one)) && (best < 0 || pieces.length - 1 < best)) best = pieces.length - 1; } return best; } },
  "best-patch": { args: (seed) => { const rows = 1 + (seed % 5), cols = 1 + ((seed >> 1) % 6), all = numbers(rows * cols, -9, 9, seed); return [Array.from({ length: rows }, (_, row) => all.slice(row * cols, (row + 1) * cols)), 1 + (seed % Math.min(rows, cols))]; }, answer: (field: number[][], size: number) => { let best = -Infinity; for (let row = 0; row + size <= field.length; row += 1) for (let col = 0; col + size <= field[0].length; col += 1) best = Math.max(best, sum(field.slice(row, row + size).flatMap((one) => one.slice(col, col + size)))); return best; } },
  "two-zip-wires": { args: (seed) => [numbers(seed % 9, 0, 12, seed)], answer: (heights: number[]) => { const four = picks(heights).filter((one) => one.length === 4); return four.length ? Math.max(...four.map(([a, b, c, d]) => a - b + c - d)) : 0; } },
  "coloured-dice": { args: (seed) => [1 + (seed % 4), 1 + (seed % 5), seed % 19], answer: (dice: number, sides: number, total: number) => { let rolls: number[][] = [[]]; for (let i = 0; i < dice; i += 1) rolls = rolls.flatMap((roll) => Array.from({ length: sides }, (_, side) => [...roll, side + 1])); return rolls.filter((roll) => sum(roll) === total).length; } },
  "fudge-cuts": {
    args: (seed) => [numbers(1 + (seed % 5), 0, 9, seed), seed % 10],
    answer: (prices: number[], length: number) => {
      const ways = (left: number, least: number): number[][] => (left === 0 ? [[]] : prices.flatMap((_, i) => (i + 1 >= least && i + 1 <= left ? ways(left - i - 1, i + 1).map((rest) => [i + 1, ...rest]) : [])));
      const makes = (cuts: number[]) => sum(cuts.map((one) => prices[one - 1]));
      // They come out with the smallest first lengths first, so the first of the best is the one that's wanted.
      return ways(length, 1).reduce((best, one) => (makes(one) > makes(best) ? one : best));
    },
  },
  "coffee-round-trips": { args: (seed) => [numbers(seed % 9, 0, 9, seed), seed % 4], answer: (prices: number[], trips: number) => { const on = (day: number, left: number): number => { let best = 0; if (left) for (let buy = day; buy < prices.length; buy += 1) for (let sell = buy + 1; sell < prices.length; sell += 1) best = Math.max(best, prices[sell] - prices[buy] + on(sell, left - 1)); return best; }; return on(0, trips); } },
  "banner-cuts": { args: (seed) => [numbers(seed % 11, 0, 2, seed).map((one) => "abc"[one]).join("")], answer: (letters: string) => { const pieces = (text: string): number => { let best = text.length; for (let end = 1; end <= text.length; end += 1) { const piece = text.slice(0, end); if (piece === [...piece].reverse().join("")) best = Math.min(best, 1 + pieces(text.slice(end))); } return best; }; return Math.max(0, pieces(letters) - 1); } },
  "one-letter-fewer": {
    args: (seed) => [[...new Set(Array.from({ length: seed % 13 }, (_, i) => numbers(1 + ((seed + 3 * i) % 5), 0, 1, seed + 17 * i + 1).map((one) => "ab"[one]).join("")))]],
    answer: (words: string[]) => {
      const follows = (word: string) => words.filter((other) => [...word].some((_, i) => word.slice(0, i) + word.slice(i + 1) === other));
      const runs = (word: string): string[][] => [[word], ...follows(word).flatMap(runs).map((rest) => [word, ...rest])];
      // Every word's so short that joining them with spaces puts the runs in order.
      return words.flatMap(runs).sort((a, b) => b.length - a.length || (a.join(" ") < b.join(" ") ? -1 : 1))[0] ?? [];
    },
  },
  "clear-loop": {
    args: (seed) => { const rows = seed % 6, cols = 1 + ((seed >> 2) % 6), all = numbers(rows * cols, 0, 9, seed); return [Array.from({ length: rows }, (_, row) => all.slice(row * cols, (row + 1) * cols).map((one) => (one < 3 ? 1 : 0)))]; },
    answer: (garden: number[][]) => garden.some((row, r) => row.some((_, c) => garden.some((_, more) => { const size = more + 1; if (size < 2 || r + size > garden.length || c + size > row.length) return false; return garden.slice(r, r + size).every((line, down) => line.slice(c, c + size).every((one, along) => one === 0 || (down > 0 && down < size - 1 && along > 0 && along < size - 1))); }))),
  },
  "up-the-ladder": { args: (seed) => [seed % 11, 1 + (seed % 4)], answer: (rungs: number, most: number) => { let climbs = [[]] as number[][], there = 0; while (climbs.length) { there += climbs.filter((one) => sum(one) === rungs).length; climbs = climbs.filter((one) => sum(one) < rungs).flatMap((one) => Array.from({ length: most }, (_, i) => [...one, i + 1])); } return there; } },
  "one-card-too-many": { args: (seed) => [seed % (1 + (seed % 13)), seed % 13, (seed >> 2) % 7], answer: (have: number, target: number, close: number) => { const over = (total: number): number => (total > target ? 1 : target - total <= close ? 0 : sum([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((card) => over(total + card))) / 10); return over(have); } },
  "open-a-square": {
    args: (seed) => { const rows = 1 + (seed % 5), cols = 1 + ((seed >> 2) % 6), all = numbers(rows * cols, 0, 6, seed); return [Array.from({ length: rows }, (_, row) => all.slice(row * cols, (row + 1) * cols).map((one) => (one ? "." : "*")).join("")), seed % rows, seed % cols]; },
    answer: (field: string[], row: number, col: number) => {
      const places = field.flatMap((line, r) => [...line].map((_, c) => [r, c])), touches = ([a, b]: number[], [c, d]: number[]) => (a !== c || b !== d) && Math.abs(a - c) <= 1 && Math.abs(b - d) <= 1;
      const mines = (one: number[]) => places.filter((other) => touches(one, other) && field[other[0]][other[1]] === "*").length;
      if (field[row][col] === "*") return field.map((line, r) => (r === row ? `${line.slice(0, col)}X${line.slice(col + 1)}` : line));
      let open = [[row, col]];
      for (let before = 0; before < open.length; ) { before = open.length; open = places.filter((one) => open.some((other) => (one[0] === other[0] && one[1] === other[1]) || (touches(one, other) && mines(other) === 0))); }
      return field.map((line, r) => [...line].map((one, c) => (open.some((other) => other[0] === r && other[1] === c) ? String(mines([r, c])) : one)).join(""));
    },
  },
  "nine-of-everything": {
    // No more than three blanks can be filled in only one way, so these always have one answer.
    args: (seed) => { const names = numbers(9, 0, 999, seed).map((key, i) => [key, i + 1]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((one) => one[1]), blanks = numbers(seed % 4, 0, 26, seed); return [Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => (blanks.includes(r * 9 + c) ? 0 : names[(r * 3 + Math.floor(r / 3) + c) % 9])))]; },
    answer: (grid: number[][]) => {
      const nine = [0, 1, 2, 3, 4, 5, 6, 7, 8], right = (all: number[][]) => nine.every((i) => [all[i], all.map((row) => row[i]), nine.map((j) => all[3 * Math.floor(i / 3) + Math.floor(j / 3)][3 * (i % 3) + (j % 3)])].every((group) => new Set(group).size === 9));
      const full = (all: number[][]): number[][][] => { const row = all.findIndex((one) => one.includes(0)); if (row < 0) return [all]; const col = all[row].indexOf(0); return nine.flatMap((digit) => full(all.map((one, r) => one.map((old, c) => (r === row && c === col ? digit + 1 : old))))); };
      return full(grid).find(right);
    },
  },
  "shapes-of-tree": { args: (seed) => [seed % 8], answer: (boxes: number) => { let shapes = new Set(["."]); for (let i = 0; i < boxes; i += 1) shapes = new Set([...shapes].flatMap((one) => [...one].flatMap((mark, at) => (mark === "." ? [`${one.slice(0, at)}(..)${one.slice(at + 1)}`] : [])))); return shapes.size; } },
};
