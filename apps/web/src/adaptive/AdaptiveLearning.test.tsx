import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { microLessons, adaptiveStorageKey, emptyAdaptiveState, recordMicroLesson } from "@brainbuilder/learning-model";
import {
  AdaptiveLearning,
  MaterialStudio,
  MicroGamePlayer,
} from "./AdaptiveLearning";
import { getCustomLessons } from "./store";
import { learningTools } from "./webmcp";
import App from "../App";
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState({}, "", "/learn");
});
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
describe("microlearning journeys", () => {
  it("resets nested views when the shell navigates to Learn again", () => {
    window.history.replaceState({}, "", "/learn?view=games");
    const view = render(<AdaptiveLearning navigation={{}} onNavigate={() => {}} />);
    expect(screen.getByRole("heading", { name: "Concept games", level: 1 })).toBeVisible();
    window.history.pushState({}, "", "/learn");
    view.rerender(<AdaptiveLearning navigation={{}} onNavigate={() => {}} />);
    expect(screen.getByRole("heading", { name: "Next steps", level: 1 })).toBeVisible();
  });
  it("runs a complete three-game session and persists earned progress", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/learn?minutes=2&start=1");
    const view = render(<AdaptiveLearning onNavigate={() => {}} />);
    await user.click(screen.getByRole("button", { name: /try it in a game/i }));
    for (const round of [[21, "right", 55, "left", 34, "found"], [21, "right", 55, "right", 89, "found"], [21, "left", 8, "found"]]) {
      for (const step of round) await user.click(screen.getByRole("button", { name: typeof step === "number" ? `Inspect ${step}` : step === "right" ? "Keep larger values" : step === "left" ? "Keep smaller values" : "Found the target" }));
      const next = screen.queryByRole("button", { name: "Next challenge" });
      if (next) await user.click(next);
    }
    await user.click(screen.getByRole("button", { name: /^continue$/i }));
    const match = microLessons[0].games.find((g) => g.kind === "match")!;
    if (match.kind === "match")
      for (const pair of match.pairs) {
        await user.click(
          screen.getByRole("button", { name: new RegExp(pair.term) }),
        );
        await user.click(screen.getByRole("button", { name: pair.meaning }));
      }
    await user.click(screen.getByRole("button", { name: /check my answer/i }));
    await user.click(screen.getByRole("button", { name: /^continue$/i }));
    const order = microLessons[0].games.find((g) => g.kind === "order")!;
    if (order.kind === "order")
      for (const item of order.items)
        await user.click(screen.getByRole("button", { name: item }));
    await user.click(screen.getByRole("button", { name: /check my answer/i }));
    await user.click(screen.getByRole("button", { name: /^continue$/i }));
    await user.click(screen.getByRole("button", { name: /i can explain it/i }));
    expect(
      screen.getByRole("heading", { name: /small session. real progress/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("3 of 3 checks without help")).toBeInTheDocument();
    expect(screen.getByText("I can explain it")).toBeInTheDocument();
    expect(screen.getByText("Progress saved on this device.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", {name:"See my next steps"}));
    expect(screen.getByRole("heading", {name:"Next steps"})).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem(adaptiveStorageKey)!);
    expect(saved.completedSessions).toBe(1);
    expect(saved.xp).toBe(30);
    expect(saved.concepts["binary-search-window"].lastScore).toBe(1);
    view.unmount();
    window.history.replaceState({}, "", "/learn");
    render(<AdaptiveLearning onNavigate={() => {}} />);
    expect(screen.getByText(/^Review [A-Z]/)).toBeInTheDocument();
  });
  it("shows authored corrective feedback and counts hints as guided practice", async () => {
    const user = userEvent.setup();
    const next = vi.fn();
    render(
      <MicroGamePlayer
        game={microLessons[0].games[0]}
        number={1}
        total={3}
        onNext={next}
      />,
    );
    expect(
      screen.getByRole("button", { name: /check my answer/i }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /show explanation/i }));
    await user.click(
      screen.getByRole("button", {
        name: /the middle and everything smaller/i,
      }),
    );
    expect(screen.getByRole("button", { name: /check my answer/i })).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.click(screen.getByRole("button", { name: /^continue$/i }));
    expect(next).toHaveBeenCalledWith(false);
  });
  it("requires review before importing and rejects duplicate content", async () => {
    const user = userEvent.setup();
    render(<MaterialStudio />);
    const lesson = {
      ...microLessons[2],
      id: "custom-water",
      subject: "My science notes",
    };
    const input = screen.getByRole("textbox", {
      name: /paste the lesson json/i,
    });
    await user.click(input);
    await user.paste(JSON.stringify({ lessons: [lesson] }));
    await user.click(screen.getByRole("button", { name: /review material/i }));
    expect(getCustomLessons()).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: /import 1 lesson/i }));
    expect(getCustomLessons()[0]).toEqual(lesson);
    await user.click(input);
    await user.paste(JSON.stringify({ lessons: [lesson] }));
    await user.click(screen.getByRole("button", { name: /review material/i }));
    expect(
      screen.queryByRole("button", { name: /import 1 lesson/i }),
    ).not.toBeInTheDocument();
    expect(input).toHaveFocus();
    expect(screen.getByRole("alert")).toHaveTextContent(/already exists/i);
    expect(getCustomLessons()).toHaveLength(1);
  });
  it("stages valid agent material into the real UI without importing it", async () => {
    const user = userEvent.setup();
    render(<App />);
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback(0);
      return 1;
    });
    const tools = learningTools();
    const stage = tools.find((t) => /stage/.test(t.name))!;
    await expect(stage.execute({ materialJson: "bad" })).rejects.toThrow();
    const { act } = await import("@testing-library/react");
    await act(async () => {
      await stage.execute({
        materialJson: JSON.stringify({
          lessons: [{ ...microLessons[2], id: "agent-water" }],
        }),
      });
    });
    expect(
      (
        screen.getByRole("textbox", {
          name: /paste the lesson json/i,
        }) as HTMLTextAreaElement
      ).value,
    ).toContain("agent-water");
    expect(getCustomLessons()).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: /review material/i }));
    await user.click(screen.getByRole("button", { name: /import 1 lesson/i }));
    expect(
      (tools[0].execute({}) as { lessons: unknown[] }).lessons,
    ).toHaveLength(microLessons.length + 1);
    expect(() => tools[0].execute({ invalid: true })).toThrow();
  });
});

