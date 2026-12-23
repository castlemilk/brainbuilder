import { shortLesson } from "@brainbuilder/courseware/kit";
import { studyPlan, type MicroLesson } from "@brainbuilder/learning-model";
import { sessionDurations } from "./LearningPrimitives";
import { getLessons, getProgress } from "./store";

/** The ideas a link asks for, in order. Nothing when the first of them was imported or a single game was asked for: the older player takes those. */
export function shortQueue(search: string): readonly string[] | undefined {
  const params = new URLSearchParams(search);
  if (params.get("start") !== "1" || params.get("game")) return;
  const lessons = getLessons(), ideas = params.getAll("idea"), course = params.get("course"), one = params.get("lesson");
  const minutes = sessionDurations.find((value) => value === Number(params.get("minutes"))) ?? 5, subject = params.get("subject") ?? "All subjects";
  const queue = ideas.length ? [...new Set(ideas)].slice(0, 20).flatMap((id) => lessons.find((lesson) => lesson.id === id) ?? [])
    : course ? lessons.filter((lesson) => lesson.course?.id === course).sort((a, b) => a.course!.position - b.course!.position)
    : one ? lessons.filter((lesson) => lesson.id === one)
    : studyPlan(getProgress(), lessons, { view: "plan", subject: lessons.some((lesson) => lesson.subject === subject) ? subject : "All subjects", minutes }).queue.map((entry) => entry.lesson);
  return queue.length && shortLesson(queue[0].id) ? queue.map((lesson) => lesson.id) : undefined;
}
const sessionPath = (ids: readonly string[], more: readonly (readonly [string, string])[] = []) => `/learn?${new URLSearchParams([...ids.map((id): [string, string] => [ids.length === 1 ? "lesson" : "idea", id]), ["start", "1"], ...more.map(([key, value]): [string, string] => [key, value])])}`;
/** Where to go to start these ideas, if the first is a short lesson. */
export function shortSessionPath(lessons: readonly Pick<MicroLesson, "id" | "games">[]): string | undefined {
  const [first] = lessons;
  return first && shortLesson(first.id) && first.games.length > 1 ? sessionPath(lessons.map((lesson) => lesson.id)) : undefined;
}
/** The rest of a session, keeping the way back it came with. */
export const restOfSession = (ids: readonly string[], search: string) => sessionPath(ids, [...new URLSearchParams(search)].filter(([key]) => ["from", "returnTo", "reviewReturn"].includes(key)));
