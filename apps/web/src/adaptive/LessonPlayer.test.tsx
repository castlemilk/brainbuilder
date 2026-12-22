import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildLearningHome } from "@brainbuilder/learning-model";
import { LessonPlayer } from "./LessonPlayer";
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
describe("lesson playback", () => {
  it("uses custom steps for unillustrated lessons and retains the existing fallbacks", () => {
    const search = buildLearningHome("alex").feed[0];
    const bite = { ...search, id: "custom-bite" };
    const notes = ["Turn a card.", "Predict the next card.", "Check your prediction."];
    const view = render(<LessonPlayer mode="text" bite={bite} notes={notes} />);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(notes);
    view.rerender(<LessonPlayer mode="text" bite={bite} />);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([bite.title, bite.prompt]);
    view.rerender(<LessonPlayer mode="text" bite={search} notes={notes} />);
    expect(screen.getByText(/Compare the middle: 16/)).toBeVisible();
  });
  it("shows the full transcript without autoplay or duplicate player controls", () => {
    render(<LessonPlayer mode="text" bite={buildLearningHome("alex").feed[0]} />);
    expect(screen.getAllByRole("listitem").length).toBeGreaterThan(2);
    expect(screen.getByText(/Compare the middle: 16/)).toBeVisible();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
  it("plays narration from the introduction only on request and stops when the mode changes", () => {
    const speak = vi.fn();
    const cancel = vi.fn();
    vi.stubGlobal("speechSynthesis", { speak, cancel });
    vi.stubGlobal(
      "SpeechSynthesisUtterance",
      class {
        constructor(public text: string) {}
      },
    );
    const bite = buildLearningHome("alex").feed[1];
    const view = render(<LessonPlayer mode="audio" bite={bite} />);
    expect(speak).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Play narration" }));
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: expect.stringContaining("Find 20") }));
    view.rerender(<LessonPlayer mode="interactive" bite={bite} />);
    expect(cancel).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Trace node 20" })).toHaveAttribute("aria-pressed", "true");
  });
  it("offers the transcript when audio is unavailable", () => {
    vi.stubGlobal("SpeechSynthesisUtterance", undefined);
    render(<LessonPlayer mode="audio" bite={buildLearningHome("alex").feed[0]} />);
    expect(screen.getByRole("status")).toHaveTextContent("Narration is unavailable");
    expect(screen.getByRole("list")).toBeVisible();
  });
  it("advances the actual search, pauses, resumes and reaches the target", () => {
    vi.useFakeTimers();
    const { container } = render(<LessonPlayer bite={buildLearningHome("alex").feed[0]} />);
    fireEvent.click(screen.getByRole("button", { name: "Play lesson" }));
    expect(container.querySelector('[data-state="middle"]')).toHaveTextContent("16");
    fireEvent.click(screen.getByRole("button", { name: "Pause lesson" }));
    act(() => vi.advanceTimersByTime(4000));
    expect(container.querySelector(".bite-player")).toHaveAttribute("data-step", "1");
    fireEvent.click(screen.getByRole("button", { name: "Play lesson" }));
    act(() => vi.advanceTimersByTime(2800));
    expect(container.querySelectorAll('[data-state="discarded"]')).toHaveLength(4);
    act(() => vi.advanceTimersByTime(2800));
    expect(container.querySelector('[data-state="found"]')).toHaveTextContent("24");
    act(() => vi.advanceTimersByTime(2800));
    expect(screen.getByRole("button", { name: "Replay lesson" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset lesson" }));
    expect(container.querySelector(".bite-player")).toHaveAttribute("data-step", "0");
  });
  it("starts real browser speech and cleans it up on unmount", () => {
    const speak = vi.fn();
    const cancel = vi.fn();
    vi.stubGlobal("speechSynthesis", { speak, cancel });
    vi.stubGlobal(
      "SpeechSynthesisUtterance",
      class {
        text: string;
        constructor(text: string) {
          this.text = text;
        }
      },
    );
    const view = render(<LessonPlayer bite={buildLearningHome("alex").feed[0]} />);
    fireEvent.click(screen.getByRole("button", { name: "Play lesson" }));
    expect(speak).toHaveBeenCalledWith(
      expect.objectContaining({ text: expect.stringContaining("Compare the middle: 16") }),
    );
    view.unmount();
    expect(cancel).toHaveBeenCalled();
  });
  it("renders the tree for the tree lesson and follows a selected node", () => {
    const { container } = render(<LessonPlayer bite={buildLearningHome("alex").feed[1]} />);
    expect(screen.getByRole("group", { name: "Interactive binary tree search" })).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Binary search candidates" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Trace node 28" }));
    fireEvent.click(screen.getByRole("button", { name: "Next lesson step" }));
    expect(screen.getByRole("status")).toHaveTextContent("Visit 16");
    fireEvent.click(screen.getByRole("button", { name: "Next lesson step" }));
    fireEvent.click(screen.getByRole("button", { name: "Next lesson step" }));
    expect(screen.getByRole("status")).toHaveTextContent("Found 28");
    expect(container.querySelector(".bite-player")).toHaveAttribute("data-step", "3");
  });
});
