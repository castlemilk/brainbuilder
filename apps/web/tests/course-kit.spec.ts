import { expect, test } from "@playwright/test";

test("a word opens its card by pointer and keyboard, and the card stays on the screen", async ({ page }) => {
  await page.goto("/courses/finding-things-fast/lessons/look-at-everything");
  const word = page.getByRole("button", { name: "linear search" }).first();
  await word.click();
  const card = page.getByRole("tooltip");
  await expect(card).toContainText("Looking at");
  const box = (await card.boundingBox())!, view = page.viewportSize()!;
  expect(box.x >= 0 && box.x + box.width <= view.width && box.y >= 0 && box.y + box.height <= view.height).toBe(true);
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await word.press("Enter");
  await expect(card).toBeVisible();
});

test("a lesson plays to its end, keeps your place and brings an idea back the next day", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/courses/finding-things-fast/lessons/put-it-in-order");
  await page.getByRole("button", { name: "Lock it in" }).click();
  await page.getByRole("button", { name: "Keep going" }).click();
  await page.reload();
  await expect(page.locator(".ck-section")).toHaveCount(2);
  const on = page.locator(".ck-on button");
  while (await on.count()) await on.click();
  await expect(page.getByRole("heading", { name: /things? to keep/ })).toBeFocused();
  await page.getByRole("link", { name: "Stop here for today" }).click();
  // The same browser, a day later.
  await page.evaluate(() => {
    const day = 86_400_000, back = (key: string, change: (value: any) => void) => { const value = JSON.parse(localStorage.getItem(key)!); change(value); localStorage.setItem(key, JSON.stringify(value)); };
    back("brainbuilder.visits.v1", (visits) => { visits.started -= day; visits.last -= day; });
    back("brainbuilder.courses.v1", (courses) => { for (const lesson of Object.values<any>(courses.lessons)) { lesson.at -= day; lesson.doneAt -= day; } });
  });
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Still got it?" })).toContainText("From “Put it in order”");
});

test("today's five starts with something to play and finishes", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Build the first machine" })).toBeVisible();
  await page.goto("/feed");
  for (let card = 0; card < 5; card += 1) await page.getByRole("button", { name: "Skip this one" }).click();
  await expect(page.getByRole("heading", { name: "Nothing took your fancy" })).toBeFocused();
  await page.getByRole("button", { name: "Fill it again" }).click();
  await expect(page.getByRole("region", { name: "Today’s five" }).getByRole("heading", { level: 2 })).toBeVisible();
});
