import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { entries } from "@brainbuilder/courseware/explorer";
import { AlgorithmsPage } from "./AlgorithmsPage";
import { ExplorerPage } from "./ExplorerPage";

beforeEach(() => localStorage.clear());
const next = (times: number) => { for (let i = 0; i < times; i += 1) fireEvent.click(screen.getByRole("button", { name: "Next step" })); };
describe("the algorithm explorer", () => {
  it("lists every way to do every job", () => {
    render(<AlgorithmsPage onNavigate={vi.fn()} />);
    for (const entry of entries) expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toContain(`/algorithms/${entry.id}`);
  });
  it("steps through on the numbers it's given", () => {
    render(<ExplorerPage id="linear-search" onNavigate={vi.fn()} />);
    next(2);
    expect(screen.getByText("9. Not that one.")).toBeVisible();
    fireEvent.change(screen.getByLabelText("Numbers"), { target: { value: "7, 63" } });
    fireEvent.blur(screen.getByLabelText("Numbers"));
    next(2);
    expect(screen.getByText("63. That’s it.")).toBeVisible();
  });
  it("puts numbers in order when the way needs them to be", () => {
    render(<ExplorerPage id="binary-search" onNavigate={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Numbers"), { target: { value: "9, 1, 5" } });
    fireEvent.blur(screen.getByLabelText("Numbers"));
    expect(screen.getByLabelText("Numbers")).toHaveValue("1, 5, 9");
    expect(screen.getByText(/put in order for you/)).toBeVisible();
  });
  it("runs two on the same numbers, and swaps one for another", () => {
    const navigate = vi.fn();
    render(<ExplorerPage id="linear-search" beside="binary-search" onNavigate={navigate} />);
    next(20);
    const looks = (name: string) => Number(within(screen.getByRole("article", { name })).getByText(/^looks?$/).nextSibling?.textContent);
    expect(looks("Halve it")).toBeLessThan(looks("Look at each one"));
    fireEvent.change(screen.getByRole("combobox", { name: "The second way" }), { target: { value: "jump-search" } });
    expect(navigate).toHaveBeenCalledWith("/algorithms/linear-search?beside=jump-search");
  });
  it("shows the code in either language with the same line lit", () => {
    render(<ExplorerPage id="binary-search" onNavigate={vi.fn()} />);
    next(1);
    fireEvent.click(screen.getByRole("button", { name: /^Language:/ })); fireEvent.click(screen.getByRole("radio", { name: "Python" }));
    const code = screen.getByLabelText("The code");
    expect(code).toHaveTextContent("def find(numbers, wanted):");
    expect(code.querySelector("[data-lit]")).toHaveTextContent("if numbers[mid] == wanted:");
  });
  it("says when there's no such algorithm", () => {
    render(<ExplorerPage id="nope" onNavigate={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });
});
