import { localStudyDate, type AdaptiveState } from "./adaptive";

export const dailyGoalOptions = [1, 2, 4] as const;
export type DailyGoal = (typeof dailyGoalOptions)[number];
export type GoalsView = "today" | "edit" | "streak";
export const dailyGoalCopy = {
  intro: "A little practice, at your pace.",
  practice: "Finish an idea’s checks and choose your confidence. Repeats count. Course lesson completions and feed scrolling are tracked separately.",
  edit: "Set a daily practice target. Change it whenever you need.",
  change: "Changing your target updates today’s goal. Past learning days stay the same.",
  streak: "One practice makes a learning day, regardless of your daily target. Days follow the device’s local calendar. A gap starts a new streak when you return.",
  history: "Calculated from up to 365 retained learning dates. This is recorded activity, not a measure of understanding.",
  legacy: "Older records show learning days without complete practice totals. Their counts are minimums.",
  local: "Practice and goals stay on this device. They do not sync between devices.",
};
/** Calendar arithmetic avoids 23/25-hour DST days. */
export function offsetStudyDate(date: string, offset: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}
export function dailyGoalSnapshot(state: AdaptiveState, target: DailyGoal = 1, now = Date.now()) {
  const today = localStudyDate(now), yesterday = offsetStudyDate(today, -1);
  const dates = [...new Set(state.studyDates)].filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= today && (() => {try{return offsetStudyDate(date, 0) === date;}catch{return false;}})()).sort();
  const days = new Set(dates), recorded = state.dailyPractice?.[today];
  const count = recorded?.count ?? (days.has(today) ? 1 : 0), exact = recorded?.exact ?? !days.has(today);
  let longest = 0, run = 0, previous: string | undefined;
  for (const date of dates) { run = previous && offsetStudyDate(previous, 1) === date ? run + 1 : 1; longest = Math.max(longest, run); previous = date; }
  let current = 0, cursor = days.has(today) ? today : yesterday;
  while (days.has(cursor)) { current++; cursor = offsetStudyDate(cursor, -1); }
  const week = Array.from({ length: 7 }, (_, index) => { const date = offsetStudyDate(today, index - 6); return { date, practiced: days.has(date), today: date === today }; });
  return { today, target, count, exact, reached: count >= target, progress: Math.min(count, target), countLabel: `${exact ? "" : "At least "}${count} of ${target} ${target === 1 ? "practice" : "practices"}`, current, longest, practicedToday: days.has(today), week,
    streakLabel: current ? `${current} consecutive learning ${current === 1 ? "day" : "days"}` : "No current streak",
    encouragement: days.has(today) ? "Today is a learning day. Return whenever you’re ready." : current ? "Practice today to continue your streak." : "Your next practice starts a new learning day.",
  };
}
export function learningDayLabel(date: string) { return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); }
