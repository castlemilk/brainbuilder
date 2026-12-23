import { expect, test, type Page } from "@playwright/test";
import { appRoutes } from "../src/phone/routes.fixture";

/** The phone app in a browser. It's the same app, but it can't show what the bridge to a real phone's web view does. */
const tab = (page: Page, name: string) => page.getByRole("tab", { name });
const wider = (page: Page) => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth);

test("somebody new builds their first machine from the bench, and comes back to it", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "There’s an empty head on the bench" })).toBeVisible();
  await expect(tab(page, "Bench")).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Lock it in" }).click();
  await expect(page.getByText("20 tickets")).toBeVisible();
  await page.getByRole("button", { name: "Build the first machine" }).click();
  await page.getByRole("button", { name: "Run five peaches" }).click();
  await expect(tab(page, "Bench")).toHaveCount(0);
  await page.getByRole("link", { name: /Leave this machine/ }).click();
  await expect(tab(page, "Bench")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Carry on" })).toBeVisible();
});

test("For you moves on by one, and a lesson opened from it goes back to the same place", async ({ page }) => {
  await page.goto("/");
  await tab(page, "For you").click();
  const feed = page.getByRole("region", { name: "For you" });
  await expect(feed).toBeVisible();
  const now = feed.locator("[data-now] h2").first();
  const first = await now.innerText();
  await feed.locator(".feed-clips").evaluate((clips) => clips.scrollTo({ top: clips.clientHeight }));
  await expect(now).not.toHaveText(first);
  const second = await now.innerText();
  await feed.locator("[data-now] footer a").first().click();
  await expect(feed).toHaveCount(0);
  await page.locator(".ck-top-key, .bb-lesson-close").first().click();
  await expect(now).toHaveText(second);
});

test("pages that rely on a browser's back button have one of their own, and it goes where you'd been", async ({ page }) => {
  await page.goto("/");
  await tab(page, "Explore").click();
  await expect(page.getByRole("heading", { name: "Explore" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Back", exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: /^Short lessons/ }).click();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Explore" })).toBeVisible();
  // Settings has its own way home, and going home isn't one more page on the pile.
  await tab(page, "Bench").click();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("link", { name: "Home" }).click();
  await expect(tab(page, "Bench")).toHaveAttribute("aria-selected", "true");
});

test("every kind of page fits, lights its tab and hides the tabs when it needs the room", async ({ page }) => {
  test.setTimeout(120_000);
  for (const [url, name, whole] of appRoutes.filter(([url]) => url !== "/")) await test.step(url, async () => {
    await page.goto(url);
    await expect(page.locator(".phone-surface > *").first()).toBeVisible();
    await expect(page.locator(".app-shell")).toHaveCount(whole ? 0 : 1);
    await expect(page.getByRole("tab", { name: "Bench" })).toHaveCount(whole ? 0 : 1);
    if (!whole && name) await expect(tab(page, { bench: "Bench", feed: "For you", shelf: "Shelf", explore: "Explore" }[name])).toHaveAttribute("aria-selected", "true");
    expect(await wider(page)).toBeLessThanOrEqual(1);
    // A picture that didn't make it into the bundle has no address, or one that leads nowhere.
    await expect.poll(() => page.locator("img").evaluateAll((all) => (all as HTMLImageElement[]).filter((one) => !one.getAttribute("src") || (one.complete && !one.naturalWidth)).map((one) => one.outerHTML.slice(0, 120)))).toEqual([]);
  });
});

test("a bench with things on it shows what's next, what's drifting and the line, light or dark", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    const day = 864e5, now = Date.now(), built = (days: number, casing: string, name?: string) => ({ startedAt: now - days * day, beat: 9, builtAt: now - days * day, name, casing, tunedAt: now - days * day, intervalDays: 7, dueAt: now + (7 - days) * day, retunes: 0 });
    localStorage["brainbuilder.workshop.v1"] = JSON.stringify({ version: 1, mind: "Pip", machines: { "peach-sorter": built(8, "butter", "Peachy"), "self-tuner": built(4, "mint") } });
    localStorage["brainbuilder.visits.v1"] = JSON.stringify({ version: 1, first: now - 9 * day, started: now, last: now, away: 0 });
  });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.reload();
    await expect(page.getByRole("heading", { name: "Your bench" })).toBeVisible();
    await expect(page.getByText("Can choose and learn.")).toBeVisible();
    await expect(page.getByRole("link", { name: /Retune Peachy/ })).toBeVisible();
    expect(await wider(page)).toBeLessThanOrEqual(1);
  }
  await page.getByRole("link", { name: /Retune Peachy/ }).click();
  await expect(page.locator(".phone-surface")).toContainText(/Peachy/);
  await tab(page, "Bench").click();
  await expect(page.getByRole("heading", { name: "Your bench" })).toBeVisible();
});
