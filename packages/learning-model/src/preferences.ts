export type LearningPreferences = { version: 1; motion: "system" | "reduced"; dailyGoal?: 1 | 2 | 4 };
export const learningPreferencesKey = "brainbuilder.preferences.v1";
export const defaultLearningPreferences = (): LearningPreferences => ({ version: 1, motion: "system" });
export const motionOptions = [
  { value: "system", label: "Follow device", description: "Use your device’s reduced-motion setting." },
  { value: "reduced", label: "Reduce animations", description: "Keep transitions still and step through walkthroughs manually." },
] as const;
export function readLearningPreferences(value: unknown): LearningPreferences {
  if (value === null) return defaultLearningPreferences();
  if (!value || typeof value !== "object") throw new Error("Invalid preferences");
  const p = value as Record<string, unknown>;
  if (p.version !== 1 || (p.motion !== "system" && p.motion !== "reduced")) throw new Error("Invalid preferences");
  if (p.dailyGoal !== undefined && ![1, 2, 4].includes(p.dailyGoal as number)) throw new Error("Invalid daily goal");
  return { version: 1, motion: p.motion, ...(p.dailyGoal === undefined ? {} : { dailyGoal: p.dailyGoal as 1 | 2 | 4 }) };
}
export const motionIsReduced = (preferences: LearningPreferences, deviceReduced: boolean) => deviceReduced || preferences.motion === "reduced";
