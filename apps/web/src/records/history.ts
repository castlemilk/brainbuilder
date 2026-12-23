import { buildAlgorithmsDataStructuresCourse, dpWorkshopComplete, dpWorkshopSummary, dynamicProgrammingLessons, type Course } from "@brainbuilder/courseware";
import { algorithmChapters, algorithmLesson, algorithmOrder, algorithmsId, courseStanding, dueKeeps, kitCourses, lessonKey, taughtCourses, type Courses, type DueKeep, type PictureId } from "@brainbuilder/courseware/kit";
import type { PartId } from "@brainbuilder/design-system";
import { benchPlan, codingProblems, machineName, machines, type AdaptiveState, type AnyMachine, type MicroLesson, type Workshop } from "@brainbuilder/learning-model";
import { useEffect, useState } from "react";
import { getLessons, getProgress, learningChanged } from "../adaptive/store";
import { getCourses } from "../courses/store";
import { readDPWorkshop } from "../dp/dp-storage";
import { readEnrollment } from "../paths/enrollment";
import { readPracticeProgress } from "../practice/storage";
import { getWorkshop } from "../workshop/store";

/**
 * Everything somebody's finished or part way through, whichever part of the app it happened in. Each part keeps its own
 * notes, so this is the one place that reads them all. The bench, the shelf and Progress say the same thing because
 * they all ask here.
 */
export type Picture = { course: PictureId } | { part: PartId } | { topic: string };
export type DoneKind = "lesson" | "machine" | "workshop" | "problem" | "idea";
/** Older saves didn't keep a date for everything, so `at` can be missing. */
export type Done = { id: string; kind: DoneKind; title: string; from?: string; href: string; at?: number };
export type Underway = { id: string; kind: "machine" | "course"; title: string; /** What comes next in it. */ next: string; resuming: boolean; href: string; at: number; done: number; total: number; unit: string; picture: Picture };
/** Something big enough to stand on the shelf. */
export type Keepsake = { id: string; title: string; note: string; href: string; at?: number; picture: Picture };
export type History = {
  done: Done[]; underway: Underway[]; keepsakes: Keepsake[];
  /** Whole courses, however many lessons they have. */
  courses: number;
  /** Things gone over a second time. */
  again: number;
  due: { keeps: DueKeep[]; machines: AnyMachine[]; ideas: number; /** When the next one's ready, if none are now. */ next?: number };
};
export type Sources = {
  workshop: Workshop; courses: Courses; progress: AdaptiveState; lessons: readonly MicroLesson[];
  /** Lessons marked done on the long course. */
  enrolled: Readonly<Record<string, boolean>>;
  workshops: readonly { id: string; done: boolean; begun: boolean; at?: number; doneAt?: number }[];
  solved: Readonly<Record<string, string>>;
};

const algorithmsTitle = "Algorithms & Data Structures";
const latest = (...times: (number | undefined)[]) => { const known = times.filter((time): time is number => !!time); return known.length ? Math.max(...known) : undefined; };
const newest = (a: { at?: number }, b: { at?: number }) => (b.at ?? 0) - (a.at ?? 0);

