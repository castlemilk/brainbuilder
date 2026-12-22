import type { MachineId } from "@brainbuilder/learning-model";
import type { PartId } from "@brainbuilder/design-system";

export type Colour = "go" | "flow" | "white" | "ink";
export type Ball = { id: number; colour: Colour };
export type PieceId = "ripe" | "only" | "undo" | "next" | "drawers";
export const colourName: Record<Colour, string> = { go: "red", flow: "yellow", white: "white", ink: "navy" };
/** Each piece is one of the machines from the bench, doing its one job to a line of balls. The first in the list is at the front. */
export const pieces: Record<PieceId, { name: string; does: string; part: PartId; machine: MachineId; run: (line: readonly Ball[]) => Ball[] }> = {
  ripe: { name: "Peach sorter", does: "Yellow ones go first", part: "scale", machine: "peach-sorter", run: (line) => [...line.filter((one) => one.colour === "flow"), ...line.filter((one) => one.colour !== "flow")] },
  only: { name: "Only if", does: "Drops the red ones", part: "switch", machine: "only-if", run: (line) => line.filter((one) => one.colour !== "go") },
  undo: { name: "Undo tube", does: "Last in, first out", part: "stack", machine: "undo-tube", run: (line) => [...line].reverse() },
  next: { name: "Next, please", does: "Front one goes to the back", part: "queue", machine: "next-please", run: (line) => [...line.slice(1), ...line.slice(0, 1)] },
  drawers: { name: "Drawers", does: "Matching ones together", part: "drawers", machine: "drawer-finder", run: (line) => { const seen = [...new Set(line.map((one) => one.colour))]; return seen.flatMap((colour) => line.filter((one) => one.colour === colour)); } },
};
export const runAll = (line: readonly Ball[], order: readonly PieceId[]) => order.reduce<Ball[]>((now, id) => pieces[id].run(now), [...line]);
export const looks = (line: readonly Ball[]) => line.map((one) => one.colour).join();

export type Puzzle = { start: Ball[]; goal: Colour[]; slots: number; box: PieceId[]; answer: PieceId[] };
/** Every way to fill up to `slots` places from the box, using each piece once. */
export function arrangements(box: readonly PieceId[], slots: number): PieceId[][] {
  if (!slots) return [[]];
  return [[], ...box.flatMap((id) => arrangements(box.filter((other) => other !== id), slots - 1).map((rest) => [id, ...rest]))];
}
const random = (seed: string) => { let a = 2166136261; for (const letter of seed) a = Math.imul(a ^ letter.charCodeAt(0), 16777619); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** A puzzle that needs every place filled. The same day gives everybody the same one. */
export function makePuzzle(seed: string, { slots, box, balls }: { slots: number; box: readonly PieceId[]; balls: number }): Puzzle {
  const next = random(seed), ways = arrangements(box, slots), colours: Colour[] = ["go", "flow", "white", "ink"];
  for (let tries = 0; tries < 5000; tries++) {
    const start = Array.from({ length: balls }, (_, id) => ({ id, colour: colours[Math.floor(next() * (box.includes("drawers") ? 3 : 4))] }));
    const full = ways.filter((way) => way.length === slots), answer = full[Math.floor(next() * full.length)], goal = runAll(start, answer);
    if (goal.length < 3 || new Set(goal.map((one) => one.colour)).size < 2) continue;
    const solved = ways.filter((way) => looks(runAll(start, way)) === looks(goal));
    if (solved.every((way) => way.length === slots) && solved.length <= (slots > 2 ? 2 : 1)) return { start, goal: goal.map((one) => one.colour), slots, box: [...box], answer };
  }
  throw new Error(`No puzzle for ${seed}`);
}
/** What's worth noticing about the line somebody just built. */
export function noticed(puzzle: Puzzle, order: readonly PieceId[]): { text: string; swapped?: PieceId[] } {
  for (let i = 0; i + 1 < order.length; i++) {
    const swapped = [...order]; [swapped[i], swapped[i + 1]] = [swapped[i + 1], swapped[i]];
    if (looks(runAll(puzzle.start, swapped)) !== puzzle.goal.join()) return { text: `Same pieces the other way round, and it goes wrong. ${pieces[order[i]].name} has to come first.`, swapped };
  }
  if (order.length > 1) return { text: "These two work in either order. That’s rarer than it looks." };
  return { text: order[0] === "undo" ? "Last in, first out. It’s how undo works on your computer." : `One rule, and it did the whole line.` };
}
export type Who = "new" | "next" | "month";
export type Day = { puzzles: Puzzle[]; built: PieceId[]; opening: string[] };
export function todaysRuns(who: Who, day: string): Day {
  const make = (n: number, slots: number, box: PieceId[], balls = 5) => makePuzzle(`${day}/${who}/${n}`, { slots, box, balls });
  if (who === "new") return { built: [], puzzles: [make(0, 1, ["undo", "only"], 4), make(1, 2, ["undo", "only", "ripe"]), make(2, 2, ["undo", "only", "ripe", "next"])], opening: ["Get each ball over its own colour", "Now it takes two", "One more piece in the box"] };
  if (who === "next") return { built: ["ripe"], puzzles: [make(0, 2, ["ripe", "only", "undo"]), make(1, 2, ["ripe", "only", "undo", "next"]), make(2, 3, ["ripe", "only", "undo", "next"], 6)], opening: ["Your peach sorter’s in the box", "A new piece on loan today", "This one takes three"] };
  return { built: ["ripe", "only"], puzzles: [make(0, 1, ["ripe", "only"], 5), make(1, 2, ["ripe", "only", "undo"]), make(2, 2, ["ripe", "only", "drawers", "undo"])], opening: ["An easy one, to get your hand in", "Now it takes two", "And one you haven’t met"] };
}
