import { expect, type Page, type TestInfo } from "@playwright/test";

export function routeLabel(path: string, testInfo: TestInfo) {
  return `${testInfo.project.name} ${path}`;
}

export async function expectNoConsoleOrPageErrors(page: Page, action: () => Promise<unknown>, label: string) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const onConsole = (message: { type: () => string; text: () => string }) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  };
  const onPageError = (error: Error) => pageErrors.push(error.message);

  page.on("console", onConsole);
  page.on("pageerror", onPageError);
  try {
    await action();
  } finally {
    page.off("console", onConsole);
    page.off("pageerror", onPageError);
  }

  expect({ consoleErrors, pageErrors }, label).toEqual({ consoleErrors: [], pageErrors: [] });
}

export async function expectNoHorizontalOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => {
    const main = document.querySelector("main");
    return {
      html: document.documentElement.scrollWidth > window.innerWidth + 1,
      body: document.body.scrollWidth > window.innerWidth + 1,
      main: Boolean(main && main.scrollWidth > main.clientWidth + 1)
    };
  });

  expect(overflow, label).toEqual({ html: false, body: false, main: false });
}

export async function expectInteractiveElementsNamed(page: Page, label: string) {
  const unnamed = await page.evaluate(() => {
    function isVisible(element: Element) {
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
    }

    function accessibleName(element: Element) {
      const ariaLabel = element.getAttribute("aria-label")?.trim();
      if (ariaLabel) return ariaLabel;

      const labelledBy = element.getAttribute("aria-labelledby");
      if (labelledBy) {
        const labelText = labelledBy
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent?.trim())
          .filter(Boolean)
          .join(" ");
        if (labelText) return labelText;
      }

      if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) {
        const label = Array.from(element.labels ?? []).map(item => item.textContent?.trim()).join(" ");
        const placeholder = element instanceof HTMLSelectElement ? "" : element.placeholder;
        return label || placeholder || element.title;
      }

      const text = element.textContent?.replace(/\s+/g, " ").trim();
      if (text) return text;

      return element.getAttribute("title")?.trim() || element.querySelector("img")?.getAttribute("alt")?.trim() || "";
    }

    return Array.from(document.querySelectorAll("button, a, input, textarea, select, [role='button'], [role='link']"))
      .filter(isVisible)
      .filter((element) => !accessibleName(element))
      .map((element) => ({
        tag: element.tagName.toLowerCase(),
        role: element.getAttribute("role"),
        html: element.outerHTML.slice(0, 160)
      }));
  });

  expect(unnamed, label).toEqual([]);
}

export async function expectMobileTouchTargets(page: Page, label: string) {
  const tooSmall = await page.evaluate(() => {
    function isVisible(element: Element) {
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
    }

    return Array.from(document.querySelectorAll("button, a, input, textarea, select, [role='button'], [role='link']"))
      .filter(isVisible)
      .map((element) => {
        // A wrapped radio or checkbox can be activated anywhere in its label.
        const target = element instanceof HTMLInputElement && ["radio", "checkbox"].includes(element.type)
          ? element.closest("label") ?? element
          : element;
        const rect = target.getBoundingClientRect();
        const text = target.getAttribute("aria-label") || element.textContent?.replace(/\s+/g, " ").trim() || element.tagName.toLowerCase();
        return {
          text: text.slice(0, 80),
          // A word in a sentence is as wide as it is. It still has to be tall enough to hit.
          width: element.classList.contains("ck-term") ? 40 : Math.round(rect.width),
          height: Math.round(rect.height)
        };
      })
      .filter((item) => item.width < 40 || item.height < 40);
  });

  expect(tooSmall, label).toEqual([]);
}

export async function expectRouteQuality(page: Page, path: string, testInfo: TestInfo) {
  const label = routeLabel(path, testInfo);
  await expectNoConsoleOrPageErrors(page, async () => {
    await page.goto(path);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 }).first(), `${label} has a visible page heading`).toBeVisible();
    await expect(main, `${label} has meaningful rendered content`).toContainText(/[A-Za-z0-9][\s\S]{120,}/);
    await expect(main.getByText(/lesson not found|course lesson unavailable|not implemented|coming soon/i), label).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    await expectNoHorizontalOverflow(page, label);
    await expectInteractiveElementsNamed(page, label);
    if (testInfo.project.use.isMobile) await expectMobileTouchTargets(page, label);
  }, label);
}
