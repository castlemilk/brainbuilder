import type { LearningMode } from "@brainbuilder/learning-model";

export const lessonModes = [
  { value: "visual", label: "Visual" },
  { value: "text", label: "Text" },
  { value: "audio", label: "Audio" },
  { value: "interactive", label: "Interactive" },
] as const satisfies readonly { value: LearningMode; label: string }[];

export function isLessonMode(value: unknown): value is LearningMode {
  return lessonModes.some((mode) => mode.value === value);
}
