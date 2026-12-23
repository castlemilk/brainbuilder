import { algorithmLesson, plain } from "@brainbuilder/courseware/kit";
import { expect, type Locator, type Page } from "@playwright/test";

const insideExplore: Record<string, RegExp> = {
  Learn: /^Short lessons/,
  Play: /^Games and worlds/,
  Saved: /^Saved/,
  Progress: /^Progress/,
};

/** Follow the navigation actually visible at the current viewport: Bench, For you, Shelf and Explore, then the places inside Explore. */
export async function navigateTo(page: Page, label: string) {
  const place = insideExplore[label];
  const first = place ? "Explore" : label;
  const link = page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: first, exact: true });
  const tab = page.getByRole("navigation", { name: "Mobile main", exact: true }).getByRole("button", { name: `${first} tab`, exact: true });
  await link.or(tab).click();
  if (place) await page.getByRole("main").getByRole("link", { name: place }).first().click();
}

/** Read a lesson to its end the way a person would, a section at a time. */
export async function openLesson(page: Page) {
  await expect(page.locator(".ck-title h1")).toBeVisible();
  const on = page.locator(".ck-on button");
  for (let part = 0; part < 12 && (await on.count()); part += 1) await on.click();
  await expect(on).toHaveCount(0);
}
/** Pick an answer and read what comes back. Wrong ones can be tried again. */
export async function pick(question: Locator, label: string, right: boolean, why: string | RegExp, exact = false) {
  await question.getByRole("button", { name: label, exact }).first().click();
  const said = question.getByRole("status");
  await expect(said).toContainText(right ? "Yes." : "Not that one.");
  await expect(said).toContainText(why);
}
/** Answer the questions that count at the end of a lesson, then mark it done. */
export async function finishLesson(page: Page, id: string, then = "Lesson done") {
  for (const { ask, choices } of algorithmLesson(id)!.final ?? []) {
    const right = choices.find((one) => one.right)!;
    await pick(page.getByRole("group", { name: plain(ask), exact: true }).first(), plain(right.text), true, plain(right.why), true);
  }
  await page.getByRole("button", { name: "Mark it done", exact: true }).click();
  await expect(page.getByRole("heading", { name: then })).toBeVisible();
}
