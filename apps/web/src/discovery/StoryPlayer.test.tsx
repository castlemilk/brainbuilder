import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  microLessons,
  storyboardForLesson,
} from "@brainbuilder/learning-model";
import { StoryPlayer } from "./StoryPlayer";
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});
describe("guided carousels", () => {
  it("opens on the first page, stays reader-paced, and follows horizontal scrolling", () => {
    vi.useFakeTimers();
    const story = storyboardForLesson(microLessons[0])!;
    render(<StoryPlayer story={story} />);
    const track = screen.getByTestId("story-carousel-track");
    Object.defineProperty(track, "clientWidth", {
      value: 320,
      configurable: true,
    });
    const scrollTo = vi.fn();
    Object.defineProperty(track, "scrollTo", { value: scrollTo });
    expect(screen.queryByRole("button", { name: /Play/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    const initial = screen.getByRole("status", {
      name: "Carousel position",
    }).textContent;
    act(() => vi.advanceTimersByTime(60000));
    expect(screen.getByRole("status", { name: "Carousel position" })).toHaveTextContent(initial!);
    fireEvent.scroll(track, { target: { scrollLeft: 320 } });
    expect(screen.getByRole("status", { name: "Carousel position" })).toHaveTextContent(/^2 \/ /);
    expect(track.children[0]).toHaveAttribute("inert");
    expect(track.children[1]).not.toHaveAttribute("inert");
    Object.defineProperty(track, "clientWidth", { value: 480 });
    fireEvent(window, new Event("resize"));
    expect(scrollTo).toHaveBeenLastCalledWith({
      left: 480,
      behavior: "instant",
    });
    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ left: 0 }));
  });
  it("gates predictions, keeps feedback in place, and remembers the selected branch on back", async () => {
    const user = userEvent.setup();
    render(<StoryPlayer story={storyboardForLesson(microLessons[0])!} />);
    expect(
      screen.queryByRole("button", {
        name: "Everything larger than the middle",
      }),
    ).not.toBeInTheDocument();
    for (
      let i = 0;
      i < 12 &&
      !screen.queryByRole("button", {
        name: "Everything larger than the middle",
      });
      i++
    )
      await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    const position = screen.getByRole("status", { name: "Carousel position" }).textContent!.split(" / ")[0];
    await user.click(screen.getByRole("button", { name: "Everything larger than the middle" }));
    expect(screen.getByRole("status", { name: "Carousel position" }).textContent).toMatch(
      new RegExp(`^${position} / `),
    );
    expect(screen.getByText("Here’s the connection.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { name: "Look at it this way" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByRole("button", { name: "Everything larger than the middle" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Everything larger than the middle" })).toBeDisabled();
    for (let i = 0; i < 12 && !screen.queryByRole("button", { name: "Start again" }); i++)
      await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Start again" }));
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.queryByText("Here’s the connection.")).not.toBeInTheDocument();
    expect(localStorage.getItem("brainbuilder.adaptive.v1")).toBeNull();
  });
  it("moves keyboard focus into the checkpoint without trapping the learner on a disabled Next button", async () => {
    const user = userEvent.setup();
    render(<StoryPlayer story={storyboardForLesson(microLessons[0])!} />);
    for (
      let i = 0;
      i < 12 &&
      !screen.queryByRole("button", {
        name: "Everything larger than the middle",
      });
      i++
    ) {
      screen.getByRole("button", { name: "Next" }).focus();
      await user.keyboard("{Enter}");
    }
    const checkpoint = screen
      .getByRole("button", { name: "Everything larger than the middle" })
      .closest('[role="group"]')!;
    expect(within(checkpoint as HTMLElement).getAllByRole("heading")[0]).toHaveFocus();
    await user.tab();
    expect(within(checkpoint as HTMLElement).getAllByRole("button")[0]).toHaveFocus();
  });
  it("keeps an omitted canonical answer on one final page and resets changed scripts", () => {
    const original = storyboardForLesson(microLessons[0])!;
    const opening = original.scenes.find((scene) => scene.kind === "explain")!;
    const story = {
      ...original,
      entry: opening.id,
      scenes: [{ ...opening, next: null }],
    };
    const answer = "An answer remains readable at the end of this path.";
    const { rerender } = render(<StoryPlayer story={story} answer={answer} />);
    for (let i = 0; i < opening.beats.length; i++) fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("group", { name: "The answer" })).toHaveTextContent(answer);
    expect(screen.getAllByText(answer)).toHaveLength(1);
    expect(screen.queryByText("Reveal answer")).not.toBeInTheDocument();
    rerender(<StoryPlayer story={{ ...story, revision: story.revision + 1 }} answer={answer} />);
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  });
});
