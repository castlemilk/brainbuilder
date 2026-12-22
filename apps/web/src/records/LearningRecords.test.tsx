import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildLearningHome,
  adaptiveStorageKey,
  emptyAdaptiveState,
  microLessons,
  recordMicroLesson,
  savedLearningKey,
} from "@brainbuilder/learning-model";
import { getSavedLessons, setSavedLessons } from "../adaptive/store";
import { withCustomPaths } from "../lib/custom-learning";
import { LearningRecords } from "./LearningRecords";
const course = {
  title: "Algorithms & Data Structures",
  total: 92,
  completed: 0,
  href: "/courses/algorithms-data-structures",
};
beforeEach(() => {
  localStorage.clear();
  // A failed save also leaves a visit-only snapshot in the learning store.
  getSavedLessons();
  setSavedLessons([]);
});
describe("learning records", () => {
  it("does not call unreadable saved data empty or overwrite it", async () => {
    localStorage.setItem(savedLearningKey, "broken");
    const navigate = vi.fn(),
      user = userEvent.setup();
    render(<LearningRecords view="saved" course={course} onNavigate={navigate} />);
    expect(screen.getByRole("heading", { name: "Learning unavailable" })).toBeInTheDocument();
    expect(screen.queryByText("Nothing saved yet.")).not.toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Open Help" }));
    expect(navigate).toHaveBeenCalledWith("/help/your-data");
    expect(localStorage.getItem(savedLearningKey)).toBe("broken");
  });
  it("uses actual practice dates, and opens the due lesson", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    const state = recordMicroLesson(emptyAdaptiveState(), microLessons[0].id, 0, "again", Date.now() - 86400000);
    state.completedSessions = 1;
    localStorage.setItem(adaptiveStorageKey, JSON.stringify(state));
    render(<LearningRecords view="progress" course={course} onNavigate={navigate} />);
    expect(screen.getByText("1 session finished · 1 idea practiced · 1 ready to review")).toBeInTheDocument();
    expect(screen.queryByText(/mastery|diamond league/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Daily goals" })).toHaveAttribute("href", "/goals");
    await user.click(
      screen.getByRole("link", { name: new RegExp(microLessons[0].title + ".*review ready", "i") }),
    );
    expect(navigate).toHaveBeenCalledWith(`/learn?lesson=${microLessons[0].id}&start=1`);
  });
  it("shows storage failure after removal and keeps the current visit usable", async () => {
    const user = userEvent.setup();
    localStorage.setItem(savedLearningKey, JSON.stringify([microLessons[0].id]));
    render(<LearningRecords view="saved" course={course} onNavigate={vi.fn()} />);
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Full");
    });
    await user.click(screen.getByRole("button", { name: `Remove ${microLessons[0].title} from Saved` }));
    expect(screen.getByText("Nothing saved yet.")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("could not save");
    spy.mockRestore();
  });
});

describe("custom paths in learning records", () => {
  const home = withCustomPaths(buildLearningHome("alex"), [
    { id: "custom-light", title: "Light", mode: "audio", kind: "topic", completed: ["custom-light-bite"] },
    {
      id: "custom-plants",
      title: "Plants",
      mode: "visual",
      kind: "book",
      completed: [
        "custom-plants-bite",
        "custom-plants-key-ideas-bite",
        "custom-plants-practice-loop-bite",
        "custom-plants-teach-back-bite",
      ],
    },
  ]);
  const paths = home.paths.filter((path) => path.id.startsWith("custom-"));

  it.each(["progress", "saved"] as const)(
    "opens paths directly in %s without requiring sessions or saved lessons",
    async (view) => {
      const user = userEvent.setup();
      const navigate = vi.fn();
      render(<LearningRecords view={view} course={course} paths={paths} onNavigate={navigate} />);
      expect(screen.getByRole("heading", { name: "Custom paths" })).toBeVisible();
      expect(screen.queryByText(/nothing saved yet|your first session starts the story/i)).toBeNull();
      const resume = screen.getByRole("link", { name: /Light.*1 of 4 modules complete.*Key ideas/ });
      expect(resume).toHaveAttribute("href", "/topics/custom-light");
      expect(
        screen.getByRole("link", { name: /Plants.*4 of 4 modules complete.*Path complete/ }),
      ).toHaveAttribute("href", "/topics/custom-plants");
      await user.click(resume);
      expect(navigate).toHaveBeenCalledWith("/topics/custom-light");
    },
  );

  it("respects a saved bite’s mode, keeping focus on the path after removing the last saved lesson", async () => {
    const user = userEvent.setup();
    localStorage.setItem(savedLearningKey, JSON.stringify(["custom-light-bite"]));
    render(<LearningRecords view="saved" course={course} paths={paths} feed={home.feed} onNavigate={vi.fn()} />);
    expect(screen.getByRole("link", { name: /Open lesson/ })).toHaveAttribute(
      "href",
      "/feed?bite=custom-light-bite&mode=audio",
    );
    await user.click(screen.getByRole("button", { name: /Remove .* from Saved/ }));
    expect(screen.getByRole("link", { name: /Light.*1 of 4 modules/ })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("Removed from Saved");
  });

  it("keeps paths available alongside a saved data error", () => {
    localStorage.setItem(savedLearningKey, "broken");
    render(<LearningRecords view="saved" course={course} paths={paths} onNavigate={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Custom paths" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Learning unavailable" })).toBeVisible();
    expect(localStorage.getItem(savedLearningKey)).toBe("broken");
  });
});

it.each(["progress", "saved"] as const)("starts %s with the relevant action and no duplicate tabs", (view) => {
  render(<LearningRecords view={view} course={course} onNavigate={vi.fn()} />);
  expect(
    screen.getByRole("heading", { level: 1, name: view === "progress" ? "Progress" : "Saved" }),
  ).toBeVisible();
  expect(screen.queryByRole("navigation", { name: "Your learning" })).toBeNull();
  expect(
    screen.getByRole("link", { name: view === "progress" ? "Start a session" : "Explore lessons" }),
  ).toHaveAttribute("href", "/learn");
  if (view === "progress") {
    expect(screen.getByRole("navigation", { name: "Learning tools" }).querySelectorAll("a")).toHaveLength(6);
  }
});
