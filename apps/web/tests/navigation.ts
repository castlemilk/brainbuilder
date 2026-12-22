import type { Page } from "@playwright/test";

const insideExplore: Record<string, RegExp> = {
  Learn: /^Short lessons/,
  "For you": /^For you/,
  Play: /^Games and worlds/,
  Saved: /^Saved/,
  Progress: /^Progress/,
};

/** Follow the navigation actually visible at the current viewport: Bench, Shelf and Explore, then the places inside Explore. */
export async function navigateTo(page: Page, label: string) {
  const place = insideExplore[label];
  const first = place ? "Explore" : label;
  const link = page.getByRole("navigation", { name: "Main", exact: true }).getByRole("link", { name: first, exact: true });
  const tab = page.getByRole("navigation", { name: "Mobile main", exact: true }).getByRole("button", { name: `${first} tab`, exact: true });
  await link.or(tab).click();
  if (place) await page.getByRole("main").getByRole("link", { name: place }).first().click();
}
