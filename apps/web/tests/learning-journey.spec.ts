import { expect, test, type Page } from "@playwright/test";
import { navigateTo } from "./navigation";

async function openCatalog(page: Page) {
  await navigateTo(page, "For you");
  await page.getByRole("link", { name: "Full course library" }).click();
  await expect(page).toHaveURL(/\/browse$/);
  await expect(page.getByRole("heading", { name: "Browse", exact: true })).toBeVisible();
}

test("learner can navigate the SPA, drill into topics, study, and practice", async ({ page }, testInfo) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Cut the search in half", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Start this session" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore the practice labs" })).toBeVisible();

  if (testInfo.project.name.includes("desktop")) {
    await expect(page.getByText("Synced to API")).toBeVisible();
  }
  if (testInfo.project.name.includes("mobile")) {
    const mobileNavLeavesMainVisible = await page.evaluate(() => {
      const main = document.querySelector("main")?.getBoundingClientRect();
      const nav = document.querySelector("nav[aria-label='Mobile main']")?.getBoundingClientRect();
      return Boolean(main && nav && main.bottom <= nav.top);
    });
    expect(mobileNavLeavesMainVisible).toBe(true);
    const mobileNavFitsViewport = await page.evaluate(() =>
      Array.from(document.querySelectorAll("nav[aria-label='Mobile main'] button")).every((button) => {
        const rect = button.getBoundingClientRect();
        return rect.left >= 0 && rect.right <= window.innerWidth && rect.width >= 44;
      })
    );
    expect(mobileNavFitsViewport).toBe(true);
  }

  await openCatalog(page);
  if (testInfo.project.name.includes("mobile")) {
    const searchTarget = await page.getByRole("searchbox", { name: /search all learning/i }).boundingBox();
    expect(searchTarget?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  await page.getByRole("link", { name: /open algorithms & data structures course/i }).click();
  await expect(page).toHaveURL(/\/courses\/algorithms-data-structures$/);
  await expect(page.getByRole("heading", { level: 1, name: /algorithms & data structures/i })).toBeVisible();
  const outline = page.getByRole("region", { name: "Course units" });
  const units = await outline.locator("details").count();
  const lessons = await outline.locator("details a").count();
  expect(units).toBeGreaterThan(0);
  expect(lessons).toBeGreaterThan(units);
  await expect(page.getByText(`${units} units`, { exact: true })).toBeVisible();
  await expect(page.getByText(`${lessons} micro lessons`, { exact: true })).toBeVisible();
  await page.getByText("What you’ll learn", { exact: true }).click();
  await expect(page.getByText(/reason about complexity with concrete growth models/i)).toBeVisible();
  await outline.getByText("Sorting, Searching & Selection", { exact: true }).click();

  await page.getByRole("link", { name: /binary search invariants/i }).click();
  await expect(page).toHaveURL(/\/courses\/algorithms-data-structures\/lessons\/binary-search-invariants$/);
  await expect(page.getByRole("img", { name: /d3 binary search window/i })).toBeVisible();
  await page.getByRole("button", { name: /next search step/i }).click();
  const answer = page.getByRole("radio", { name: /keep the target inside/i });
  await answer.check();
  await page.getByRole("article").filter({ has: answer }).getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText(/right.*remaining sorted window/i)).toBeVisible();

  await page.getByRole("link", { name: "Course outline" }).click();
  await outline.getByText("Trees & Heaps", { exact: true }).click();
  await outline.getByRole("link", { name: /tree rotations/i }).click();
  await expect(page).toHaveURL(/\/courses\/algorithms-data-structures\/lessons\/tree-rotations$/);
  await expect(page.getByRole("img", { name: /three tree rotation scene/i })).toBeVisible();
  await page.getByRole("button", { name: /rotate left/i }).click();
  await expect(page.getByText(/inorder preserved/i)).toBeVisible();
  const threeCanvasHasPixels = await page.locator("canvas[data-renderer='three']").evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL("image/png").length > 1000);
  expect(threeCanvasHasPixels).toBe(true);

  await page.getByRole("link", { name: "Course outline" }).click();
  await outline.getByText("Dynamic Programming & Greedy Strategy", { exact: true }).click();
  await outline.getByRole("link", { name: /dp grid fill/i }).click();
  await expect(page.getByRole("img", { name: /dp grid fill/i })).toBeVisible();
  await page.getByRole("button", { name: /fill next cell/i }).click();
  await expect(page.getByText(/dependencies satisfied/i)).toBeVisible();

  await openCatalog(page);
  await page.getByRole("searchbox", { name: /search all learning/i }).fill("tree");
  await expect(page.getByRole("status")).toHaveText(/^[1-9]\d* results for “tree”$/i);
  await expect(page.getByRole("link", { name: /open algorithms 101/i })).toHaveCount(0);

  await page.getByRole("link", { name: /open data structures/i }).click();
  await expect(page).toHaveURL(/\/topics\/data-structures$/);
  await expect(page.getByRole("heading", { level: 1, name: /^data structures$/i })).toBeVisible();

  await page.getByRole("button", { name: /trees module/i }).click();
  await expect(page.getByRole("region", { name: "Trees", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Visual", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /^interactive$/i }).click();
  await expect(page.getByRole("button", { name: "Interactive", exact: true })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("link", { name: /practice trace tree height/i }).click();
  await expect(page).toHaveURL(/\/play\?lab=tree-height-lab$/);
  await expect(page.getByRole("heading", { name: "Practice labs" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /trace tree height/i })).toBeVisible();
  await page.getByRole("button", { name: "8" }).click();
  await page.getByRole("button", { name: "12" }).click();
  await page.getByRole("button", { name: "14" }).click();
  await page.getByRole("button", { name: /check traced tree path/i }).click();
  await expect(page.getByText(/height 2/i)).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/topics\/data-structures$/);
  await page.getByRole("button", { name: /trees module/i }).click();
  await page.getByRole("button", { name: "Visual", exact: true }).click();
  await page.getByRole("link", { name: "Open micro lesson" }).click();
  await expect(page).toHaveURL(/\/feed\?bite=trees-bite$/);
  await page.getByRole("button", { name: "Save bite" }).click();
  await expect(page.getByRole("button", { name: "Save bite" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: /why binary search/i }).click();
  await expect(page).toHaveURL(/\/feed\?bite=binary-search-bite$/);
  await expect(page.getByRole("heading", { name: "Learning feed" })).toBeVisible();
  await page.getByRole("button", { name: "Like bite" }).click();
  await expect(page.getByRole("button", { name: "Like bite" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Play lesson" }).click();
  await expect(page.getByRole("button", { name: "Pause lesson" })).toBeVisible();
  await page.getByRole("button", { name: "Binary search" }).click();
  await expect(page.getByText(/nice.*10 xp/i)).toBeVisible();

  await navigateTo(page, "Learn");
  await page.getByRole("link", { name: "Learning feed", exact: true }).click();
  await expect(page).toHaveURL(/\/feed$/);
  await expect(page.getByRole("heading", { name: "For you", exact: true })).toBeVisible();

  await navigateTo(page, "Saved");
  await expect(page).toHaveURL(/\/library$/);
  await expect(page.getByRole("heading", { name: "1 saved idea" })).toBeVisible();
  await page.getByRole("link", { name: /binary trees in one commute stop.*open lesson/i }).click();
  await expect(page).toHaveURL(/\/feed\?bite=trees-bite$/);
  await page.getByRole("button", { name: "Play lesson" }).click();
  await expect(page.getByRole("button", { name: "Pause lesson" })).toBeVisible();
  await page.getByRole("button", { name: "Tree height", exact: true }).click();
  await expect(page.getByText(/nice.*8 xp/i)).toBeVisible();

  await navigateTo(page, "Progress");
  await expect(page).toHaveURL(/\/progress$/);
  await expect(page.getByRole("heading", { name: "Progress", exact: true })).toBeVisible();

  await navigateTo(page, "Play");
  await expect(page).toHaveURL(/\/play$/);
  await page.getByText("Choose a lab", { exact: true }).click();
  await page.getByRole("link", { name: /sort it: bubble sort/i }).click();
  await expect(page).toHaveURL(/\/play\?lab=bubble-sort-lab$/);
  await page.getByRole("button", { name: "Select bar 1" }).click();
  await page.getByRole("button", { name: "Select bar 2" }).click();
  await expect(page.getByText("swaps: 1")).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(hasHorizontalOverflow).toBe(false);
});
