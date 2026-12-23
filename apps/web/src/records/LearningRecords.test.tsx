import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildLearningHome,
  microLessons,
  savedLearningKey,
} from "@brainbuilder/learning-model";
import { getSavedLessons, setSavedLessons } from "../adaptive/store";
import { withCustomPaths } from "../lib/custom-learning";
import { LearningRecords } from "./LearningRecords";
import { ProgressPage } from "./ProgressPage";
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
    render(<LearningRecords onNavigate={navigate} />);
    expect(screen.getByRole("heading", { name: "Learning unavailable" })).toBeInTheDocument();
    expect(screen.queryByText("Nothing saved yet.")).not.toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Open Help" }));
    expect(navigate).toHaveBeenCalledWith("/help/your-data");
    expect(localStorage.getItem(savedLearningKey)).toBe("broken");
  });
  it("shows storage failure after removal and keeps the current visit usable", async () => {
    const user = userEvent.setup();
    localStorage.setItem(savedLearningKey, JSON.stringify([microLessons[0].id]));
    render(<LearningRecords onNavigate={vi.fn()} />);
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

  it.each([["Progress", ProgressPage], ["Saved", LearningRecords]] as const)(
    "opens paths directly in %s without requiring sessions or saved lessons",
    async (_, Page) => {
      const user = userEvent.setup();
      const navigate = vi.fn();
      render(<Page paths={paths} onNavigate={navigate} />);
      expect(screen.getByRole("heading", { name: "Paths you made" })).toBeVisible();
      expect(screen.queryByText(/nothing saved yet/i)).toBeNull();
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
    render(<LearningRecords paths={paths} feed={home.feed} onNavigate={vi.fn()} />);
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
    render(<LearningRecords paths={paths} onNavigate={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Paths you made" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Learning unavailable" })).toBeVisible();
    expect(localStorage.getItem(savedLearningKey)).toBe("broken");
  });
});

it("starts Saved with one thing to do and no tabs", () => {
  render(<LearningRecords onNavigate={vi.fn()} />);
  expect(screen.getByRole("heading", { level: 1, name: "Saved" })).toBeVisible();
  expect(screen.queryByRole("navigation", { name: "Your learning" })).toBeNull();
  expect(screen.getByRole("link", { name: "Explore lessons" })).toHaveAttribute("href", "/learn");
});
