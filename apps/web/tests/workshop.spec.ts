import { expect, test } from "@playwright/test";

test("a machine can be tuned, left half-built and picked up again", async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "Build the first machine" }).click();
  await page.getByRole("button", { name: "Run five peaches" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("slider", { name: "Softness counts" }).fill("1");
  await page.getByRole("slider", { name: "Blocks to beat" }).fill("12");
  await page.getByRole("button", { name: "Run all five" }).click();
  await expect(page.getByText("Every peach went to the right crate.")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("link", { name: /^Leave this machine/ }).click();
  await page.getByRole("link", { name: "Carry on" }).click();
  await expect(page.getByRole("heading", { name: "Here comes a trick one", level: 1 })).toBeVisible();
});

test("the lesson panel never pushes the page sideways", async ({ page }) => {
  test.setTimeout(90_000);
  for (const width of [320, 1366]) {
    await page.setViewportSize({ width, height: 760 });
    for (const id of ["peach-sorter", "half-and-half"]) {
      await page.goto(`/build/${id}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => { const panel = document.querySelector(".bb-lesson-panel")!; return [document.documentElement.scrollWidth - innerWidth, panel.scrollWidth - panel.clientWidth]; })).toEqual([0, 0]);
    }
  }
});
