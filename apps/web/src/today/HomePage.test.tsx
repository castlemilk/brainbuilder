import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import {
  adaptiveStorageKey,
  buildLearningHome,
  emptyAdaptiveState,
  materialStorageKey,
  recordMicroLesson,
} from "@brainbuilder/learning-model";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomePage } from "./HomePage";

const props = { course: buildAlgorithmsDataStructuresCourse(), home: buildLearningHome("alex"), session: null };
const nextSession = () => within(screen.getByRole("region", { name: "Your next session" }));

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
});

describe("Today recommendations", () => {
  it("leads with the actual lesson, keeps every path available and shows a name only when known", () => {
    const view = render(<HomePage {...props} onNavigate={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Cut the search in half");
    expect(screen.queryByText(/Alex/)).not.toBeInTheDocument();
    const paths = screen.getByText("Learning paths");
    fireEvent.click(paths);
    for (const path of props.home.paths) {
      expect(screen.getByRole("link", { name: path.title })).toHaveAttribute("href", "/topics/" + path.id);
    }
    view.rerender(<HomePage {...props} live onNavigate={vi.fn()} />);
    expect(screen.getByText(/Welcome back, Alex/)).toBeVisible();
  });

  it("keeps the featured session when the only saved progress is for a removed lesson", () => {
    const state = recordMicroLesson(emptyAdaptiveState(), "removed-idea", 1, "confident");
    localStorage.setItem(adaptiveStorageKey, JSON.stringify(state));
    render(<HomePage {...props} onNavigate={vi.fn()} />);

    expect(nextSession().getByText("Binary search · About 5 min")).toBeInTheDocument();
    expect(nextSession().getByRole("link", { name: "Start this session" })).toHaveAttribute(
      "href",
      "/learn?lesson=binary-search-window&start=1",
    );
    expect(screen.queryByText(/streak|\bXP\b/i)).not.toBeInTheDocument();
  });

  it("offers the next unpractised idea when the first lesson is complete, even after profile hydration", () => {
    const state = recordMicroLesson(emptyAdaptiveState(), "binary-search-window", 1, "confident");
    localStorage.setItem(adaptiveStorageKey, JSON.stringify(state));
    const onNavigate = vi.fn();
    const view = render(<HomePage {...props} onNavigate={onNavigate} />);
    const start = nextSession().getByRole("link", { name: "Start this session" });
    expect(start).toHaveAttribute("href", "/learn?lesson=stack-undo&start=1");

    view.rerender(<HomePage {...props} home={buildLearningHome("taylor")} onNavigate={onNavigate} />);
    expect(nextSession().getByRole("heading", { name: "Why undo uses a stack" })).toBeInTheDocument();
    fireEvent.click(start);
    expect(onNavigate).toHaveBeenCalledWith("/learn?lesson=stack-undo&start=1");
    expect(localStorage.getItem(adaptiveStorageKey)).toBe(JSON.stringify(state));
  });

  it("puts the oldest due review first and links to the full queue when more are waiting", () => {
    const day = 86_400_000;
    const first = recordMicroLesson(emptyAdaptiveState(), "water-cycle", 1, "confident", Date.now() - 3 * day);
    const state = recordMicroLesson(first, "stack-undo", 1, "confident", Date.now() - 2 * day);
    localStorage.setItem(adaptiveStorageKey, JSON.stringify(state));
    render(<HomePage {...props} onNavigate={vi.fn()} />);

    expect(nextSession().getByRole("heading", { name: "Follow a drop of water" })).toBeInTheDocument();
    expect(nextSession().getByAltText("")).toHaveAttribute("src", "/images/art/science-world-v1-960.webp");
    expect(nextSession().getByRole("link", { name: "Start review" })).toHaveAttribute(
      "href",
      "/learn?lesson=water-cycle&start=1",
    );
    expect(nextSession().getByRole("link", { name: "See all 2 reviews" })).toHaveAttribute("href", "/reviews");
  });

  it("reacts to practice from another tab and a review coming due while away", () => {
    vi.useFakeTimers();
    render(<HomePage {...props} onNavigate={vi.fn()} />);
    const state = recordMicroLesson(emptyAdaptiveState(), "binary-search-window", 0, "again");
    localStorage.setItem(adaptiveStorageKey, JSON.stringify(state));
    fireEvent(window, new Event("storage"));
    expect(nextSession().getByRole("heading", { name: "Why undo uses a stack" })).toBeInTheDocument();

    vi.setSystemTime(state.concepts["binary-search-window"].dueAt);
    fireEvent(window, new Event("focus"));
    expect(nextSession().getByRole("link", { name: "Start review" })).toHaveAttribute(
      "href",
      "/learn?lesson=binary-search-window&start=1",
    );
  });

  it("keeps valid progress when an imported lesson pack cannot be read", () => {
    const state = recordMicroLesson(emptyAdaptiveState(), "binary-search-window", 1, "confident");
    localStorage.setItem(adaptiveStorageKey, JSON.stringify(state));
    localStorage.setItem(materialStorageKey, "broken");
    render(<HomePage {...props} onNavigate={vi.fn()} />);
    expect(nextSession().getByRole("status")).toHaveTextContent(/saved learning could not be read/i);
    expect(nextSession().getByRole("heading", { name: "Why undo uses a stack" })).toBeInTheDocument();
    expect(localStorage.getItem(materialStorageKey)).toBe("broken");
  });

  it("preserves unreadable history and explains the fallback", () => {
    localStorage.setItem(adaptiveStorageKey, "broken");
    render(<HomePage {...props} onNavigate={vi.fn()} />);

    expect(nextSession().getByRole("status")).toHaveTextContent(/saved learning could not be read/i);
    expect(nextSession().getByRole("heading", { name: "Cut the search in half" })).toBeInTheDocument();
    expect(localStorage.getItem(adaptiveStorageKey)).toBe("broken");
  });
});
