import { patterns, type PatternId, type Unseen } from "./patterns";
import { wholeIsReadable, type Whole } from "./timed";
import { unseen } from "./unseen";

/** What somebody's done to get ready, and when each thing should come back. Kept on the device. */
export const interviewsKey = "brainbuilder.interviews.v1";
/** How a practice round went: alone, with a nudge, or after looking at the answer. */
export type How = "alone" | "nudged" | "looked";
type Again = { /** Good ones in a row. */ runs: number; at: number; due: number };
export type RoundRecord = Again & { how: How; minutes: number };
/** A round that's been started, so that closing the app in the middle doesn't lose it. */
export type OpenRound = { problem: string; stage: number; startedAt: number; how: How };
export type Interviews = Whole & {
  version: 1;
  /** Unseen questions answered. */ spots: Readonly<Record<string, Again>>;
  /** Problems done with the lines given. */ lines: Readonly<Record<string, number>>;
  /** Problems done with the plan beside them. */ plan: Readonly<Record<string, number>>;
  rounds: Readonly<Record<string, RoundRecord>>;
  open?: OpenRound;
};
export const emptyInterviews = (): Interviews => ({ version: 1, spots: {}, lines: {}, plan: {}, rounds: {} });
const day = 86_400_000, most = <T>(list: readonly T[], at: number) => list[Math.min(at, list.length) - 1];
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isTime = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;
const isAgain = (value: unknown): value is Again => isRecord(value) && isTime(value.runs) && isTime(value.at) && isTime(value.due);
const isHow = (value: unknown): value is How => value === "alone" || value === "nudged" || value === "looked";
const isRound = (value: unknown): value is RoundRecord => isAgain(value) && "how" in value && isHow(value.how) && "minutes" in value && isTime(value.minutes);
const isOpen = (value: unknown): value is OpenRound => isRecord(value) && typeof value.problem === "string" && isTime(value.stage) && isTime(value.startedAt) && isHow(value.how);
const every = (value: unknown, good: (one: unknown) => boolean) => isRecord(value) && Object.values(value).every(good);
export const interviewsAreReadable = (value: unknown): value is Interviews => isRecord(value) && value.version === 1 && every(value.spots, isAgain) && every(value.lines, isTime) && every(value.plan, isTime) && every(value.rounds, isRound) && (value.open === undefined || isOpen(value.open)) && wholeIsReadable(value);
export const readInterviews = (value: unknown): Interviews => (interviewsAreReadable(value) ? value : emptyInterviews());

/** Right first time comes back in 2, 7, then 21 days. A slip comes back today. */
export function spotted(state: Interviews, id: string, right: boolean, now: number): Interviews {
  const runs = right ? (state.spots[id]?.runs ?? 0) + 1 : 0;
  return { ...state, spots: { ...state.spots, [id]: { runs, at: now, due: right ? now + most([2, 7, 21], runs) * day : now } } };
}
export const practised = (state: Interviews, level: "lines" | "plan", problem: string, now: number): Interviews => ({ ...state, [level]: { ...state[level], [problem]: now } });
export const openRound = (state: Interviews, open: OpenRound): Interviews => ({ ...state, open });
/** Alone, it comes back in 3, 10, then 30 days. With a nudge it's 3 days, and after looking it's tomorrow. */
export function roundDone(state: Interviews, problem: string, how: How, minutes: number, now: number): Interviews {
  const runs = how === "alone" ? (state.rounds[problem]?.runs ?? 0) + 1 : 0, wait = how === "alone" ? most([3, 10, 30], runs) : how === "nudged" ? 3 : 1;
  const { open: _, ...rest } = state;
  return { ...rest, rounds: { ...state.rounds, [problem]: { runs, at: now, due: now + wait * day, how, minutes } } };
}
export const daysUntil = (due: number, now: number) => Math.max(0, Math.round((due - now) / day));

