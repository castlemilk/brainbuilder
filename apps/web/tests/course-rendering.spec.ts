import { expect, test, type Page } from "@playwright/test";
import { buildAlgorithmsDataStructuresCourse, computeCourseCoverage } from "@brainbuilder/courseware";

async function expectNoHorizontalOverflow(page: Page) {
  const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(hasHorizontalOverflow).toBe(false);
  const mainHasHorizontalOverflow = await page.evaluate(() => {
    const main = document.querySelector("main");
    return Boolean(main && main.scrollWidth > main.clientWidth + 1);
  });
  expect(mainHasHorizontalOverflow).toBe(false);
}

test("course framework renders responsively with complete lesson coverage", async ({ page }) => {
  const course = buildAlgorithmsDataStructuresCourse();
  const coverage = computeCourseCoverage(course);
  await page.goto(`/courses/${course.id}`);

  await expect(page.getByRole("heading", { level: 1, name: course.title })).toBeVisible();
  await expect(page.getByText(`${coverage.unitCount} units`, { exact: true })).toBeVisible();
  await expect(page.getByText(`${coverage.lessonCount} micro lessons`, { exact: true })).toBeVisible();
  await expect(page.getByText(coverage.blockKinds.join(" · "), { exact: true })).toHaveCount(0);
  const outline = page.getByRole("region", { name: "Course units" });
  await expect(outline.locator("details")).toHaveCount(coverage.unitCount);
  await expect(outline.locator("details[open]")).toHaveCount(1);
  await expect(outline.locator("details[open] a")).toHaveCount(course.units[0].lessons.length);
  const lessons = outline.locator("details a");
  await expect(lessons).toHaveCount(coverage.lessonCount);
  expect(await lessons.evaluateAll(links => links.map(link => link.getAttribute("href")))).toEqual(
    course.units.flatMap(unit => unit.lessons.map(lesson => `/courses/${course.id}/lessons/${lesson.id}`))
  );
  await expect(lessons.first()).toBeInViewport();
  for (const name of [/binary search invariants/i, /tree rotations/i, /dp grid fill/i]) {
    const unit = outline.locator("details").filter({ has: page.locator("a").filter({ hasText: name }) });
    const link = unit.getByRole("link", { name });
    await expect(link).toBeHidden();
    await unit.locator("summary").press("Enter");
    await expect(link).toBeVisible();
  }
  await expectNoHorizontalOverflow(page);
});

