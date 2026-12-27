import { letters, numbers } from "../make";
import { sum, type Slow } from "../slow";

/** The numbers from 0 up, in a jumbled order. */
const jumbled = (count: number, seed: number) => { const picks = numbers(count, 0, 9999, seed + 11); return picks.map((_, i) => i).sort((a, b) => picks[a] - picks[b]); };
/** Every order a list could be in. */
const orders = <T>(list: readonly T[]): T[][] => (list.length ? list.flatMap((one, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [one, ...rest])) : [[]]);
const squares = (rows: number, cols: number, seed: number) => { const all = numbers(rows * cols, 0, 9, seed); return Array.from({ length: rows }, (_, row) => all.slice(row * cols, (row + 1) * cols).map((one) => (one < 4 + (seed % 3) ? 1 : 0))); };
const beside = (row: number, col: number) => [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]];
/** Every square you can get to from one, over squares that are the same as it. */
const clump = (grid: number[][], row: number, col: number) => { const all = [[row, col]]; for (const [r, c] of all) for (const [a, b] of beside(r, c)) if (grid[a]?.[b] === grid[row][col] && !all.some((one) => one[0] === a && one[1] === b)) all.push([a, b]); return all; };

export const plainly: Slow = {
  "round-the-pond": {
    args: (seed) => { const n = 1 + (seed % 7); if (seed % 3 === 0) return [numbers(n, -n, n, seed)]; const order = [0, ...jumbled(n - 1, seed).map((one) => one + 1)], hops = Array(n).fill(0); order.forEach((from, i) => { hops[from] = order[(i + 1) % n] - from + n * ((seed % 5) - 2); }); return [hops]; },
    answer: (hops: number[]) => { const landed: number[] = []; let at = 0; do { landed.push(at); at += hops[at]; while (at < 0) at += hops.length; while (at >= hops.length) at -= hops.length; } while (!landed.includes(at)); return at === 0 && landed.length === hops.length; },
  },
  "where-streams-meet": {
    args: (seed) => { const n = 1 + (seed % 8), name = jumbled(n, seed), picks = numbers(n + 2, 0, 999, seed + 1), into = Array(n).fill(-1); for (let i = 1; i < n; i += 1) into[name[i]] = name[picks[i] % i]; return [into, picks[n] % n, picks[n + 1] % n]; },
    answer: (into: number[], first: number, second: number) => { const down = (from: number): number[] => (from === -1 ? [] : [from, ...down(into[from])]); return down(first).find((one) => down(second).includes(one)); },
  },
  "clumps-adrift": {
    args: (seed) => [squares(1 + (seed % 5), 1 + (seed % 6), seed)],
    answer: (pond: number[][]) => pond.map((line, row) => line.map((one, col) => (one && clump(pond, row, col).some(([r, c]) => r === 0 || c === 0 || r === pond.length - 1 || c === line.length - 1) ? 1 : 0))),
  },
  "walk-for-ever": {
    args: (seed) => { const n = seed % 7, paths: number[][] = Array.from({ length: n }, () => []); if (n) for (const pick of numbers(seed % 9, 0, 999, seed)) paths[pick % n].push(Math.floor(pick / n) % n); return [paths]; },
    answer: (paths: number[][]) => paths.some((_, start) => { const reached = new Set(paths[start]); for (const one of reached) for (const next of paths[one]) reached.add(next); return reached.has(start); }),
  },
  "alphabet-biscuits": {
    args: (seed) => [Array.from({ length: 1 + (seed % 3) }, (_, row) => letters(1 + (seed % 4), "abc", seed + row * 9)), [...new Set(Array.from({ length: seed % 6 }, (_, i) => letters(1 + ((seed + i) % 5), "abc", seed * 7 + i + 1)))]],
    answer: (tray: string[], words: string[]) => { const from = (row: number, col: number, left: string, been: string[]): boolean => tray[row]?.[col] === left[0] && !been.includes(`${row},${col}`) && (left.length === 1 || beside(row, col).some(([r, c]) => from(r, c, left.slice(1), [...been, `${row},${col}`]))); return words.filter((word) => tray.some((line, row) => [...line].some((_, col) => from(row, col, word, [])))); },
  },
  "one-slab-left": {
    args: (seed) => [seed % 17 ? squares(1 + (seed % 4), 1 + (seed % 5), seed) : squares(1 + (seed % 4), 1 + (seed % 5), seed).map((row) => row.map(() => 1))],
    answer: (yard: number[][]) => { const biggest = (grid: number[][]) => Math.max(0, ...grid.flatMap((line, row) => line.map((one, col) => (one ? clump(grid, row, col).length : 0)))); let best = biggest(yard); yard.forEach((line, row) => line.forEach((one, col) => { if (one) return; const paved = yard.map((all) => [...all]); paved[row][col] = 1; best = Math.max(best, biggest(paved)); })); return best; },
  },
  "rubber-bands": {
    args: (seed) => { const wide = 2 + (seed % 3), all = [...new Set(numbers(seed % 14, 0, wide * wide - 1, seed))]; return [all.map((one) => [one % wide, Math.floor(one / wide)])]; },
    answer: (pegs: number[][]) => { const peg = (x: number, y: number) => pegs.some(([a, b]) => a === x && b === y); let count = 0; for (let left = 0; left < 5; left += 1) for (let right = left + 1; right < 5; right += 1) for (let low = 0; low < 5; low += 1) for (let high = low + 1; high < 5; high += 1) if (peg(left, low) && peg(left, high) && peg(right, low) && peg(right, high)) count += 1; return count; },
  },
  "round-the-swap-stalls": {
    args: (seed) => { const n = seed % 5, worth = numbers(n, 0, 5, seed).map((one) => [1, 2, 4, 5, 10, 20][one]), off = numbers(n * n, 0, 7, seed + 1).map((one) => [1, 1, 0.8, 0.5, 0.4, 0.9, 1, seed % 3 ? 1.25 : 1][one]); return [worth.map((from, a) => worth.map((to, b) => (a === b ? 1 : (from / to) * off[a * n + b])))]; },
    answer: (rates: number[][]) => { const goes = (start: number, at: number, have: number, been: number[]): boolean => rates.some((_, to) => (to === start ? have * rates[at][to] > 1.0001 : !been.includes(to) && goes(start, to, have * rates[at][to], [...been, to]))); return rates.some((_, start) => goes(start, start, 1, [start])); },
  },
  "one-cable-from-dark": {
    args: (seed) => { const n = 1 + (seed % 6), name = jumbled(n, seed), picks = numbers(40, 0, 999, seed), cables: number[][] = []; for (let i = 1; i < n; i += 1) cables.push([name[i], name[picks[i] % i]]); if (n > 1) for (let i = 0; i < seed % 7; i += 1) { const a = picks[10 + i] % n; cables.push([a, (a + 1 + (picks[20 + i] % (n - 1))) % n]); } return [n, cables]; },
    answer: (houses: number, cables: number[][]) => cables.some((_, broken) => { const reached = new Set([0]); for (const one of reached) cables.forEach(([a, b], i) => { if (i === broken) return; if (a === one) reached.add(b); if (b === one) reached.add(a); }); return reached.size < houses; }),
  },
  "one-way-doors": {
    args: (seed) => { const n = 1 + (seed % 7), picks = numbers(seed % 10, 0, 9999, seed); return [n, picks.map((one) => [one % n, Math.floor(one / 10) % n]), Math.floor(seed / 7) % n]; },
    answer: (rooms: number, doors: number[][], entrance: number) => { let best = rooms; for (let some = 0; some < 2 ** rooms; some += 1) { const added = Array.from({ length: rooms }, (_, i) => i).filter((i) => some & (1 << i)), reached = new Set([entrance, ...added]); for (const one of reached) for (const [from, to] of doors) if (from === one) reached.add(to); if (reached.size === rooms) best = Math.min(best, added.length); } return best; },
  },
  "nobody-wants-to-swap": {
    args: (seed) => { const n = seed % 5; return [Array.from({ length: n }, (_, i) => jumbled(n, seed * 5 + i)), Array.from({ length: n }, (_, i) => jumbled(n, seed * 7 + i + 50))]; },
    answer: (families: number[][], puppies: number[][]) => { const good = orders(families.map((_, i) => i)).filter((has) => !has.some((mine, family) => has.some((theirs, other) => families[family].indexOf(theirs) < families[family].indexOf(mine) && puppies[theirs].indexOf(family) < puppies[theirs].indexOf(other)))); return families.map((list, family) => list.find((puppy) => good.some((has) => has[family] === puppy))); },
  },
  "water-for-every-cottage": {
    args: (seed) => { const n = 1 + (seed % 5), picks = numbers(seed % 9, 0, 9999, seed); return [n, n === 1 ? [] : picks.map((one) => [one % n, ((one % n) + 1 + (Math.floor(one / 10) % (n - 1))) % n, Math.floor(one / 100) % 12])]; },
    answer: (cottages: number, pipes: number[][]) => { let best = -1; for (let some = 0; some < 2 ** pipes.length; some += 1) { const laid = pipes.filter((_, i) => some & (1 << i)), reached = new Set([0]), price = sum(laid.map((one) => one[2])); for (const one of reached) for (const [a, b] of laid) { if (a === one) reached.add(b); if (b === one) reached.add(a); } if (reached.size === cottages && (best === -1 || price < best)) best = price; } return best; },
  },
  "lanterns-on-the-lawn": {
    args: (seed) => { const up = numbers(seed % 6, -6, 6, seed + 1); return [numbers(seed % 6, -6, 6, seed).map((across, i) => [across, up[i]])]; },
    answer: (lanterns: number[][]) => { const gap = (a: number, b: number) => Math.abs(lanterns[a][0] - lanterns[b][0]) + Math.abs(lanterns[a][1] - lanterns[b][1]), n = lanterns.length; if (n < 2) return 0; const join = (lit: number[]): number => (lit.length === n ? 0 : Math.min(...lanterns.flatMap((_, dark) => (lit.includes(dark) ? [] : [join([...lit, dark]) + Math.min(...lit.map((one) => gap(one, dark)))])))); return join([0]); },
  },
  "across-the-warehouse": {
    args: (seed) => { const rows = 1 + (seed % 5), cols = 1 + (seed % 6), floor = squares(rows, cols, seed), picks = numbers(4, 0, 999, seed + 3), start = [picks[0] % rows, picks[1] % cols], goal = [picks[2] % rows, picks[3] % cols]; floor[start[0]][start[1]] = 0; floor[goal[0]][goal[1]] = 0; return [floor, start, goal]; },
    answer: (floor: number[][], start: number[], goal: number[]) => { let edge = [start], moves = 0; const been = new Set([start.join()]); while (edge.length) { if (edge.some((one) => one.join() === goal.join())) return moves; edge = edge.flatMap(([row, col]) => beside(row, col)).filter(([row, col]) => { if (floor[row]?.[col] !== 0 || been.has(`${row},${col}`)) return false; been.add(`${row},${col}`); return true; }); moves += 1; } return -1; },
  },
  "never-look-back": {
    args: (seed) => [letters(seed % 13, seed % 3 ? "ab" : "aab", seed), letters(seed % 5, seed % 2 ? "ab" : "aaab", seed + 4)],
    answer: (text: string, message: string) => { for (let from = 0; from + message.length <= text.length; from += 1) if (text.slice(from, from + message.length) === message) return from; return -1; },
  },
  "vets-waiting-room": {
    args: (seed) => [numbers(seed % 6, 1, 12, seed)],
    answer: (visits: number[]) => Math.min(...orders(visits).map((queue) => sum(queue.map((_, i) => sum(queue.slice(0, i)))))),
  },
  "two-rows-of-sunflowers": {
    args: (seed) => { const n = 1 + (seed % 5), first = numbers(n, 1, 12, seed), order = jumbled(n, seed); return [first, seed % 3 === 0 ? numbers(n, 1, 12, seed + 1) : order.map((one, i) => first[one] + (seed % 2 ? 1 : -1) * ((seed + i) % 9 === 0 ? 0 : 1 + (i % 3)))]; },
    answer: (first: number[], second: number[]) => orders(second).some((row) => row.every((one, i) => one > first[i]) || row.every((one, i) => one < first[i])),
  },
  "pedalo-pairs": {
    args: (seed) => [numbers(seed % 6, 1, 12, seed), numbers(seed % 6, 1, 12, seed + 1), seed % 4 < 2],
    answer: (left: number[], right: number[], greatest: boolean) => { const totals = orders(right).map((seats) => sum(seats.map((one, i) => Math.max(one, left[i])))); return greatest ? Math.max(...totals) : Math.min(...totals); },
  },
  "a-week-of-odd-jobs": {
    args: (seed) => { const n = seed % 10, pay = numbers(n, 0, 20, seed + 1), most = seed % 3 ? 4 : 12; return [numbers(n, 1, most, seed).map((day, i) => [day, pay[i]])]; },
    answer: (jobs: number[][]) => { let best = 0; for (let some = 0; some < 2 ** jobs.length; some += 1) { const picked = jobs.filter((_, i) => some & (1 << i)).sort((a, b) => a[0] - b[0]); if (picked.length <= 7 && picked.every(([lastDay], i) => i + 1 <= lastDay)) best = Math.max(best, sum(picked.map((one) => one[1]))); } return best; },
  },
  "two-chores-each": {
    args: (seed) => [numbers(2 * (seed % 5), 1, 15, seed)],
    answer: (chores: number[]) => { const share = ([first, ...rest]: number[]): number => (first === undefined ? 0 : Math.min(...rest.map((other, i) => Math.max(first + other, share(rest.filter((_, k) => k !== i)))))); return share(chores); },
  },
  "round-the-coast": {
    args: (seed) => { const n = 1 + (seed % 7), charge = numbers(n, 0, 9, seed), needed = seed % 3 ? jumbled(n, seed).map((one) => charge[one]) : numbers(n, 0, 8, seed + 1); return [charge, needed]; },
    answer: (charge: number[], needed: number[]) => charge.findIndex((_, start) => { let left = 0; return charge.every((_, i) => { const town = (start + i) % charge.length; left += charge[town] - needed[town]; return left >= 0; }); }),
  },
};
