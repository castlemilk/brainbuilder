import { expect, test, type Page } from "@playwright/test";
import { navigateTo } from "./navigation";

async function expectNoHorizontalOverflow(page: Page) {
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(hasHorizontalOverflow).toBe(false);
}

test("learner builds a custom book path and completes its generated lesson, quiz, lab, and library loop", async ({
  page,
}) => {
  await page.goto("/browse");
  await page.getByText("Build a custom path", { exact: true }).click();

  await page.getByRole("textbox", { name: /custom learning goal/i }).fill("Atomic Habits");
  await page.getByRole("button", { name: /^book$/i }).click();
  await page.getByRole("button", { name: /build custom path/i }).click();

  await expect(page).toHaveURL(/\/topics\/custom-atomic-habits$/);
  await expect(page.getByRole("heading", { level: 1, name: /^atomic habits$/i })).toBeVisible();
  await expect(page.getByText(/custom book path/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /practice loop module/i })).toBeVisible();

  await page.getByRole("link", { name: /open micro lesson/i }).click();
  await expect(page).toHaveURL(/\/feed\?bite=custom-atomic-habits-bite$/);
  await expect(page.getByRole("heading", { name: /atomic habits in one focused sprint/i })).toBeVisible();
  await expect(page.getByText(/what is the best next step for atomic habits/i)).toBeVisible();

  await page.getByRole("button", { name: /teach it back with one example/i }).click();
  await expect(page.getByText(/nice.*8 xp/i)).toBeVisible();

  const save = page.getByRole("button", { name: "Save bite" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Next · Key ideas" }).click();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Find the key idea in Atomic Habits" })).toBeVisible();
  await expect(page.getByText("1 of 4 complete")).toBeVisible();
  await page.getByRole("link", { name: "Back to Atomic Habits" }).click();
  await expect(page.getByRole("progressbar", { name: "Path progress" })).toHaveJSProperty("value", 0.25);
  await expect(page.getByRole("button", { name: "Key ideas module" })).toHaveAttribute("aria-pressed", "true");

  await navigateTo(page, "Explore");
  await page.getByRole("main").getByRole("link", { name: /^Every course/ }).click();
  await expect(page).toHaveURL(/\/browse$/);
  await page.getByRole("searchbox", { name: "Search all learning" }).fill("Atomic Habits");
  await page.getByRole("link", { name: "Open Atomic Habits", exact: true }).click();
  await page.getByRole("link", { name: /practice build atomic habits recall loop/i }).click();
  await expect(page).toHaveURL(/\/play\?lab=custom-atomic-habits-lab$/);
  await expect(page.getByRole("heading", { name: /build atomic habits recall loop/i })).toBeVisible();

  const fill = page.getByRole("button", { name: "Fill next practice card" });
  for (const card of ["Cue", "Example", "Practice", "Teach-back"]) {
    await fill.click();
    await expect(page.getByText(`${card} ready`, { exact: true })).toBeVisible();
  }
  await expect(fill).toBeDisabled();

  await navigateTo(page, "Saved");
  await expect(page).toHaveURL(/\/library$/);
  await expect(page.getByText("1 saved idea", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /atomic habits in one focused sprint.*open lesson/i }).click();
  await expect(page).toHaveURL(/\/feed\?bite=custom-atomic-habits-bite$/);

  await expectNoHorizontalOverflow(page);
});

test("a filtered search survives a guarded lesson exit and a reload", async ({ page }) => {
  const search = "/browse?q=Cut+the+search&kind=lesson";
  await page.goto(search);
  await page.getByRole("link", { name: "Open Cut the search in half" }).click();
  await page.getByRole("button", { name: "Back to browse" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Leave session" }).click();
  await expect(page).toHaveURL(search);
  await page.reload();
  await expect(page.getByRole("searchbox", { name: "Search all learning" })).toHaveValue("Cut the search");
  await expect(page.getByRole("link", { name: "Open Cut the search in half" })).toBeVisible();
});
