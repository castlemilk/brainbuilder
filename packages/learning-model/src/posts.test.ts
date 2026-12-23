import { describe, expect, it } from "vitest";
import { arrive, daysAway, emptyPosts, gameGap, gamesFor, isLearning, machines, microLessons, nextPosts, readPosts, readVisits, seePost, topicGames, visitKind, type FeedOptions, type Placed, type Post, type PostKind } from ".";

const hour = 3_600_000, day = 24 * hour, noon = new Date(2026, 11, 22, 12).getTime();
const subjects = ["Science", "Design", "History", "Software engineering"], kinds: PostKind[] = ["idea", "model", "word", "wonder", "myth", "look"];
const learn: Post[] = Array.from({ length: 72 }, (_, i) => ({ id: `n${i}`, kind: kinds[i % 6], subject: subjects[Math.floor(i / 6) % 4], topic: `t${i % 24}` }));
const game = (n: number, subject: string): Post => ({ id: `g${n}`, kind: "game", subject, topics: [`t${n}`] }), games = [game(1, "Science"), game(2, "Software engineering"), game(3, "Design"), game(4, "History")];
const keep = (n: number): Post => ({ id: `k${n}`, kind: "keep", from: `Lesson ${n}`, since: n }), carry: Post = { id: "c1", kind: "carry" }, tastes: Post[] = [{ id: "a1", kind: "taste" }, { id: "a2", kind: "taste" }];
const plain: FeedOptions = { tastes: { likes: [], less: [] }, memory: emptyPosts(), visit: "today", seed: "2026-12-22" };
const all = [...learn, ...games, ...tastes, carry, ...Array.from({ length: 9 }, (_, i) => keep(i))], find = (one: Placed) => all.find((post) => post.id === one.id)!;
const where = (feed: Placed[], kind: PostKind) => feed.flatMap((one, i) => (find(one).kind === kind ? [i] : [])), gaps = (at: number[]) => at.slice(1).map((n, i) => n - at[i]);