/** The next few unseen questions: slips first, then new ones, then ones that are due. Never the same approach twice running if it can be helped. */
export function nextUnseen(state: Interviews, now: number, count = 5, among: readonly Unseen[] = unseen): Unseen[] {
  const worth = (one: Unseen) => { const past = state.spots[one.id]; return !past ? 1 : past.due > now ? 3 : past.runs === 0 ? 0 : 2; };
  const left = among.map((one, i) => ({ one, i, worth: worth(one), at: state.spots[one.id]?.at ?? 0 })).sort((a, b) => a.worth - b.worth || a.at - b.at || a.i - b.i), out: Unseen[] = [];
  while (out.length < count && left.length) { const at = Math.max(0, left.findIndex(({ one }) => one.fits !== out.at(-1)?.fits)); out.push(left.splice(at, 1)[0].one); }
  return out;
}
/** Four approaches to pick from: the one that fits, the ones that tempt, and others to make it up. */
export function optionsFor(one: Unseen, fits: PatternId = one.fits): PatternId[] {
  const ids = patterns.map((pattern) => pattern.id), from = ids.indexOf(fits), others = [...ids.slice(from + 1), ...ids.slice(0, from)];
  const wanted = [...new Set([fits, one.fits, ...one.tempting.map(([id]) => id), ...others])].slice(0, 4);
  return ids.filter((id) => wanted.includes(id));
}

export const roundsDue = (state: Interviews, now: number) => Object.entries(state.rounds).filter(([, one]) => one.due <= now).sort(([, a], [, b]) => a.due - b.due).map(([id]) => id);
/** The problem for a round when nobody's picked one: what's due, then new ones from approaches that have been learned, taken in turn. */
export function nextRound(state: Interviews, learned: readonly PatternId[], now: number): string {
  const [due] = roundsDue(state, now); if (due) return due;
  const known = patterns.filter((one) => learned.includes(one.id)), from = known.length ? known : patterns.slice(0, 1);
  for (let at = 0; at < Math.max(...from.map((one) => one.problems.length)); at += 1) for (const one of from) { const id = one.problems[at]; if (id && !state.rounds[id]) return id; }
  const oldest = Object.entries(state.rounds).sort(([, a], [, b]) => a.due - b.due)[0];
  return oldest?.[0] ?? from[0].problems[0];
}

/** One thing to do next, in the order that helps most. */
export type Step =
  | { do: "lesson"; lesson: string }
  | { do: "lines" | "plan" | "round"; problem: string; again?: true }
  | { do: "spot" };
/** The first problem of an approach starts with its lines, and the second with a plan. After that there's no help. */
export function stepsFor(id: PatternId): Step[] {
  const { lesson, problems } = patterns.find((one) => one.id === id)!;
  return [{ do: "lesson", lesson }, ...problems.flatMap((problem, i): Step[] => [...(i === 0 ? [{ do: "lines" as const, problem }] : i === 1 ? [{ do: "plan" as const, problem }] : []), { do: "round", problem }])];
}
export function nextStep(state: Interviews, lessonDone: (lesson: string) => boolean, opening: readonly string[], now: number): Step | undefined {
  const [due] = roundsDue(state, now); if (due) return { do: "round", problem: due, again: true };
  const lesson = opening.find((one) => !lessonDone(one)); if (lesson) return { do: "lesson", lesson };
  const done = (step: Step) => (step.do === "lesson" ? lessonDone(step.lesson) : step.do === "spot" ? true : step.do === "round" ? !!state.rounds[step.problem] : !!state[step.do][step.problem] || !!state.rounds[step.problem]);
  const seen = Object.keys(state.spots).length;
  let learned = 0;
  for (const one of patterns) {
    // The first two problems, then on to the next approach. The harder ones come round again once every approach has been met.
    const next = stepsFor(one.id).slice(0, 5).find((step) => !done(step)); if (next) return next;
    learned += 1;
    if (learned >= 2 && seen < Math.min((learned - 1) * 5, unseen.length)) return { do: "spot" };
  }
  for (const one of patterns) { const next = stepsFor(one.id).find((step) => !done(step)); if (next) return next; }
  return nextUnseen(state, now, 1).some((one) => (state.spots[one.id]?.due ?? 0) <= now) ? { do: "spot" } : undefined;
}
