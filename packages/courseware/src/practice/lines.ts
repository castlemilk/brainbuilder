import type { Language } from "../runner";

/**
 * The step between reading an answer and writing one: every line is there, and the job is to put them in order. The
 * lines keep how far in they sit, and brackets that only close something aren't lines anybody should have to place, so
 * they're put back by working out where each one belongs.
 */
export type Piece = { id: number; text: string; deep: number; /** What closes it, when it opens something. */ shut?: string };
export type Jumble = { /** Already in place, above and below the ones to put in order. */ above: readonly Piece[]; loose: readonly Piece[]; below: readonly Piece[] };
const shuts = /^[\])}]+[;,)]*$/, joins = /^[})]/, remark = /^(\/\/|#)/;
const deepOf = (line: string) => { const [space] = /^\s*/.exec(line)!; return space.includes("\t") ? space.length * 2 : space.length; };

export function piecesOf(language: Language, code: string): Piece[] {
  const out: Piece[] = [], open: Piece[] = [];
  for (const line of code.split("\n")) {
    const text = line.trim(), deep = deepOf(line);
    if (!text || remark.test(text)) continue;
    if (language !== "python") {
      while (open.length && open.at(-1)!.deep > deep) open.pop();
      if (shuts.test(text)) { const opener = open.pop(); if (opener) opener.shut = text; continue; }
      if (joins.test(text)) open.pop();
    }
    const piece: Piece = { id: out.length, text, deep };
    out.push(piece);
    if (language !== "python" && /[[({]$/.test(text)) open.push(piece);
  }
  return out;
}
/** Back to a program, with everything closed where it should be. */
export function programOf(language: Language, pieces: readonly Piece[]): string {
  const lines: string[] = [], open: Piece[] = [], inward = (deep: number) => (language === "go" ? "\t".repeat(deep / 2) : " ".repeat(deep));
  const close = (deep: number, next?: Piece) => { while (open.length && open.at(-1)!.deep >= deep) { const one = open.pop()!; if (one.shut && !(next && next.deep === one.deep && joins.test(next.text))) lines.push(inward(one.deep) + one.shut); } };
  for (const piece of pieces) { close(piece.deep, piece); lines.push(inward(piece.deep) + piece.text); if (language !== "python" && /[[({]$/.test(piece.text)) open.push(piece); }
  close(0);
  return lines.join("\n");
}
const most = 8;
/** Leaves at most eight lines loose: the busiest stretch, which is where the idea is. The rest are there to read. */
export function jumble(language: Language, code: string): Jumble {
  const all = piecesOf(language, code), starts = all.map((one) => /^(class|struct|record|type|using|private \w+ \w+;)\b/.test(one.text) || (one.deep === 0 && /[({:]$/.test(one.text)) || /^(public|private)\b.*\{$/.test(one.text));
  const runs: { from: number; to: number; worth: number }[] = [];
  for (let from = 0; from < all.length; from += 1) for (let to = from, worth = 0; to < all.length && to - from < most && !starts[to]; to += 1) { worth += 3 + all[to].deep; runs.push({ from, to, worth }); }
  const best = runs.reduce((top, one) => (one.worth > top.worth ? one : top), runs[0] ?? { from: 0, to: -1, worth: 0 });
  return { above: all.slice(0, best.from), loose: all.slice(best.from, best.to + 1), below: all.slice(best.to + 1) };
}
/** A two-line answer has no order worth working out. */
export const worthJumbling = (language: Language, code: string) => jumble(language, code).loose.length >= 4;
/** The same shuffle every time for the same problem, and never the right order. */
export function shuffled(loose: readonly Piece[], seed: string): Piece[] {
  let at = [...seed].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
  const out = [...loose];
  for (let i = out.length - 1; i > 0; i -= 1) { at = (at * 48271) % 2147483647; const j = at % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out.length > 1 && out.every((one, i) => one.text === loose[i].text) ? [...out.slice(1), out[0]] : out;
}
