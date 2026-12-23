import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import type { CodingProblem } from "../../../packages/learning-model/src/coding";
import { plainProblems } from "../../../packages/learning-model/src/coding-plain";

// Read straight from the file, because the package's own way in needs a bundler.
const catalogue: CodingProblem[] = JSON.parse(readFileSync(new URL("../../../packages/learning-model/src/coding-public-catalog.json", import.meta.url), "utf8"));
const problem = { ...catalogue.find((one) => one.id === "pair-indices")!, title: plainProblems["pair-indices"].title };
type Sent = { problemId: string; language: string; code: string; mode: string };

/** A phone shows one side at a time, and a computer shows them all. */
async function side(page: Page, name: "Code" | "Watch") {
  const key = page.getByRole("group", { name: "Show", exact: true }).getByRole("button", { name });
  await page.locator(".wb-panes").waitFor({ state: "attached" });
  if (await key.isVisible()) await key.click();
}
async function write(page: Page, code: string) {
  await side(page, "Code");
  const editor = page.getByRole("textbox", { name: `Code editor for ${problem.title}` });
  await editor.click();
  await editor.press("ControlOrMeta+a");
  await editor.press("Backspace");
  await editor.fill(code);
  return editor;
}
const passed = { status: "passed", passed: problem.testCount, total: problem.testCount, stdout: "", durationMs: 80, results: Array.from({ length: problem.testCount }, (_, index) => ({ id: `case-${index}`, label: `Case ${index}`, passed: true, hidden: index >= problem.tests.length })) };

test("find a problem, watch your code run, have it checked, and find it solved when you come back", async ({ page }) => {
  const sent: Sent[] = [];
  await page.route("**/api/code/run", async (route) => { sent.push(route.request().postDataJSON() as Sent); await route.fulfill({ json: passed }); });
  await page.goto("/practice");
  await page.getByLabel("Find a problem").fill(problem.title);
  await page.getByRole("link", { name: new RegExp(problem.title) }).click();
  await expect(page.getByRole("heading", { level: 1, name: problem.title })).toBeVisible();
  await write(page, problem.solutions.javascript);
  await page.getByRole("button", { name: "Run it" }).click();
  await side(page, "Watch");
  for (const example of problem.tests) await expect(page.getByRole("group", { name: "What to run it on" }).getByRole("button", { name: new RegExp(example.label) })).toHaveAttribute("data-right", "true");
  expect(sent).toEqual([]);

  await side(page, "Code");
  await page.getByRole("button", { name: "Language: JavaScript" }).click();
  await page.getByRole("radio", { name: "Python" }).click();
  await page.keyboard.press("Escape");
  const editor = await write(page, problem.solutions.python);
  await page.getByRole("button", { name: "Check it" }).click();
  await expect(page.getByText(`It got all ${problem.testCount} right.`)).toBeVisible();
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({ problemId: problem.id, language: "python", mode: "submit" });

  await page.reload();
  await side(page, "Code");
  await expect(editor).toContainText(problem.solutions.python.split("\n")[0]);
  await page.goto("/practice");
  await page.getByLabel("Find a problem").fill(problem.title);
  await expect(page.getByRole("link", { name: new RegExp(problem.title) })).toContainText("Solved");
});

test("a check that can't be reached says so, and keeps your code", async ({ page }) => {
  await page.route("**/api/code/run", (route) => route.fulfill({ status: 503, json: { error: "Execution service unavailable. Please retry." } }));
  await page.goto(`/practice/${problem.id}`);
  const editor = await write(page, problem.solutions.javascript);
  await page.getByRole("button", { name: "Check it" }).click();
  await expect(page.getByRole("alert")).toContainText("Please retry");
  await expect(editor).toContainText(problem.functionName);
  await expect(page.getByRole("button", { name: "Check it" })).toBeEnabled();
});

test("Java is offered the full check only by a server that can do it", async ({ page }) => {
  let languages = ["javascript", "python"];
  await page.route("**/api/code/health", (route) => route.fulfill({ json: { ready: true, languages } }));
  await page.addInitScript(() => localStorage.setItem("brainbuilder.code-language", "java"));
  await page.goto(`/practice/${problem.id}`);
  await side(page, "Code");
  await expect(page.getByText(/full check doesn’t take Java/)).toBeVisible();
  languages = [...languages, "java", "cpp", "go"];
  await page.reload();
  await side(page, "Code");
  await expect(page.getByRole("button", { name: "Check it" })).toBeVisible();
});
