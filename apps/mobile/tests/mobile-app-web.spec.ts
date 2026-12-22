import { expect, test, type Page } from "@playwright/test";

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => ({
    html: document.documentElement.scrollWidth > window.innerWidth + 1,
    body: document.body.scrollWidth > window.innerWidth + 1
  }));
  expect(overflow).toEqual({ html: false, body: false });
}

async function tapTab(page: Page, label: "Home" | "Browse" | "Play" | "Progress") {
  await page.getByRole("tab", { name: `${label} tab` }).click();
}

test("mobile learning navigation moves from discovery to lesson deep dive", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/build your learning plan/i)).toBeVisible();

  await tapTab(page, "Browse");
  await expect(page.getByText(/find your next skill/i)).toBeVisible();
  await page.getByRole("button", { name: /open algorithms & data structures course/i }).click();
  await expect(page.getByText(/course outline/i)).toBeVisible();
  await expect(page.getByText("Big-O as Shape")).toBeVisible();

  await page.getByRole("button", { name: /big-o as shape lesson/i }).click();
  await expect(page.getByText(/step-by-step/i)).toBeVisible();
  await expect(page.getByText(/lesson material/i)).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText(/big-o as shape audio/i)).toBeVisible();
  await page.getByRole("button", { name: /open deep dive/i }).click();
  await expect(page.getByText("DEEP DIVE", { exact: true })).toBeVisible();
  await expect(page.getByText(/concept deep dive/i)).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("mobile tabs keep Play and Progress as separate destinations", async ({ page }) => {
  await page.goto("/");

  await tapTab(page, "Play");
  await expect(page.getByText(/train the idea/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /sort it: bubble sort/i })).toBeVisible();
  await expect(page.getByText(/trace tree height/i)).toBeVisible();
  await page.getByRole("button", { name: /select bar 1/i }).click();
  await page.getByRole("button", { name: /select bar 2/i }).click();
  await expect(page.getByText(/swaps: 1/i)).toBeVisible();

  await tapTab(page, "Progress");
  await expect(page.getByText(/alex's streak/i)).toBeVisible();
  await expect(page.getByText(/0 of \d+ lessons complete/i)).toBeVisible();
  await expect(page.getByText(/certificate ready/i)).not.toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("algorithm labs teach dependency order and frontier choice", async ({ page }) => {
  await page.goto("/");
  await tapTab(page, "Play");

  await page.getByRole("button", { name: /memoize the grid/i }).click();
  await expect(page.getByText(/base cases seeded/i)).toBeVisible();
  await page.getByRole("button", { name: "DP cell F3" }).click();
  await expect(page.getByText(/follow the frontier left to right/i)).toBeVisible();
  await page.getByRole("button", { name: "DP cell F2" }).click();
  await expect(page.getByText(/F2 unlocked/i)).toBeVisible();

  await page.getByRole("button", { name: /settle the frontier/i }).click();
  await page.getByRole("button", { name: "Settle node A" }).click();
  await expect(page.getByText(/smallest known distance/i)).toBeVisible();
  await page.getByRole("button", { name: "Settle node B" }).click();
  await expect(page.getByText(/B settled/i)).toBeVisible();

  await page.getByRole("button", { name: /peel the prerequisites/i }).click();
  await page.getByRole("button", { name: "Peel node B" }).click();
  await expect(page.getByText(/unmet prerequisite/i)).toBeVisible();
  await page.getByRole("button", { name: "Peel node A" }).click();
  await page.getByRole("button", { name: "Peel node B" }).click();
  await page.getByRole("button", { name: "Peel node C" }).click();
  await expect(page.getByText(/peeled\./i)).toBeVisible();

  await page.getByRole("button", { name: /collapse the tree/i }).click();
  await page.getByRole("button", { name: "Call fib(5)" }).click();
  await expect(page.getByText(/wait for its own children/i)).toBeVisible();
  await page.getByRole("button", { name: "Toggle the memo" }).click();
  await expect(page.getByText(/Memo on/i)).toBeVisible();
});

test("mobile layout has no horizontal overflow on phone and tablet", async ({ page }) => {
  await page.goto("/");
  for (const label of ["Home", "Browse", "Play", "Progress"] as const) {
    await tapTab(page, label);
    await expect(page.getByLabel(`${label} tab`)).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }
});
