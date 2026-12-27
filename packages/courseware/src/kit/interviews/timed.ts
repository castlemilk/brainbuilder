import { patterns, type PatternId } from "./patterns";
import type { AboutYou } from "./about-you";
import { aboutYou, storyIds, type Story, type StoryId } from "./about-you";

export type Level = "Easy" | "Medium" | "Hard" | "Very hard";
/** Problems against the clock, with nothing to say what any of them is about. */
export type TimedTest = { id: string; name: string; says: string; minutes: number; wants: readonly Level[] };
export const timedTests: readonly TimedTest[] = [
  { id: "warm-up", name: "A first call", says: "Two questions, one of them gentle. It’s what a short phone interview’s like.", minutes: 45, wants: ["Easy", "Medium"] },
  { id: "online", name: "An online test", says: "Three questions, and nobody watching. Plenty of places send one of these before they meet you.", minutes: 75, wants: ["Easy", "Medium", "Medium"] },
  { id: "long-day", name: "A long afternoon", says: "Three questions that get harder. Do the ones you can first.", minutes: 105, wants: ["Medium", "Medium", "Hard"] },
  { id: "tough", name: "The hard one", says: "Two hard ones and one that’s harder still. Getting one of them is good going.", minutes: 120, wants: ["Hard", "Hard", "Very hard"] },
];
export const timedTest = (id: string) => timedTests.find((one) => one.id === id);
export type Pooled = { id: string; difficulty: Level; approach?: string };
/** One that's been started. `solved` has how many minutes in each one was right. */
export type OpenTest = { test: string; problems: readonly string[]; startedAt: number; solved: Readonly<Record<string, number>>; /** The ones that have been looked at, so that each starts empty once. */ opened?: readonly string[] };
export type TestRecord = { test: string; at: number; minutes: number; problems: readonly string[]; solved: readonly string[] };