describe("learning workspace resilience", () => {
  it("opens a fresh draft when navigation changes the game under the same lesson", async () => {
    const user = userEvent.setup();
    const url = "/learn?start=1&lesson=binary-search-window&game=";
    window.history.replaceState({}, "", url + "match");
    const view = render(<AdaptiveLearning navigation={{}} onNavigate={vi.fn()} />);
    const play = () => screen.getByRole("button", { name: /try it in a game/i });
    await user.click(play());
    expect(screen.getByRole("button", { name: "Sorted order" })).toBeVisible();
    window.history.pushState({}, "", url + "order");
    view.rerender(<AdaptiveLearning navigation={{}} onNavigate={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(screen.getByRole("progressbar", { name: "Session progress" })).toHaveAttribute("value", "0");
    await user.click(play());
    const game = microLessons[0].games.find((g) => g.kind === "order")!;
    if (game.kind !== "order") throw new Error("Missing order game");
    for (const [index, item] of game.items.entries()) {
      await user.click(screen.getByRole("button", { name: item }));
      if (index < game.items.length - 1) {
        expect(game.items.slice(index + 1)).toContain(document.activeElement?.textContent);
      }
    }
    expect(screen.getByRole("button", { name: /check my answer/i })).toHaveFocus();
  });
  it("explains missing lessons instead of opening an unrelated practice session", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/learn?lesson=gone&start=1");
    render(<AdaptiveLearning onNavigate={vi.fn()} />);
    expect(screen.getByRole("alert")).toHaveTextContent(/unavailable on this device/i);
    await user.click(screen.getByRole("button", { name: "Begin session" }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("button", { name: /try it in a game/i })).toBeVisible();
    expect(window.location.search).not.toContain("gone");
  });
  it("preserves the shell history entry on duration changes and ignores start=0", async () => {
    const user = userEvent.setup();
    const entry = { brainbuilderEntry: "test" };
    window.history.replaceState(entry, "", "/learn?start=0");
    render(<AdaptiveLearning onNavigate={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "10 min" }));
    expect(window.history.state).toEqual(entry);
    expect(window.location.search).toContain("minutes=10");
  });
  it("selects a failed clipboard prompt and restores draft focus after repeated errors", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("Clipboard blocked"));
    render(<MaterialStudio />);
    await user.click(screen.getByRole("button", { name: "Copy learning prompt" }));
    const prompt = await screen.findByRole<HTMLTextAreaElement>("textbox", { name: "Learning prompt to copy" });
    expect(prompt).toHaveFocus();
    expect(prompt.selectionStart).toBe(0);
    expect(prompt.selectionEnd).toBe(prompt.value.length);
    await user.type(screen.getByRole("textbox", { name: /what would you like to learn/i }), "Maps");
    expect(prompt).not.toBeInTheDocument();
    const input = screen.getByRole("textbox", { name: /paste the lesson JSON/i });
    await user.type(input, "incomplete");
    for (let attempt = 0; attempt < 2; attempt++) {
      await user.click(screen.getByRole("button", { name: "Review material" }));
      expect(input).toHaveFocus();
      expect(input).toHaveValue("incomplete");
      expect(input).toHaveAttribute("aria-invalid", "true");
    }
    await user.click(screen.getByRole("button", { name: "Discard draft" }));
    expect(input).toHaveFocus();
    expect(input).toHaveValue("");
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("keeps material drafts across tabs and restores committed tab URLs", async () => {
    const user = userEvent.setup();
    render(<AdaptiveLearning onNavigate={() => {}} />);
    await user.click(screen.getByRole("tab", { name: "My material" }));
    const input = screen.getByRole("textbox", {
      name: /paste the lesson json/i,
    });
    await user.type(input, "in-progress material");
    await user.click(screen.getByRole("tab", { name: "Concept games" }));
    expect(window.location.search).toContain("view=games");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "My material" })).toHaveFocus();
    expect(window.location.search).toContain("view=material");
    expect(
      screen.getByRole("textbox", { name: /paste the lesson json/i }),
    ).toHaveValue("in-progress material");
    await user.click(screen.getByRole("button", { name: "Discard draft" }));
    expect(
      screen.getByRole("textbox", { name: /paste the lesson json/i }),
    ).toHaveValue("");
  });
  it("recovers invalid query values into an accessible default tab", () => {
    window.history.replaceState(
      {},
      "",
      "/learn?view=missing&subject=missing&minutes=99",
    );
    render(<AdaptiveLearning onNavigate={() => {}} />);
    expect(screen.getByRole("tab", { name: "Session" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("combobox", { name: "Subject" })).toHaveValue(
      "All subjects",
    );
    expect(screen.getByRole("button", { name: "5 min" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
  it("advances within-idea progress and keeps focus through pairing and feedback", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/learn?minutes=2&start=1");
    render(<AdaptiveLearning onNavigate={() => {}} />);
    await user.click(screen.getByRole("button", { name: /try it in a game/i }));
    expect(
      screen.getByRole("progressbar", { name: "Session progress" }),
    ).toHaveAttribute("value", "0.2");
    for (const round of [[21, "right", 55, "left", 34, "found"], [21, "right", 55, "right", 89, "found"], [21, "left", 8, "found"]]) {
      for (const step of round) await user.click(screen.getByRole("button", { name: typeof step === "number" ? `Inspect ${step}` : step === "right" ? "Keep larger values" : step === "left" ? "Keep smaller values" : "Found the target" }));
      const next = screen.queryByRole("button", { name: "Next challenge" });
      if (next) await user.click(next);
    }
    expect(screen.getByRole("heading", { name: "You put the idea to work." })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    const matching = microLessons[0].games.find(
      (game) => game.kind === "match",
    )!;
    if (matching.kind !== "match")
      throw new Error("Missing authored match game");
    for (const pair of matching.pairs) {
      await user.click(screen.getByRole("button", { name: pair.term }));
      expect(document.activeElement).toHaveAttribute("data-meaning");
      await user.click(screen.getByRole("button", { name: pair.meaning }));
    }
    expect(
      screen.getByRole("button", { name: "Check my answer" }),
    ).toHaveFocus();
  });
  it("associates invalid material errors with the retained JSON field", async () => {
    const user = userEvent.setup();
    render(<MaterialStudio />);
    const input = screen.getByRole("textbox", {
      name: /paste the lesson json/i,
    });
    await user.type(input, "invalid json");
    await user.click(screen.getByRole("button", { name: "Review material" }));
    expect(input).toHaveValue("invalid json");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute(
      "aria-describedby",
      expect.stringContaining("material-error"),
    );
    expect(input).toHaveFocus();
  });
});

describe("Learn planner", () => {
  it("starts the ideas shown even when another review falls due between refreshes", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const state = recordMicroLesson(emptyAdaptiveState(), "water-cycle", 0, "again");
    localStorage.setItem(adaptiveStorageKey, JSON.stringify(state));
    render(<AdaptiveLearning onNavigate={vi.fn()} />);
    expect(screen.getByText(microLessons[0].title)).toBeVisible();
    vi.setSystemTime(state.concepts["water-cycle"].dueAt);
    fireEvent.click(screen.getByRole("button", { name: "Begin session" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(microLessons[0].title);
    expect(screen.getByText("Idea 1 of 2")).toBeVisible();
  });

  it("refreshes a newly due review when the learner returns and keeps the session fixed", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const state = recordMicroLesson(emptyAdaptiveState(), "water-cycle", 0, "again");
    localStorage.setItem(adaptiveStorageKey, JSON.stringify(state));
    render(<AdaptiveLearning onNavigate={vi.fn()} />);
    expect(screen.queryByText("Review ready")).toBeNull();
    vi.setSystemTime(state.concepts["water-cycle"].dueAt);
    fireEvent(window, new Event("focus"));
    expect(screen.getByText("Review ready")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Begin session" }));
    fireEvent(window, new Event("focus"));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Follow a drop of water");
  });

  it("matches Home and the study plan for reviews that are both over a month late", () => {
    const day = 86_400_000;
    const first = recordMicroLesson(emptyAdaptiveState(), "water-cycle", 1, "confident", Date.now() - 50 * day);
    const state = recordMicroLesson(first, "binary-search-window", 1, "confident", Date.now() - 40 * day);
    localStorage.setItem(adaptiveStorageKey, JSON.stringify(state));
    window.history.replaceState({}, "", "/learn?minutes=2");
    const view = render(<AdaptiveLearning onNavigate={vi.fn()} />);
    expect(screen.getByText("Follow a drop of water")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Begin session" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Follow a drop of water");
    view.unmount();
    render(<AdaptiveLearning onNavigate={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Follow a drop of water");
  });

  it("adjusts the planned ideas, preserves explicit lesson links and skips duplicate history entries", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<AdaptiveLearning onNavigate={() => {}} />);
    expect(screen.getByRole("heading", { name: "Next steps" })).not.toHaveFocus();
    expect(screen.getByRole("heading", { name: "Your next 2 ideas" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "2 min" }));
    expect(screen.getByRole("heading", { name: "Your next idea" })).toBeVisible();
    expect(window.location.search).toContain("minutes=2");
    const push = vi.spyOn(window.history, "pushState");
    await user.click(screen.getByRole("tab", { name: "Session" }));
    expect(push).not.toHaveBeenCalled();
    const single = microLessons[1];
    expect(screen.getByText(single.title)).not.toBeVisible();
    await user.click(screen.getByText("More ideas"));
    expect(screen.getByText(single.title)).toBeVisible();
    await user.click(screen.getByText(single.title));
    expect(new URLSearchParams(window.location.search).get("lesson")).toBe(single.id);
    unmount();
    render(<AdaptiveLearning onNavigate={() => {}} />);
    expect(screen.getByRole("heading", { name: single.title })).toHaveFocus();
    expect(screen.getByText("Idea 1 of 1")).toBeVisible();
  });

  it("reopens the same single game from its URL after a refresh", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<AdaptiveLearning onNavigate={() => {}} />);
    await user.click(screen.getByRole("tab", { name: "Concept games" }));
    const lesson = microLessons[1];
    const gameList = screen.getByText(lesson.title).closest("details")!;
    expect(gameList).not.toHaveAttribute("open");
    await user.click(screen.getByText(lesson.title));
    expect(gameList).toHaveAttribute("open");
    await user.click(within(gameList).getAllByRole("button")[1]);
    const params = new URLSearchParams(window.location.search);
    expect(params.get("game")).toBe(lesson.games[1].kind);
    unmount();
    render(<AdaptiveLearning onNavigate={() => {}} />);
    await user.click(screen.getByRole("button", { name: /try it in a game/i }));
    expect(screen.getByText("Game 1 / 1")).toBeVisible();
    expect(screen.getByRole("heading", { name: lesson.games[1].prompt })).toBeVisible();
  });
});
