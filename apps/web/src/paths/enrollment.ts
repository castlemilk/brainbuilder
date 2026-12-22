import type { Course } from "@brainbuilder/courseware";

export type CourseEnrollment = {
  status: "active" | "complete";
  completedLessons: Record<string, true>;
};

export function courseLessons(course: Course) {
  return course.units.flatMap((unit) => unit.lessons);
}

const enrollmentKey = "brainbuilder.course-enrollments";
const unreadable =
  "Saved course progress could not be read. Existing data is preserved. New progress is available for this visit only.";
const unsaved =
  "Course progress could not be saved on this device. Your changes are available for this visit only.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isEnrollment(value: unknown): value is CourseEnrollment {
  return (
    isRecord(value) &&
    (value.status === "active" || value.status === "complete") &&
    isRecord(value.completedLessons) &&
    Object.values(value.completedLessons).every((completed) => completed === true)
  );
}

function statusFor(course: Course, completed: CourseEnrollment["completedLessons"]) {
  const lessons = courseLessons(course);
  return lessons.length && lessons.every((lesson) => Object.hasOwn(completed, lesson.id)) ? "complete" : "active";
}

type Snapshot = {
  records?: Record<string, unknown>;
  enrollment?: CourseEnrollment;
  notice: string;
};

export function readEnrollment(course: Course): Snapshot {
  try {
    const raw = localStorage.getItem(enrollmentKey);
    const records: unknown = raw === null ? {} : JSON.parse(raw);
    if (!isRecord(records)) return { notice: unreadable };
    if (!Object.hasOwn(records, course.id)) return { records, notice: "" };
    const saved = records[course.id];
    if (!isEnrollment(saved)) return { notice: unreadable };
    // A previous catalogue may have had fewer lessons.
    const enrollment: CourseEnrollment = { ...saved, status: statusFor(course, saved.completedLessons) };
    return { records, enrollment, notice: "" };
  } catch {
    return { notice: unreadable };
  }
}

export function saveEnrollment(course: Course, previous?: CourseEnrollment, lessonId?: string) {
  // Re-read at edit time so an older tab cannot discard newer completions or other courses.
  const { records, enrollment: saved, notice } = readEnrollment(course);
  const completedLessons = { ...saved?.completedLessons, ...previous?.completedLessons };
  const newlyCompleted = !!lessonId && !Object.hasOwn(completedLessons, lessonId);
  if (lessonId) completedLessons[lessonId] = true;
  const enrollment: CourseEnrollment = {
    ...saved,
    status: statusFor(course, completedLessons),
    completedLessons,
  };
  if (!records) return { enrollment, newlyCompleted, notice };

  try {
    localStorage.setItem(enrollmentKey, JSON.stringify({ ...records, [course.id]: enrollment }));
    return { enrollment, newlyCompleted, notice: "" };
  } catch {
    return { enrollment, newlyCompleted, notice: unsaved };
  }
}
