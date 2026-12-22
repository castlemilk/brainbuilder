import { localStudyDate, type AdaptiveState } from "./adaptive";
import { offsetStudyDate } from "./daily-goals";

export type ActivityView = "calendar" | "history";
export type ActivityScope = "all" | "month";
export type ActivityLocation = { view: ActivityView; month?: string; date?: string; scope?: ActivityScope };
export const activityCopy = {
  intro: "Your recorded practice, day by day.",
  retention: "Up to 365 learning dates are kept on this device. Older activity may be outside this record. Records do not sync between devices.",
  criteria: "A practice counts after finishing an idea’s checks and choosing confidence. Repeats count. Course completions and feed scrolling are separate.",
  detail: "This day’s record contains a practice total. Individual lessons and session times aren’t listed.",
  legacy: "Older records show a learning day without a complete practice total. This count is a minimum.",
};
export function validActivityDate(value: string): boolean { try { return /^\d{4}-\d{2}-\d{2}$/.test(value) && offsetStudyDate(value, 0) === value; } catch { return false; } }
export function validActivityMonth(value?: string): value is string { return !!value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value); }
export function shiftActivityMonth(month: string, offset: number) {
  const total = Math.max(0, Math.min(119999, Number(month.slice(0, 4)) * 12 + Number(month.slice(5)) - 1 + offset));
  return `${String(Math.floor(total / 12)).padStart(4, "0")}-${String(total % 12 + 1).padStart(2, "0")}`;
}
export function activityDateLabel(date: string) { return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
export function activityMonthLabel(month: string) { return new Date(`${month}-01T12:00:00`).toLocaleDateString(undefined, { month: "long", year: "numeric" }); }
export function practiceDay(state: AdaptiveState, date: string) {
  const stored = state.dailyPractice?.[date], practiced = state.studyDates.includes(date);
  const count = practiced ? stored?.count ?? 1 : 0, exact = practiced ? stored?.exact ?? false : true;
  return { date, count, exact, practiced, countLabel: `${exact ? "" : "At least "}${count} ${count === 1 ? "practice" : "practices"}`, status: practiced ? "Practiced" : "No practice recorded" };
}
export function activityCalendar(state: AdaptiveState, requestedMonth?: string, now = Date.now()) {
  const today = localStudyDate(now), currentMonth = today.slice(0, 7);
  const dates = [...new Set(state.studyDates)].filter(date => validActivityDate(date) && date <= today).sort();
  const baseline = shiftActivityMonth(currentMonth, -11), earliest = dates[0]?.slice(0, 7);
  const minMonth = earliest && earliest < baseline ? earliest : baseline;
  const month = validActivityMonth(requestedMonth) && requestedMonth >= minMonth && requestedMonth <= currentMonth ? requestedMonth : currentMonth;
  const first = `${month}-01`, weekday = (new Date(`${first}T12:00:00Z`).getUTCDay() + 6) % 7;
  const days = Array.from({ length: 31 }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`).filter(validActivityDate).map(date => ({ ...practiceDay(state, date), ...(date > today ? {count:0,exact:true,practiced:false,countLabel:"Future date",status:"Future date"} : {}), future: date > today, today: date === today }));
  const history = [...dates].reverse().map(date => practiceDay(state, date));
  return { today, currentMonth, month, minMonth, previous: shiftActivityMonth(month, -1), next: shiftActivityMonth(month, 1), canPrevious: month > minMonth, canNext: month < currentMonth, days, leading: weekday, history, monthHistory: history.filter(day => day.date.startsWith(month)), monthLabel: activityMonthLabel(month) };
}
export function activityPath(location: ActivityLocation) {
  const params = new URLSearchParams();
  if (location.month) params.set("month", location.month);
  if (location.scope === "month") params.set("scope", "month");
  if (location.date) params.set("from", location.view);
  const base = location.date ? `/activity/day/${location.date}` : location.view === "history" ? "/activity/history" : "/activity";
  return base + (params.size ? `?${params}` : "");
}
