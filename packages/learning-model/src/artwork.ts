/** Decorative cover art. Learning diagrams remain rendered from lesson data. */
export const learningArtworkKeys = [
  "discovery-atlas",
  "software-logic",
  "science-world",
  "design-studio",
  "history-archive",
  "play-workbench",
  "saved-library",
  "growing-understanding",
  "material-workshop",
  "child-development",
  "chance-table",
  "draw-and-return",
  "sample-notebook",
] as const;

export type LearningArtworkKey = (typeof learningArtworkKeys)[number];

const subjects: Record<string, LearningArtworkKey> = {
  "software engineering": "software-logic",
  algorithms: "software-logic",
  "data structures": "software-logic",
  "algorithms 101": "software-logic",
  science: "science-world",
  biology: "science-world",
  ecology: "science-world",
  design: "design-studio",
  history: "history-archive",
  "child development": "child-development",
  "everyday probability": "chance-table",
};
export function artworkForSubject(subject: string): LearningArtworkKey {
  const key = subject.trim().toLowerCase();
  return Object.hasOwn(subjects, key) ? subjects[key] : "discovery-atlas";
}

/** Only bundled artwork keys are accepted; imported lessons cannot request arbitrary URLs. */
export function artworkForLesson(lesson: {
  subject: string;
  presentation?: { artwork?: LearningArtworkKey };
}): LearningArtworkKey {
  return lesson.presentation?.artwork ?? artworkForSubject(lesson.subject);
}
