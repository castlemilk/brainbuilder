import { StrictMode } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { emptyFeedProfile, feedProfileKey } from "@brainbuilder/learning-model";
import { forgetFeed } from "../feed/session";
import { DiscoveryFeed } from "./DiscoveryFeed";

// What somebody says they like is theirs. These are the ways it could get lost.
beforeEach(() => { forgetFeed(); vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null); });
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState({}, "", "/");
});
function openFeed(url = "/feed") {
  history.replaceState({}, "", url);
  return render(<StrictMode><DiscoveryFeed onNavigate={vi.fn()} /></StrictMode>);
}
const now = () => document.querySelector<HTMLElement>(".clip[data-now]")!;
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const saved = () => JSON.parse(localStorage.getItem(feedProfileKey)!);
const like = (user: ReturnType<typeof userEvent.setup>) => user.click(within(now()).getByRole("button", { name: /^More / }));

it("opens interests only on request, saves the choice and comes back to the feed", async () => {
  const user = userEvent.setup();
  openFeed();
  expect(screen.queryByRole("checkbox")).toBeNull();
  await user.click(button("What you’re into"));
  expect(document.querySelectorAll(".clip")).toHaveLength(0);
  await user.click(screen.getByRole("checkbox", { name: "Science" }));
  await user.click(button("Save my picks"));
  expect(location.pathname + location.search).toBe("/feed");
  expect(button("What you’re into")).toHaveFocus();
  expect(saved().interests).toEqual(["subject:Science"]);
  expect(document.querySelectorAll(".clip").length).toBeGreaterThan(3);
});

it("ends a two-lesson subject after two different ideas and only restarts by request", async () => {
  const user = userEvent.setup();
  openFeed("/feed?view=discover&subject=Science");
  const current = () => screen.getByRole("article").getAttribute("aria-label");
  expect(current()).toMatch(/Follow a drop of water/);
  await user.click(button("Next idea"));
  expect(current()).toMatch(/Trace energy through a food chain/);
  expect(button("Next idea")).toBeDisabled();
  await user.click(button("Start again"));
  expect(current()).toMatch(/Follow a drop of water/);
});

it.each(["{broken", '{"version":2}'])("does not replace saved interests it can't read %s", async (raw) => {
  const user = userEvent.setup();
  localStorage.setItem(feedProfileKey, raw);
  openFeed();
  expect(screen.getByText(/interests couldn’t be read/)).toHaveAttribute("role", "status");
  await like(user);
  expect(within(now()).getByRole("button", { name: /^More / })).toHaveAttribute("aria-pressed", "true");
  expect(localStorage.getItem(feedProfileKey)).toBe(raw);
});

it("keeps this visit's choices on return without replacing a damaged record", async () => {
  const user = userEvent.setup();
  localStorage.setItem(feedProfileKey, "{damaged");
  const view = openFeed("/feed?interests=1");
  await user.click(screen.getByRole("checkbox", { name: "Science" }));
  await user.click(button("Save my picks"));
  view.unmount();
  openFeed("/feed?interests=1");
  expect(screen.getByRole("checkbox", { name: "Science" })).toBeChecked();
  expect(localStorage.getItem(feedProfileKey)).toBe("{damaged");
});

it("picks up a choice made in another tab without moving on or writing it back", async () => {
  openFeed();
  const title = within(now()).getByRole("heading", { level: 2 }).textContent, subject = within(now()).getByRole("button", { name: /^More / }).getAttribute("aria-label")!;
  const other = { ...emptyFeedProfile(), configured: true, interests: ["Science", "Software engineering", "Everyday probability"].map((one) => `subject:${one}`) };
  localStorage.setItem(feedProfileKey, JSON.stringify(other));
  const write = vi.spyOn(Storage.prototype, "setItem");
  fireEvent(window, new StorageEvent("storage", { key: feedProfileKey }));
  expect(write.mock.calls.filter(([key]) => key === feedProfileKey)).toHaveLength(0);
  expect(within(now()).getByRole("heading", { level: 2 }).textContent).toBe(title);
  expect(within(now()).getByRole("button", { name: subject })).toHaveAttribute("aria-pressed", "true");
});

it("adds to another tab's choices when the two happen at once", async () => {
  const user = userEvent.setup();
  openFeed();
  localStorage.setItem(feedProfileKey, JSON.stringify({ ...emptyFeedProfile(), configured: true, interests: ["subject:History"] }));
  await like(user);
  expect(saved().interests).toHaveLength(2);
  expect(saved().interests).toContain("subject:History");
});

it("retains edits in an open picker alongside new interests from another tab", async () => {
  const user = userEvent.setup();
  openFeed("/feed?interests=1");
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
  const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Unavailable"); });
  const view = openFeed();
  await like(user);
  expect(screen.getByText(/browser could not save/)).toHaveAttribute("role", "status");
  view.unmount();
  write.mockRestore();
  const newer = '{"version":2,"preferences":["History"]}';
  localStorage.setItem(feedProfileKey, newer);
  openFeed();
  expect(screen.getByText(/interests couldn’t be read/)).toBeInTheDocument();
  await like(user);
  expect(localStorage.getItem(feedProfileKey)).toBe(newer);
});
