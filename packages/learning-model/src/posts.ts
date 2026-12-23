import type { Visit } from "./visits";

/**
 * For you: short things to read, watch and work out, for as long as somebody feels like scrolling. This decides what
 * comes next. It has no page code in it and nothing random: the same person on the same day gets the same feed.
 */
export const postsKey = "brainbuilder.posts.v1";
/**
 * idea, steps, model, look, word, myth, wonder, depth and note are things to learn. game is an extra that only some
 * topics have. keep, retune and carry come from what somebody has already done, and taste asks what they'd like.
 */
export type PostKind = "idea" | "steps" | "model" | "look" | "word" | "myth" | "wonder" | "depth" | "note" | "game" | "keep" | "retune" | "carry" | "taste";
export type Post = {
  id: string; kind: PostKind; subject?: string;
  /** The lesson or idea it's about. Two posts about one thing never sit close together. */
  topic?: string;
  /** For a game: everything it goes with. */
  topics?: readonly string[];
  /** Where it came from, in the reader's words: "Put it in order". */
  from?: string;
  /** Longest waiting first. */
  since?: number;
  /** From deeper in a long course. It waits until the rest has gone by, unless they like the subject. */
  later?: boolean;
};
export type Placed = { id: string; why: string };
export type Tastes = { likes: readonly string[]; less: readonly string[] };
/** What's remembered between visits. Newest last. */
export type PostMemory = { version: 1; seen: string[]; games: boolean };
export const emptyPosts = (): PostMemory => ({ version: 1, seen: [], games: true });
const text = (value: unknown): value is string => typeof value === "string" && value.length > 0 && value.length < 400;
export function postsAreReadable(value: unknown): value is PostMemory {
  const v = value as PostMemory;
  return !!v && typeof v === "object" && v.version === 1 && Array.isArray(v.seen) && v.seen.every(text) && typeof v.games === "boolean";
}
export const readPosts = (value: unknown): PostMemory => (postsAreReadable(value) ? value : emptyPosts());
const remembered = 600;
export const seePost = (memory: PostMemory, id: string): PostMemory => (memory.seen.at(-1) === id ? memory : { ...memory, seen: [...memory.seen.filter((one) => one !== id), id].slice(-remembered) });

/** Somebody who's here to learn meets a game now and then, never two close together and never first. */
export const gameGap = 6;
const backGap = 6, topicGap = 5, tasteGap = 14;
const returning: readonly PostKind[] = ["keep", "retune"];
export const isLearning = (kind: PostKind) => !returning.includes(kind) && kind !== "game" && kind !== "carry" && kind !== "taste";
const score = (seed: string, id: string) => { let hash = 2166136261; for (const letter of seed + id) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619); return (hash >>> 0) / 4294967296; };

export type FeedOptions = { tastes: Tastes; memory: PostMemory; visit: Visit; seed: string };
/** The next few posts after the ones already on the page. */
export function nextPosts(all: readonly Post[], given: readonly Placed[], count: number, { tastes, memory, visit, seed }: FeedOptions): Placed[] {
  const byId = new Map(all.map((post) => [post.id, post])), out: Placed[] = [...given], used = new Set(given.map((one) => one.id));
  const age = new Map(memory.seen.map((id, i) => [id, i]));
  const likes = (post: Post) => !!post.subject && tastes.likes.includes(post.subject), less = (post: Post) => !!post.subject && tastes.less.includes(post.subject);
  const open = (kinds: (kind: PostKind) => boolean) => all.filter((post) => kinds(post.kind) && !used.has(post.id));
  /** How many posts ago something like this went by. */
  const since = (match: (post: Post) => boolean) => { for (let i = out.length - 1; i >= 0; i--) { const post = byId.get(out[i].id); if (post && match(post)) return out.length - i; } return Infinity; };
  const away = visit === "away";

  function pick(): Placed | undefined {
    const at = out.length;
    // Back again: something new to open on, then the thing they were in the middle of.
    if (at === 1 && visit !== "new") { const carry = open((kind) => kind === "carry")[0]; if (carry) return { id: carry.id, why: "You’re part way through this" }; }
    if (at >= 3 && tastes.likes.length < 3 && since((post) => post.kind === "taste") >= tasteGap) { const taste = open((kind) => kind === "taste").filter((post) => !age.has(post.id)).sort((a, b) => score(seed, a.id) - score(seed, b.id))[0]; if (taste) return { id: taste.id, why: "So you get more of what you like" }; }
    // One thing at a time comes back, longest wait first. After a long time away there's more room between them.
    if (at >= (away ? 4 : 2) && since((post) => returning.includes(post.kind)) >= backGap * (away ? 2 : 1)) {
      const back = open((kind) => returning.includes(kind)).sort((a, b) => (a.since ?? 9e15) - (b.since ?? 9e15))[0];
      if (back) return { id: back.id, why: back.kind === "retune" ? "This one’s drifted a little" : `From ${back.from ?? "something you read"}, to see if it stuck` };
    }
    // Most topics have no game. When one that's just gone by does, that's the one to offer.
    if (memory.games && at >= 4 && since((post) => post.kind === "game") >= gameGap) {
      const recent = out.slice(-8).flatMap((one) => { const post = byId.get(one.id); return post && isLearning(post.kind) ? [post] : []; });
      const about = (game: Post) => recent.some((post) => !!post.topic && !!game.topics?.includes(post.topic)), near = (game: Post) => about(game) || recent.some((post) => post.subject === game.subject);
      const game = open((kind) => kind === "game").filter((post) => !less(post) && near(post)).sort((a, b) => Number(about(b)) - Number(about(a)) || (age.get(a.id) ?? -1) - (age.get(b.id) ?? -1) || score(seed, a.id) - score(seed, b.id))[0];
      if (game) return { id: game.id, why: about(game) ? "There’s a game about something you just read" : `A game from ${game.subject?.toLowerCase() ?? "the workshop"}, if you fancy one` };
    }
    const pool = open(isLearning);
    if (!pool.length) return;
    const fresh = pool.filter((post) => !age.has(post.id)), from = fresh.length ? fresh : pool;
    const surprise = tastes.likes.length > 0 && at % 5 === 4;
    const value = (post: Post) => {
      let total = score(seed, post.id) * 2;
      if (likes(post)) total += surprise ? -4 : 3.2;
      if (less(post)) total -= 12;
      if (post.later && !likes(post)) total -= 7;
      if (post.topic && since((one) => one.topic === post.topic) <= topicGap) total -= 9;
      const kindAgo = since((one) => one.kind === post.kind), subjectAgo = since((one) => one.subject === post.subject);
      if (kindAgo <= 3) total -= 6 / kindAgo;
      if (subjectAgo <= 3) total -= 4.5 / subjectAgo;
      // Open on something to look at or move, before anything to read.
      if (at === 0 && !["wonder", "model", "steps"].includes(post.kind)) total -= 5;
      if (!fresh.length) total -= (age.get(post.id) ?? 0) / 40;
      return total;
    };
    const best = from.reduce((top, post) => (value(post) > value(top) ? post : top));
    return { id: best.id, why: !fresh.length ? "Worth another look" : likes(best) ? `Because you like ${best.subject!.toLowerCase()}` : surprise ? "Outside your usual, for a change" : best.subject ? `Something from ${best.subject.toLowerCase()}` : "Picked for you" };
  }
  while (out.length < given.length + count) { const next = pick(); if (!next) break; out.push(next); used.add(next.id); }
  return out.slice(given.length);
}
