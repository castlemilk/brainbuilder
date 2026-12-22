import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { adaptiveStorageKey, deeper, emptyWorkshop, finishMachine, machines, codingProblems, recordMicroLesson, emptyAdaptiveState, workshopStorageKey, type MachineId, type Workshop } from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse, findLesson } from "@brainbuilder/courseware";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { getWorkshop } from "./store";

const day = 86_400_000;
const build = (ids: MachineId[], at = Date.now(), workshop: Workshop = emptyWorkshop()) => ids.reduce((one, id) => finishMachine(one, id, {}, at), workshop);
const open = (path: string, workshop?: unknown) => {
  if (workshop) localStorage.setItem(workshopStorageKey, JSON.stringify(workshop));
  window.history.pushState({}, "", path);
  return render(<App />);
};
beforeEach(() => { localStorage.clear(); vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null); });

describe("the bench", () => {
  it("starts with an empty head and one thing to do", () => {
    open("/");
    expect(screen.getByRole("heading", { level: 1, name: "There’s an empty head on the bench" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the first box" })).toHaveAttribute("href", "/build/peach-sorter");
    expect(screen.getAllByRole("listitem").filter((item) => item.dataset.state === "boxed")).toHaveLength(12);
    expect(document.title).toBe("Your bench — Brainbuilder");
  });
  it("offers to carry on, says what the apprentice can do and leads with whatever's drifting", async () => {
    const user = userEvent.setup();
    const workshop = build(["peach-sorter", "self-tuner"], Date.now() - 3 * day);
    open("/", { ...workshop, machines: { ...workshop.machines, "only-if": { startedAt: 5, beat: 2, casing: "sky", retunes: 0 } } });
    expect(screen.getByRole("link", { name: "Carry on" })).toHaveAttribute("href", "/build/only-if");
    expect(screen.getByText("Can choose and learn.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Something’s drifting" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Give it a name"), "Pip{Enter}");
    expect(screen.getByRole("heading", { name: "Pip" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /Retune Teach it to choose/ }));
    expect(window.location.pathname).toBe("/shelf/peach-sorter/retune");
  });
  it("suggests an idea that hasn't been practised, and one that's due comes back first", () => {
    localStorage.setItem(adaptiveStorageKey, JSON.stringify(recordMicroLesson(emptyAdaptiveState(), "binary-search-window", 1, "confident")));
    open("/");
    expect(screen.queryByRole("link", { name: /^Cut the search in half/ })).toBeNull();
    act(() => { localStorage.setItem(adaptiveStorageKey, JSON.stringify(recordMicroLesson(emptyAdaptiveState(), "binary-search-window", 1, "okay", Date.now() - 9 * day))); window.dispatchEvent(new Event("storage")); });
    expect(screen.getByRole("link", { name: /^Cut the search in half.*Ready to go over again/ })).toBeInTheDocument();
  });
  it("keeps saved work it can't read, and says so", () => {
    open("/", { version: 9, machines: "from the future" });
    expect(screen.getByRole("link", { name: "Open the first box" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Existing data is preserved");
    expect(localStorage.getItem(workshopStorageKey)).toContain("from the future");
  });
});

describe("the shelf", () => {
  it("is honest when it's empty", () => {
    open("/shelf");
    expect(screen.getByRole("heading", { name: "Nothing on it yet" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Build the first one" })).toHaveAttribute("href", "/build/peach-sorter");
  });
  it("runs a machine, opens it, and keeps its name and colour", async () => {
    const user = userEvent.setup();
    open("/shelf/half-and-half", build(["half-and-half"]));
    await user.click(await screen.findByRole("button", { name: "Look under column 8" }));
    expect(await screen.findByText(/Column 8 is too/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Open it up" }));
    expect(screen.getByRole("heading", { name: "The two markers" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Name"), "Halver");
    await user.click(screen.getByRole("radio", { name: "Rose" }));
    expect(screen.getByRole("heading", { level: 1, name: "Halver" })).toBeInTheDocument();
    expect(getWorkshop().machines["half-and-half"]).toMatchObject({ name: "Halver", casing: "rose" });
    expect(screen.getByRole("link", { name: /Binary Search Invariants/i })).toHaveAttribute("href", "/courses/algorithms-data-structures/lessons/binary-search-invariants");
  });
  it("sends an unbuilt machine back to its box", () => {
    open("/shelf/way-home");
    expect(screen.getByRole("link", { name: "Open the box" })).toHaveAttribute("href", "/build/way-home");
  });
  it("only links to lessons and exercises that exist", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    for (const { lessons, practice } of Object.values(deeper)) {
      for (const id of lessons) expect(findLesson(course, id), id).toBeTruthy();
      for (const id of practice) expect(codingProblems.some((problem) => problem.id === id), id).toBe(true);
    }
  });
});

describe("retuning", () => {
  it("puts a drifting machine right for longer when all three are right", async () => {
    const user = userEvent.setup();
    const machine = machines[0];
    open("/shelf/peach-sorter/retune", build(["peach-sorter"], Date.now() - 3 * day));
    for (const question of machine.retune) {
      await user.click(within(screen.getByRole("group", { name: question.ask })).getByRole("button", { name: question.options[question.answer(null)] }));
      await user.click(screen.getByRole("button", { name: /^(Next|Finish)$/ }));
    }
    expect(screen.getByRole("heading", { name: "Back in tune" })).toHaveFocus();
    expect(screen.getByText("Teach it to choose should hold for about 5 days.")).toBeInTheDocument();
    expect(getWorkshop().machines["peach-sorter"]).toMatchObject({ retunes: 1, intervalDays: 5 });
  });
  it("comes back tomorrow after a slip, and says which one was right", async () => {
    const user = userEvent.setup();
    const machine = machines[0];
    open("/shelf/peach-sorter/retune", build(["peach-sorter"], Date.now() - 3 * day));
    for (const [i, question] of machine.retune.entries()) {
      const answer = question.answer(null);
      await user.click(screen.getByRole("button", { name: question.options[i ? answer : (answer + 1) % question.options.length] }));
      expect(screen.getByText(i ? question.right : question.wrong)).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: /^(Next|Finish)$/ }));
    }
    expect(screen.getByRole("heading", { name: "2 of 3. It’s close." })).toBeInTheDocument();
    expect(getWorkshop().machines["peach-sorter"]!.intervalDays).toBe(1);
  });
});

describe("explore", () => {
  it("reaches every part of the old platform", async () => {
    open("/explore");
    const main = within(screen.getByRole("main"));
    for (const href of ["/learn", "/feed", "/learn/scroll", "/courses/algorithms-data-structures", "/courses/dynamic-programming", "/practice", "/play", "/browse", "/progress", "/library", "/reviews", "/study-plans", "/achievements"])
      expect(main.getAllByRole("link").some((link) => link.getAttribute("href") === href), href).toBe(true);
  });
});
