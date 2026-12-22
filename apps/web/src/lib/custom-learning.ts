import type { FeedBite, LearningHome, LearningMode, LearningPath, Quiz } from "@brainbuilder/learning-model";
import { lessonModes } from "./lesson-modes";

export type CustomLearningKind = "topic" | "book" | "skill";
export type CustomLearningDraft = { title: string; kind: CustomLearningKind; mode: LearningMode };
export type CustomPathRecord = CustomLearningDraft & { id: string; completed: string[] };

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Stable keys also keep earlier saved links to the first lesson valid.
const modules = ["foundations", "key-ideas", "practice-loop", "teach-back"] as const;
export function moduleBiteId(pathId: string, moduleId?: string) {
  return !moduleId || moduleId === pathId + "-foundations" ? pathId + "-bite" : moduleId + "-bite";
}

export function createPathRecord(draft: CustomLearningDraft, existing: CustomPathRecord[]): CustomPathRecord {
  const title = draft.title.trim();
  const previous = existing.find(
    (item) => item.kind === draft.kind && item.title.toLowerCase() === title.toLowerCase(),
  );
  if (previous) return { ...previous, mode: draft.mode };
  const base = "custom-" + (slugify(title) || "learning");
  // A title may itself end with a module key. Never let its first bite
  // shadow a second path's follow-up exercise.
  const reserved = modules.some((key) => base.endsWith("-" + key));
  let id = base;
  for (let suffix = 2; (reserved && id === base) || existing.some((item) => item.id === id); suffix++) {
    id = base + "-" + suffix;
  }
  return { ...draft, title, id, completed: [] };
}

type Exercise = {
  module: string;
  heading: string;
  prompt: string;
  question: string;
  options: Quiz["options"];
  correctOptionId: string;
  feedback: string;
  hint: string;
  notes: string[];
};

function exercises(title: string): Exercise[] {
  return [
    {
      module: "Foundations",
      heading: title + " in one focused sprint",
      prompt: `Pick one idea from ${title}. Explain it in your own words and give an example of where you could use it.`,
      question: `What is the best next step for ${title}?`,
      options: [
        { id: "teach-back", label: "Teach it back with one example" },
        { id: "collect-quotes", label: "Collect more quotes before acting" },
        { id: "skip-practice", label: "Skip practice until later" },
      ],
      correctOptionId: "teach-back",
      feedback: "Explaining an example in your own words makes gaps easier to spot.",
      hint: "Which option makes you explain the idea yourself?",
      notes: [
        "Start with a sentence you could explain to a friend. Leave room to get it wrong.",
        "Add a specific example. Where would you see this idea at work?",
        "Close your notes and explain the connection aloud. Revisit the part that felt hardest.",
      ],
    },
    {
      module: "Key ideas",
      heading: `Find the key idea in ${title}`,
      prompt: `Think of two examples from ${title}. What do they have in common? Change one detail until the same idea no longer applies.`,
      question: "How could you check whether you found the important detail?",
      options: [
        { id: "repeat", label: "Memorise the first example" },
        { id: "compare", label: "Compare an example with a near miss" },
        { id: "rename", label: "Give the idea a shorter name" },
      ],
      correctOptionId: "compare",
      feedback: "A near miss helps you identify which detail changes the outcome.",
      hint: "Look for a way to change one thing and see the difference.",
      notes: [
        "Choose an example that fits your idea and list its important features.",
        "Change just one feature. Would you still call this an example?",
        "Describe the smallest change that makes the idea stop working.",
      ],
    },
    {
      module: "Practice loop",
      heading: `Practise recalling ${title}`,
      prompt: `Close your notes. Write a question about ${title}, answer it from memory, then check the source and correct one detail.`,
      question: "When should you look at your notes during a recall exercise?",
      options: [
        { id: "during", label: "While copying the answer" },
        { id: "never", label: "Never, even if unsure" },
        { id: "after", label: "After trying an answer from memory" },
      ],
      correctOptionId: "after",
      feedback: "Trying first shows what you can recall. Checking afterwards gives you a chance to correct it.",
      hint: "Give yourself a chance to remember before checking your work.",
      notes: [
        "Write a short question on one side of a card. Put the answer on the back.",
        "Try the question without looking. Say the answer before turning the card over.",
        "Check your answer. If something was missing, schedule another attempt tomorrow.",
      ],
    },
    {
      module: "Teach back",
      heading: `Explain ${title} to someone new`,
      prompt: `Explain one idea from ${title} without jargon. Imagine someone asks why it works. Try a fresh example and describe where it might break down.`,
      question: "Your listener can repeat the definition. How can you check their understanding?",
      options: [
        { id: "apply", label: "Ask them to apply it to a fresh example" },
        { id: "repeat", label: "Ask for the definition again" },
        { id: "read", label: "Read the explanation aloud twice" },
      ],
      correctOptionId: "apply",
      feedback: "Applying the idea in a new setting reveals whether the explanation made sense.",
      hint: "Look for a way to use the idea in a different setting.",
      notes: [
        "Imagine a listener who has never heard the term. Begin with something they already know.",
        "Tell a short story about when the idea would be useful.",
        "Ask the listener to make up a different example. Their answer shows what to clarify.",
      ],
    },
  ];
}