describe("visits", () => {
  it("knows somebody new, the same day, the next day and a long time later", () => {
    const first = arrive(undefined, noon);
    expect(visitKind(first, false)).toBe("new");
    expect(visitKind(arrive(first, noon + hour), true)).toBe("today");
    expect(visitKind(arrive(first, noon + 5 * hour), true)).toBe("today");
    expect(visitKind(arrive(first, noon + day), true)).toBe("back");
    const month = arrive(first, noon + 31 * day);
    expect([visitKind(month, true), daysAway(month)]).toEqual(["away", 31]);
    expect(visitKind(arrive(month, noon + 31 * day + hour), true)).toBe("away");
  });
  it("ignores a record it can't read, and a clock that goes backwards", () => { expect(readVisits({ version: 2 })).toBeUndefined(); const now = arrive(undefined, noon); expect(arrive(now, noon - day)).toBe(now); });
});
describe("the feed", () => {
  it("is mostly things to learn, with a game no more than one in six and never near the start", () => {
    const feed = nextPosts(all, [], 60, plain), at = where(feed, "game");
    expect(at.length).toBeGreaterThan(0);
    expect(at[0]).toBeGreaterThanOrEqual(4);
    for (const gap of gaps(at)) expect(gap).toBeGreaterThanOrEqual(gameGap);
    expect(feed.filter((one) => isLearning(find(one).kind)).length / feed.length).toBeGreaterThan(0.65);
  });
  it("only offers a game about something that's just gone by", () => {
    const feed = nextPosts(all, [], 60, plain);
    for (const i of where(feed, "game")) expect(feed.slice(Math.max(0, i - 8), i).some((one) => find(one).subject === find(feed[i]).subject)).toBe(true);
    // A subject with a game in it that never comes up doesn't push the game in.
    expect(nextPosts([...learn.filter((post) => post.subject === "Design"), game(99, "Music")], [], 18, plain).some((one) => one.id === "g99")).toBe(false);
  });
  it("would rather offer the game that goes with what was just read than another from the same subject", () => {
    const few = learn.slice(0, 6), feed = nextPosts([...few, game(98, few[0].subject!), { ...game(97, "Music"), topics: [few[0].topic!, few[1].topic!, few[2].topic!, few[3].topic!, few[4].topic!] }], [], 5, plain);
    expect(feed[4]).toEqual({ id: "g97", why: "There’s a game about something you just read" });
  });
  it("is just as full when no topic has a game, or when somebody would rather not have them", () => {
    const without = all.filter((post) => post.kind !== "game");
    expect(nextPosts(without, [], 40, plain)).toHaveLength(40);
    const quiet = nextPosts(all, [], 40, { ...plain, memory: { ...emptyPosts(), games: false } });
    expect(quiet).toHaveLength(40);
    expect(where(quiet, "game")).toEqual([]);
  });
  it("doesn't put two of the same kind, subject or topic next to each other while there's a choice", () => {
    const feed = nextPosts(learn, [], 40, plain).map(find);
    for (let i = 1; i < feed.length; i++) { expect(feed[i].kind).not.toBe(feed[i - 1].kind); expect(feed[i].subject).not.toBe(feed[i - 1].subject); }
    for (let i = 0; i < feed.length; i++) expect(feed.slice(i + 1, i + 4).some((post) => post.topic === feed[i].topic)).toBe(false);
  });
  it("gives the same feed whether it's asked for at once or as somebody scrolls", () => {
    let feed: Placed[] = []; for (let i = 0; i < 10; i++) feed = [...feed, ...nextPosts(all, feed, 4, plain)];
    expect(feed).toEqual(nextPosts(all, [], 40, plain));
    expect(new Set(feed.map((one) => one.id)).size).toBe(40);
    expect(nextPosts(all, [], 12, { ...plain, seed: "2026-12-23" })).not.toEqual(feed.slice(0, 12));
  });
  it("picks up where somebody was, and spaces out what comes back", () => {
    const feed = nextPosts(all, [], 40, { ...plain, visit: "back" });
    expect(isLearning(find(feed[0]).kind)).toBe(true);
    expect(feed[1]).toEqual({ id: "c1", why: "You’re part way through this" });
    expect(feed[2]).toEqual({ id: "k0", why: "From Lesson 0, to see if it stuck" });
    for (const gap of gaps(where(feed, "keep"))) expect(gap).toBeGreaterThanOrEqual(6);
    expect(where(nextPosts(all, [], 12, { ...plain, visit: "away" }), "keep")).toHaveLength(1);
    expect(nextPosts(all, [], 12, { ...plain, visit: "new" }).some((one) => one.id === "c1")).toBe(false);
  });
  it("keeps the deep end for later, unless that's what somebody likes", () => {
    const deep = learn.map((post, i) => ({ ...post, later: i % 2 === 0 })), late = (likes: string[]) => nextPosts(deep, [], 12, { ...plain, tastes: { likes, less: [] } }).filter((one) => deep.find((post) => post.id === one.id)!.later).length;
    expect(late([])).toBe(0);
    expect(late([...new Set(learn.map((post) => post.subject!))])).toBeGreaterThan(2);
  });
  it("leans towards what somebody likes, still surprises them, and leaves out what they've had enough of", () => {
    const feed = nextPosts(learn, [], 20, { ...plain, tastes: { likes: ["Science"], less: ["Design"] } }).map((one) => ({ ...find(one), why: one.why }));
    const count = (subject: string) => feed.filter((post) => post.subject === subject).length;
    expect(count("Science")).toBeGreaterThan(count("History"));
    expect(count("Design")).toBe(0);
    expect(feed.some((post) => post.why === "Outside your usual, for a change" && post.subject !== "Science")).toBe(true);
  });
  it("shows new things first, and says so when it has to go round again", () => {
    const seen = learn.slice(0, 70).map((post) => post.id), feed = nextPosts(learn, [], 6, { ...plain, memory: { ...emptyPosts(), seen } });
    expect(feed.slice(0, 2).map((one) => one.id).sort()).toEqual(["n70", "n71"]);
    expect(feed[2].why).toBe("Worth another look");
    expect(nextPosts([], [], 5, plain)).toEqual([]);
  });
  it("remembers what's been seen, and starts clean from a record it can't read", () => {
    const memory = seePost(seePost(seePost(emptyPosts(), "a"), "b"), "a");
    expect(memory.seen).toEqual(["b", "a"]);
    expect(seePost(memory, "a")).toBe(memory);
    expect(readPosts(JSON.parse(JSON.stringify(memory)))).toEqual(memory);
    expect(readPosts({ version: 1, seen: "?" })).toEqual(emptyPosts());
  });
});
describe("games", () => {
  it("belong to real topics, and most topics haven't got one", () => {
    const short = new Set(microLessons.map((lesson) => `short:${lesson.id}`)), built = new Set(machines.map((one) => `machine:${one.id}`));
    for (const topic of topicGames.flatMap((one) => one.topics)) { if (topic.startsWith("short:")) expect(short).toContain(topic); if (topic.startsWith("machine:")) expect(built).toContain(topic); }
    expect(gamesFor("short:food-web-energy")).toEqual([]);
    expect(microLessons.filter((lesson) => gamesFor(`short:${lesson.id}`).length).length).toBeLessThan(microLessons.length / 2);
  });
});
