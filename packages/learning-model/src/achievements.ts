import { dailyPracticeIsReadable, readAdaptiveState, type AdaptiveState } from "./adaptive";

type Metric = "ideas" | "sessions" | "returns" | "days" | "machines" | "courses";
export const achievementFilters = [{ id: "all", label: "All" }, { id: "earned", label: "Earned" }, { id: "next", label: "Next" }] as const;
export type AchievementFilter = (typeof achievementFilters)[number]["id"];
export const milestoneDefinitions = [
  { id: "first-practice", title: "First practice", metric: "ideas", target: 1, unit: "idea", plural: "ideas", criterion: "Finish an idea’s checks and choose your confidence. Reading or opening a lesson alone does not count." },
  { id: "first-session", title: "First session", metric: "sessions", target: 1, unit: "session", plural: "sessions", criterion: "Finish every idea in a planned micro session, including its confidence choice. Leaving a session early does not finish it." },
  { id: "five-ideas", title: "Five ideas practiced", metric: "ideas", target: 5, unit: "idea", plural: "ideas", criterion: "Record practice for five different ideas. Practicing the same idea again does not increase this count." },
  { id: "return-to-idea", title: "Back to an idea", metric: "returns", target: 1, unit: "repeated idea", plural: "repeated ideas", criterion: "Practice the same idea at least twice. The two practices can happen on the same day." },
  { id: "three-days", title: "Three learning days", metric: "days", target: 3, unit: "learning day", plural: "learning days", criterion: "Record idea practice on three different calendar days. The days do not need to be consecutive." },
  { id: "five-sessions", title: "Five sessions finished", metric: "sessions", target: 5, unit: "session", plural: "sessions", criterion: "Finish five planned micro sessions. Each session counts once, however many ideas it contains." },
] as const satisfies readonly MilestoneDefinition[];
type MilestoneDefinition = { id: string; title: string; metric: Metric; target: number; unit: string; plural: string; criterion: string };
/** What somebody's done across the whole app, for an app that keeps track of all of it. */
export type WholeRecord = { /** Lessons, machines, workshops, problems and short lessons finished. */ things: number; machines: number; courses: number; /** Gone over a second time. */ again: number };
export const wholeMilestones = [
  { id: "first-practice", title: "First thing finished", metric: "ideas", target: 1, unit: "thing", plural: "things", criterion: "Finish anything: a lesson, a machine, a workshop, a problem or a short lesson. Opening one to look doesn’t count." },
  { id: "first-machine", title: "First machine built", metric: "machines", target: 1, unit: "machine", plural: "machines", criterion: "Build a machine and put it on the shelf." },
  { id: "five-ideas", title: "Five things finished", metric: "ideas", target: 5, unit: "thing", plural: "things", criterion: "Finish five different things. Doing the same one again is good for you, but it doesn’t add to this." },
  { id: "return-to-idea", title: "Gone back over something", metric: "returns", target: 1, unit: "thing", plural: "things", criterion: "Answer a question about something you’ve finished, or retune a machine." },
  { id: "three-days", title: "Three learning days", metric: "days", target: 3, unit: "day", plural: "days", criterion: "Finish something, or go back over it, on three different days. They don’t have to be in a row." },
  { id: "whole-course", title: "A whole course", metric: "courses", target: 1, unit: "course", plural: "courses", criterion: "Finish every lesson in a course. It gets a place on your shelf." },
] as const satisfies readonly MilestoneDefinition[];
export const achievementCopy = {
  intro: "Milestones from your practice on this device.",
  caveat: "Milestones record activity, not lasting understanding.",
  scope: "Idea practices and micro sessions count here. Course lesson completions and feed scrolling are tracked separately.",
  local: "Calculated from practice stored on this device. Not synced between devices.",
};
function validDay(day: unknown): day is string {
  if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  try { return new Date(`${day}T12:00:00Z`).toISOString().slice(0, 10) === day; } catch { return false; }
}
/** A malformed activity record must not be presented as an unearned milestone. */
export function activityRecordIsReadable(value: unknown): value is AdaptiveState {
  if (!value || typeof value !== "object") return false;
  const raw = value as AdaptiveState;
  if (!dailyPracticeIsReadable(raw.dailyPractice) || raw.version !== 1 || !raw.concepts || typeof raw.concepts !== "object" || Array.isArray(raw.concepts) || !Number.isInteger(raw.completedSessions) || raw.completedSessions < 0 || !Array.isArray(raw.studyDates) || !raw.studyDates.every(validDay)) return false;
  if (raw.dailyPractice && Object.keys(raw.dailyPractice).some(date => !raw.studyDates.includes(date))) return false;
  const parsed = readAdaptiveState(value);
  return Object.keys(raw.concepts).length === Object.keys(parsed.concepts).length && Object.values(raw.concepts).every(p => Number.isInteger(p.attempts));
}
/** With the whole record, milestones count everything. Without it, only practised ideas. */
export function achievementSnapshot(state: AdaptiveState, whole?: WholeRecord) {
  const practices = Object.values(state.concepts).filter(p => Number.isInteger(p.attempts) && p.attempts > 0);
  const metrics: Record<Metric, number> = { ideas: whole?.things ?? practices.length, machines: whole?.machines ?? 0, courses: whole?.courses ?? 0, sessions: Number.isInteger(state.completedSessions) ? Math.max(0, state.completedSessions) : 0, returns: whole?.again ?? practices.filter(p => p.attempts >= 2).length, days: new Set(state.studyDates.filter(validDay)).size };
  const milestones = (whole ? wholeMilestones : milestoneDefinitions).map((definition: MilestoneDefinition) => {
    const current = metrics[definition.metric], earned = current >= definition.target;
    return { ...definition, current, earned, status: earned ? "Milestone reached" : "Not reached yet", progress: Math.min(current, definition.target), progressLabel: `${Math.min(current, definition.target)} of ${definition.target} ${definition.target === 1 ? definition.unit : definition.plural}`, activityLabel: `${current} ${current === 1 ? definition.unit : definition.plural} recorded.` };
  });
  return { milestones, earned: milestones.filter(m => m.earned).length, total: milestones.length };
}
export type Milestone = ReturnType<typeof achievementSnapshot>["milestones"][number];
export function filterMilestones(milestones: Milestone[], filter: AchievementFilter) { return milestones.filter(m => filter === "all" || (filter === "earned" ? m.earned : !m.earned)); }
