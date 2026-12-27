import { expect, test, type Page, type TestInfo } from "@playwright/test";
// Straight from their files, because the package’s front door brings in data that only a bundler can read.
import { clearAnswers } from "../../../packages/learning-model/src/answers";
import { rowProblems } from "../../../packages/learning-model/src/here/rows";
import { codingInterviews, emptyInterviews, nextUnseen, pattern, talks } from "@brainbuilder/courseware/kit";
import { jumble } from "@brainbuilder/courseware/practice";
import { expectNoHorizontalOverflow } from "./quality";

/** A picture of what somebody sees, kept with the results so that it can be looked at without running anything. */
async function picture(page: Page, info: TestInfo, name: string, whole = false) {
  await page.evaluate(() => document.fonts.ready);
  await expectNoHorizontalOverflow(page, `${info.project.name} ${name}`);
  await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: whole });
}
test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: "reduce" }); });

test("the interview course shows the way, and each lesson fits", async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.goto(`/courses/${codingInterviews.id}`);
  await expect(page.getByRole("heading", { level: 1, name: codingInterviews.title })).toBeVisible();
  await picture(page, info, "route");
  await page.locator(".iv-approach > summary").first().click();
  await picture(page, info, "route-whole", true);
  for (const lesson of codingInterviews.lessons) {
    await page.goto(`/courses/${codingInterviews.id}/lessons/${lesson.id}`);
    for (let i = 0; i < lesson.sections.length - 1; i += 1) await page.getByRole("button", { name: "Keep going" }).click();
    await expect(page.getByText("Getting the code…")).toHaveCount(0);
    await picture(page, info, `lesson-${lesson.id}`, true);
  }
});

test("an unseen question, then its lines, on a small screen", async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.goto("/interviews/spot");
  const [one] = nextUnseen(emptyInterviews(), 0);
  await expect(page.getByRole("heading", { level: 1, name: one.ask })).toBeVisible();
  await picture(page, info, "spot");
  await page.getByRole("button", { name: pattern(one.fits).name }).click();
  await page.getByRole("button", { name: one.time, exact: true }).click();
  await picture(page, info, "spot-answered", true);
  await page.goto("/practice/first-unique/lines");
  const { loose } = jumble("javascript", clearAnswers("first-unique").javascript), pool = page.getByRole("region", { name: "Lines to place" });
  await expect(pool).toBeVisible();
  for (const [i, line] of loose.entries()) { if (i === 2) await picture(page, info, "lines", true); await pool.getByRole("button", { name: line.text, exact: true }).first().click(); }
  await page.getByRole("button", { name: "Run it" }).click();
  await expect(page.getByText("Right.", { exact: true })).toBeVisible();
  await picture(page, info, "lines-right", true);
  await page.goto("/practice/pair-indices/plan");
  await page.getByRole("button", { name: "Code", exact: true }).click({ timeout: 3000 }).catch(() => { /* A wide screen shows them all. */ });
  await expect(page.getByRole("button", { name: "Check it" })).toBeVisible();
  await picture(page, info, "plan");
});

test("a whole practice round", async ({ page }, info) => {
  test.setTimeout(90_000);
  const id = "best-days", problem = rowProblems.find((one) => one.id === id)!, talk = talks[id];
  expect(problem.here!.cases.length).toBeGreaterThan(5);
  await page.goto(`/interviews/round/${id}`);
  await page.getByRole("button", { name: talk.asks[0][0] }).click();
  await picture(page, info, "round-1-ask");
  await page.getByRole("button", { name: /I know what it/ }).click();
  await page.getByRole("button", { name: talk.slow.time, exact: true }).click();
  await page.getByRole("button", { name: pattern("window").name }).click();
  await picture(page, info, "round-2-plan", true);
  await page.getByRole("button", { name: "Write it" }).click();
  await expect(page.getByRole("button", { name: "Check it" })).toBeVisible();
  await page.evaluate(([key, code]) => localStorage.setItem(key, code), [`brainbuilder.coding.draft.v1.round.${id}.javascript`, problem.solutions.javascript.replace("let best = total", "let best = 0")]);
  await page.reload();
  await page.getByRole("button", { name: "Check it" }).click();
  await expect(page.getByText(/It missed/)).toBeVisible();
  await picture(page, info, "round-3-missed");
  await page.evaluate(([key, code]) => localStorage.setItem(key, code), [`brainbuilder.coding.draft.v1.round.${id}.javascript`, problem.solutions.javascript]);
  await page.reload();
  await page.getByRole("button", { name: "Check it" }).click();
  await picture(page, info, "round-3-right");
  await page.getByRole("button", { name: "Now explain it" }).click();
  await page.getByRole("button", { name: talk.time, exact: true }).click();
  await page.getByRole("button", { name: talk.room, exact: true }).last().click();
  await page.getByRole("button", { name: "I’ve said it" }).click();
  await picture(page, info, "round-4-say", true);
  await page.getByRole("button", { name: "Finish the round" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /You did that on your own/ })).toBeVisible();
  await picture(page, info, "round-5-end");
  await page.goto(`/courses/${codingInterviews.id}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
