import type { Page } from "@playwright/test";

/** Follow the primary navigation actually visible at the current viewport. */
export async function navigateTo(page: Page, label: string) {
  const sidebar = page.getByRole("navigation", { name: "Main", exact: true });
  const tabs = page.getByRole("navigation", { name: "Mobile main", exact: true });
  const link = sidebar.getByRole("link", { name: label, exact: true });
  const tab = tabs.getByRole("button", { name: `${label} tab`, exact: true });
  await link.or(tab).click();
}
