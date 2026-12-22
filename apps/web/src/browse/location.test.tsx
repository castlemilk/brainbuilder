import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { buildLearningHome, emptyBrowseState } from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import { BrowsePage } from "../components/BrowsePage";
import { browseLessonPath, browseLessonReturn, readBrowseState } from "./location";

const props = {
  home: buildLearningHome("test"),
  course: buildAlgorithmsDataStructuresCourse(),
  session: null,
  onNavigate: vi.fn(),
  onCreateCustomLearning: vi.fn(),
};
const initialHref = window.location.href;
afterEach(() => {
  window.history.replaceState(null, "", initialHref);
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

it("restores the search, filters and expanded result count without creating one entry per keystroke", async () => {
  const user = userEvent.setup();
  window.history.replaceState({ returnId: 5 }, "", "/browse?origin=app&subject=Algorithms#catalog");
  const count = window.history.length;
  const view = render(<BrowsePage {...props} />);
  const input = screen.getByRole("searchbox");
  await user.click(screen.getByRole("button", { name: "Lessons" }));
  await user.type(input, "algorithm");
  const firstPage = screen.getAllByRole("link").length;
  await user.click(screen.getByRole("button", { name: "Show more results" }));
  expect(screen.getAllByRole("link").length).toBeGreaterThan(firstPage);
  expect(window.history.length).toBe(count);
  expect(window.history.state).toEqual({ returnId: 5 });
  expect(Object.fromEntries(new URLSearchParams(location.search))).toEqual({
    origin: "app",
    q: "algorithm",
    kind: "lesson",
    subject: "Algorithms",
    page: "2",
  });
  view.unmount();
  render(<BrowsePage {...props} />);
  expect(screen.getAllByRole("link")).toHaveLength(firstPage * 2);
  expect(screen.getByRole("button", { name: "Subjects: Algorithms" })).toBeVisible();
  expect(screen.getByRole("searchbox")).toHaveValue("algorithm");
  expect(screen.getByRole("button", { name: "Lessons", pressed: true })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Courses" }));
  expect(new URLSearchParams(location.search).has("page")).toBe(false);
  await user.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(location.search + location.hash).toBe("?origin=app#catalog");
  expect(screen.getByRole("searchbox")).toHaveFocus();
});

it("syncs the mounted search on Back, Forward and same-route navigation", () => {
  window.history.replaceState(null, "", "/browse?q=tree&kind=lesson");
  const { rerender } = render(<BrowsePage {...props} />);
  expect(screen.getByRole("searchbox")).toHaveValue("tree");
  act(() => {
    window.history.replaceState(null, "", "/browse?q=lab&kind=lab");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  expect(screen.getByRole("searchbox")).toHaveValue("lab");
  expect(screen.getByRole("button", { name: "Labs", pressed: true })).toBeInTheDocument();
  window.history.replaceState(null, "", "/browse");
  rerender(<BrowsePage {...props} navigation={{ name: "browse" }} />);
  expect(screen.getByRole("searchbox")).toHaveValue("");
  expect(screen.getByRole("button", { name: "All", pressed: true })).toBeInTheDocument();
});

it("only carries supported browse filters through a lesson and rejects external return URLs", () => {
  const state = {
    ...emptyBrowseState(),
    query: "cats & dogs",
    kind: "lesson" as const,
    subject: "Science",
    limit: 24,
  };
  const path = browseLessonPath("/learn?lesson=water&start=1", state);
  const search = new URL(path, location.href).search;
  expect(new URLSearchParams(search).get("from")).toBe("browse");
  expect(browseLessonReturn(search)).toBe("/browse?q=cats+%26+dogs&kind=lesson&subject=Science&page=2");
  for (const returnTo of [
    "",
    "/browse",
    "/feed",
    "https://example.org/browse",
    "//example.org/browse",
    "/browse?redirect=bad",
  ]) {
    expect(browseLessonReturn("from=browse&returnTo=" + encodeURIComponent(returnTo))).toBe("/browse");
  }
});

it("recovers from unsupported filters and invalid page numbers", () => {
  for (const page of ["", "0", "-5", "3e2", "3.5", "9007199254740991"]) {
    expect(readBrowseState("?kind=unknown&page=" + page)).toEqual(emptyBrowseState());
  }
  window.history.replaceState(null, "", "/browse?subject=Unknown");
  render(<BrowsePage {...props} />);
  expect(screen.getByRole("button", { name: "Subjects: All" })).toBeVisible();
  expect(screen.getAllByRole("link")).toHaveLength(emptyBrowseState().limit);
});

it("keeps filtering if a browser declines a history write", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "/browse");
  render(<BrowsePage {...props} />);
  const replace = vi.spyOn(window.history, "replaceState").mockImplementationOnce(() => {
    throw new DOMException("Too many calls", "SecurityError");
  });
  await user.click(screen.getByRole("button", { name: "Courses" }));
  expect(screen.getAllByRole("link")).toHaveLength(4);
  replace.mockRestore();
  await user.type(screen.getByRole("searchbox"), "test");
  expect(new URLSearchParams(location.search).get("kind")).toBe("course");
});

it("keeps custom path drafts off the URL and lets the keyboard set type and mode", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "/browse");
  render(<BrowsePage {...props} />);
  await user.click(screen.getByText("Build a custom path"));
  const form = within(screen.getByRole("form", { name: "Build custom learning path" }));
  const input = form.getByRole("textbox", { name: "Custom learning goal" });
  expect(input).toHaveAttribute("maxlength", "120");
  await user.type(input, "    ");
  const submit = form.getByRole("button", { name: "Build custom path" });
  expect(submit).toBeDisabled();
  await user.type(input, "My book  ");
  await user.click(form.getByRole("button", { name: "Topic" }));
  await user.keyboard("{ArrowRight}");
  expect(form.getByRole("button", { name: "Book", pressed: true })).toHaveFocus();
  await user.click(form.getByRole("button", { name: "Text" }));
  await user.keyboard("{ArrowRight}");
  expect(form.getByRole("button", { name: "Audio", pressed: true })).toHaveFocus();
  expect(location.search).toBe("");
  await user.click(submit);
  expect(props.onCreateCustomLearning).toHaveBeenCalledWith({ title: "My book", kind: "book", mode: "audio" });
});
