import { expect, test, type Page } from "@playwright/test";
import { navigateTo } from "./navigation";

async function expectNoHorizontalOverflow(page: Page) {
  const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(hasHorizontalOverflow).toBe(false);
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

test("feed training flow retains earned XP separately from recorded practice", async ({ page }) => {
  await page.goto("/feed?bite=binary-search-bite");

  await expect(page.getByRole("heading", { name: /learning feed/i })).toBeVisible();
  await expect(page.getByText(/which is faster on sorted data/i)).toBeVisible();

  await page.getByRole("button", { name: /^Binary search$/ }).click();
  await expect(page.getByText(/nice.*10 xp/i)).toBeVisible();

  await navigateTo(page, "Progress");
  await expect(page).toHaveURL("/progress");
  await expect(page.getByRole("heading", { name: "Progress", level: 1 })).toBeVisible();
  await expect(page.getByText("No practice yet")).toBeVisible();
  await expect(page.getByText(/0 of \d+ lessons complete/)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  // Progress is inside Explore, so it's two steps back.
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL("/feed?bite=binary-search-bite");
  await expect(page.getByText(/nice.*10 xp/i)).toBeVisible();
});
