import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { SettingsPage } from "./SettingsPage";
import { PreferencesProvider } from "./Preferences";
const key = "brainbuilder.preferences.v1";
afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });
it("keeps all five destinations together and shows the actual motion setting", () => {
  localStorage.setItem(key, JSON.stringify({ version: 1, motion: "reduced" }));
  render(<PreferencesProvider><SettingsPage onNavigate={vi.fn()} /></PreferencesProvider>);
  const links = screen.getByRole("navigation", { name: "Settings" }).querySelectorAll("a");
  expect(Array.from(links, link => link.getAttribute("href"))).toEqual([
    "/profile", "/feed?interests=1", "/settings/preferences", "/notifications", "/help",
  ]);
  expect(screen.getByRole("link", { name: "Animation preferences Reduce animations" })).toBeVisible();
});
it("keeps the saved daily goal when changing motion", async () => {
  localStorage.setItem(key, JSON.stringify({ version: 1, motion: "system", dailyGoal: 4 }));
  const user = userEvent.setup();
  render(<PreferencesProvider><SettingsPage preferencesPage onNavigate={() => {}} /></PreferencesProvider>);
  await user.click(screen.getByRole("radio", { name: /Reduce animations/ }));
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(JSON.parse(localStorage.getItem(key)!)).toEqual({ version: 1, motion: "reduced", dailyGoal: 4 });
  expect(screen.getByRole("status")).toHaveTextContent("Preferences saved");
});
it("preserves unreadable preferences and applies an explicit visit-only choice", async () => {
  const user = userEvent.setup(); localStorage.setItem(key, "{broken"); localStorage.setItem("brainbuilder.learning.v1", "keep");
  render(<PreferencesProvider><SettingsPage preferencesPage onNavigate={() => {}} /></PreferencesProvider>);
  expect(screen.getByRole("status")).toHaveTextContent("could not be read");
  await user.click(screen.getByRole("radio", { name: /Reduce animations/ })); await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(screen.getByRole("status")).toHaveTextContent("apply for this visit");
  expect(document.documentElement.dataset.bbReducedMotion).toBe("true");
  expect(localStorage.getItem(key)).toBe("{broken"); expect(localStorage.getItem("brainbuilder.learning.v1")).toBe("keep");
});
it("keeps a write failure warning visible when the next draft is edited", async () => {
  const user = userEvent.setup(); const original = Storage.prototype.setItem;
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, k, v) { if (k === key) throw new Error("Full"); return original.call(this, k, v); });
  render(<PreferencesProvider><SettingsPage preferencesPage onNavigate={() => {}} /></PreferencesProvider>);
  await user.click(screen.getByRole("radio", { name: /Reduce animations/ })); await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(screen.getByRole("status")).toHaveTextContent("could not be saved");
  await user.click(screen.getByRole("radio", { name: /Follow device/ }));
  expect(screen.getByRole("status")).toHaveTextContent("could not be saved");
});
