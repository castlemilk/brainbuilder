import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { intuitionTopics, type IntuitionPuzzle } from "@brainbuilder/courseware";
import { IntuitionLesson, IntuitionWorkshop, intuitionStorageKey } from "./IntuitionWorkshop";

beforeEach(() => localStorage.clear());
const escape = (label: string) => label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function openGame() { fireEvent.click(screen.getByRole("button", { name: "Play the intuition game" })); }
function tileButton(puzzle: IntuitionPuzzle, id: string) {
  const label = puzzle.board.tiles.find(tile => tile.id === id)!.label;
  return within(screen.getByRole("group", { name: "Game board tiles" })).getByRole("button", { name: new RegExp(`^${escape(label)}(?:\\s|$)`) });
}
function chooseAnswer(puzzle: IntuitionPuzzle) {
  for (const id of puzzle.answer) fireEvent.click(tileButton(puzzle, id));
  fireEvent.click(screen.getByRole("button", { name: "Check reasoning" }));
}

describe("optional intuition decision games", () => {
  it("shows the analogy, bridge, and limitation before expanding any game", () => {
    const topic = intuitionTopics[0]!;
    render(<IntuitionWorkshop topic={topic} />);
    expect(screen.getByText(topic.eli5)).toBeInTheDocument();
    expect(screen.getByText(topic.bridge, { exact: false })).toBeInTheDocument();
    expect(screen.getByText(topic.analogyLimit, { exact: false })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play the intuition game" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("group", { name: "Game board tiles" })).not.toBeInTheDocument();
    expect(screen.getByText(`0 of ${topic.puzzles.length} boards passed`)).toBeInTheDocument();
  });

  it("requires an explicit check, explains a mistake, and preserves evidence on restart", () => {
    const topic = intuitionTopics[0]!;
    const puzzle = topic.puzzles[0]!;
    const wrong = puzzle.board.tiles.find(tile => !puzzle.answer.includes(tile.id))!;
    render(<IntuitionWorkshop topic={topic} />);
    openGame();
    const rounds = within(screen.getByRole("group", { name: "Intuition game rounds" }));
    expect(rounds.getByRole("button", { name: /2\. Apply/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Check reasoning" })).toBeDisabled();
    fireEvent.click(tileButton(puzzle, wrong.id));
    expect(tileButton(puzzle, wrong.id)).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Next board" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Check reasoning" }));
    expect(screen.getByRole("status")).toHaveTextContent(puzzle.misconception);
    fireEvent.click(screen.getByRole("button", { name: "Restart this board" }));
    expect(screen.getByText("1 attempt")).toBeInTheDocument();
    chooseAnswer(puzzle);
    expect(screen.getByText("Passed after another attempt, without help.")).toBeInTheDocument();
    expect(rounds.getByRole("button", { name: /2\. Apply/ })).toBeEnabled();
    expect(rounds.getByRole("button", { name: /3\. New case/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Board passed" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Restart this board" }));
    expect(screen.getByText(`1 of ${topic.puzzles.length} boards passed`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Check reasoning" })).toBeDisabled();
    const saved = JSON.parse(localStorage.getItem(intuitionStorageKey(topic))!);
    expect(saved.attempts[0]).toBe(2);
    expect(saved.firstAttemptCorrect[0]).toBe(false);
    expect(saved.solved[0]).toBe(true);
    expect(saved.roundSolved).toBe(false);
  });

  it("saves hints and reveals without passing, then restores them after remount", () => {
    const topic = intuitionTopics[0]!;
    const rendered = render(<IntuitionWorkshop topic={topic} />);
    openGame();
    fireEvent.click(screen.getByRole("button", { name: "Show hint" }));
    fireEvent.click(screen.getByRole("button", { name: "Show solution" }));
    expect(screen.getByText(`0 of ${topic.puzzles.length} boards passed`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next board" })).toBeDisabled();
    expect(JSON.parse(localStorage.getItem(intuitionStorageKey(topic))!)).toMatchObject({ roundSolved: false, attempts: [0, 0, 0], hintsUsed: [true, false, false], revealed: [true, false, false] });
    rendered.unmount();
    render(<IntuitionWorkshop topic={topic} />);
    openGame();
    expect(screen.getByRole("button", { name: "Solution shown" })).toBeDisabled();
    for (const id of topic.puzzles[0]!.answer) expect(tileButton(topic.puzzles[0]!, id)).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Check reasoning" }));
    expect(screen.getByText("Passed with help recorded.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next board" })).toBeEnabled();
    expect(localStorage.getItem("brainbuilder.course-enrollments")).toBeNull();
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
  });

  it("uses the same semantic tile actions from the keyboard and moves focus to the next board", async () => {
    const user = userEvent.setup();
    const topic = intuitionTopics[0]!;
    render(<IntuitionWorkshop topic={topic} />);
    const opener = screen.getByRole("button", { name: "Play the intuition game" });
    opener.focus();
    await user.keyboard("{Enter}");
    expect(opener).toHaveAttribute("aria-expanded", "true");
    for (const id of topic.puzzles[0]!.answer) {
      const tile = tileButton(topic.puzzles[0]!, id);
      tile.focus();
      await user.keyboard(" ");
      expect(tile).toHaveAttribute("aria-pressed", "true");
    }
    screen.getByRole("button", { name: "Check reasoning" }).focus();
    await user.keyboard("{Enter}");
    screen.getByRole("button", { name: "Next board" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { name: topic.puzzles[1]!.title })).toHaveFocus();
  });

  it("opts in only known lessons, including the DP knapsack workshop", () => {
    const topic = intuitionTopics.find(item => item.dpLessonIds?.includes("dp-knapsack"))!;
    const rendered = render(<IntuitionLesson lessonId="an-unrelated-lesson" />);
    expect(rendered.container).toBeEmptyDOMElement();
    rendered.rerender(<IntuitionLesson lessonId="dp-knapsack" />);
    expect(screen.getByRole("region", { name: `${topic.title} intuition` })).toBeInTheDocument();
  });

  it("keeps controls playable when device storage fails", () => {
    const topic = intuitionTopics[0]!;
    const save = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage is unavailable"); });
    try {
      render(<IntuitionWorkshop topic={topic} />);
      openGame();
      expect(screen.getByText(/device storage is unavailable/i)).toBeInTheDocument();
      chooseAnswer(topic.puzzles[0]!);
      expect(screen.getByRole("button", { name: "Next board" })).toBeEnabled();
      expect(screen.getByText(`1 of ${topic.puzzles.length} boards passed`)).toBeInTheDocument();
    } finally { save.mockRestore(); }
  });

  it.each(intuitionTopics)("plays all three boards through actual controls: $title", topic => {
    render(<IntuitionWorkshop topic={topic} />);
    openGame();
    for (let index = 0; index < topic.puzzles.length; index++) {
      const puzzle = topic.puzzles[index]!;
      expect(screen.getByRole("heading", { name: puzzle.title })).toBeInTheDocument();
      chooseAnswer(puzzle);
      expect(screen.getByRole("status")).toHaveTextContent(puzzle.success);
      expect(screen.getByText("Correct on your first attempt, without help.")).toBeInTheDocument();
      if (index < topic.puzzles.length - 1) fireEvent.click(screen.getByRole("button", { name: "Next board" }));
    }
    expect(screen.getByRole("heading", { name: "All boards passed" })).toBeInTheDocument();
    expect(screen.getByText(`${topic.puzzles.length} of ${topic.puzzles.length} correct on the first attempt without help.`)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close the game" }));
    expect(screen.queryByRole("group", { name: "Game board tiles" })).not.toBeInTheDocument();
    openGame();
    expect(screen.getByRole("heading", { name: "All boards passed" })).toBeInTheDocument();
    expect(localStorage.getItem("brainbuilder.course-enrollments")).toBeNull();
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
  });
});