export function gatherHistory({ workshop, courses, progress, lessons, enrolled, workshops, solved }: Sources, now = Date.now()): History {
  const record = (course: string, lesson: string) => courses.lessons[lessonKey(course, lesson)];
  // Opening a lesson to look at it isn't starting it. Getting past the first part is.
  const begun = (course: string, lesson: string) => { const one = record(course, lesson); return !!one && !one.doneAt && (one.section > 0 || Object.keys(one.first).length > 0); };
  const plan = benchPlan(workshop, now);
  const longDone = (id: string) => !!enrolled[id] || !!record(algorithmsId, id)?.doneAt;
  const longTitle = (id: string) => algorithmLesson(id)?.title ?? id;
  const lessonAt = (course: string, id: string) => `/courses/${course}/lessons/${id}`;

  const done: Done[] = [
    ...plan.built.map((one): Done => ({ id: `machine:${one.id}`, kind: "machine", title: machineName(workshop, one.id), href: `/shelf/${one.id}`, at: workshop.machines[one.id]!.builtAt })),
    ...kitCourses.flatMap((course) => course.lessons.flatMap((lesson): Done[] => { const at = record(course.id, lesson.id)?.doneAt; return at ? [{ id: `${course.id}/${lesson.id}`, kind: "lesson", title: lesson.title, from: course.title, href: lessonAt(course.id, lesson.id), at }] : []; })),
    ...algorithmOrder.filter(longDone).map((id): Done => ({ id: `${algorithmsId}/${id}`, kind: "lesson", title: longTitle(id), from: algorithmsTitle, href: lessonAt(algorithmsId, id), at: record(algorithmsId, id)?.doneAt })),
    ...workshops.filter((one) => one.done).map((one): Done => ({ id: `dynamic-programming/${one.id}`, kind: "workshop", title: dynamicProgrammingLessons.find((lesson) => lesson.id === one.id)!.title, from: "Dynamic programming", href: lessonAt("dynamic-programming", one.id), at: one.doneAt })),
    ...codingProblems.filter((problem) => solved[problem.id]).map((problem): Done => ({ id: `problem:${problem.id}`, kind: "problem", title: problem.title, href: `/practice/${problem.id}`, at: Date.parse(solved[problem.id]) || undefined })),
    ...lessons.filter((lesson) => progress.concepts[lesson.id]?.attempts > 0).map((lesson): Done => ({ id: `idea:${lesson.id}`, kind: "idea", title: lesson.title, from: lesson.subject, href: `/learn?lesson=${encodeURIComponent(lesson.id)}&start=1`, at: progress.concepts[lesson.id].lastPracticedAt })),
  ].sort(newest);

  const underway: Underway[] = [
    ...machines.filter((one) => workshop.machines[one.id] && !workshop.machines[one.id]!.builtAt).map((one): Underway => { const at = workshop.machines[one.id]!; return { id: `machine:${one.id}`, kind: "machine", title: one.title, next: one.promise, resuming: true, href: `/build/${one.id}`, at: at.at ?? at.startedAt, done: Math.min(at.beat, one.beats.length), total: one.beats.length + 1, unit: "step", picture: { part: one.part } }; }),
    ...kitCourses.flatMap((course): Underway[] => {
      const standing = courseStanding(courses, course), open = course.lessons.filter((lesson) => begun(course.id, lesson.id)).sort((a, b) => record(course.id, b.id)!.at - record(course.id, a.id)!.at)[0];
      const next = open ?? course.lessons.find((lesson) => !record(course.id, lesson.id)?.doneAt);
      return next && (standing.done > 0 || open) ? [{ id: course.id, kind: "course", title: course.title, next: next.title, resuming: !!open, href: lessonAt(course.id, next.id), at: standing.touched, done: standing.done, total: course.lessons.length, unit: "lesson", picture: { course: course.picture } }] : [];
    }),
  ];
  const longFinished = algorithmOrder.filter(longDone), longOpen = algorithmOrder.filter((id) => !longDone(id) && begun(algorithmsId, id)).sort((a, b) => record(algorithmsId, b)!.at - record(algorithmsId, a)!.at)[0];
  if ((longFinished.length || longOpen) && longFinished.length < algorithmOrder.length) {
    // After the last one they finished, not back at the first gap: people start where they like.
    const last = [...longFinished].sort((a, b) => (record(algorithmsId, b)?.doneAt ?? 0) - (record(algorithmsId, a)?.doneAt ?? 0))[0];
    const next = longOpen ?? algorithmOrder.slice(algorithmOrder.indexOf(last) + 1).find((id) => !longDone(id)) ?? algorithmOrder.find((id) => !longDone(id))!;
    underway.push({ id: algorithmsId, kind: "course", title: algorithmsTitle, next: longTitle(next), resuming: !!longOpen, href: lessonAt(algorithmsId, next), at: latest(...[...longFinished, next].map((id) => record(algorithmsId, id)?.at)) ?? 0, done: longFinished.length, total: algorithmOrder.length, unit: "lesson", picture: { course: "card-drawer" } });
  }
  const tables = workshops.filter((one) => one.done), table = workshops.filter((one) => one.begun && !one.done).sort(newest)[0] ?? (tables.length ? workshops.find((one) => !one.done) : undefined);
  if (table) underway.push({ id: "dynamic-programming", kind: "course", title: "Dynamic programming", next: dynamicProgrammingLessons.find((lesson) => lesson.id === table.id)!.title, resuming: table.begun, href: lessonAt("dynamic-programming", table.id), at: latest(...workshops.map((one) => one.at)) ?? 0, done: tables.length, total: workshops.length, unit: "workshop", picture: { part: "table" } });
  underway.sort(newest);

  const whole: Keepsake[] = [
    ...kitCourses.filter((course) => courseStanding(courses, course).finished).map((course): Keepsake => ({ id: course.id, title: course.title, note: "Course", href: `/courses/${course.id}`, at: latest(...course.lessons.map((lesson) => record(course.id, lesson.id)?.doneAt)), picture: { course: course.picture } })),
    ...(longFinished.length === algorithmOrder.length ? [{ id: algorithmsId, title: algorithmsTitle, note: "Course", href: `/courses/${algorithmsId}`, at: latest(...algorithmOrder.map((id) => record(algorithmsId, id)?.doneAt)), picture: { course: "card-drawer" } } satisfies Keepsake] : []),
    ...(tables.length && tables.length === workshops.length ? [{ id: "dynamic-programming", title: "Dynamic programming", note: "Course", href: "/courses/dynamic-programming", at: latest(...tables.map((one) => one.doneAt)), picture: { part: "table" } } satisfies Keepsake] : []),
  ];
  // Ninety-two lessons is a long wait for one thing on the shelf, so each chapter earns its own.
  const chapters = algorithmChapters.filter((chapter) => chapter.lessons.every(longDone)).map((chapter): Keepsake => ({ id: `chapter:${chapter.id}`, title: chapter.title, note: "Chapter", href: `/courses/${algorithmsId}#chapter-${chapter.id}`, at: latest(...chapter.lessons.map((id) => record(algorithmsId, id)?.doneAt)), picture: { topic: chapter.id } }));

  const every = dueKeeps(courses, taughtCourses, Infinity), keeps = every.filter((one) => one.since <= now);
  const reviews = Object.entries(progress.concepts).filter(([id, one]) => one.attempts > 0 && lessons.some((lesson) => lesson.id === id)).map(([, one]) => one.dueAt);
  const ahead = [...every.map((one) => one.since), ...reviews, ...plan.built.map((one) => workshop.machines[one.id]!.dueAt ?? Infinity)].filter((time) => time > now && Number.isFinite(time));
  return {
    done, underway, keepsakes: [...whole, ...chapters].sort(newest), courses: whole.length,
    again: Object.values(progress.concepts).filter((one) => one.attempts > 1).length + plan.built.filter((one) => workshop.machines[one.id]!.retunes > 0).length + Object.keys(courses.keeps ?? {}).length,
    due: { keeps, machines: plan.drifting, ideas: reviews.filter((time) => time <= now).length, next: ahead.length ? Math.min(...ahead) : undefined },
  };
}

