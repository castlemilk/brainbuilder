import { buildAlgorithmsDataStructuresCourse, createCourseEnrollment, type Course } from "@brainbuilder/courseware";
import { act, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { useCourseProgress } from "./useCourseProgress";

const storageKey = "brainbuilder.course-enrollments";
const source = buildAlgorithmsDataStructuresCourse();
const unit = source.units[0];
const lesson = unit.lessons[0];
const quiz = lesson.blocks.find((block) => block.kind === "quiz")!;
const retry = quiz.options.find((option) => option.id !== quiz.correctOptionId)!.id;
const course: Course = {
  ...source,
  id: "example",
  units: [
    {
      ...unit,
      lessons: [
        { ...lesson, id: "intro", blocks: [] },
        { ...lesson, id: "practice", blocks: [quiz, { ...quiz, id: "second-check" }] },
        { ...lesson, id: "final", blocks: [] },
      ],
    },
  ],
};

function openProgress() {
  const award = vi.fn();
  const { result, unmount } = renderHook(() => useCourseProgress(course, award), { wrapper: StrictMode });
  return { result, award, unmount };
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

it("records progress once per lesson and check, including batched submissions and retries", () => {
  const { result, award, unmount } = openProgress();
  expect(result.current.enrollment).toBeUndefined();
  expect(localStorage.getItem(storageKey)).toBeNull();
  act(() => {
    result.current.enrollCourse("other");
    result.current.completeCourseLesson("other", "intro");
    result.current.completeCourseLesson(course.id, "missing");
  });
  expect(localStorage.getItem(storageKey)).toBeNull();
  act(() => {
    result.current.enrollCourse(course.id);
    result.current.completeCourseLesson(course.id, "intro");
    result.current.completeCourseLesson(course.id, "intro");
    result.current.answerCourseCheck(quiz.id, quiz.correctOptionId);
    result.current.answerCourseCheck(quiz.id, retry);
    result.current.answerCourseCheck(quiz.id, quiz.correctOptionId);
    result.current.answerCourseCheck("second-check", retry);
    result.current.completeCourseLesson(course.id, "practice");
  });
  expect(result.current.courseResults["second-check"].correct).toBe(false);
  expect(result.current.enrollment).toEqual({ ...createCourseEnrollment(course), completedLessons: { intro: true } });
  expect(award.mock.calls).toEqual([[14], [quiz.xp]]);
  act(() => {
    result.current.answerCourseCheck("second-check", quiz.correctOptionId);
    result.current.completeCourseLesson(course.id, "practice", 28);
    result.current.completeCourseLesson(course.id, "final", 28);
    result.current.completeCourseLesson(course.id, "final", 28);
  });
  expect(result.current.enrollment?.status).toBe("complete");
  expect(award.mock.calls).toEqual([[14], [quiz.xp], [quiz.xp], [28], [50]]);
  unmount();
  const restored = openProgress();
  expect(restored.result.current.enrollment?.status).toBe("complete");
  act(() => restored.result.current.completeCourseLesson(course.id, "final"));
  expect(restored.award).not.toHaveBeenCalled();
});

it.each([
  "{bad",
  "[]",
  "null",
  '{"example":{"status":"active"}}',
  '{"example":{"status":"active","completedLessons":{"intro":false}}}',
  '{"example":{"status":"active","completedLessons":[]}}',
])("preserves unreadable progress and keeps new work in memory for %s", (raw) => {
  localStorage.setItem(storageKey, raw);
  const { result } = openProgress();
  expect(result.current.notice).toMatch(/could not be read/);
  act(() => {
    result.current.enrollCourse(course.id);
    result.current.completeCourseLesson(course.id, "intro");
  });
  expect(result.current.enrollment?.completedLessons).toEqual({ intro: true });
  expect(result.current.notice).toMatch(/this visit only/);
  expect(localStorage.getItem(storageKey)).toBe(raw);
});

it("never writes over browser data when reads are blocked", () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  const write = vi.spyOn(Storage.prototype, "setItem");
  const { result } = openProgress();
  act(() => result.current.enrollCourse(course.id));
  expect(result.current.enrollment?.status).toBe("active");
  expect(result.current.notice).toMatch(/this visit only/);
  expect(write).not.toHaveBeenCalled();
});

it("recovers in-memory progress on the next successful edit without dropping another tab's changes", () => {
  const { result, award } = openProgress();
  const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("full");
  });
  act(() => result.current.completeCourseLesson(course.id, "intro"));
  expect(result.current.enrollment?.completedLessons).toEqual({ intro: true });
  expect(result.current.notice).toMatch(/could not be saved/);
  write.mockRestore();
  const otherTab = {
    example: { status: "active", completedLessons: { practice: true }, bookmark: 3 },
    anotherCourse: { revision: 5 },
  };
  localStorage.setItem(storageKey, JSON.stringify(otherTab));
  act(() => result.current.completeCourseLesson(course.id, "final"));
  expect(result.current.notice).toBe("");
  expect(award.mock.calls).toEqual([[14], [50]]);
  expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual({
    ...otherTab,
    example: {
      ...createCourseEnrollment(course), status: "complete", completedLessons: { intro: true, practice: true, final: true },
      bookmark: 3,
      history: [{ reason: "legacy-partial", courseVersion: null, claimedStatus: "active", claimedLessonIds: ["practice"] }],
    },
  });
});

it("checks the current lesson inventory before declaring completion and avoids duplicate cross-tab XP", () => {
  localStorage.setItem(
    storageKey,
    JSON.stringify({ example: { status: "complete", completedLessons: { intro: true } } }),
  );
  const { result, award } = openProgress();
  expect(result.current.enrollment?.status).toBe("active");
  localStorage.setItem(
    storageKey,
    JSON.stringify({ example: { status: "active", completedLessons: { intro: true, final: true } } }),
  );
  act(() => result.current.completeCourseLesson(course.id, "final"));
  expect(award).not.toHaveBeenCalled();
  expect(result.current.enrollment?.completedLessons).toEqual({ intro: true, final: true });
});

it("keeps visit-only completions and check rewards separate when switching courses", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("full");
  });
  const award = vi.fn();
  const { result, rerender } = renderHook((item: Course) => useCourseProgress(item, award), {
    initialProps: course,
  });
  act(() => {
    result.current.completeCourseLesson(course.id, "intro");
    result.current.answerCourseCheck(quiz.id, quiz.correctOptionId);
  });
  rerender({ ...course, id: "second" });
  expect(result.current.enrollment).toBeUndefined();
  expect(result.current.courseResults).toEqual({});
  act(() => result.current.answerCourseCheck(quiz.id, quiz.correctOptionId));
  rerender(course);
  expect(result.current.enrollment?.completedLessons).toEqual({ intro: true });
  expect(result.current.notice).toMatch(/this visit only/);
  act(() => result.current.answerCourseCheck(quiz.id, quiz.correctOptionId));
  expect(award.mock.calls).toEqual([[14], [quiz.xp], [quiz.xp]]);
});
