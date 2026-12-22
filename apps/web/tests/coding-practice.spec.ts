import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import type { CodingProblem } from "../../../packages/learning-model/src/coding";
const codingProblems: CodingProblem[] = JSON.parse(readFileSync(new URL("../../../packages/learning-model/src/coding-public-catalog.json", import.meta.url), "utf8"));
const problem = codingProblems[0];

async function openCodePanel(page: Page) {
  await expect(page.getByRole("heading", { name: problem.title, exact: true })).toBeVisible();
  const switchPanel = page.getByRole("button", { name: "Code & tests", exact: true });
  if (await switchPanel.isVisible()) await switchPanel.click();
}

test("learn, edit, run, submit and restore a coding exercise", async ({ page }) => {
  const requests: { mode: string; code: string; language: string; problemId: string }[] = [];
  await page.route("**/api/code/run", async (route) => {
    const request = route.request().postDataJSON(); requests.push(request);
    const tests = request.mode === "sample" ? problem.tests : Array.from({ length: problem.testCount }, (_, index) => ({ id: `case-${index}`, label: `Case ${index}`, expected: index, hidden: index >= problem.tests.length }));
    await route.fulfill({ json: { status: "passed", passed: tests.length, total: tests.length,
      results: tests.map((item) => ({ id: item.id, label: item.label, hidden: item.hidden, passed: true, ...(item.hidden ? {} : { actual: item.expected, expected: item.expected }) })), stdout: "", durationMs: 80 } });
  });
  await page.goto("/practice");
  await expect(page.getByRole("heading", { name: "Coding practice", exact: true })).toBeVisible();
  await page.getByRole("textbox", { name: "Search exercises" }).fill(problem.title);
  await page.getByRole("button", { name: `Open ${problem.title}`, exact: true }).click();
  await expect(page.getByRole("heading", { name: problem.title, exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Hints", exact: true }).click();
  await page.getByRole("button", { name: "Reveal hint 1 of 3" }).click();
  await expect(page.getByText(problem.hints[0], { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Learn", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Learn the techniques" })).toBeVisible();
  await openCodePanel(page);
  const editor = page.getByRole("textbox", { name: `Code editor for ${problem.title}` });
  await page.getByRole("button", { name: "Select all code", exact: true }).click();
  await editor.press("Backspace");
  await editor.fill(problem.solutions.javascript);
  await page.getByRole("button", { name: "Run examples", exact: true }).click();
  await expect(page.getByText(`${problem.tests.length}/${problem.tests.length} tests passed`, { exact: true })).toBeVisible();
  await expect(page.getByText("Solution accepted. You passed every test.", { exact: true })).toHaveCount(0);
  await page.getByLabel("Code language", { exact: true }).selectOption("python");
  await expect(editor).toContainText(problem.functionName);
  await page.getByRole("button", { name: "Select all code", exact: true }).click();
  await editor.press("Backspace");
  await editor.fill(problem.solutions.python);
  await page.getByRole("button", { name: "Submit solution", exact: true }).click();
  await expect(page.getByText("Solution accepted. You passed every test.", { exact: true })).toBeVisible();
  expect(requests.map((request) => request.mode)).toEqual(["sample", "submit"]);
  expect(requests[1]).toEqual({ problemId: problem.id, language: "python", code: problem.solutions.python, mode: "submit" });
  await page.reload();
  await openCodePanel(page);
  await page.getByLabel("Code language", { exact: true }).selectOption("python");
  await expect(editor).toContainText(problem.solutions.python.split("\n")[0]);
  await expect(page.getByText("Solved", { exact: true })).toBeVisible();
});

test("runner failures preserve code and allow a retry", async ({ page }) => {
  await page.route("**/api/code/run", (route) => route.fulfill({ status: 503, json: { error: "Execution service unavailable. Please retry." } }));
  await page.goto(`/practice/${problem.id}`);
  await openCodePanel(page);
  const editor = page.getByRole("textbox", { name: `Code editor for ${problem.title}` });
  await page.getByRole("button", { name: "Select all code", exact: true }).click();
  await editor.press("Backspace");
  await editor.fill(problem.solutions.javascript);
  await page.getByRole("button", { name: "Submit solution", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Please retry");
  await expect(editor).toContainText(problem.functionName);
  await expect(page.getByRole("button", { name: "Submit solution", exact: true })).toBeEnabled();
});
