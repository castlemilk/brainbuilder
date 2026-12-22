import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { microLessons, microStreamCourses } from "@brainbuilder/learning-model";
import { LearningStream } from "./DiscoveryFeed";
import { feedLessonReturn } from "./lesson-origin";

// This test owns navigation from the completed private-practice boundary.
vi.mock("../adaptive/AdaptiveLearning", () => ({ MicroGamePlayer: ({ onNext }: { onNext: (correct: boolean) => void }) => <button onClick={() => onNext(true)}>Complete practice game</button> }));
afterEach(() => { localStorage.clear(); sessionStorage.clear(); });
it("keeps selected-course origin when a private challenge opens its full lesson", async () => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
  const user = userEvent.setup(); const navigate = vi.fn();
  const courses = microStreamCourses(microLessons);
  const origin = `/feed?course=${encodeURIComponent(courses[0].id)}`;
  history.replaceState({}, "", origin);
  render(<LearningStream courses={courses} selected={courses[0].id} onCourse={vi.fn()} onNavigate={navigate} />);
  await user.click(screen.getByRole("button", { name: "Challenge" }));
  await user.click(screen.getByRole("button", { name: "Play the challenge" }));
  for (let index = 0; index < courses[0].lessons[0].games.length; index++) await user.click(screen.getByRole("button", { name: "Complete practice game" }));
  await user.click(screen.getByRole("button", { name: "Open the full lesson" }));
  const route = new URL(navigate.mock.calls[0][0], "https://brainbuilder.local");
  expect(route.searchParams.get("from")).toBe("feed");
  expect(route.searchParams.get("returnTo")).toBe(origin);
  const returned = new URL(feedLessonReturn(route.search)!, "https://brainbuilder.local");
  expect(returned.pathname).toBe("/feed");
  expect(returned.searchParams.get("course")).toBe(courses[0].id);
  expect(localStorage.getItem("brainbuilder.adaptive.v1")).toBeNull();
});
it("rejects return targets outside the app's discovery route", () => {
  expect(feedLessonReturn("?from=feed&returnTo=https%3A%2F%2Fexample.com%2Ffeed")).toBe("/feed");
  expect(feedLessonReturn("?from=feed&returnTo=%2Flibrary")).toBe("/feed");
});
