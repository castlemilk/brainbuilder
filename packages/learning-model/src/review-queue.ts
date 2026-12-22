import type { AdaptiveState, MicroLesson } from "./adaptive";
import { planSessionPath, studyPlan } from "./study-plans";

export type ReviewQueueLocation = { view: "queue" | "spacing"; filter?: "due" | "upcoming"; subject?: string; size?: 1 | 2 | 4; limit?: number; idea?: string };
export const reviewQueueCopy = {
  intro: "Return to an idea after a gap.",
  scope: "Review dates are suggestions. Finish an idea’s checks and confidence choice to record another practice.",
  local: "Opening this queue or starting a review does not record practice. Learning records stay on this device and do not sync between devices.",
  order: "Available ideas are ordered by their saved review date, earliest first. Dates can change after practice.",
  spacing: [
    { title: "Complete an idea", body: "Work through the checks, then choose your confidence to record a practice. Opening a lesson or leaving before that choice does not complete it." },
    { title: "Choose the next gap", body: "Your checks and confidence shape the suggested review date for this idea. When the checks go well, Getting there and I can explain it can create a longer gap. Still fuzzy or a difficult attempt brings the next review sooner." },
    { title: "Return when ready", body: "You can practice before a suggested date. Successful early practice keeps the existing review date; a difficult attempt can move it sooner. Review dates and practice counts are not a measure of lasting understanding." },
  ],
};
export function reviewQueue(state: AdaptiveState, lessons: MicroLesson[], location: ReviewQueueLocation, now = Date.now()) {
  const all = studyPlan(state, lessons, { view: "recommendations" }, now);
  const practiced = all.recommendations.filter(item => item.attempts > 0 && item.dueAt !== undefined).sort((a, b) => a.dueAt! - b.dueAt! || a.index - b.index);
  const subject = location.subject ?? "All subjects", size = location.size === 1 || location.size === 4 ? location.size : 2;
  const matching = practiced.filter(item => subject === "All subjects" || item.lesson.subject === subject);
  const due = matching.filter(item => item.dueAt! <= now), upcoming = matching.filter(item => item.dueAt! > now);
  const availableIds = new Set(lessons.map(lesson => lesson.id));
  const unavailable = Object.entries(state.concepts).filter(([id, progress]) => !availableIds.has(id) && Number.isFinite(progress.attempts) && progress.attempts >= 1).length;
  return { subjects: all.subjects, subject, size, due, upcoming, rows: location.filter === "upcoming" ? upcoming : due, batch: due.slice(0, size), hasPractice: practiced.length > 0 || unavailable > 0, unavailable, detail: location.idea ? matching.find(item => item.lesson.id === location.idea) : undefined };
}
export function reviewQueuePath(location: ReviewQueueLocation) {
  const params = new URLSearchParams();
  if (location.filter === "upcoming") params.set("filter", "upcoming");
  if (location.subject && location.subject !== "All subjects") params.set("subject", location.subject);
  if (location.size && location.size !== 2) params.set("size", String(location.size));
  if (location.limit && location.limit > 6) params.set("limit", String(location.limit));
  const path = location.idea ? `/reviews/idea/${encodeURIComponent(location.idea)}` : location.view === "spacing" ? "/reviews/spacing" : "/reviews";
  return path + (params.size ? `?${params}` : "");
}
export function readReviewQueueLocation(pathname: string, search: string): ReviewQueueLocation {
  const params = new URLSearchParams(search), size = Number(params.get("size")), limit = Number(params.get("limit"));
  let idea: string | undefined;
  if (pathname.startsWith("/reviews/idea/")) { try { idea = decodeURIComponent(pathname.slice(14)); } catch { idea = "unavailable"; } }
  return { view: pathname === "/reviews/spacing" ? "spacing" : "queue", filter: params.get("filter") === "upcoming" ? "upcoming" : "due", subject: params.get("subject") ?? "All subjects", size: size === 1 || size === 4 ? size : 2, limit: Number.isSafeInteger(limit) && limit > 6 ? limit : 6, idea };
}
export function reviewSessionPath(ids: string[], location: ReviewQueueLocation) {
  return `${planSessionPath(ids)}&reviewReturn=${encodeURIComponent(reviewQueuePath(location))}`;
}
export function reviewSessionReturn(search: string): string | undefined {
  const value = new URLSearchParams(search).get("reviewReturn");
  if (!value) return undefined;
  // Accept only this app's review routes, and rebuild the canonical local path.
  const path = value.split("?")[0];
  if (path !== "/reviews" && path !== "/reviews/spacing" && !path.startsWith("/reviews/idea/")) return undefined;
  return reviewQueuePath(readReviewQueueLocation(path, value.includes("?") ? value.slice(value.indexOf("?")) : ""));
}
