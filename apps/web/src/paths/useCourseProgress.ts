import { type Course, type CourseCheckResult, findLesson, scoreCourseCheck } from "@brainbuilder/courseware";
import { useMemo, useRef, useState } from "react";
import { type CourseEnrollment, readEnrollment, saveEnrollment } from "./enrollment";

type Progress = {
  enrollment?: CourseEnrollment;
  courseResults: Record<string, CourseCheckResult>;
  notice: string;
  rewardedChecks: Set<string>;
};

export function useCourseProgress(course: Course, onAward: (xp: number) => void) {
  const initial = useMemo<Progress>(() => {
    const { enrollment, notice } = readEnrollment(course);
    return { enrollment, notice, courseResults: {}, rewardedChecks: new Set() };
  }, [course]);
  const [visits, setVisits] = useState(() => new Map<string, Progress>());
  const { enrollment, notice, courseResults } = visits.get(course.id) ?? initial;

  // A lab and its completion control can fire before React commits the next render.
  const latest = useRef(visits);

  function currentProgress() {
    return latest.current.get(course.id) ?? initial;
  }

  function update(next: Progress) {
    latest.current = new Map(latest.current).set(course.id, next);
    setVisits(latest.current);
  }

  function enrollCourse(courseId: string) {
    const current = currentProgress();
    if (courseId !== course.id || current.enrollment) return;
    const { enrollment, notice } = saveEnrollment(course);
    update({ ...current, enrollment, notice });
  }

  function completeCourseLesson(courseId: string, lessonId: string, rewardXp = 14) {
    const current = currentProgress();
    if (courseId !== course.id || current.enrollment?.completedLessons[lessonId]) return;
    const lesson = findLesson(course, lessonId);
    if (
      !lesson ||
      lesson.blocks.some((block) => block.kind === "quiz" && !current.courseResults[block.id]?.correct)
    )
      return;

    const { enrollment, newlyCompleted, notice } = saveEnrollment(course, current.enrollment, lessonId);
    update({ ...current, enrollment, notice });
    if (newlyCompleted) onAward(enrollment.status === "complete" ? 50 : rewardXp);
  }

  function answerCourseCheck(quizId: string, optionId: string) {
    const result = scoreCourseCheck(course, quizId, optionId);
    const current = currentProgress();
    const rewardedChecks = new Set(current.rewardedChecks);
    const firstPass = result.correct && !rewardedChecks.has(quizId);
    if (firstPass) rewardedChecks.add(quizId);
    update({ ...current, rewardedChecks, courseResults: { ...current.courseResults, [quizId]: result } });
    if (firstPass) onAward(result.xpAwarded);
  }

  return { enrollment, courseResults, notice, enrollCourse, completeCourseLesson, answerCourseCheck };
}
