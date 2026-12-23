import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it } from "vitest";
import { adaptiveStorageKey, emptyAdaptiveState, microLessons, recordMicroLesson } from "@brainbuilder/learning-model";
import App from "../App";
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); window.history.replaceState({}, "", "/progress"); });
it("opens a real ordered plan from Progress and starts exactly the previewed ideas", async () => {
  const user = userEvent.setup(); render(<App />);
  await user.click(screen.getByRole("link", { name: "Study plan" }));
  await user.click(screen.getByRole("button", { name: "10 min" }));
  const items = within(screen.getByRole("list", { name: "Planned practice order" })).getAllByRole("heading");
  expect(items).toHaveLength(4); const title = items[0].textContent!;
  expect(localStorage.getItem(adaptiveStorageKey)).toBeNull();
  await user.click(screen.getByRole("link", { name: "Start this plan" }));
  expect(screen.getByText("3 more after this")).toBeInTheDocument(); expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
});
it("retains subject/budget/expanded list through explanation and chooses an explicit first idea", async () => {
  const user = userEvent.setup(); window.history.replaceState({}, "", "/recommendations?minutes=10"); render(<App />);
  await user.click(screen.getByRole("button", { name: "Show more ideas" }));
  const links = screen.getAllByRole("link", { name: /^Why this idea:/ }); expect(links).toHaveLength(12);
  await user.click(links[3]); expect(screen.getByText("No practice recorded for this idea.")).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Back to recommendations" })); expect(screen.getAllByRole("link", { name: /^Why this idea:/ })).toHaveLength(12);
  await user.click(screen.getAllByRole("link", { name: /^Why this idea:/ })[3]); const title = screen.getByRole("heading", { level: 1 }).textContent!;
  await user.click(screen.getByRole("link", { name: "Use in a study plan" })); expect(screen.getByRole("button", { name: "10 min" })).toHaveAttribute("aria-pressed", "true");
  expect(within(screen.getByRole("list", { name: "Planned practice order" })).getAllByRole("heading")[0]).toHaveTextContent(title);
});
it("explains real due records, filters subjects and opens a single practice", async () => {
  const lesson = microLessons[2], state = recordMicroLesson(emptyAdaptiveState(), lesson.id, 0, "again", Date.now() - 86400000);
  localStorage.setItem(adaptiveStorageKey, JSON.stringify(state)); const before = localStorage.getItem(adaptiveStorageKey);
  window.history.replaceState({}, "", "/study-plans"); const user = userEvent.setup(); render(<App />);
  await user.selectOptions(screen.getByLabelText("Subject"), lesson.subject);
  await user.click(screen.getByRole("link", { name: `Why this idea: ${lesson.title}` }));
  expect(screen.getByText("The saved review date has arrived.")).toBeInTheDocument(); expect(screen.getByText("1 practice recorded")).toBeInTheDocument();
  expect(localStorage.getItem(adaptiveStorageKey)).toBe(before);
  await user.click(screen.getByRole("link", { name: "Practice this idea" })); expect(screen.getByText("Still got it?")).toBeInTheDocument(); expect(screen.queryByText(/more after this/)).toBeNull();
});
it("preserves unreadable data and recovers missing subjects and ideas", async () => {
  localStorage.setItem(adaptiveStorageKey, "broken"); window.history.replaceState({}, "", "/study-plans"); const app = render(<App />);
  expect(screen.getByRole("heading", { name: "Recommendations unavailable" })).toBeInTheDocument(); expect(screen.queryByRole("link", { name: "Start this plan" })).not.toBeInTheDocument(); expect(localStorage.getItem(adaptiveStorageKey)).toBe("broken");
  app.unmount(); localStorage.clear(); window.history.replaceState({}, "", "/recommendations/missing?subject=missing&minutes=2"); const user = userEvent.setup(); render(<App />);
  await user.click(screen.getByRole("link", { name: "View recommendations" })); expect(screen.getByRole("heading", { name: "No ideas in this subject" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Show all subjects" })); expect(screen.getAllByRole("link", { name: /^Why this idea:/ })).toHaveLength(6);
});
