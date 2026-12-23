import type { Term, Words } from "./types";

export type Piece = { kind: "text" | "strong" | "code"; text: string } | { kind: "term"; text: string; term: string };
const marks = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\*\*([^*]+)\*\*|`([^`]+)`/g;
/** Splits marked words into pieces to draw. */
export function pieces(words: Words): Piece[] {
  const found: Piece[] = [];
  let from = 0;
  for (const match of words.matchAll(marks)) {
    if (match.index > from) found.push({ kind: "text", text: words.slice(from, match.index) });
    const [all, term, shown, strong, code] = match;
    found.push(term ? { kind: "term", term, text: shown ?? term } : strong ? { kind: "strong", text: strong } : { kind: "code", text: code });
    from = match.index + all.length;
  }
  if (from < words.length) found.push({ kind: "text", text: words.slice(from) });
  return found;
}
/** The words alone, for labels, search and screen readers. */
export const plain = (words: Words) => pieces(words).map((piece) => piece.text).join("");
export const termsIn = (words: Words) => pieces(words).flatMap((piece) => (piece.kind === "term" ? [piece.term] : []));

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Marks the first use of each known word in writing that was made before the kit. `seen` carries over from block to block. */
export function linkTerms(text: string, terms: readonly Term[], seen: Set<string>): Words {
  if (/\[\[|`/.test(text)) return text;
  const taken: { at: number; length: number; id: string }[] = [];
  // Longest first, so "hash table" is found before "hash".
  const words = terms.flatMap((term) => [term.word, ...(term.also ?? [])].map((word) => ({ word, id: term.id }))).sort((a, b) => b.word.length - a.word.length);
  for (const { word, id } of words) {
    if (seen.has(id) || word.length < 3) continue;
    const match = new RegExp(`(?<![\\w-])${escape(word)}(?![\\w-])`, "i").exec(text);
    if (!match || taken.some((one) => match.index < one.at + one.length && one.at < match.index + word.length)) continue;
    taken.push({ at: match.index, length: match[0].length, id });
    seen.add(id);
  }
  return taken.sort((a, b) => b.at - a.at).reduce((words, { at, length, id }) => `${words.slice(0, at)}[[${id}|${words.slice(at, at + length)}]]${words.slice(at + length)}`, text);
}
