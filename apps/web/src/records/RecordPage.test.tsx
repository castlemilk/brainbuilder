import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { microLessons, savedLearningKey } from "@brainbuilder/learning-model";
import { ActivityPage } from "../activity/ActivityPage";
import { LearningRecords } from "./LearningRecords";
import { StudyPlansPage } from "../plans/StudyPlansPage";

beforeEach(() => localStorage.clear());

it("keeps focus in Saved after a removal and on the empty-state action after the last one", async () => {
  const user = userEvent.setup();
  const [first, second] = microLessons;
  localStorage.setItem(savedLearningKey, JSON.stringify([first.id, second.id]));
  const course = { title: "Algorithms", total: 2, completed: 0, href: "/courses/algorithms" };
  render(<LearningRecords view="saved" course={course} onNavigate={vi.fn()} />);
  await user.click(screen.getByRole("button", { name: `Remove ${first.title} from Saved` }));
  expect(screen.getByRole("link", { name: /Open session/ })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: `Remove ${second.title} from Saved` }));
  expect(screen.getByRole("link", { name: "Explore lessons" })).toHaveFocus();
});

it("changes the plan with the keyboard and retains focus when the budget changes", async () => {
  const user = userEvent.setup(),
    navigate = vi.fn();
  const { rerender } = render(<StudyPlansPage location={{ view: "plan", minutes: 2 }} onNavigate={navigate} />);
  const group = screen.getByRole("group", { name: "Session time budget" });
  within(group).getByRole("button", { name: "2 min" }).focus();
  await user.keyboard("{End}");
  expect(navigate).toHaveBeenCalledWith(expect.stringContaining("minutes=10"));
  rerender(<StudyPlansPage location={{ view: "plan", minutes: 10 }} onNavigate={navigate} />);
  expect(within(group).getByRole("button", { name: "10 min", pressed: true })).toHaveFocus();
});

it("switches from calendar to day list when the actual column is too narrow for seven touch targets", () => {
  let resize!: () => void;
  const observer = { observe: vi.fn(), disconnect: vi.fn() };
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe = observer.observe;
      disconnect = observer.disconnect;
    },
  );
  try {
    const { unmount } = render(<ActivityPage location={{ view: "calendar" }} onNavigate={vi.fn()} />);
    const column = observer.observe.mock.calls[0][0] as HTMLElement;
    const rect = vi.spyOn(column, "getBoundingClientRect");
    rect.mockReturnValue(new DOMRect(0, 0, 335, 400));
    act(() => resize());
    expect(screen.getByText("Dates in this month")).toBeVisible();
    expect(screen.queryByRole("group", { name: /calendar$/ })).toBeNull();
    rect.mockReturnValue(new DOMRect(0, 0, 336, 400));
    act(() => resize());
    expect(screen.getByRole("group", { name: /calendar$/ })).toBeVisible();
    unmount();
    expect(observer.disconnect).toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