let longCourse: Course | undefined;
export function readHistory(now = Date.now()): History {
  longCourse ??= buildAlgorithmsDataStructuresCourse();
  return gatherHistory({
    workshop: getWorkshop(), courses: getCourses(), progress: getProgress(), lessons: getLessons(),
    enrolled: (readEnrollment(longCourse).enrollment?.completedLessons ?? {}) as Record<string, boolean>,
    workshops: dynamicProgrammingLessons.map((lesson) => { const { workshop, traceIndex, at, doneAt } = readDPWorkshop(lesson); return { id: lesson.id, done: dpWorkshopComplete(lesson, workshop), begun: traceIndex > 0 || dpWorkshopSummary(lesson, workshop).completed > 0, at, doneAt }; }),
    solved: readPracticeProgress().solved,
  }, now);
}
export function useHistory(now: number): History {
  const [seen, setSeen] = useState(() => ({ now, history: readHistory(now) }));
  useEffect(() => {
    const sync = () => setSeen({ now, history: readHistory(now) });
    if (seen.now !== now) sync();
    window.addEventListener(learningChanged, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(learningChanged, sync); window.removeEventListener("storage", sync); };
  }, [now]);
  return seen.history;
}

/** The totals milestones are counted from. */
export const wholeRecord = (history: History) => ({ things: history.done.length, machines: history.done.filter((one) => one.kind === "machine").length, courses: history.courses, again: history.again });

const kinds: Record<DoneKind, [one: string, many: string]> = { machine: ["machine", "machines"], lesson: ["lesson", "lessons"], workshop: ["workshop", "workshops"], problem: ["problem", "problems"], idea: ["short lesson", "short lessons"] };
const list = new Intl.ListFormat("en", { type: "conjunction" });
/** "2 machines and 5 lessons" */
export const countDone = (done: readonly Done[]) => list.format((Object.keys(kinds) as DoneKind[]).flatMap((kind) => { const count = done.filter((one) => one.kind === kind).length; return count ? [`${count} ${kinds[kind][count === 1 ? 0 : 1]}`] : []; }));
export const kindName = (kind: DoneKind) => { const [one] = kinds[kind]; return one[0].toUpperCase() + one.slice(1); };