test("course renderer surfaces stay live, interactive, and nonblank", async ({ page }) => {
  await page.goto("/courses/algorithms-data-structures/lessons/binary-search-invariants");

  const d3Diagram = page.getByRole("img", { name: /d3 binary search window/i });
  await expect(d3Diagram).toBeVisible();
  await expect(page.locator("svg[aria-label='D3 binary search window'] circle")).toHaveCount(7);
  await page.getByRole("button", { name: /next search step/i }).click();
  await expect(page.locator("svg[aria-label='D3 binary search window'] circle[data-active='true']")).toHaveCount(7);
  await page.getByRole("button", { name: /next search step/i }).click();
  await expect(page.locator("svg[aria-label='D3 binary search window'] circle[data-active='true']")).toHaveCount(3);
  const answer = page.getByRole("radio", { name: /keep the target inside/i });
  const check = page.getByRole("article").filter({ has: answer });
  await answer.check();
  await expect(answer).toBeChecked();
  await check.getByRole("button", { name: "Check answer" }).click();
  await expect(check.getByRole("status")).toHaveText(/right.*remaining sorted window/i);
  await expectNoHorizontalOverflow(page);

  await page.goto("/courses/algorithms-data-structures/lessons/tree-rotations");
  const threeCanvas = page.getByRole("img", { name: /three tree rotation scene/i });
  await expect(threeCanvas).toBeVisible();
  const canvasDataUrlLength = await page.locator("canvas[data-renderer='three']").evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL("image/png").length);
  expect(canvasDataUrlLength).toBeGreaterThan(1000);
  await page.getByRole("button", { name: /rotate left/i }).click();
  await expect(page.getByText(/inorder preserved/i)).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.goto("/courses/algorithms-data-structures/lessons/dp-table-fill");
  await expect(page.getByRole("img", { name: /dp grid fill/i })).toBeVisible();
  await expect(page.locator("svg[aria-label='DP grid fill'] rect")).toHaveCount(20);
  await page.getByRole("button", { name: /fill next cell/i }).click();
  await page.getByRole("button", { name: /fill next cell/i }).click();
  await expect(page.locator("svg[aria-label='DP grid fill'] rect[data-filled='true']")).toHaveCount(2);
  await expect(page.getByText(/dependencies satisfied for 2 cell/i)).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("algorithm lessons teach with animated, worked diagrams instead of static placeholders", async ({ page }) => {
  await page.goto("/courses/algorithms-data-structures/lessons/binary-search-invariants");

  await expect(page.getByRole("heading", { name: /plain-english model/i })).toBeVisible();
  await expect(page.getByText(/binary search only works because the answer is never allowed to leave the active window/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /worked example/i })).toBeVisible();
  await expect(page.getByText(/we compare against 16, discard the left half, then keep 20 inside the remaining window/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /mistake to avoid/i })).toBeVisible();

  const animatedDiagram = page.locator("[data-animated-diagram='binary-search']");
  await expect(animatedDiagram).toBeVisible();
  await expect(animatedDiagram).toHaveAttribute("data-step", "0");
  const initialAnimationName = await animatedDiagram.evaluate((element) => getComputedStyle(element).animationName);
  expect(initialAnimationName).not.toBe("none");

  await expect(page.getByText("Step 1 of 6", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /next search step/i }).click();
  await expect(animatedDiagram).toHaveAttribute("data-playing", "true");
  await expect(animatedDiagram).toHaveAttribute("data-step", "1");
  await expect(page.getByText(/compare the middle: 16/i)).toBeVisible();

  await page.goto("/courses/algorithms-data-structures/lessons/tree-rotations");
  await expect(page.getByRole("heading", { name: /what rotation preserves/i })).toBeVisible();
  await page.getByRole("button", { name: /rotate left/i }).click();
  await expect(page.locator("[data-animated-diagram='tree-rotation']")).toHaveAttribute("data-rotation", "1");
  await expect(page.getByText(/rotation applied.*sorted order still reads 1, 2, 3, 4, 5/i)).toBeVisible();
  await page.getByRole("button", { name: /reset rotation/i }).click();
  await expect(page.locator("[data-animated-diagram='tree-rotation']")).toHaveAttribute("data-rotation", "0");

  await page.goto("/courses/algorithms-data-structures/lessons/dp-table-fill");
  await expect(page.getByRole("heading", { name: /dependency rule/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /back one cell/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /reset grid/i })).toBeVisible();
  await page.getByRole("button", { name: /play fill wave/i }).click();
  await expect(page.locator("[data-animated-diagram='dp-grid']")).toHaveAttribute("data-wave", "1");
  await expect(page.getByText(/a cell is ready only when the cells it depends on are already solved/i)).toBeVisible();
  await page.getByRole("button", { name: /back one cell/i }).click();
  await expect(page.getByText(/dependencies satisfied for 4 cells/i)).toBeVisible();
  await page.getByRole("button", { name: /reset grid/i }).click();
  await expect(page.locator("[data-animated-diagram='dp-grid'] rect[data-filled='true']")).toHaveCount(0);
});

test("generic animated stages expose semantic state and feedback", async ({ page }) => {
  await page.goto("/courses/algorithms-data-structures/lessons/hash-table-load");

  const hashStage = page.locator("[data-animated-stage='hash-collision-motion']");
  await expect(hashStage).toBeVisible();
  await expect(hashStage).toHaveAttribute("data-stage-step", "0");

  const article = page.getByRole("article").filter({ has: hashStage });
  await article.getByRole("button", { name: /^next stage$/i }).click();

  await expect(hashStage).toHaveAttribute("data-stage-step", "1");
  await expect(article.getByText(/collision pressure is now visible/i)).toBeVisible();
  await expect(page.getByText(/hash-collision-timeline/i)).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
});
