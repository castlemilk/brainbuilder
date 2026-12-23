import { algorithmLessons, algorithmsId } from "./algorithms";
import type { Block, KitLesson } from "./types";

/**
 * The short version of a lesson: the idea in a sentence, one drawing that moves, and the mistake people make. It's put
 * together from the lesson itself, so the two never disagree.
 */
export type Explainer = { id: string; title: string; promise: string; idea: string; show?: Extract<Block, { kind: "walk" | "drive" | "model" }>; trap?: Extract<Block, { kind: "trap" }>; minutes: number; href: string };
function shorten(lesson: KitLesson): Explainer {
  const blocks = lesson.sections.flatMap((section) => section.blocks), first = <K extends Block["kind"]>(kind: K) => blocks.find((block): block is Extract<Block, { kind: K }> => block.kind === kind);
  return { id: lesson.id, title: lesson.title, promise: lesson.promise, idea: lesson.keeps[0].idea, show: first("walk") ?? first("drive") ?? first("model"), trap: first("trap"), minutes: lesson.minutes, href: `/courses/${algorithmsId}/lessons/${lesson.id}` };
}
export const explainers: readonly Explainer[] = algorithmLessons.map(shorten);
export const explainer = (lesson: string | undefined) => explainers.find((one) => one.id === lesson);
