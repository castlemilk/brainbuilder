import type { Confidence, ConceptProgress } from "./adaptive";

export const reflectionChoices: { id: Confidence; title: string; detail: string }[] = [
  { id: "again", title: "Still fuzzy", detail: "Review again soon" },
  { id: "okay", title: "Getting there", detail: "A little spacing" },
  { id: "confident", title: "I can explain it", detail: "Give it more time" },
];
export const sessionReviewCopy = {
  reflection: "What will you take with you?",
  prompt: "Explain it aloud in your own words. How ready would you feel to use this idea tomorrow?",
  complete: "Small session. Real progress.",
  caveat: "Practice records are not a measure of lasting understanding.",
  next: "Due reviews first, then something new. No countdown to race.",
};
export type SessionResult = { lessonId: string; title: string; score: number; checks: number; confidence: Confidence; dueAt: number };
export function reviewDate(timestamp: number) {
  return new Date(timestamp).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}
export function reviewStatus(progress?: ConceptProgress, now = Date.now()) {
  return !progress ? "New idea" : progress.dueAt <= now ? "Review ready" : `Review ${reviewDate(progress.dueAt)}`;
}
export function sessionResultLabel(result: SessionResult) {
  return `${Math.round(result.score * result.checks)} of ${result.checks} ${result.checks === 1 ? "check" : "checks"} without help`;
}
export function completionDescription(count: number) {
  return `You practiced ${count} ${count === 1 ? "idea" : "ideas"}. Your answers and confidence shaped your next review.`;
}
