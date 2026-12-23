import { expect, it } from "vitest";
import { feedLessonPath, feedLessonReturn } from "./lesson-origin";

it("brings a lesson back to For you, and leaves other links alone", () => {
  const path = feedLessonPath("/learn?lesson=water-cycle&start=1");
  expect(path).toBe("/learn?lesson=water-cycle&start=1&from=feed");
  expect(feedLessonReturn(path.slice(path.indexOf("?")))).toBe("/feed");
  expect(feedLessonPath("/courses/where-the-rain-goes")).toBe("/courses/where-the-rain-goes");
  expect(feedLessonReturn("?from=browse")).toBeNull();
});
it("never follows a way back that somebody put in a link", () => expect(feedLessonReturn("?from=feed&returnTo=https%3A%2F%2Fexample.com%2Ffeed")).toBe("/feed"));
