import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { intuitionTopics, type IntuitionPuzzle } from "@brainbuilder/courseware";
import { IntuitionLesson, IntuitionWorkshop, intuitionStorageKey } from "./IntuitionWorkshop";

beforeEach(() => localStorage.clear());
const tiles = () => screen.getByRole("group", { name: /^Pick/ });
const tileButton = (puzzle: IntuitionPuzzle, id: string) => within(tiles()).getAllByRole("button")[puzzle.board.tiles.findIndex((tile) => tile.id === id)]!;
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
function chooseAnswer(puzzle: IntuitionPuzzle) {
  for (const id of puzzle.answer) fireEvent.click(tileButton(puzzle, id));
  press("Check it");
}
const saved = (topic = intuitionTopics[0]!) => JSON.parse(localStorage.getItem(intuitionStorageKey(topic))!);

describe("boards to solve", () => {
  it("waits to be asked, explains a mistake, and remembers what happened after starting again", () => {
    const topic = intuitionTopics[0]!, puzzle = topic.puzzles[0]!;
    const wrong = puzzle.board.tiles.find((tile) => !puzzle.answer.includes(tile.id))!;
    render(<IntuitionWorkshop topic={topic} />);
    const rounds = within(screen.getByRole("group", { name: "Boards" }));
    expect(rounds.getByRole("button", { name: /^2\./ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Check it" })).toBeDisabled();
    fireEvent.click(tileButton(puzzle, wrong.id));
    expect(tileButton(puzzle, wrong.id)).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("button", { name: "Next board" })).toBeNull();
    press("Check it");
    expect(screen.getByRole("status")).toHaveTextContent(puzzle.misconception);
    press("Start this one again");
    expect(screen.getByText("1 go so far.")).toBeInTheDocument();
    chooseAnswer(puzzle);
    expect(screen.getByText("Done, in 2 goes.")).toBeInTheDocument();
    expect(rounds.getByRole("button", { name: /^2\./ })).toBeEnabled();
    expect(rounds.getByRole("button", { name: /^3\./ })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Check it" })).toBeNull();
    press("Start this one again");
    expect(rounds.getByRole("button", { name: /^1\..*Done/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Check it" })).toBeDisabled();
    expect(saved()).toMatchObject({ roundSolved: false });
    expect([saved().attempts[0], saved().firstAttemptCorrect[0], saved().solved[0]]).toEqual([2, false, true]);
  });

  it("keeps hints and answers shown without counting them as solved, and restores them", () => {
    const topic = intuitionTopics[0]!;
    const first = render(<IntuitionWorkshop topic={topic} />);
    press("Give me a hint");
    expect(screen.getByText(topic.puzzles[0]!.hint, { exact: false })).toBeInTheDocument();
    press("Show me");
    expect(screen.queryByRole("button", { name: "Next board" })).toBeNull();
    expect(saved()).toMatchObject({ roundSolved: false, attempts: [0, 0, 0], hintsUsed: [true, false, false], revealed: [true, false, false] });
    first.unmount();
    render(<IntuitionWorkshop topic={topic} />);
    expect(screen.queryByRole("button", { name: "Show me" })).toBeNull();
    for (const id of topic.puzzles[0]!.answer) expect(tileButton(topic.puzzles[0]!, id)).toHaveAttribute("aria-pressed", "true");
    press("Check it");
    expect(screen.getByText("Done, with some help.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next board" })).toBeEnabled();
    expect(localStorage.getItem("brainbuilder.course-enrollments")).toBeNull();
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
  });

  it("works from the keyboard, and moves to the next board's name", async () => {
    const user = userEvent.setup(), topic = intuitionTopics[0]!;
    render(<IntuitionWorkshop topic={topic} />);
    for (const id of topic.puzzles[0]!.answer) {
      const tile = tileButton(topic.puzzles[0]!, id);
      tile.focus();
      await user.keyboard(" ");
      expect(tile).toHaveAttribute("aria-pressed", "true");
    }
    screen.getByRole("button", { name: "Check it" }).focus();
    await user.keyboard("{Enter}");
    screen.getByRole("button", { name: "Next board" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { name: topic.puzzles[1]!.title })).toHaveFocus();
  });

  it("shows only for lessons that have boards, the knapsack workshop among them", () => {
    const view = render(<IntuitionLesson lessonId="an-unrelated-lesson" />);
    expect(view.container).toBeEmptyDOMElement();
    view.rerender(<IntuitionLesson lessonId="dp-knapsack" />);
    expect(screen.getByRole("region", { name: "Three boards to solve" })).toBeInTheDocument();
  });

  it("carries on when the device can't store anything", () => {
    const topic = intuitionTopics[0]!;
    const save = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage is unavailable"); });
    try {
      render(<IntuitionWorkshop topic={topic} />);
      expect(screen.getByText(/leave this page open/i)).toBeInTheDocument();
      chooseAnswer(topic.puzzles[0]!);
      expect(screen.getByRole("button", { name: "Next board" })).toBeEnabled();
    } finally { save.mockRestore(); }
  });

  it.each(intuitionTopics)("solves all three through the real buttons: $title", (topic) => {
    render(<IntuitionWorkshop topic={topic} />);
    topic.puzzles.forEach((puzzle, index) => {
      expect(screen.getByRole("heading", { name: puzzle.title })).toBeInTheDocument();
      chooseAnswer(puzzle);
      expect(screen.getByRole("status")).toHaveTextContent(puzzle.success);
      expect(screen.getByText("Right first time.")).toBeInTheDocument();
      if (index < topic.puzzles.length - 1) press("Next board");
    });
    expect(screen.getByRole("heading", { name: "All three done" })).toBeInTheDocument();
    expect(localStorage.getItem("brainbuilder.course-enrollments")).toBeNull();
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
  });
});
