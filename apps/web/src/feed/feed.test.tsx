import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { emptyAdaptiveState, emptyFeedProfile, emptyWorkshop, finishMachine, isLearning, postsKey, topicGames, workshopStorageKey } from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import { emptyCourses, finishLesson, kitCourses } from "@brainbuilder/courseware/kit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { firstThought, likeSubject, postSources } from "./sources";
import { forgetFeed } from "./session";

const course = buildAlgorithmsDataStructuresCourse(), given = { workshop: emptyWorkshop(), courses: emptyCourses(), progress: emptyAdaptiveState(), course };
beforeEach(() => { localStorage.clear(); forgetFeed(); vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null); Element.prototype.scrollTo = () => {}; });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });
const open = (path = "/feed") => { window.history.pushState({}, "", path); return render(<App />); };
const now = () => document.querySelector<HTMLElement>(".clip[data-now]")!, titleNow = () => within(now()).getAllByRole("heading", { level: 2 })[0].textContent;
const next = () => fireEvent.keyDown(document.body, { key: "ArrowDown" });

describe("what goes in the feed", () => {
  const all = postSources(given);
  it("has a different name for everything, something to say, and a way into every lesson", () => {
    expect(new Set(all.map((post) => post.id)).size).toBe(all.length);
    for (const post of all) { expect(post.title.length, post.id).toBeGreaterThan(0); if (isLearning(post.kind)) expect(post.more?.href, post.id).toMatch(/^\//); }
  });
  it("is mostly learning, and most topics have no game", () => {
    const topics = new Set(all.flatMap((post) => (isLearning(post.kind) && post.topic ? [post.topic] : []))), played = [...topics].filter((topic) => topicGames.some((game) => (game.topics as readonly string[]).includes(topic)));
    expect(all.filter((post) => post.kind === "game")).toHaveLength(topicGames.length);
    expect(played.length).toBeGreaterThan(5);
    expect(played.length / topics.size).toBeLessThan(0.3);
  });
  it("leaves out what's been learnt or built", () => {
    const one = kitCourses[0], key = `${one.id}/${one.lessons[0].id}`;
    const later = postSources({ ...given, courses: finishLesson(emptyCourses(), key), workshop: finishMachine(emptyWorkshop(), "next-please", {}, Date.now()) });
    expect(all.some((post) => post.id.startsWith(`kit:${key}/`))).toBe(true);
    expect(later.some((post) => post.id.startsWith(`kit:${key}/`))).toBe(false);
    expect(later.some((post) => post.id === "machine:next-please")).toBe(false);
  });
  it("keeps the first thought short enough for one screen", () => {
    for (const post of all) if (post.view.show === "idea") expect(post.view.lead.length, post.id).toBeLessThan(330);
    expect(firstThought("One. Two.\n\nThree.")).toEqual({ lead: "One. Two.", rest: "Three." });
  });
  it("swaps a dislike for a like", () => { expect(likeSubject({ ...emptyFeedProfile(), feedback: { "subject:Science": -1 } }, "Science")).toMatchObject({ interests: ["subject:Science"], feedback: {} }); });
});

describe("scrolling it", () => {
  it("shows one screen at a time, and the rest stay out of the way", () => {
    open();
    expect(document.querySelectorAll(".clip[data-now]")).toHaveLength(1);
    expect(document.querySelectorAll(".clip:not([inert])")).toHaveLength(1);
    const first = titleNow();
    next();
    expect(titleNow()).not.toBe(first);
    fireEvent.keyDown(document.body, { key: "ArrowUp" });
    expect(titleNow()).toBe(first);
  });
  it("moves one screen for a push on the wheel, however long it coasts", () => {
    open();
    const clips = document.querySelector(".feed-clips")!, wheel = (deltaY: number, timeStamp: number) => { const event = new WheelEvent("wheel", { deltaY, cancelable: true, bubbles: true }); Object.defineProperty(event, "timeStamp", { value: timeStamp }); act(() => { clips.dispatchEvent(event); }); return event; };
    const at = () => [...clips.children].indexOf(now());
    expect(wheel(60, 1000).defaultPrevented).toBe(true);
    for (let i = 1; i < 40; i++) wheel(60 - i, 1000 + i * 16);
    expect(at()).toBe(1);
    wheel(60, 2200);
    expect(at()).toBe(2);
    wheel(-60, 3000);
    expect(at()).toBe(1);
  });
  it("leaves arrow keys alone while a slider's being moved", () => {
    open();
    const first = titleNow(), slider = document.createElement("input"); slider.type = "range"; now().append(slider);
    fireEvent.keyDown(slider, { key: "ArrowDown" });
    expect(titleNow()).toBe(first);
  });
  it("keeps going, offers a game no more than one screen in six, and never first", () => {
    open();
    const kinds: string[] = [];
    for (let i = 0; i < 40; i++) { kinds.push(now().dataset.kind!); next(); }
    const games = kinds.flatMap((kind, i) => (kind === "game" ? [i] : []));
    expect(games.length).toBeGreaterThan(1);
    expect(games[0]).toBeGreaterThanOrEqual(4);
    games.slice(1).forEach((at, i) => expect(at - games[i]).toBeGreaterThanOrEqual(6));
    for (let i = 1; i < kinds.length; i++) if (kinds[i] !== "idea" && kinds[i] !== "steps") expect(kinds[i]).not.toBe(kinds[i - 1]);
  });
  it("leaves games out when asked, and puts them back", async () => {
    const user = userEvent.setup();
    open();
    while (now().dataset.kind !== "game") next();
    await user.click(within(now()).getByRole("button", { name: "Why this, and other options" }));
    await user.click(within(now()).getByRole("button", { name: "Leave games out" }));
    expect(JSON.parse(localStorage.getItem(postsKey)!).games).toBe(false);
    next();
    for (let i = 0; i < 20; i++) { expect(now().dataset.kind).not.toBe("game"); next(); }
    expect(screen.getByText("No more games in here.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Put them back" }));
    expect(JSON.parse(localStorage.getItem(postsKey)!).games).toBe(true);
  });
  it("changes what's coming when somebody picks a side", async () => {
    const user = userEvent.setup();
    open();
    while (now().dataset.kind !== "taste") next();
    const choice = within(now()).getAllByRole("button")[0];
    await user.click(choice);
    expect(choice).toHaveAttribute("aria-pressed", "true");
    expect(within(now()).getByRole("status")).toHaveTextContent(/^More .+, coming up$/);
  });
  it("remembers a screen once it's been up for a moment", () => {
    vi.useFakeTimers();
    open();
    next(); next();
    expect(localStorage.getItem(postsKey)).toBeNull();
    act(() => { vi.advanceTimersByTime(1200); });
    expect(JSON.parse(localStorage.getItem(postsKey)!).seen).toHaveLength(1);
  });
  it("goes back to the same screen after a lesson, and starts fresh from the menu", async () => {
    const user = userEvent.setup();
    open();
    next(); next();
    const here = titleNow(), menu = () => within(screen.getByRole("navigation", { name: "Main" }));
    await user.click(menu().getByRole("link", { name: "Shelf" }));
    expect(document.querySelector(".clip")).toBeNull();
    act(() => window.history.back());
    await waitFor(() => expect(document.querySelector(".clip")).not.toBeNull());
    expect(titleNow()).toBe(here);
    await user.click(menu().getByRole("link", { name: "Shelf" }));
    await user.click(menu().getByRole("link", { name: "For you" }));
    expect([...document.querySelectorAll(".clip")].indexOf(now())).toBe(0);
  });
});

describe("a topic with a game, and one without", () => {
  it("offers it on the machine's own page, and says nothing where there isn't one", () => {
    const built = (["undo-tube", "peach-sorter"] as const).reduce((one, id) => finishMachine(one, id, {}, Date.now()), emptyWorkshop());
    localStorage.setItem(workshopStorageKey, JSON.stringify(built));
    const view = open("/shelf/undo-tube");
    expect(screen.getByRole("link", { name: "Play Today’s run" })).toHaveAttribute("href", "/play?game=run");
    view.unmount();
    open("/shelf/peach-sorter");
    expect(document.querySelector(".topic-game")).toBeNull();
    expect(document.body.textContent).not.toMatch(/coming soon/i);
  });
  it("gives every game topics that exist and somewhere to play it", () => {
    const known = new Set([...postSources(given).map((post) => post.topic), "machine:two-heads", ...["half-and-half", "peg-board", "way-home", "undo-tube", "next-please"].map((id) => `machine:${id}`)]);
    for (const game of topicGames) { expect(game.href).toBe(`/play?game=${game.id}`); for (const topic of game.topics) expect(known.has(topic), topic).toBe(true); }
  });
});