function buildCustomLearningSurface(record: CustomPathRecord) {
  const { id, title, mode, kind, completed } = record;
  const modes = [mode, ...lessonModes.map(({ value }) => value).filter((value) => value !== mode)];
  const steps = exercises(title).map((exercise, index) => {
    const moduleId = id + "-" + modules[index];
    const biteId = moduleBiteId(id, moduleId);
    const bite: FeedBite & { notes: string[] } = {
      notes: exercise.notes,
      id: biteId,
      topic: title,
      title: exercise.heading,
      prompt: exercise.prompt,
      durationSeconds: 55,
      modes,
      saved: false,
    };
    const { question, options, correctOptionId, feedback, hint } = exercise;
    const quiz = { id: biteId.replace(/-bite$/, "-quiz"), question, options, correctOptionId, feedback, hint };
    return { moduleId, title: exercise.module, bite, quiz, done: completed.includes(biteId) };
  });
  const next = steps.find((step) => !step.done);
  const path: LearningPath = {
    id,
    title,
    subtitle: `Custom ${kind} path · ${steps.length} micro lessons`,
    accent: kind === "book" ? "ember" : kind === "skill" ? "violet" : "teal",
    progress: steps.filter((step) => step.done).length / steps.length,
    modules: steps.map((step) => ({
      id: step.moduleId,
      title: step.title,
      status: step.done ? "complete" : step === next ? "current" : "locked",
      progress: step.done ? 1 : 0,
    })),
  };
  const playground: LearningHome["playgrounds"][number] = {
    id: id + "-lab",
    title: `Build ${title} recall loop`,
    concept: id.slice("custom-".length),
    interaction: "fill-table",
    description: `Fill a cue, example, practice, and teach-back loop for ${title}.`,
    xpReward: 10,
  };
  return { path, steps, playground };
}

export function withCustomPaths(home: LearningHome, records: CustomPathRecord[]): LearningHome {
  if (!records.length) return home;
  const surfaces = records.map((record) => buildCustomLearningSurface(record));
  const steps = surfaces.flatMap((surface) => surface.steps);
  return {
    ...home,
    topics: [...records.map(({ id, title }) => ({ id, label: title, selected: false })), ...home.topics],
    paths: [...surfaces.map((surface) => surface.path), ...home.paths],
    feed: [...steps.map((step) => step.bite), ...home.feed],
    quizzes: [...steps.map((step) => step.quiz), ...home.quizzes],
    playgrounds: [...surfaces.map((surface) => surface.playground), ...home.playgrounds],
  };
}

export function customPathForBite(home: LearningHome, biteId: string) {
  if (!biteId.startsWith("custom-")) return;
  return home.paths.find(
    (path) =>
      path.id.startsWith("custom-") && path.modules.some((module) => moduleBiteId(path.id, module.id) === biteId),
  );
}
