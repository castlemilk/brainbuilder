import { expect, test } from "@playwright/test";
import { openLesson } from "./navigation";
import { expectNoHorizontalOverflow } from "./quality";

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

test("what you finish shows up everywhere, and a half-read lesson is waiting on the bench", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/courses/where-the-rain-goes/lessons/follow-the-rain");
  await page.locator(".ck-on button").click();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Where the rain goes", level: 2 })).toBeVisible();
  await expectNoHorizontalOverflow(page, "after finishing");
  await page.getByRole("link", { name: "Carry on", exact: true }).click();
  await expect(page).toHaveURL(/follow-the-rain$/);
  await openLesson(page);
  await page.goto("/courses/where-the-rain-goes/lessons/when-the-ground-says-no");
  await openLesson(page);
  await page.goto("/shelf");
  await expect(page.getByRole("link", { name: /^Where the rain goes.*Course, finished/ })).toBeVisible();
  await expectNoHorizontalOverflow(page, "after finishing");
  await page.goto("/progress");
  await expect(page.getByText("You’ve finished 2 lessons.")).toBeVisible();
  await expect(page.getByRole("region", { name: "Finished" }).getByRole("link")).toHaveCount(2);
  await expectNoHorizontalOverflow(page, "after finishing");
});

test("For you is one idea to a screen, and a wheel, the arrow keys and the buttons all move it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/feed");
  const now = page.locator(".clip[data-now]"), at = () => now.evaluate((clip) => [...clip.parentElement!.children].indexOf(clip)), lined = () => now.evaluate((clip) => Math.round(clip.parentElement!.scrollTop - (clip as HTMLElement).offsetTop));
  await expect(now).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect.poll(at).toBe(1);
  await expect.poll(lined).toBe(0);
  await page.mouse.move(700, 400);
  await page.mouse.wheel(0, 120);
  await expect.poll(at).toBe(2);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect.poll(at).toBe(3);
  await page.keyboard.press("PageUp");
  await expect.poll(at).toBe(2);
  await expect.poll(lined).toBe(0);
  // Only the one showing can be reached.
  await expect(page.locator(".clip:not([inert])")).toHaveCount(1);
});

test("For you keeps your place while you read the lesson, and a game leads back to where you found it", async ({ page }) => {
  await page.goto("/feed");
  const now = page.locator(".clip[data-now]");
  while (!(await now.getAttribute("data-kind"))?.startsWith("game")) await page.keyboard.press("PageDown");
  const title = await now.getByRole("heading", { level: 2 }).innerText();
  await now.getByRole("link", { name: `Play ${title}` }).click();
  await expect(page).toHaveURL(/\/play\?game=/);
  await page.goBack();
  await expect(now.getByRole("heading", { level: 2 })).toHaveText(title);
});

test("a lesson offers its game at the end, and one without says nothing about it", async ({ page }) => {
  await page.goto("/courses/finding-things-fast/lessons/put-it-in-order");
  await openLesson(page);
  await expect(page.getByRole("link", { name: "Play Find coat 104" })).toBeVisible();
  await page.goto("/courses/finding-things-fast/lessons/look-at-everything");
  await openLesson(page);
  await expect(page.locator(".topic-game")).toHaveCount(0);
});

test("a short lesson runs to its end, says when it's back, and comes back as one question", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/learn?lesson=probability-without-replacement&start=1");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Take one out, count again");
  await expectNoHorizontalOverflow(page, "a short lesson");
  await page.getByRole("button", { name: "2 in 5" }).click();
  const on = page.getByRole("button", { name: /^(Keep going|Finish the lesson)/ });
  await on.click(); await on.click();
  await page.reload();
  await page.getByRole("button", { name: "1 in 3" }).click();
  await on.click();
  await page.getByRole("button", { name: /^Got it/ }).click();
  await expect(page.getByText(/It’ll come back tomorrow/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Next: Ten goes, four blues" })).toBeFocused();
  await expectNoHorizontalOverflow(page, "a short lesson");
  // The same browser, two days later.
  await page.clock.install({ time: Date.now() + 2 * 86_400_000 });
  await page.goto("/learn?lesson=probability-without-replacement&start=1");
  await expect(page.getByRole("button", { name: /See the whole lesson/ })).toBeVisible();
  await expect(page.locator(".ck-section")).toHaveCount(1);
});

test("the explorer keeps its drawings above the keys while they run", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/algorithms/binary-search", "/algorithms/merge", "/algorithms/linear-search?beside=binary-search", "/algorithms/array?beside=linked-list"]) {
    await page.goto(path);
    await page.getByRole("button", { name: "Play", exact: true }).click();
    const drawings = page.locator(".ex-lab .st-stage"), hidden = () => drawings.evaluateAll((all) => {
      const keys = document.querySelector(".st-bar")!, floor = getComputedStyle(keys).position === "sticky" ? keys.getBoundingClientRect().top : innerHeight;
      return all.filter((one) => { const box = one.getBoundingClientRect(); return Math.min(box.bottom, floor) - Math.max(box.top, 0) < box.height * 0.7; }).length;
    });
    await expect.poll(hidden, path).toBe(0);
    await expectNoHorizontalOverflow(page, path);
  }
  await page.getByRole("button", { name: "Surprise me" }).click();
  await expect(page.locator(".ex-lab .st-stage").first()).toBeInViewport();
});

test("the Earth turns, opens and lets you find its core", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/courses/inside-the-earth");
  await expect(page.getByRole("heading", { name: "Inside the Earth", level: 1 })).toBeVisible();
  await page.goto("/courses/inside-the-earth/lessons/a-long-way-down");
  await page.locator(".ck-on button").click();
  const walk = page.getByRole("region", { name: "From the outside in" });
  await walk.scrollIntoViewIfNeeded();
  // It's either the 3D Earth or the flat one that stands in for it. Both name the layers.
  await expect(walk.locator(".ck-earth")).toBeVisible();
  await walk.getByRole("button", { name: "Next step" }).click();
  await expect(walk.locator(".ck-earth").getByText("Outer core", { exact: true })).toBeVisible({ timeout: 20_000 });
  await openLesson(page);
  await expectNoHorizontalOverflow(page, "the first Earth lesson");
  await page.goto("/courses/inside-the-earth/lessons/listen-to-an-earthquake");
  await openLesson(page);
  await page.getByRole("slider", { name: "Size of the core" }).fill("3500");
  await expect(page.getByText("That matches the real Earth.")).toBeVisible();
  await expectNoHorizontalOverflow(page, "finding the core");
});
