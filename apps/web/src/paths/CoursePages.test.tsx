import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { algorithmChapters, algorithmLesson, algorithmOrder } from "@brainbuilder/courseware/kit";
import { codingProblems } from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse, createCourseEnrollment, findLesson } from "@brainbuilder/courseware";
import { expect, it, vi } from "vitest";
import { CoursePage, CourseLessonPage } from "./CoursePages";
import { problemsForChapter, problemsForLesson } from "./problems";
import { openAll } from "../design/course/openAll.testing";
import { courseLessons, type CourseEnrollment } from "./enrollment";

const course = buildAlgorithmsDataStructuresCourse();
const lessons = courseLessons(course);
const shared = { course, onEnroll: vi.fn(), onNavigate: vi.fn() };

it("opens the chapter you're in and shows each lesson once, in the order it's taught", async () => {
  const user = userEvent.setup();
  const [first, second] = algorithmChapters;
  const enrollment: CourseEnrollment = { ...createCourseEnrollment(course), status: "active", completedLessons: Object.fromEntries(first.lessons.map((id) => [id, true])) };
  const { container } = render(<CoursePage {...shared} enrollment={enrollment} />);
  const open = container.querySelectorAll("details[open]");
  expect(open).toHaveLength(1);
  expect(within(open[0] as HTMLElement).getByText(second.title)).toBeVisible();
  expect(open[0].querySelector("[aria-current=step]")).toHaveAttribute("href", `/courses/${course.id}/lessons/${second.lessons[0]}`);
  expect(screen.getByRole("link", { name: "Carry on" })).toHaveAttribute("href", `/courses/${course.id}/lessons/${second.lessons[0]}`);
  expect(Array.from(container.querySelectorAll("details li a"), (link) => link.getAttribute("href"))).toEqual(algorithmOrder.map((id) => `/courses/${course.id}/lessons/${id}`));
  expect(new Set(algorithmOrder)).toEqual(new Set(lessons.map((lesson) => lesson.id)));
  const done = container.querySelector("summary")!;
  expect(done).toHaveTextContent(`${first.lessons.length} of ${first.lessons.length} done`);
  await user.click(done);
  expect(done.closest("details")).toHaveAttribute("open");
});

it("offers a few problems a lesson teaches, and never a wall of them", () => {
  for (const { id } of lessons) expect(problemsForLesson(id).length, id).toBeLessThanOrEqual(5);
  expect(problemsForLesson("technique-prefix-suffix").slice(0, 2).map((problem) => problem.id)).toEqual(["products-without-self", "stretch-totals"]);
  expect(new Set(algorithmChapters.flatMap((chapter) => problemsForChapter(chapter).map((problem) => problem.id))).size).toBe(codingProblems.length);
});

it("keeps the old check's saved answer when a rebuilt lesson asks it in new words", async () => {
  const user = userEvent.setup(), onAnswer = vi.fn(), lesson = findLesson(course, "array-indexing")!;
  const quiz = lesson.blocks.find((block) => block.kind === "quiz")!, props = { ...shared, lessonId: lesson.id, enrollment: createCourseEnrollment(course), onAnswer, onCompleteLesson: vi.fn() };
  const { unmount } = render(<CourseLessonPage {...props} results={{}} />);
  openAll();
  expect(screen.getByRole("button", { name: "Mark it done" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: /checks the earlier boxes/ }));
  expect(onAnswer).toHaveBeenLastCalledWith(quiz.id, expect.not.stringMatching(new RegExp(`^${quiz.correctOptionId}$`)));
  await user.click(screen.getByRole("button", { name: /goes straight into a sum/ }));
  expect(onAnswer).toHaveBeenLastCalledWith(quiz.id, quiz.correctOptionId);
  unmount();
  render(<CourseLessonPage {...props} results={{ [quiz.id]: { optionId: quiz.correctOptionId, correct: true } as never }} />);
  openAll();
  expect(screen.getByRole("button", { name: "Mark it done" })).toBeEnabled();
});

it("opens a section at a time, keeps the lesson before it a press away and explains its words", async () => {
  const user = userEvent.setup();
  const lesson = lessons.find((item) => item.prerequisites?.length)!, title = algorithmLesson(lesson.id)?.title ?? lesson.title;
  const enrollment: CourseEnrollment = { ...createCourseEnrollment(course), status: "active", completedLessons: { [lesson.id]: true } };
  const { container } = render(<CourseLessonPage {...shared} lessonId={lesson.id} enrollment={enrollment} results={{}} onAnswer={vi.fn()} onCompleteLesson={vi.fn()} />);
  expect(screen.getByRole("heading", { level: 1, name: title })).toBeVisible();
  expect(within(screen.getByRole("navigation", { name: "Before this lesson" })).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(lesson.prerequisites!.map((id) => `/courses/${course.id}/lessons/${id}`));
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "Keep going" }));
  expect(container.querySelector("[data-section='1'] h2")).toHaveFocus();
  openAll();
  expect(screen.getByRole("heading", { name: "Lesson done" })).toBeVisible();
  expect(container.querySelector(".ck-figure")).toBeVisible();
  const word = container.querySelector<HTMLElement>(".ck-term")!;
  expect(word, "every lesson has word cards").not.toBeNull();
  await user.click(word);
  expect(screen.getByRole("tooltip")).toBeVisible();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("tooltip")).toBeNull();
});

it("returns to unfinished lessons after the last lesson, then offers completion", () => {
  const last = lessons.at(-1)!;
  const props = {
    ...shared,
    lessonId: last.id,
    results: {},
    onAnswer: vi.fn(),
    onCompleteLesson: vi.fn(),
  };
  const { rerender } = render(
    <CourseLessonPage {...props} enrollment={{ ...createCourseEnrollment(course), status: "active", completedLessons: { [last.id]: true } }} />,
  );
  openAll();
  expect(screen.getByRole("link", { name: /^Next: / })).toHaveAttribute(
    "href",
    `/courses/${course.id}/lessons/${lessons[0].id}`,
  );
  const completedLessons = Object.fromEntries(lessons.map((lesson) => [lesson.id, true] as const));
  rerender(<CourseLessonPage {...props} enrollment={{ ...createCourseEnrollment(course), status: "complete", completedLessons }} />);
  expect(screen.queryByRole("link", { name: /^Next: / })).toBeNull();
  expect(screen.getByRole("link", { name: "See your progress" })).toHaveAttribute("href", "/progress");
});
