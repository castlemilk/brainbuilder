import { readLearnerProfile, type LearnerProfile } from "@brainbuilder/learning-model";
export const learnerProfileKey = "brainbuilder.learner-session";

export function loadWebProfile(): { profile: LearnerProfile | null; blocked: boolean; notice: string } {
  try {
    const raw = window.localStorage.getItem(learnerProfileKey);
    return { profile: raw ? readLearnerProfile(JSON.parse(raw)) : null, blocked: false, notice: "" };
  } catch {
    return { profile: null, blocked: true, notice: "Your saved profile could not be read. Existing data is preserved; changes stay in this visit." };
  }
}
export function saveWebProfile(profile: LearnerProfile, blocked = false) {
  if (blocked) throw new Error("Existing unreadable profile is preserved");
  window.localStorage.setItem(learnerProfileKey, JSON.stringify(readLearnerProfile(profile)));
}
