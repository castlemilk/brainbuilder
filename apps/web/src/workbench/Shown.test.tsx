import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { codingProblems, loadEveryProblem } from "@brainbuilder/learning-model";
import { Rich } from "../design/course/Rich";
import { CourseProvider } from "../design/course/context";
import { Shown } from "./Shown";

type Tree = { value: number; left: Tree | null; right: Tree | null };
const one = (value: number, left: Tree | null = null, right: Tree | null = null): Tree => ({ value, left, right });

test("a tree is drawn, with each one under the one that holds it", () => {
  const { container } = render(<Shown values={[one(1, one(2, one(4)), one(3)), 7]} />);
  expect(screen.getByRole("img", { name: "A tree: 1 (left 2 (left 4), right 3)" })).toBeVisible();
  const where = Object.fromEntries([...container.querySelectorAll("text")].map((text) => [text.textContent, [Number(text.getAttribute("x")), Number(text.getAttribute("y"))]]));
  expect(where[4][0]).toBeLessThan(where[2][0]); expect(where[2][0]).toBeLessThan(where[1][0]); expect(where[1][0]).toBeLessThan(where[3][0]);
  expect(where[2][1]).toBe(where[3][1]); expect(where[4][1]).toBeGreaterThan(where[2][1]);
  expect(container.querySelectorAll("line")).toHaveLength(3); expect(container).toHaveTextContent(/and 7$/);
});
test("a tree too big for the page, and no tree at all, are written down", () => {
  const { container } = render(<Shown values={[Array.from({ length: 30 }).reduce<Tree | null>((under, _, i) => one(i, under), null), null, [1, 2]]} />);
  expect(container.querySelector("svg")).toBeNull(); expect(container).toHaveTextContent("and null and [1, 2]");
});
test("every example with a tree in it can be drawn", async () => {
  await loadEveryProblem();
  const isTree = (value: unknown) => typeof value === "object" && value !== null && "left" in value;
  const given = codingProblems.flatMap((problem) => problem.examples.flatMap((example) => [...example.input, example.output]).filter(isTree));
  expect(given.length).toBeGreaterThan(40);
  for (const value of given) { const { container, unmount } = render(<Shown values={[value]} />); expect(container.querySelector("svg"), JSON.stringify(value)).not.toBeNull(); unmount(); }
});
test("a word with a card says its name, and not what it's filed under", () => {
  const terms = new Map([["sliding-window", { id: "sliding-window", word: "sliding window", means: "A stretch." }]]);
  render(<CourseProvider value={{ terms } as never}><Rich>{"Think of a [[sliding-window]]."}</Rich></CourseProvider>);
  expect(screen.getByRole("button", { name: /sliding window/ })).toBeVisible();
});
