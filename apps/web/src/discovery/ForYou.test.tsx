import { StrictMode } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import {
  adaptiveStorageKey,
  materialStorageKey,
  microLessons,
  feedProfileKey,
  emptyFeedProfile,
  resetForYouSession,
} from "@brainbuilder/learning-model";
import { DiscoveryFeed } from "./DiscoveryFeed";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  resetForYouSession();
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState({}, "", "/");
});
function openFeed(url = "/feed?view=more") {
  history.replaceState({}, "", url);
  return render(
    <StrictMode>
      <DiscoveryFeed onNavigate={vi.fn()} />
    </StrictMode>,
  );
}
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const current = () => screen.getByRole("article").getAttribute("aria-label");
const saved = () => JSON.parse(localStorage.getItem(feedProfileKey)!);

it("shows one idea immediately and never advances or loads more from layout events", async () => {
  const user = userEvent.setup();
  const observe = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe = observe;
      disconnect() {}
    },
  );
  const write = vi.spyOn(Storage.prototype, "setItem");
  const writes = () => write.mock.calls.filter(([key]) => key === feedProfileKey).length;
  openFeed();
  const first = current();
  expect(screen.getByRole("link", { name: "Full course library" })).toHaveAttribute("href", "/browse");
  expect(screen.queryByRole("checkbox")).toBeNull();
  expect(document.querySelectorAll("article")).toHaveLength(1);
  expect(observe).not.toHaveBeenCalled();
  expect(writes()).toBeLessThanOrEqual(1);
  const count = writes();
  for (let i = 0; i < 10; i++) {
    fireEvent.scroll(screen.getByRole("article"));
    fireEvent.resize(window);
  }
  expect(current()).toBe(first);
  expect(writes()).toBe(count);
  await user.click(button("Next idea"));
  expect(current()).not.toBe(first);
  expect(writes()).toBe(count + 1);
  await user.click(button("Previous idea"));
  expect(current()).toBe(first);
  expect(localStorage.getItem(adaptiveStorageKey)).toBeNull();
});

it("opens interests only on request, saves the choice and announces a single vote", async () => {
  const user = userEvent.setup();
  const view = openFeed("/feed?view=more&interests=1");
  expect(document.querySelectorAll("article")).toHaveLength(0);
  await user.click(screen.getByRole("checkbox", { name: "Science" }));
  await user.click(button("Save my picks"));
  expect(location.search).toBe("?view=more");
  expect(button(/Your interests/)).toHaveFocus();
  expect(saved().interests).toEqual(["subject:Science"]);
  const first = current();
  await user.click(button("Idea options"));
  expect(screen.getByText("Matches your interest in Science")).toBeVisible();
  await user.click(button("More from this course"));
  expect(saved().feedback["micro:Science"]).toBe(1);
  expect(within(screen.getByRole("article")).getAllByRole("status")).toHaveLength(1);
  expect(current()).toBe(first);
  await user.keyboard("{Escape}");
  expect(button("Idea options")).toHaveFocus();
  await user.click(button("Next idea"));
  const next = current();
  view.unmount();
  openFeed();
  expect(current()).toBe(next);
  await user.click(button(/Your interests/));
  expect(screen.getByRole("checkbox", { name: "Science" })).toBeChecked();
  await user.click(button("Cancel"));
  expect(current()).toBe(next);
});

it("ends a two-lesson subject after two different ideas and only restarts by request", async () => {
  const user = userEvent.setup();
  openFeed("/feed?view=discover&subject=Science");
  expect(current()).toMatch(/Follow a drop of water/);
  await user.click(button("Next idea"));
  expect(current()).toMatch(/Trace energy through a food chain/);
  expect(button("Next idea")).toBeDisabled();
  await user.click(button("Start again"));
  expect(current()).toMatch(/Follow a drop of water/);
});

it.each(["{broken", '{"version":2}'])(
  "does not replace an unreadable profile on opening or advancing %s",
  async (raw) => {
    const user = userEvent.setup();
    localStorage.setItem(feedProfileKey, raw);
    openFeed();
    expect(screen.getByText(/interests couldn’t be read/)).toHaveAttribute("role", "status");
    await user.click(button("Next idea"));
    expect(localStorage.getItem(feedProfileKey)).toBe(raw);
  },
);

it("keeps visit-only interests and feedback on return without replacing a damaged record", async () => {
  const user = userEvent.setup();
  localStorage.setItem(feedProfileKey, "{damaged");
  const view = openFeed("/feed?view=more&interests=1");
  await user.click(screen.getByRole("checkbox", { name: "Science" }));
  await user.click(button("Save my picks"));
  await user.click(button("Idea options"));
  await user.click(button("More from this course"));
  const first = current();
  view.unmount();

  openFeed();
  expect(current()).toBe(first);
  await user.click(button("Idea options"));
  expect(button("More from this course")).toHaveAttribute("aria-pressed", "true");
  await user.click(button("Your interests"));
  expect(screen.getByRole("checkbox", { name: "Science" })).toBeChecked();
  expect(localStorage.getItem(feedProfileKey)).toBe("{damaged");
});

