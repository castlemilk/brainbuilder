import { expect, test } from "@playwright/test";

test("the can previews leave the design controls clickable through the shelf test", async ({ page }) => {
  await page.goto("/play");
  await page.getByRole("link", { name: /Shelf appeal/ }).click();
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const testDesign = async (...choices: string[]) => {
    for (const choice of choices) await button(choice).click();
    await button("Test design").click();
  };
  await testDesign("Teal");
  await button("Next round").click();
  await testDesign("Peak");
  await button("Next round").click();
  await testDesign("Peak", "Stripe");
  await expect(page.getByRole("heading", { name: "Can you spot Kite without its name?" })).toBeVisible();
  await page.getByRole("button", { name: /teal, peak, dots$/ }).click();
  await expect(page.getByRole("status")).toContainText("had stripes");
  await page.getByRole("button", { name: /teal, peak, stripe$/ }).click();
  await button("Play again").click();
  await expect(button("Orange")).toHaveAttribute("aria-pressed", "true");
});

test("Factor Fort keeps a built tower and accessible game controls on rotation", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/play?game=fort");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Build tower 3 at site 2").click();
  const tower = button("Tower 3, level 1, site 2");
  await expect(tower).toBeInViewport();
  await button("Start wave").click();
  await button("Pause").click();
  await page.setViewportSize({ width: 568, height: 320 });
  await expect(tower).toBeInViewport();
  await expect(button("Resume")).toBeInViewport({ ratio: 1 });
  await expect(button("Back to Games")).toBeInViewport({ ratio: 1 });
  await button("Back to Games").click();
  await expect(page).toHaveURL("/play");
});

test("All worlds restores the list position without losing browser Forward", async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto("/play");
  const world = page.getByRole("link", { name: "Explore A watershed in motion" });
  const list = page.locator("main");
  await page.evaluate(() => document.fonts.ready);
  await world.scrollIntoViewIfNeeded();
  const top = await list.evaluate((el) => el.scrollTop);
  expect(top).toBeGreaterThan(0);
  await world.click();
  await page.getByRole("button", { name: "All worlds" }).click();
  await expect(page).toHaveURL("/play");
  await expect(list).toHaveJSProperty("scrollTop", top);
  await page.goForward();
  await expect(page.getByRole("heading", { level: 1, name: "A watershed in motion" })).toBeVisible();
});
