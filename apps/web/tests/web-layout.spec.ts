import { expect, test } from "@playwright/test";

const paths = [
  "/",
  "/learn",
  "/learn?lesson=binary-search-window&start=1",
  "/feed",
  "/feed?view=discover",
  "/feed?bite=trees-bite",
  "/browse",
  "/topics/data-structures",
  "/courses/algorithms-data-structures",
  "/courses/finding-things-fast",
  "/courses/inside-the-earth",
  "/courses/dynamic-programming",
  "/play",
  "/play?lab=dijkstra-frontier-lab",
  "/play?game=shelf",
  "/play?world=network",
  "/practice",
  "/practice/pair-indices",
  "/progress",
  "/library",
  "/reviews",
  "/reviews/spacing",
  "/study-plans",
  "/recommendations",
  "/activity",
  "/activity/history",
  "/goals",
  "/goals/edit",
  "/goals/streak",
  "/achievements",
  "/signin",
  "/profile",
  "/settings",
  "/settings/preferences",
  "/settings/reminders",
  "/notifications",
  "/explore",
  "/shelf",
  "/shelf/peach-sorter",
  "/help",
  "/help/support",
];

test("page and tab bar reflow across the sidebar breakpoint", async ({ page }, testInfo) => {
  test.setTimeout(210_000);
  const mobile = testInfo.project.name.includes("mobile");
  await page.emulateMedia({ colorScheme: mobile ? "dark" : "light", reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const path of paths) {
    await test.step(path, async () => {
      await page.goto(path);
      await expect(page.locator("main h1").first(), path).toBeVisible();
      await expect(page.locator("main h1").first(), path).not.toContainText(/unavailable|not found/i);
      await page.evaluate(() => document.fonts.ready);
      for (const width of mobile ? [390, 320] : [1366, 1024, 768]) {
        await page.setViewportSize({ width, height: mobile ? 760 : 850 });
        const label = path + " at " + width + "px";
        // Workspaces and lessons take the whole screen, and have their own way back.
        const whole = /^\/practice\/.|^\/learn\?lesson=/.test(path);
        const nav = page.getByRole("navigation", { name: width < 1024 ? "Mobile main" : "Main", exact: true });
        if (whole) await expect(nav, label).toHaveCount(0); else await expect(nav, label).toBeVisible();
        const problems = await page.evaluate(() => {
          const issues: string[] = [];
          const main = document.querySelector("main")!;
          const tabs = document.querySelector<HTMLElement>(".app-tabs");
          for (const el of [document.documentElement, document.body, main, ...(tabs ? [tabs] : [])]) {
            if (el.scrollWidth > el.clientWidth + 1)
              issues.push(el.tagName + " overflow " + (el.scrollWidth - el.clientWidth));
          }
          if (tabs?.clientHeight) {
            if (main.getBoundingClientRect().bottom > tabs.getBoundingClientRect().top + 1)
              issues.push("Tabs overlap main");
            for (const button of tabs.querySelectorAll("button")) {
              const box = button.getBoundingClientRect();
              if (box.width < 44 || box.height < 44 || button.scrollWidth > button.clientWidth + 1)
                issues.push(button.innerText);
            }
          }
          return issues;
        });
        expect.soft(problems, label).toEqual([]);
      }
    });
  }
  expect(errors).toEqual([]);
});

test("an unknown exercise offers a working route back to practice", async ({ page }) => {
  await page.goto("/practice/two-sum");
  await expect(page.getByRole("heading", { name: "That problem isn’t here" })).toBeVisible();
  await page.getByRole("button", { name: "See all the problems" }).click();
  await expect(page.getByRole("heading", { name: "Problems to solve" })).toBeVisible();
});

test("the error and the editable draft stay visible together at larger text sizes", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/learn?view=material");
  await page.addStyleTag({ content: "html { font-size: 150% }" });
  const input = page.getByRole("textbox", { name: /paste the lesson JSON/i });
  await input.fill("{broken");
  await page.getByRole("button", { name: "Review material" }).click();
  await expect(input).toBeFocused();
  await expect(input).toBeInViewport({ ratio: 0.5 });
  await expect(page.getByText(/Paste valid lesson JSON/)).toBeInViewport({ ratio: 1 });
});

test("a long path name and its selected module reflow on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript((paths) => { if (!localStorage.getItem("brainbuilder.custom-paths.v1")) localStorage.setItem("brainbuilder.custom-paths.v1", paths); }, JSON.stringify([{ id: "custom-origami", title: "Origami".repeat(15), kind: "book", mode: "visual", completed: [] }]));
  await page.goto("/topics/custom-origami");
  await page.getByRole("button", { name: "Practice loop module" }).click();
  const preview = page.getByRole("region", { name: "Practice loop" });
  await expect(preview).toBeFocused();
  await expect(preview.getByRole("heading", { name: "Practice loop" })).toBeInViewport();
  await expect(page.locator("main")).toHaveJSProperty(
    "scrollWidth",
    await page.locator("main").evaluate((el) => el.clientWidth),
  );
  await preview.getByRole("link", { name: "Open micro lesson" }).click();
  await expect(page.getByText(/Lesson 3 of 4/)).toBeVisible();
});

test("Explore turns into results as you type, without losing the box, and back again", async ({ page }) => {
  await page.goto("/explore");
  const search = page.getByRole("searchbox", { name: "Search all learning" }), shelf = page.getByRole("heading", { name: "Courses", exact: true });
  await expect(shelf).toBeVisible();
  await search.click();
  await page.keyboard.type("binary serach");
  await expect(search).toBeFocused();
  await expect(shelf).toHaveCount(0);
  await expect(page.getByRole("status").filter({ hasText: "binary search" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main").locator(".browse-results a").first()).toBeFocused();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(shelf).toBeVisible();
  await page.getByRole("navigation", { name: "Subjects" }).getByRole("button", { name: "Science" }).click();
  await expect(page).toHaveURL(/subject=Science/);
  await page.reload();
  await expect(page.getByRole("link", { name: "Open Follow a drop of water" })).toBeVisible();
});
