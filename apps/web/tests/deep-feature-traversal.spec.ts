import { expect, test, type Page } from "@playwright/test";
import { openLesson } from "./navigation";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";

const course = buildAlgorithmsDataStructuresCourse();

async function expectNoHorizontalOverflow(page: Page) {
  const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(hasHorizontalOverflow).toBe(false);
}

for (const unit of course.units) {
  test(`all course lesson route links open real lesson content and an interactive stage — ${unit.title}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto(`/courses/${course.id}`);
    const outline = page.getByRole("region", { name: "Course units" });

    for (const lesson of unit.lessons) {
      const path = `/courses/${course.id}/lessons/${lesson.id}`;
      const section = outline.locator(`#course-unit-${unit.id}`);
      await expect(section.locator("summary")).toBeVisible();
      if (await section.getAttribute("open") === null) await section.locator("summary").click();
      await section.locator(`a[href="${path}"]`).click();
      await expect(page).toHaveURL(path);
      await expect(page.getByRole("heading", { level: 1, name: lesson.title, exact: true })).toBeVisible();
      await openLesson(page);
      await expect(page.locator("[data-animated-stage], [data-animated-diagram]").first()).toBeVisible();
      await expect(page.getByRole("heading", { name: "The idea", exact: true })).toBeVisible();
      await expectNoHorizontalOverflow(page);
      await page.getByRole("link", { name: `Back to ${course.title}. Your place is kept.` }).click();
      await expect(outline).toBeVisible();
    }
  });
}

test("feed queue changes content, quiz, audio, and saved state from real data", async ({ page }) => {
  await page.goto("/feed?bite=binary-search-bite");

  const queue = page.getByRole("navigation", { name: "Learning feed" });
  await queue.getByRole("link", { name: /binary trees in one commute stop/i }).click();
  await expect(page).toHaveURL(/\/feed\?bite=trees-bite$/);
  await expect(page.getByRole("heading", { name: /binary trees in one commute stop/i })).toBeVisible();
  await expect(page.getByText(/what controls the longest tree search path/i)).toBeVisible();

  const save = page.getByRole("button", { name: "Save bite" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/saved for later/i)).toBeVisible();
  await page.getByRole("button", { name: "Play lesson" }).click();
  await expect(page.getByRole("button", { name: "Pause lesson" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/lesson playing|visual lesson still plays/i)).toBeVisible();
  await page.getByRole("button", { name: "Pause lesson" }).click();
  await page.getByRole("button", { name: /^Tree height$/ }).click();
  await expect(page.getByText(/nice.*8 xp/i)).toBeVisible();

  await page.getByRole("link", { name: /next bite/i }).click();
  await expect(page).toHaveURL(/\/feed\?bite=binary-search-bite$/);
  await expect(page.getByText(/which is faster on sorted data/i)).toBeVisible();
  await expect(save).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("button", { name: "Play lesson" })).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

for (const unit of course.units) {
  test(`every generic animated stage can advance, go back, and reset — ${unit.title}`, async ({ page }) => {
    test.setTimeout(180_000);
    for (const lesson of unit.lessons) {
      await page.goto(`/courses/${course.id}/lessons/${lesson.id}`);
      await openLesson(page);
      await expect(page.getByRole("heading", { level: 1, name: lesson.title, exact: true })).toBeVisible();
      await expect(page.locator("[data-animated-stage], [data-animated-diagram]").first()).toBeVisible();
      const articles = page.locator("article:has([data-animated-stage])");
      for (const article of await articles.all()) {
        const stage = article.locator("[data-animated-stage]");
        const next = article.getByRole("button", { name: /^next (stage|trace step|(?:JavaScript|Python) worked step)$/i });
        const back = article.getByRole("button", { name: /^previous (stage|trace step|(?:JavaScript|Python) worked step)$/i });
        await expect(stage).toHaveAttribute("data-stage-step", "0");
        await next.click();
        await expect(stage).toHaveAttribute("data-stage-step", "1");
        await back.click();
        await expect(stage).toHaveAttribute("data-stage-step", "0");
        await next.click();
        await expect(stage).toHaveAttribute("data-stage-step", "1");
        await article.getByRole("button", { name: /^reset (stage|trace)$/i }).click();
        await expect(stage).toHaveAttribute("data-stage-step", "0");
      }
    }
  });
}
