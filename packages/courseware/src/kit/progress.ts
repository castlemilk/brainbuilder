import type { KitCourse, KitLesson } from "./types";

export const coursesKey = "brainbuilder.courses.v1";
export type LessonRecord = {
  /** Furthest section opened. */
  section: number;
  at: number; doneAt?: number;
  /** First answers only: a second try helps you learn, it doesn't change what happened. */
  first: Record<string, boolean>;
  said: Record<string, string>;
};
export type Courses = { version: 1; lessons: Record<string, LessonRecord>; words: string[] };
export const emptyCourses = (): Courses => ({ version: 1, lessons: {}, words: [] });
const isRecord = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const count = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0;
export function coursesAreReadable(value: unknown): value is Courses {
  return isRecord(value) && value.version === 1 && Array.isArray(value.words) && value.words.every((word) => typeof word === "string") && isRecord(value.lessons)
    && Object.values(value.lessons).every((one) => isRecord(one) && count(one.section) && count(one.at) && (one.doneAt === undefined || count(one.doneAt)) && isRecord(one.first) && Object.values(one.first).every((right) => typeof right === "boolean") && isRecord(one.said) && Object.values(one.said).every((text) => typeof text === "string"));
}
export const readCourses = (value: unknown): Courses => (coursesAreReadable(value) ? value : emptyCourses());
export const lessonKey = (course: string, lesson: string) => `${course}/${lesson}`;
const blank = (now: number): LessonRecord => ({ section: 0, at: now, first: {}, said: {} });
const change = (courses: Courses, key: string, now: number, edit: (record: LessonRecord) => LessonRecord): Courses => ({ ...courses, lessons: { ...courses.lessons, [key]: { ...edit(courses.lessons[key] ?? blank(now)), at: now } } });

export const openSection = (courses: Courses, key: string, section: number, now = Date.now()) => change(courses, key, now, (record) => ({ ...record, section: Math.max(record.section, section) }));
export const answer = (courses: Courses, key: string, block: string, right: boolean, now = Date.now()) => change(courses, key, now, (record) => (block in record.first ? record : { ...record, first: { ...record.first, [block]: right } }));
export const sayBack = (courses: Courses, key: string, block: string, text: string, now = Date.now()) => change(courses, key, now, (record) => ({ ...record, said: { ...record.said, [block]: text.slice(0, 2000) } }));
export const finishLesson = (courses: Courses, key: string, now = Date.now()) => change(courses, key, now, (record) => ({ ...record, doneAt: record.doneAt ?? now }));
export const meetWord = (courses: Courses, course: string, term: string): Courses => {
  const word = `${course}/${term}`;
  return courses.words.includes(word) ? courses : { ...courses, words: [...courses.words, word].slice(-400) };
};

export type LessonState = "ahead" | "open" | "done";
export function courseStanding(courses: Courses, course: KitCourse) {
  const states = course.lessons.map((lesson): LessonState => { const record = courses.lessons[lessonKey(course.id, lesson.id)]; return record?.doneAt ? "done" : record ? "open" : "ahead"; });
  const open = course.lessons.map((lesson, i) => ({ lesson, i, record: courses.lessons[lessonKey(course.id, lesson.id)] })).filter(({ i }) => states[i] === "open").sort((a, b) => b.record.at - a.record.at)[0];
  const next: KitLesson | undefined = open?.lesson ?? course.lessons.find((_, i) => states[i] === "ahead");
  const touched = Math.max(0, ...course.lessons.map((lesson) => courses.lessons[lessonKey(course.id, lesson.id)]?.at ?? 0));
  return { states, next, resuming: !!open, done: states.filter((state) => state === "done").length, started: states.some((state) => state !== "ahead"), finished: states.every((state) => state === "done"), touched, minutesLeft: course.lessons.filter((_, i) => states[i] !== "done").reduce((sum, lesson) => sum + lesson.minutes, 0) };
}
