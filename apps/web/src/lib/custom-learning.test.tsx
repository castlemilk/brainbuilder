import { buildLearningHome } from "@brainbuilder/learning-model";
import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import App from "../App";
import { createPathRecord, withCustomPaths } from "./custom-learning";
import { customPathsKey, useCustomPaths } from "./useCustomPaths";

const base = buildLearningHome("alex");
const draft = { title: "Folding paper", kind: "skill", mode: "text" } as const;
const path = createPathRecord(draft, []);
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  history.replaceState({}, "", "/");
});

it("keeps existing paths and bookmark IDs distinct when titles have identical URL slugs", () => {
  const second = createPathRecord({ ...draft, title: "Folding+paper" }, [path]);
  const third = createPathRecord({ ...draft, title: "Folding paper key ideas" }, [path, second]);
  const home = withCustomPaths(base, [path, second, third]);
  for (const list of [home.paths, home.feed, home.playgrounds, home.quizzes]) {
    expect(new Set(list.map((item) => item.id)).size).toBe(list.length);
  }
  expect(createPathRecord({ ...draft, mode: "audio" }, [path, second]).id).toBe(path.id);
});

it("derives progress from correct answers, resumes on refresh and retains saved custom lessons", async () => {
  const user = userEvent.setup();
  localStorage.setItem(customPathsKey, JSON.stringify([path]));
  history.replaceState({}, "", "/topics/" + path.id);
  let view = render(<App />);
  expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0");
  const start = () => user.click(screen.getByRole("link", { name: "Open micro lesson" }));
  await start();
  expect(screen.getByRole("heading", { name: "Lesson transcript" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Save bite" }));
  const answer = screen.getByRole("button", { name: "Teach it back with one example" });
  await user.click(answer);
  expect(screen.getByText("1 of 4 complete")).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: /Next · Key ideas/ }));
  expect(screen.getByText(/whether you found the important detail/)).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: /Foundations/ }));
  expect(screen.getByRole("button", { name: "Teach it back with one example" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  view.unmount();
  history.replaceState({}, "", "/library");
  view = render(<App />);
  await user.click(screen.getByRole("link", { name: /Folding paper in one focused sprint/i }));
  await user.click(screen.getByRole("button", { name: "Teach it back with one example" }));
  expect(screen.getByText(/already completed/i)).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Back to Folding paper" }));
  expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0.25");
  expect(screen.getByRole("button", { name: "Key ideas module" })).toHaveAttribute("aria-pressed", "true");
  await start();
  expect(location.search).toContain("folding-paper-key-ideas-bite");
});

it("finishes all four distinct steps without losing progress during catalogue refresh", () => {
  const view = renderHook(({ home }) => useCustomPaths(home), { initialProps: { home: base } });
  act(() => {
    view.result.current.create(draft);
  });
  const lessons = view.result.current.home.feed.filter((item) => item.id.startsWith(path.id));
  expect(lessons).toHaveLength(4);
  expect(new Set(lessons.map((item) => item.prompt)).size).toBe(4);
  for (const lesson of lessons) {
    act(() => {
      expect(view.result.current.complete(lesson.id)).toBe(true);
    });
    act(() => {
      expect(view.result.current.complete(lesson.id)).toBe(false);
    });
  }
  view.rerender({ home: buildLearningHome("fresh") });
  expect(view.result.current.home.paths[0].progress).toBe(1);
  act(() => {
    view.result.current.create({ ...draft, mode: "audio" });
  });
  expect(view.result.current.home.paths[0].progress).toBe(1);
  expect(view.result.current.home.paths).toHaveLength(base.paths.length + 1);
});

it.each(["{", "{}", '[{"id":"broken"}]'])("leaves unrecognised data intact (%s)", (raw) => {
  localStorage.setItem(customPathsKey, raw);
  const { result } = renderHook(() => useCustomPaths(base));
  act(() => {
    result.current.create(draft);
  });
  expect(result.current.notice).toMatch(/preserved/);
  expect(result.current.home.paths[0].id).toBe(path.id);
  expect(localStorage.getItem(customPathsKey)).toBe(raw);
});

it("keeps all in-memory changes when the browser refuses a write", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Full");
  });
  const { result } = renderHook(() => useCustomPaths(base));
  act(() => {
    result.current.create(draft);
  });
  act(() => {
    result.current.complete(path.id + "-bite");
  });
  expect(result.current.home.paths[0].progress).toBe(0.25);
  expect(result.current.notice).toMatch(/this visit/);
});

it.each([
  ["/courses/missing", "Course unavailable", "Browse courses", "/browse"],
  ["/play?game=missing", "Game unavailable", "Back to Play", "/play"],
  ["/courses/algorithms-data-structures/wrong-route", "Page not found", "Go home", "/"],
  ["/missing-view", "Page not found", "Go home", "/"],
])("recovers from %s without showing an unrelated view", async (url, title, action, destination) => {
  const user = userEvent.setup();
  history.replaceState({}, "", url);
  render(<App />);
  expect(document.title).toBe(title + " — Brainbuilder");
  await user.click(screen.getByRole("link", { name: action }));
  expect(location.pathname).toBe(destination);
  expect(document.title).not.toContain(title);
});
