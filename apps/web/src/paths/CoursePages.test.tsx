import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { buildAlgorithmsDataStructuresCourse, createCourseEnrollment } from "@brainbuilder/courseware";
import { expect, it, vi } from "vitest";
import { CoursePage, CourseLessonPage } from "./CoursePages";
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

it("keeps the model visible, the lesson guide optional and progress distinct from position", async () => {
  const user = userEvent.setup();
  const lesson = lessons.find((item) => item.prerequisites?.length)!;
  const enrollment: CourseEnrollment = { ...createCourseEnrollment(course), status: "active", completedLessons: { [lesson.id]: true } };
  const { container } = render(
    <CourseLessonPage
      {...shared}
      lessonId={lesson.id}
      enrollment={enrollment}
      results={{}}
      onAnswer={vi.fn()}
      onCompleteLesson={vi.fn()}
    />,
  );
  expect(screen.getByRole("progressbar", { name: "Course position" })).toHaveAttribute(
    "value",
    String(lessons.indexOf(lesson) + 1),
  );
  expect(screen.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  expect(container.querySelector("[data-animated-stage], [data-animated-diagram]")).toBeVisible();
  expect(screen.queryByText(/pass (each|every)/i)).toBeNull();
  expect(container.querySelectorAll('a[href*="/lessons/"]')).toHaveLength(1 + lesson.prerequisites!.length);
  const guide = screen.getByText("Lesson guide").closest("details")!;
  expect(guide).not.toHaveAttribute("open");
  await user.click(screen.getByText("Lesson guide"));
  expect(guide).toHaveAttribute("open");
  expect(guide.querySelector("a")).toHaveAttribute(
    "href",
    `/courses/${course.id}/lessons/${lesson.prerequisites![0]}`,
  );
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
  expect(screen.getByRole("link", { name: "Next lesson" })).toHaveAttribute(
    "href",
    `/courses/${course.id}/lessons/${lessons[0].id}`,
  );
  const completedLessons = Object.fromEntries(lessons.map((lesson) => [lesson.id, true] as const));
  rerender(<CourseLessonPage {...props} enrollment={{ ...createCourseEnrollment(course), status: "complete", completedLessons }} />);
  expect(screen.queryByRole("link", { name: "Next lesson" })).toBeNull();
  expect(screen.getByRole("link", { name: "View completion" })).toHaveAttribute("href", "/progress");
});
