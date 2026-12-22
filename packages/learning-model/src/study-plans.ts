import { sessionLength, type AdaptiveState, type MicroLesson } from "./adaptive";

export type PlanMinutes = 2 | 5 | 10;
export type StudyPlanLocation = { view: "plan" | "recommendations"; minutes?: PlanMinutes; subject?: string; anchor?: string; idea?: string; limit?: number };
export const planCopy = {
  intro: "Choose a manageable next session.",
  recommendations: "Choose an idea or see why it appears.",
  budget: "Time is a guide. Go at your own pace.",
  order: "Due reviews come first, followed by ideas new to your record, then ideas practiced less recently. Ties keep the library order.",
  scope: "Review dates are suggestions. Finish an idea’s checks and confidence choice to record practice.",
  local: "This plan is prepared for this visit. Choices and previews do not record practice. Learning records stay on this device and do not sync between devices.",
};
export function resolvePlanIdeas(ids: readonly string[], lessons: MicroLesson[]): MicroLesson[] {
  const library = new Map<string, MicroLesson>();
  for (const lesson of lessons) if (!library.has(lesson.id)) library.set(lesson.id, lesson);
  return [...new Set(ids)].slice(0, 4).flatMap(id => library.has(id) ? [library.get(id)!] : []);
}
export function studyPlan(state: AdaptiveState, lessons: MicroLesson[], location: StudyPlanLocation, now = Date.now()) {
  const library = resolvePlanLibrary(lessons);
  const subjects = [...new Set(library.map(lesson => lesson.subject))];
  const subject = location.subject ?? "All subjects";
  const minutes: PlanMinutes = location.minutes === 2 || location.minutes === 10 ? location.minutes : 5;
  const recommendations = library.filter(lesson => subject === "All subjects" || lesson.subject === subject).map((lesson, index) => {
    const p = state.concepts[lesson.id];
    const attempts = p && Number.isFinite(p.attempts) ? Math.max(0, Math.floor(p.attempts)) : 0;
    const dueAt = attempts && Number.isFinite(p.dueAt) ? p.dueAt : undefined;
    const kind = !attempts ? "new" : dueAt !== undefined && dueAt <= now ? "due" : "practiced";
    const label = kind === "new" ? "New to your record" : kind === "due" ? "Ready for review" : "Practiced before";
    const reason = kind === "new" ? "This idea has no saved practice record." : kind === "due" ? "The saved review date has arrived." : "This idea has a saved practice record. You can revisit it at any time.";
    const lastAt = attempts && Number.isFinite(p.lastPracticedAt) ? p.lastPracticedAt : undefined;
    return { lesson, index, attempts, dueAt, lastAt, kind, label, reason };
  }).sort((a, b) => {
    const rank = { due: 0, new: 1, practiced: 2 };
    return rank[a.kind as keyof typeof rank] - rank[b.kind as keyof typeof rank] ||
      (a.kind === "due" && b.kind === "due" ? a.dueAt! - b.dueAt! : a.kind === "practiced" && b.kind === "practiced" ? (a.lastAt ?? 0) - (b.lastAt ?? 0) : 0) || a.index - b.index;
  });
  const anchor = recommendations.find(item => item.lesson.id === location.anchor);
  const queue = (anchor ? [anchor, ...recommendations.filter(item => item !== anchor)] : recommendations).slice(0, sessionLength(minutes));
  return { subjects, subject, minutes, recommendations, queue, anchor, missingAnchor: !!location.anchor && !anchor,
    detail: location.idea ? recommendations.find(item => item.lesson.id === location.idea) : undefined };
}
function resolvePlanLibrary(lessons: MicroLesson[]) {
  const library = new Map<string, MicroLesson>();
  for (const lesson of lessons) if (!library.has(lesson.id)) library.set(lesson.id, lesson);
  return [...library.values()];
}
export function studyPlanPath(location: StudyPlanLocation) {
  const params = new URLSearchParams();
  if (location.minutes && location.minutes !== 5) params.set("minutes", String(location.minutes));
  if (location.subject && location.subject !== "All subjects") params.set("subject", location.subject);
  if (location.anchor) params.set("first", location.anchor);
  if (location.limit && location.limit > 6) params.set("limit", String(location.limit));
  if (location.idea && location.view === "plan") params.set("from", "plan");
  const path = location.idea ? `/recommendations/${encodeURIComponent(location.idea)}` : location.view === "plan" ? "/study-plans" : "/recommendations";
  return path + (params.size ? `?${params}` : "");
}
export function readStudyPlanLocation(pathname: string, search: string): StudyPlanLocation {
  const params = new URLSearchParams(search), minutes = Number(params.get("minutes")), limit = Number(params.get("limit"));
  let idea: string | undefined;
  if (pathname.startsWith("/recommendations/")) { try { idea = decodeURIComponent(pathname.slice(17)); } catch { idea = "unavailable"; } }
  return { view: pathname === "/study-plans" || params.get("from") === "plan" ? "plan" : "recommendations", minutes: minutes === 2 || minutes === 10 ? minutes : 5, subject: params.get("subject") ?? "All subjects", anchor: params.get("first") ?? undefined, idea, limit: Number.isSafeInteger(limit) && limit > 6 ? limit : 6 };
}
export function planSessionPath(ids: readonly string[]) {
  const params = new URLSearchParams({ start: "1" });
  [...new Set(ids)].slice(0, 4).forEach(id => params.append("idea", id));
  return `/learn?${params}`;
}
