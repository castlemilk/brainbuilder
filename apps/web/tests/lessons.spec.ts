import { algorithmChapters, algorithmLesson, algorithmOrder, plain, type Block, type Choice } from "@brainbuilder/courseware/kit";
import { expect, test, type Page } from "@playwright/test";
import { openLesson, pick } from "./navigation";
import { expectNoConsoleOrPageErrors, expectNoHorizontalOverflow, expectRouteQuality, routeLabel } from "./quality";

const course = "/courses/algorithms-data-structures";
type Asked = { ask: string; choices: readonly Choice[] };

/** Get it wrong first, then right. Each answer has its own reason. */
async function answer(page: Page, { ask, choices }: Asked) {
  const question = page.getByRole("group", { name: plain(ask), exact: true }).first(), wrong = choices.find((one) => !one.right)!, right = choices.find((one) => one.right)!;
  await pick(question, plain(wrong.text), false, plain(wrong.why), true);
  await pick(question, plain(right.text), true, plain(right.why), true);
}
/** Step a drawing to its end and back again. The words change with it, and the buttons know where they are. */
async function step(page: Page, walk: Extract<Block, { kind: "walk" }>) {
  const drawing = page.getByRole("region", { name: walk.title, exact: true }).first(), next = drawing.getByRole("button", { name: "Next step" }), said = drawing.locator("[aria-live]").last();
  await expect(drawing.getByRole("button", { name: "Back a step" })).toBeDisabled();
  for (const one of walk.steps.slice(1)) { await next.click(); await expect(said).toContainText(plain(one.text)); }
  await expect(next).toHaveCount(0);
  if (walk.steps.length < 2) return;
  await drawing.getByRole("button", { name: "Back a step" }).click();
  await expect(said).toContainText(plain(walk.steps.at(-2)!.text));
}

test("the course page has every lesson once, a chapter at a time, and opens where you'd start", async ({ page }) => {
  await page.goto(course);
  const chapters = page.locator("main details").filter({ has: page.locator("li a[href*='/lessons/']") });
  await expect(chapters).toHaveCount(algorithmChapters.length);
  expect(await chapters.evaluateAll((all) => all.filter((one) => (one as HTMLDetailsElement).open).length)).toBe(1);
  expect(await chapters.locator("li a[href*='/lessons/']").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(algorithmOrder.map((id) => `${course}/lessons/${id}`));
  const last = chapters.last(), link = last.locator("li a").first();
  await expect(link).toBeHidden();
  await last.locator("summary").press("Enter");
  await expect(link).toBeVisible();
  await expectNoHorizontalOverflow(page, "course page");
});

// A test for each chapter, so one that breaks is easy to find and none of them runs for long.
for (const chapter of algorithmChapters) {
  test(`every lesson can be read, stepped through and answered: ${chapter.title}`, async ({ page }, testInfo) => {
    test.setTimeout(240_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const id of chapter.lessons) {
      const lesson = algorithmLesson(id)!, blocks = lesson.sections.flatMap((section) => section.blocks), path = `${course}/lessons/${id}`;
      await test.step(lesson.title, async () => {
        await expectRouteQuality(page, path, testInfo);
        await expectNoConsoleOrPageErrors(page, async () => {
          await expect(page.getByRole("heading", { level: 1, name: lesson.title, exact: true })).toBeVisible();
          await openLesson(page);
          for (const section of lesson.sections) await expect(page.getByRole("heading", { level: 2, name: section.title, exact: true }).first()).toBeVisible();
          for (const walk of blocks.filter((block) => block.kind === "walk")) await step(page, walk);
          for (const check of blocks.filter((block) => block.kind === "check")) await answer(page, check);
          for (const check of lesson.final ?? []) await answer(page, check);
          await expect(page.getByRole("button", { name: "Mark it done" })).toBeEnabled();
        }, path);
        await expectNoHorizontalOverflow(page, `${routeLabel(path, testInfo)} read to its end`);
      });
    }
  });
}
