import { adaptiveStorageKey, emptyAdaptiveState, recordMicroLesson } from "@brainbuilder/learning-model";
import { coursesKey, lessonKey, shortLesson } from "@brainbuilder/courseware/kit";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { backOn, readAloud } from "./ShortLessonPage";
import { restOfSession, shortQueue, shortSessionPath } from "./short-session";
import { getLessons } from "./store";

const open = (search: string) => { window.history.replaceState({}, "", `/learn?${search}`); return render(<App />); };
const saved = () => JSON.parse(localStorage.getItem(adaptiveStorageKey)!), day = 86_400_000;
const press = (user: ReturnType<typeof userEvent.setup>, name: string | RegExp) => user.click(screen.getByRole("button", { name }));
beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("a short lesson", () => {
  it("opens on its question, keeps what you do and says when it'll be back", async () => {
    const user = userEvent.setup();
    open("lesson=probability-without-replacement&start=1");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Take one out, count again");
    await press(user, "2 in 5");
    await press(user, /^Keep going/); await press(user, /^Keep going/);
    await press(user, "1 in 3");
    await press(user, /^Finish the lesson/);
    expect(localStorage.getItem(adaptiveStorageKey)).toBeNull();
    await press(user, /^Got it/);
    expect(screen.getByText(/Done. It’ll come back tomorrow/)).toBeInTheDocument();
    expect(saved()).toMatchObject({ completedSessions: 1, concepts: { "probability-without-replacement": { attempts: 1, lastScore: 1 } } });
    expect(JSON.parse(localStorage.getItem(coursesKey)!).lessons[lessonKey("short", "probability-without-replacement")].doneAt).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Next: Ten goes, four blues" })).toHaveFocus();
  });
  it("comes back sooner after slips, and says why", async () => {
    const user = userEvent.setup();
    open("lesson=probability-without-replacement&start=1");
    await press(user, "2 in 6"); await press(user, "2 in 5");
    await press(user, /^Keep going/); await press(user, /^Keep going/); await press(user, /^Finish the lesson/); await press(user, /^Nearly/);
    expect(screen.getByText(/took more than one try, so it’ll come back in about ten minutes/)).toBeInTheDocument();
  });
  it("keeps your place without asking, and picks up from there", async () => {
    const user = userEvent.setup(), view = open("lesson=water-cycle&start=1&from=feed");
    await press(user, "Out of the air"); await press(user, /^Keep going/);
    await user.click(screen.getByRole("link", { name: "Back to For you. Your place is kept." }));
    expect(window.location.pathname).toBe("/feed");
    view.unmount();
    open("lesson=water-cycle&start=1");
    expect(screen.getByRole("heading", { name: "The same trick, much bigger" })).toBeInTheDocument();
  });
  it("is one question when it's due, with the whole lesson a press away", async () => {
    const user = userEvent.setup();
    localStorage.setItem(adaptiveStorageKey, JSON.stringify(recordMicroLesson(emptyAdaptiveState(), "stack-undo", 1, "confident", Date.now() - 3 * day)));
    open("lesson=stack-undo&start=1");
    expect(screen.getByText(/You bold a word, add a picture, then delete a line/)).toBeInTheDocument();
    expect(screen.queryByText("One pile of plates")).toBeNull();
    await press(user, "The line comes back"); await press(user, /^Finish the lesson/); await press(user, /^Got it/);
    expect(saved().concepts["stack-undo"]).toMatchObject({ attempts: 2, lastScore: 1 });
  });
  it("goes through a session in order and only counts it once", async () => {
    const user = userEvent.setup();
    open("course=make-sense-of-chance&start=1");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Count the chance");
    expect(screen.getByText("3 more after this")).toBeInTheDocument();
    for (let i = 0; i < 2; i += 1) await press(user, /^Keep going/);
    await press(user, /^Finish the lesson/); await press(user, /^Nearly/);
    expect(saved().completedSessions).toBe(0);
    await user.click(screen.getByRole("link", { name: "Next: The bag doesn’t remember" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("The bag doesn’t remember");
    expect(screen.getByText("2 more after this")).toBeInTheDocument();
  });
  it("saves for later and shows where the child development ones come from", async () => {
    const user = userEvent.setup();
    open("lesson=ecd-share-a-book&start=1");
    await press(user, "Save for later");
    expect(screen.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-pressed", "true");
    for (let i = 0; i < 2; i += 1) await press(user, /^Keep going/);
    await press(user, /^Finish the lesson/);
    expect(within(screen.getByText("Where this comes from").closest("details")!).getAllByRole("link", { hidden: true })).toHaveLength(2);
  });
});

describe("what a link opens", () => {
  it("leaves single games and imported lessons to the player they've always had", () => {
    expect(shortQueue("?lesson=water-cycle&game=choice&start=1")).toBeUndefined();
    expect(shortQueue("?lesson=gone&start=1")).toBeUndefined();
    expect(shortQueue("?lesson=water-cycle")).toBeUndefined();
    expect(shortQueue("?course=early-child-development&start=1")).toHaveLength(6);
    expect(shortSessionPath([])).toBeUndefined();
    expect(shortSessionPath(getLessons().slice(0, 2))).toBe("/learn?idea=binary-search-window&idea=stack-undo&start=1");
  });
  it("carries the way back through a session", () => expect(restOfSession(["water-cycle"], "?idea=a&start=1&from=feed&returnTo=%2Ffeed%3Fview%3Ddiscover")).toBe("/learn?lesson=water-cycle&start=1&from=feed&returnTo=%2Ffeed%3Fview%3Ddiscover"));
  it("says when in words", () => {
    const noon = new Date(2026, 11, 23, 12).getTime();
    expect([600_000, 6 * 3_600_000, day, 3 * day].map((wait) => backOn(noon + wait, noon))).toEqual(["in about ten minutes", "later today", "tomorrow", expect.stringMatching(/^on .*26/)]);
  });
  it("reads the lesson out without its marks", () => expect(readAloud(shortLesson("water-cycle")!)).toMatch(/^Follow a drop of water You pour .*That’s evaporation\..*One thing to keep:/));
});