/** The same list in another order, and the same order for the same number. */
function mixed<T>(list: readonly T[], seed: number): T[] {
  const out = [...list]; let now = (seed * 7919 + 13) % 2147483647;
  for (let i = out.length - 1; i > 0; i -= 1) { now = (now * 48271) % 2147483647; const j = now % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
/** Problems for a test: ones that haven't been seen, no two wanting the same approach if it can be helped. */
export function drawTest(test: TimedTest, pool: readonly Pooled[], seen: ReadonlySet<string>, seed: number): string[] {
  const order = mixed(pool, seed), out: Pooled[] = [], fresh = (one: Pooled) => !seen.has(one.id), other = (one: Pooled) => !out.some((had) => had.approach === one.approach);
  for (const level of test.wants) {
    const left = order.filter((one) => one.difficulty === level && !out.includes(one));
    const pick = left.find((one) => fresh(one) && other(one)) ?? left.find(fresh) ?? left.find(other) ?? left[0];
    if (pick) out.push(pick);
  }
  return out.map((one) => one.id);
}
export const minutesLeft = (open: OpenTest, now: number) => (timedTest(open.test)?.minutes ?? 0) - Math.floor((now - open.startedAt) / 60_000);

/* ---------- A whole interview ---------- */
/** Four things people mark, and what each mark sounds like. */
export const marks = [
  { id: "understood", name: "Did you understand it?", from: "I started before I was sure", to: "I said it back, and asked about the odd cases" },
  { id: "found", name: "Did you find a way?", from: "I needed the answer", to: "I gave the slow way, then a better one, and said why it works" },
  { id: "works", name: "Does the code work?", from: "It never ran", to: "It’s right, and I tried it on an example first" },
  { id: "followed", name: "Could they follow you?", from: "I mostly went quiet", to: "I said what I was about to do all the way through" },
] as const;
export type MarkId = (typeof marks)[number]["id"];
export type Marked = Readonly<Record<MarkId, number>>;
export type OpenMock = { about: string; problem: string; startedAt: number; stage: number };
export type MockRecord = { at: number; about: string; problem: string; minutes: number; marks: Marked };
/** What to work on, from the lowest mark. A draw goes to the earlier one, because the later ones lean on it. */
export function weakest(given: Marked): { id: MarkId; does: string; href: "/interviews/spot" | "/interviews/round" | "/interviews/friend" | "/practice" } {
  const id = marks.reduce((low, one) => (given[one.id] < given[low.id] ? one : low), marks[0]).id;
  return { id, ...({
    understood: { does: "In your next round, don’t open any of the questions until you’ve thought of two of your own.", href: "/interviews/round" },
    found: { does: "Do a few with no code in them. Five minutes of telling questions apart helps this more than another hour of writing.", href: "/interviews/spot" },
    works: { does: "Write some smaller ones, and try each on an example by hand before you run it.", href: "/practice" },
    followed: { does: "Get somebody to be the interviewer. It’s hard to go quiet when there’s a person there.", href: "/interviews/friend" },
  } as const)[id] };
}
/** A question about you and a problem, neither of them one you've just had. */
export function drawMock(past: readonly MockRecord[], rounds: ReadonlySet<string>, seed: number): { about: string; problem: string } {
  const fewest = <T,>(list: readonly T[], times: (one: T) => number) => { const least = Math.min(...list.map(times)); return list.filter((one) => times(one) === least)[0]; };
  const all = patterns.flatMap((one) => one.problems.slice(1));
  return { about: fewest(mixed(aboutYou, seed), (one: AboutYou) => past.filter((had) => had.about === one.id).length).id, problem: fewest(mixed(all, seed + 1), (id) => 2 * past.filter((had) => had.problem === id).length + (rounds.has(id) ? 1 : 0)) };
}
export const approachName = (id: string | undefined) => patterns.find((one) => one.id === (id as PatternId))?.name;

/* ---------- What's kept ---------- */
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isTime = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;
const isWords = (value: unknown): value is readonly string[] => Array.isArray(value) && value.every((one) => typeof one === "string");
const isListOf = (value: unknown, good: (one: unknown) => boolean) => value === undefined || (Array.isArray(value) && value.every(good));
const isTest = (value: unknown) => isRecord(value) && typeof value.test === "string" && isTime(value.at) && isTime(value.minutes) && isWords(value.problems) && isWords(value.solved);
const isOpenTest = (value: unknown) => value === undefined || (isRecord(value) && typeof value.test === "string" && isWords(value.problems) && isTime(value.startedAt) && isRecord(value.solved) && Object.values(value.solved).every(isTime) && (value.opened === undefined || isWords(value.opened)));
const isMarks = (value: unknown) => isRecord(value) && marks.every((one) => isTime(value[one.id]));
const isMock = (value: unknown) => isRecord(value) && isTime(value.at) && isTime(value.minutes) && typeof value.about === "string" && typeof value.problem === "string" && isMarks(value.marks);
const isOpenMock = (value: unknown) => value === undefined || (isRecord(value) && typeof value.about === "string" && typeof value.problem === "string" && isTime(value.startedAt) && isTime(value.stage));
const isStories = (value: unknown) => value === undefined || (isRecord(value) && Object.values(value).every((one) => isRecord(one) && Object.values(one).every((words) => typeof words === "string")));
/** Everything here came later, so somebody's older record has none of it, and that's fine. */
export type Whole = {
  tests?: readonly TestRecord[]; openTest?: OpenTest; mocks?: readonly MockRecord[]; openMock?: OpenMock;
  stories?: Readonly<Partial<Record<StoryId, Story>>>; /** When each question about you was last said out loud. */ told?: Readonly<Record<string, number>>;
};
export const wholeIsReadable = (value: Record<string, unknown>) => isListOf(value.tests, isTest) && isOpenTest(value.openTest) && isListOf(value.mocks, isMock) && isOpenMock(value.openMock) && isStories(value.stories) && (value.told === undefined || (isRecord(value.told) && Object.values(value.told).every(isTime)));
/** The next question about you: ones never said out loud first, then the one from longest ago. */
export const nextAbout = (told: Readonly<Record<string, number>> = {}, not?: string): AboutYou => [...aboutYou].filter((one) => one.id !== not).sort((a, b) => (told[a.id] ?? 0) - (told[b.id] ?? 0))[0];
export const storiesReady = (kept: Whole["stories"] = {}) => storyIds.filter((id) => (kept[id]?.did?.trim().length ?? 0) > 0);