it("picks up a vote made in another tab without advancing or writing it back", async () => {
  const user = userEvent.setup();
  const profile = { ...emptyFeedProfile(), interests: ["subject:Science"], configured: true };
  localStorage.setItem(feedProfileKey, JSON.stringify(profile));
  openFeed();
  const first = current();
  await user.click(button("Idea options"));
  const other = { ...saved(), feedback: { "micro:Science": -1 } };
  localStorage.setItem(feedProfileKey, JSON.stringify(other));
  const write = vi.spyOn(Storage.prototype, "setItem");
  fireEvent(window, new StorageEvent("storage", { key: feedProfileKey }));
  expect(write).not.toHaveBeenCalled();
  expect(current()).toBe(first);
  expect(button("Less from this course")).toHaveAttribute("aria-pressed", "true");
  await user.click(button("Next idea"));
  expect(saved().feedback).toEqual(other.feedback);
});

it("does not undo another tab’s choices when a view arrives before the storage event", async () => {
  const user = userEvent.setup();
  openFeed();
  const other = {
    ...saved(),
    interests: ["subject:History"],
    feedback: { "micro:Science": 1 },
    recent: ["remote"],
  };
  localStorage.setItem(feedProfileKey, JSON.stringify(other));
  await user.click(button("Next idea"));
  expect(saved().interests).toEqual(other.interests);
  expect(saved().feedback).toEqual(other.feedback);
  expect(saved().recent).toHaveLength(2);
  expect(saved().recent[0]).toBe("remote");
});

it("retains edits in an open picker alongside new interests from another tab", async () => {
  const user = userEvent.setup();
  openFeed("/feed?view=more&interests=1");
  await user.click(screen.getByRole("checkbox", { name: "Science" }));
  const other = { ...emptyFeedProfile(), configured: true, interests: ["subject:History"] };
  localStorage.setItem(feedProfileKey, JSON.stringify(other));
  fireEvent(window, new StorageEvent("storage", { key: feedProfileKey }));
  expect(screen.getByRole("checkbox", { name: "History" })).toBeChecked();
  expect(screen.getByRole("checkbox", { name: "Science" })).toBeChecked();
  await user.click(button("Save my picks"));
  expect(saved().interests.sort()).toEqual(["subject:History", "subject:Science"]);
});

it("preserves a newer record even when a failed save was pending", async () => {
  const user = userEvent.setup();
  localStorage.setItem(feedProfileKey, JSON.stringify(emptyFeedProfile()));
  const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Unavailable");
  });
  const view = openFeed();
  expect(screen.getByText(/browser could not save/)).toBeVisible();
  view.unmount();
  write.mockRestore();

  const newer = '{"version":2,"preferences":["History"]}';
  localStorage.setItem(feedProfileKey, newer);
  openFeed();
  expect(screen.getByText(/interests couldn’t be read/)).toBeVisible();
  await user.click(button("Next idea"));
  expect(localStorage.getItem(feedProfileKey)).toBe(newer);
});

it("reports unavailable storage and keeps the reader usable", async () => {
  const user = userEvent.setup();
  localStorage.setItem(feedProfileKey, JSON.stringify(emptyFeedProfile()));
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Unavailable");
  });
  openFeed("/feed?view=more&interests=1");
  await user.click(screen.getByRole("checkbox", { name: "Science" }));
  await user.click(button("Save my picks"));
  expect(screen.getByText(/browser could not save/)).toHaveAttribute("role", "status");
  expect(current()).toMatch(/water/);
  await user.click(button("Next idea"));
  expect(screen.getAllByRole("article")).toHaveLength(1);
});

it("keeps the current idea when the learner saves unchanged interests", async () => {
  const user = userEvent.setup();
  openFeed();
  await user.click(button("Next idea"));
  const idea = current();
  await user.click(button("Your interests"));
  await user.click(button("Show all subjects"));
  expect(current()).toBe(idea);
  expect(screen.getByText(/^2 \/ /)).toBeVisible();
});

it("keeps the current reading list stable when a lesson is added from another tab", async () => {
  const user = userEvent.setup();
  openFeed();
  await user.click(button("Next idea"));
  const idea = current();
  const count = () => screen.getByRole("group", { name: "Idea navigation" }).querySelector("span")!.textContent;
  const original = count();
  const imported = {
    ...microLessons[0],
    id: "more-about-search",
    subject: "Search techniques",
    title: "Pick a midpoint",
  };
  localStorage.setItem(materialStorageKey, JSON.stringify([imported]));
  fireEvent(window, new StorageEvent("storage", { key: materialStorageKey }));
  expect(current()).toBe(idea);
  expect(count()).toBe(original);
  await user.click(button("Explore"));
  expect(count()).toMatch(new RegExp("1 / " + (Number(original!.split("/")[1]) + 1)));
});

it("does not toggle a vote off if another tab has just made the same choice", async () => {
  const user = userEvent.setup();
  openFeed();
  await user.click(button("Idea options"));
  const other = { ...saved(), feedback: { "micro:Software engineering": 1 } };
  localStorage.setItem(feedProfileKey, JSON.stringify(other));
  await user.click(button("More from this course"));
  expect(saved().feedback).toEqual(other.feedback);
});
