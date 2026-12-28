import { expect, test, type Page, type TestInfo } from "@playwright/test";
// Straight from their files, because the package’s front door brings in data that only a bundler can read.
import { clearAnswers } from "../../../packages/learning-model/src/answers";
import { rowProblems } from "../../../packages/learning-model/src/here/rows";
import { codingInterviews, emptyInterviews, nextUnseen, pattern, talks } from "@brainbuilder/courseware/kit";
import { jumble } from "@brainbuilder/courseware/practice";
import { expectItToLookRight } from "./looks";
import { expectNoHorizontalOverflow } from "./quality";

/** A picture of what somebody sees, kept with the results so that it can be looked at without running anything. */
async function picture(page: Page, info: TestInfo, name: string, whole = false) {
  await page.evaluate(() => document.fonts.ready);
  await expectNoHorizontalOverflow(page, `${info.project.name} ${name}`);
  await expectItToLookRight(page, `${info.project.name} ${name}`);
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

test("the real thing: a timed test, questions about you, a whole interview and a friend's notes", async ({ page }, info) => {
  test.setTimeout(150_000);
  await page.goto(`/courses/${codingInterviews.id}`);
  await page.getByRole("heading", { name: "The real thing" }).scrollIntoViewIfNeeded(); await picture(page, info, "real-thing");
  await page.goto("/interviews/test"); await expect(page.getByRole("heading", { level: 1, name: "Pick a test" })).toBeVisible(); await picture(page, info, "tests", true);
  await page.getByRole("button", { name: "Start A first call" }).click(); await picture(page, info, "test-board", true);
  // The questions weren't on the page's first load, so this fetches them.
  await page.locator(".iv-board a").first().click(); await expect(page.locator(".wb-read")).toContainText(/Given|Return|return/); await picture(page, info, "test-problem");
  // A phone shows one part at a time, so the code is a tap away.
  const code = page.locator(".wb-panes").getByRole("button", { name: "Code", exact: true }); if (await code.isVisible()) await code.click();
  await expect(page.getByRole("button", { name: "Check it" })).toBeVisible(); await picture(page, info, "test-code");
  await page.getByRole("link", { name: /Back to the questions/ }).click(); await page.getByRole("button", { name: "Finish early" }).click(); await page.getByRole("button", { name: "Yes, finish" }).click(); await picture(page, info, "test-end", true);
  await page.goto("/interviews/about-you"); await page.locator(".iv-story > summary").first().click(); await page.getByRole("textbox", { name: /What did you do/ }).fill("I sat with them for a morning, and saw it fail."); await picture(page, info, "stories", true);
  await page.getByRole("button", { name: "Ask me one" }).click(); await page.getByRole("button", { name: "I’ve said it" }).click(); await picture(page, info, "about-you", true);
  await page.goto("/interviews/mock"); await picture(page, info, "mock", true); await page.getByRole("button", { name: "Start" }).click(); await page.getByRole("button", { name: "I’ve said it" }).click(); await page.getByRole("button", { name: "On to the problem" }).click();
  await expect(page.getByRole("button", { name: "I know what it’s asking" })).toBeVisible(); await page.goto("/interviews/mock"); await page.getByRole("button", { name: "I’ve run out of time" }).click(); await page.getByRole("button", { name: "I’ve asked two" }).click();
  for (const group of await page.locator(".iv-marks fieldset").all()) await group.getByRole("radio").nth(2).check({ force: true });
  await picture(page, info, "marks", true); await page.getByRole("button", { name: "See what to work on" }).click(); await picture(page, info, "mock-end", true);
  await page.goto("/interviews/recap"); await expect(page.getByRole("heading", { level: 1, name: "The night before" })).toBeVisible(); await picture(page, info, "recap", true);
  await page.goto("/interviews/friend"); await picture(page, info, "friend", true); await page.goto("/interviews/friend/best-days"); await expect(page.getByRole("heading", { name: "1. Read this out" })).toBeVisible(); await picture(page, info, "friend-notes", true);
});
