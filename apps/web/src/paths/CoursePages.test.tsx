import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { buildAlgorithmsDataStructuresCourse, createCourseEnrollment } from "@brainbuilder/courseware";
import { expect, it, vi } from "vitest";
import { CoursePage, CourseLessonPage } from "./CoursePages";
import { openAll } from "../design/course/openAll.testing";
import { courseLessons, type CourseEnrollment } from "./enrollment";

const course = buildAlgorithmsDataStructuresCourse();
const lessons = courseLessons(course);
const shared = { course, onEnroll: vi.fn(), onNavigate: vi.fn() };

it("opens the next unit and keeps each lesson available once in the outline", async () => {
  const user = userEvent.setup();
  const completed = course.units[0].lessons;
  const enrollment: CourseEnrollment = {
    ...createCourseEnrollment(course),
    status: "active",
    completedLessons: Object.fromEntries(completed.map((lesson) => [lesson.id, true])),
  };
  render(<CoursePage {...shared} enrollment={enrollment} />);
  const outline = screen.getByRole("region", { name: "Course units" });
  expect(outline.querySelectorAll("details[open]")).toHaveLength(1);
  expect(outline.querySelector("details[open] a")).toHaveTextContent(course.units[1].lessons[0].title);
  expect(within(outline).queryByText("Ready to learn", { exact: false })).toBeNull();
  expect(Array.from(outline.querySelectorAll("details a"), (link) => link.getAttribute("href"))).toEqual(
    lessons.map((lesson) => `/courses/${course.id}/lessons/${lesson.id}`),
  );
  const first = outline.querySelector("summary")!;
  await user.click(first);
  expect(first.closest("details")).toHaveAttribute("open");
  expect(first.closest("details")!.querySelector("a")).toHaveTextContent("Complete");
});

it("opens a section at a time, keeps the lesson before it a press away and explains its words", async () => {
  const user = userEvent.setup();
  const lesson = lessons.find((item) => item.prerequisites?.length)!;
  const enrollment: CourseEnrollment = { ...createCourseEnrollment(course), status: "active", completedLessons: { [lesson.id]: true } };
  const { container } = render(<CourseLessonPage {...shared} lessonId={lesson.id} enrollment={enrollment} results={{}} onAnswer={vi.fn()} onCompleteLesson={vi.fn()} />);
  expect(screen.getByRole("heading", { level: 1, name: lesson.title })).toBeVisible();
  expect(within(screen.getByRole("navigation", { name: "Before this lesson" })).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(lesson.prerequisites!.map((id) => `/courses/${course.id}/lessons/${id}`));
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "Keep going" }));
  expect(container.querySelector("[data-section='1'] h2")).toHaveFocus();
  openAll();
  expect(screen.getByRole("heading", { name: "Lesson done" })).toBeVisible();
  expect(container.querySelector("[data-animated-stage], [data-animated-diagram]")).toBeVisible();
  const word = container.querySelector<HTMLElement>(".ck-term")!;
  expect(word, "older lessons get word cards too").not.toBeNull();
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
