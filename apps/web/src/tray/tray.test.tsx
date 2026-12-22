import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { dayOf, emptyWorkshop, feedProfileKey, finishMachine, trayKey, visitsKey, workshopStorageKey, type MachineId, type Tray } from "@brainbuilder/learning-model";
import { coursesKey, emptyCourses, finishLesson, kitCourses, readCourses } from "@brainbuilder/courseware/kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";

const day = 86_400_000;
const put = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));
const saved = (key: string) => JSON.parse(localStorage.getItem(key)!);
const open = (path: string) => { window.history.replaceState({}, "", path); return render(<App />); };
const built = (ids: MachineId[], at: number) => ids.reduce((one, id) => finishMachine(one, id, {}, at), emptyWorkshop());
const gone = (days: number) => put(visitsKey, { version: 1, first: 0, started: Date.now() - days * day - 1000, last: Date.now() - days * day, away: 0 });
/** A tray with these on it, already dealt today. */
const deal = (...ids: string[]) => put(trayKey, { version: 1, day: dayOf(Date.now()), filled: 1, done: {}, seen: [], cards: ids.map((id) => ({ id, why: `Because ${id}` })) } satisfies Tray);
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));
const lesson = "finding-things-fast/put-it-in-order";
beforeEach(() => { localStorage.clear(); vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null); });

describe("today's five", () => {
  it("opens on something to play, with no form, and ends", async () => {
    open("/feed");
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(saved(trayKey).cards).toHaveLength(5);
    for (let i = 0; i < 5; i++) await press("Skip this one");
    expect(screen.getByRole("heading", { name: "Nothing took your fancy" })).toBeInTheDocument();
    await press("Fill it again");
    expect(saved(trayKey)).toMatchObject({ filled: 2, done: {} });
    expect(screen.queryByRole("heading", { name: "Nothing took your fancy" })).toBeNull();
  });
  it("keeps the answer up until you move on, then says what you did", async () => {
    deal("hook:million-coats", "hook:undo");
    open("/feed");
    expect(screen.getByText("Because hook:million-coats")).toBeInTheDocument();
    await press("Lock it in");
    expect(screen.getByText("20 tickets")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See how it works" })).toHaveAttribute("href", "/courses/finding-things-fast/lessons/put-it-in-order");
    await press("Next card");
    await waitFor(() => expect(screen.getByRole("heading", { name: "What does undo undo?" })).toHaveFocus());
    await press(/plain and black/);
    await press("That’s all five");
    const list = within(screen.getByRole("region", { name: "Today’s five" })).getAllByRole("listitem");
    expect(list.map((item) => item.querySelector("small")!.textContent)).toEqual(["Now you know", "Got it"]);
  });
  it("puts a course question away for longer when it's right", async () => {
    put(coursesKey, finishLesson(emptyCourses(), lesson, Date.now() - 2 * day));
    const keep = kitCourses[0].lessons.find((one) => one.id === "put-it-in-order")!.keeps[0];
    deal(`keep:${lesson}/${keep.id}`);
    open("/feed");
    await press(new RegExp(keep.choices.find((choice) => choice.right)!.text.replace(/[[\]|*?.()]/g, ".")));
    expect(Object.values(readCourses(saved(coursesKey)).keeps ?? {})[0]).toMatchObject({ days: expect.any(Number) });
  });
  it("learns what you like from a choice between two questions, and takes less for an answer", async () => {
    deal("taste:taste-flood", "hook:undo", "hook:rice");
    open("/feed");
    await press(/one street flood/);
    expect(saved(feedProfileKey).interests).toEqual(["subject:Science"]);
    await press("Next card");
    await press("Less like this");
    expect(saved(feedProfileKey).feedback).toEqual({ "subject:Software engineering": -1 });
    expect(screen.getByText(/Less software engineering from now on/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Rice on a chessboard" })).toBeInTheDocument();
  });
  it("deals the unplayed cards again when interests change", async () => {
    open("/feed");
    await press("Skip this one");
    const [first] = saved(trayKey).cards;
    await press("Your interests");
    await userEvent.click(screen.getByRole("checkbox", { name: "History" }));
    await press("Save my picks");
    expect(saved(trayKey).cards[0]).toEqual(first);
    expect(saved(trayKey).cards.some((card: { why: string }) => card.why === "You liked the look of history")).toBe(true);
  });
  it("leaves saved trays and tastes it can't read alone", async () => {
    localStorage.setItem(trayKey, '{"version":9}'); localStorage.setItem(feedProfileKey, "{broken");
    open("/feed");
    await press("Skip this one");
    expect(localStorage.getItem(trayKey)).toBe('{"version":9}');
    expect(localStorage.getItem(feedProfileKey)).toBe("{broken");
  });
});

describe("arriving", () => {
  it("gives somebody new one thing to make and one to play", async () => {
    open("/");
    expect(screen.getByRole("link", { name: "Build the first machine" })).toHaveAttribute("href", "/build/peach-sorter");
    expect(screen.queryByRole("heading", { name: "The line" })).toBeNull();
    expect(within(screen.getByRole("main")).queryByRole("textbox")).toBeNull();
    await press("Lock it in");
    expect(screen.getByRole("link", { name: "See how it works" })).toBeInTheDocument();
  });
  it("starts the next day with one question from last time, once", async () => {
    put(workshopStorageKey, built(["peach-sorter"], Date.now() - day)); gone(1);
    const view = open("/");
    const warm = screen.getByRole("region", { name: "Still got it?" });
    await userEvent.click(within(warm).getAllByRole("button").find((button) => button.textContent !== "Not now")!);
    view.unmount();
    open("/");
    expect(screen.queryByRole("region", { name: "Still got it?" })).toBeNull();
    expect(screen.getByRole("link", { name: /Today’s five/ })).toHaveAttribute("href", "/feed");
  });
  it("asks for one small thing after a long gap and says the rest can wait", () => {
    put(workshopStorageKey, built(["peach-sorter", "self-tuner", "only-if"], Date.now() - 40 * day)); gone(40);
    open("/");
    expect(screen.getByRole("heading", { level: 1, name: "Good to see you again" })).toBeInTheDocument();
    expect(screen.getByText(/Nothing’s been lost/)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /^Retune/ })).toHaveLength(1);
    expect(screen.getByText("2 more have drifted too. They can wait.")).toBeInTheDocument();
  });
});
