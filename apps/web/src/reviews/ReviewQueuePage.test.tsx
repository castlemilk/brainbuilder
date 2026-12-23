import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it } from "vitest";
import { adaptiveStorageKey, emptyAdaptiveState, microLessons, recordMicroLesson } from "@brainbuilder/learning-model";
import App from "../App";
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); window.history.replaceState({}, "", "/progress"); });
function fixture() { let state = emptyAdaptiveState(); for (let i = 0; i < 7; i++) state = recordMicroLesson(state, microLessons[i].id, 0, "again", Date.now() - (8 - i) * 86400000); state = recordMicroLesson(state, microLessons[7].id, 1, "confident"); return state; }
it("opens from Progress and keeps spacing guidance useful without review records", async () => {
  const user = userEvent.setup(); render(<App />); await user.click(screen.getByRole("link", { name: "Review queue" })); expect(screen.getByRole("heading", { name: "No reviews to show yet" })).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "How spacing works" })); expect(screen.getByRole("heading", { name: "Choose the next gap" })).toBeInTheDocument(); expect(screen.getByText("Still fuzzy")).toBeInTheDocument(); expect(localStorage.getItem(adaptiveStorageKey)).toBeNull();
  await user.click(screen.getByRole("link", { name: "Open review queue" })); await user.click(screen.getByRole("link", { name: "Choose an idea" })); expect(screen.getByRole("heading", { name: "Short lessons" })).toBeInTheDocument();
});
it("hands off the exact earliest-due batch and returns without recording a preview", async () => {
  localStorage.setItem(adaptiveStorageKey, JSON.stringify(fixture())); const before = localStorage.getItem(adaptiveStorageKey); window.history.replaceState({}, "", "/reviews"); const user = userEvent.setup(); render(<App />);
  await user.click(screen.getByRole("button", { name: "Up to 4" })); const preview = within(screen.getByRole("list", { name: "Next review session" })).getAllByRole("listitem"); expect(preview).toHaveLength(4); expect(preview[0]).toHaveTextContent(microLessons[0].title);
  await user.click(screen.getByRole("link", { name: "Start 4 reviews" })); expect(screen.getByText("3 more after this")).toBeInTheDocument(); expect(screen.getByRole("heading", { name: microLessons[0].title })).toBeInTheDocument(); expect(screen.getByRole("link", { name: /^Back to review queue/ })).toBeInTheDocument(); expect(localStorage.getItem(adaptiveStorageKey)).toBe(before);
});
it("retains expanded queue, timing, subject and size through detail/spacing/back", async () => {
  localStorage.setItem(adaptiveStorageKey, JSON.stringify(fixture())); window.history.replaceState({}, "", "/reviews?size=4"); const user = userEvent.setup(); render(<App />);
  await user.click(screen.getByRole("button", { name: "Show more reviews" })); expect(screen.getAllByRole("link", { name: /^Review details:/ })).toHaveLength(7); await user.click(screen.getByRole("link", { name: `Review details: ${microLessons[0].title}` })); expect(screen.getByText("1 practice recorded")).toBeInTheDocument(); await user.click(screen.getByRole("link", { name: "Back to review queue" })); expect(screen.getAllByRole("link", { name: /^Review details:/ })).toHaveLength(7);
  await user.click(screen.getByRole("button", { name: "Upcoming" })); await user.selectOptions(screen.getByLabelText("Subject"), microLessons[7].subject); await user.click(screen.getByRole("link", { name: /^Review details:/ })); expect(screen.getByRole("link", { name: "Practice early" })).toBeInTheDocument(); await user.click(screen.getByRole("link", { name: "How spacing works" })); await user.click(screen.getByRole("link", { name: "Open review queue" })); expect(screen.getByRole("button", { name: "Upcoming" })).toHaveAttribute("aria-pressed", "true"); expect(screen.getByLabelText("Subject")).toHaveValue(microLessons[7].subject); expect(window.location.search).toContain("size=4");
});
it("preserves unknown data and distinguishes missing material, subject and review", async () => {
  localStorage.setItem(adaptiveStorageKey, "broken"); window.history.replaceState({}, "", "/reviews"); const app = render(<App />); expect(screen.getByRole("heading", { name: "Reviews unavailable" })).toBeInTheDocument(); expect(localStorage.getItem(adaptiveStorageKey)).toBe("broken"); app.unmount(); localStorage.clear(); const state = recordMicroLesson(emptyAdaptiveState(), "missing-material", 0, "again"); localStorage.setItem(adaptiveStorageKey, JSON.stringify(state)); window.history.replaceState({}, "", "/reviews"); const missing = render(<App />); expect(screen.getByRole("heading", { name: "Unavailable learning material" })).toBeInTheDocument(); expect(screen.getByRole("link", { name: "Open My material" })).toHaveAttribute("href", "/learn?view=material"); missing.unmount(); window.history.replaceState({}, "", "/reviews/idea/missing?subject=missing&size=4"); const user = userEvent.setup(); render(<App />); await user.click(screen.getByRole("link", { name: "Open review queue" })); expect(screen.getByRole("heading", { name: "No reviews in this subject" })).toBeInTheDocument(); await user.click(screen.getByRole("button", { name: "Show all subjects" })); expect(window.location.search).toContain("size=4");
});

it("shows each due idea once and lets learners open its row for details", async () => {
  localStorage.setItem(adaptiveStorageKey, JSON.stringify(fixture()));
  window.history.replaceState({}, "", "/reviews?size=4");
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getAllByText(microLessons[0].title)).toHaveLength(1);
  expect(screen.getAllByRole("link", { name: /^Review details:/ })).toHaveLength(6);
  await user.click(screen.getByText(microLessons[0].title));
  expect(screen.getByRole("link", { name: "Review this idea" })).toBeVisible();
});
