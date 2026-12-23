import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { buildLearningHome, emptyBrowseState } from "@brainbuilder/learning-model";
import { BrowseCatalog } from "./BrowseCatalog";

const home = buildLearningHome("test");
const course = { id: "algorithms", title: "Algorithms", subtitle: "Practice searching and sorting." };

function Catalog() {
  const [state, setState] = useState(emptyBrowseState);
  return (
    <BrowseCatalog
      home={home}
      course={course}
      profile={null}
      state={state}
      onChange={setState}
      onNavigate={vi.fn()}
    />
  );
}

it("keeps course summaries searchable without repeating them in the results", async () => {
  const user = userEvent.setup();
  render(<Catalog />);
  expect(screen.queryByText(course.subtitle)).toBeNull();
  await user.type(screen.getByRole("searchbox"), "practice searching");
  expect(screen.getByRole("link", { name: "Open Algorithms course" })).toHaveAttribute(
    "href",
    "/courses/algorithms",
  );
  expect(screen.getByRole("status")).toHaveTextContent(/results? for “practice searching”/);
});

it("preserves keyboard focus while filtering or showing another page of results", async () => {
  const user = userEvent.setup();
  render(<Catalog />);
  const previous = screen.getAllByRole("link").length;
  await user.click(screen.getByRole("button", { name: "Show more results" }));
  expect(screen.getAllByRole("link")[previous]).toHaveFocus();
  const types = within(screen.getByRole("group", { name: "Result type" }));
  await user.click(types.getByRole("button", { name: "Courses" }));
  await user.keyboard("{ArrowRight}");
  expect(types.getByRole("button", { name: "Paths", pressed: true })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(screen.getByRole("searchbox")).toHaveFocus();
  expect(screen.getAllByRole("link")).toHaveLength(previous);
});

it("returns focus to the subject control after a click or Escape", async () => {
  const user = userEvent.setup();
  render(<Catalog />);
  const trigger = screen.getByRole("button", { name: "Subjects: All" });
  await user.click(trigger);
  await user.click(screen.getByRole("radio", { name: "Data Structures" }));
  expect(trigger).toHaveAccessibleName("Subjects: Data Structures");
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  await user.click(trigger);
  await user.tab();
  expect(screen.getByRole("radio", { name: "Data Structures" })).toHaveFocus();
  await user.keyboard("{Escape}");
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveAttribute("aria-expanded", "false");
});

it("moves from a search directly to the first result and keeps the input available for an empty search", async () => {
  const user = userEvent.setup();
  render(<Catalog />);
  const search = screen.getByRole("searchbox");
  await user.type(search, "tree{Enter}");
  expect(screen.getAllByRole("link")[0]).toHaveFocus();
  await user.clear(search);
  await user.type(search, "volcanoes{Enter}");
  expect(search).toHaveFocus();
  expect(screen.getByText("No results found")).toBeVisible();
});

it("can dismiss the subjects panel without moving from its trigger", async () => {
  const user = userEvent.setup();
  render(<Catalog />);
  const trigger = screen.getByRole("button", { name: "Subjects: All" });
  await user.click(trigger);
  await user.keyboard("{Escape}");
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(trigger).toHaveFocus();
});

it("puts up with a slip, says what it read, and says when it's only close", async () => {
  const user = userEvent.setup();
  render(<Catalog />);
  const search = screen.getByRole("searchbox");
  await user.type(search, "binary serach");
  expect(screen.getByRole("status")).toHaveTextContent("for “binary search”");
  expect(screen.getAllByRole("link")[0]).toHaveTextContent("Cut the search in half");
  await user.clear(search);
  await user.type(search, "bubble volcanoes");
  expect(screen.getByText("Nothing here has all of that. These come closest.")).toBeVisible();
  await user.clear(search);
  await user.type(search, "python");
  expect(screen.getAllByRole("link")[0]).toHaveTextContent("Coding practice");
});
it("finds things to do as well as things to read", async () => {
  const user = userEvent.setup();
  render(<Catalog />);
  await user.type(screen.getByRole("searchbox"), "coat 104");
  expect(screen.getByRole("link", { name: "Open Find coat 104" })).toHaveAttribute("href", "/play?game=coats");
  await user.clear(screen.getByRole("searchbox"));
  await user.type(screen.getByRole("searchbox"), "bubble sort");
  const found = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
  expect(found).toEqual(expect.arrayContaining(["/algorithms/bubble-sort", "/play?lab=bubble-sort-lab"]));
});
