import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { openLesson } from "./navigation";
import { buildAlgorithmsDataStructuresCourse, computeCourseCoverage, getTechniqueLesson, type CourseBlock } from "@brainbuilder/courseware";

const course = buildAlgorithmsDataStructuresCourse();
const coreRoutes = [
  "/", "/signin", "/browse", "/learn", "/feed", "/play", "/library", "/progress",
  "/courses/dynamic-programming", `/courses/${course.id}`
];

function routeLabel(path: string, testInfo: TestInfo) {
  return `${testInfo.project.name} ${path}`;
}

async function expectNoConsoleOrPageErrors(page: Page, action: () => Promise<unknown>, label: string) {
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

async function expectNoHorizontalOverflow(page: Page, label: string) {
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

async function expectInteractiveElementsNamed(page: Page, label: string) {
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

async function expectMobileTouchTargets(page: Page, label: string) {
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

async function expectRouteQuality(page: Page, path: string, testInfo: TestInfo) {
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

function blockTeachesMaterial(block: CourseBlock) {
  if (block.kind === "text") return block.body.join(" ").trim().length > 60;
  if (block.kind === "audio") return block.script.trim().length > 20 && block.durationSeconds > 0;
  if (block.kind === "diagram") return block.prompt.trim().length > 20 && Boolean(block.renderer.fallback.trim());
  if (block.kind === "simulation") return block.controls.length > 0 && block.successCriteria.trim().length > 20;
  if (block.kind === "code-trace") return block.code.trim().length > 10 && block.tracePoints.length >= 3;
  if (block.kind === "quiz") return block.options.length >= 3 && block.feedback.trim().length > 20 && block.incorrectFeedback.trim().length > 20;
  if (block.kind === "lab") return block.task.trim().length > 20 && block.successCriteria.trim().length > 20 && block.xp > 0;
  if (block.kind === "reflection") return block.prompt.trim().length > 20;
  return block.brief.trim().length > 20 && block.deliverables.length >= 3 && block.xp > 0;
}

function visibleBlockAnchor(block: CourseBlock) {
  if (block.kind === "quiz") return block.question;
  if (block.kind === "reflection") return block.prompt;
  return block.title;
}

test("learning platform routes are navigable, responsive, accessible, and error-free", async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  for (const path of coreRoutes) {
    await test.step(path, () => expectRouteQuality(page, path, testInfo));
  }
});

test("algorithms course inventory contains real multimodal learning material for every lesson", () => {
  const lessons = course.units.flatMap(unit => unit.lessons);
  const coverage = computeCourseCoverage(course);

  expect(coverage.unitCount).toBeGreaterThanOrEqual(21);
  expect(coverage.lessonCount).toBeGreaterThanOrEqual(92);
  expect(new Set(lessons.map(lesson => lesson.id)).size).toBe(lessons.length);
  expect(coverage.rendererFamilies).toEqual(expect.arrayContaining(["d3", "three", "skia", "anime", "svg"]));

  for (const lesson of lessons) {
    const blockKinds = new Set(lesson.blocks.map((block) => block.kind));
    const modalities = new Set(lesson.blocks.map((block) => block.modality));

    expect(lesson.summary.length, `${lesson.title} has explanatory summary`).toBeGreaterThan(40);
    expect(lesson.outcomes.length, `${lesson.title} has objectives`).toBeGreaterThanOrEqual(2);
    expect(lesson.blocks.every(blockTeachesMaterial), `${lesson.title} blocks contain substantive content`).toBe(true);
    expect(blockKinds.has("text"), `${lesson.title} has text material`).toBe(true);
    expect([...blockKinds].some((kind) => ["diagram", "simulation", "code-trace", "lab", "project"].includes(kind)), `${lesson.title} has a visual or interactive block`).toBe(true);
    expect([...blockKinds].some((kind) => ["quiz", "lab", "project"].includes(kind)), `${lesson.title} has reinforcement`).toBe(true);
    expect(modalities.size, `${lesson.title} uses multiple modalities`).toBeGreaterThanOrEqual(3);
  }
});

// Visit each lesson once. Group by unit to isolate failures and give larger
// catalogues a fresh timeout for each unit, without increasing startup costs per lesson.
for (const unit of course.units) {
  test(`course content and interactive stages render throughout ${unit.title}`, async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    for (const lesson of unit.lessons) {
      await test.step(lesson.title, async () => {
        await expectRouteQuality(page, `/courses/${course.id}/lessons/${lesson.id}`, testInfo);
        await expect(page.getByRole("heading", { level: 1, name: lesson.title, exact: true })).toBeVisible();
        await expect(page.getByText(lesson.summary, { exact: true }).first()).toBeVisible();
        await openLesson(page);
        await expect(page.locator("[data-animated-stage], [data-animated-diagram]").first()).toBeVisible();
        if (getTechniqueLesson(lesson.id)) {
          await expect(page.getByRole("region", { name: "JavaScript pattern source" })).toBeVisible();
          await expect(page.getByRole("region", { name: "Python pattern source" })).toBeVisible();
        }
        for (const block of lesson.blocks) {
          const anchor = visibleBlockAnchor(block);
          // Reading, scripts and questions are drawn by the course kit. Their words can have cards in the middle of them.
          if (["text", "audio", "quiz"].includes(block.kind)) {
            await expect(page.locator(".ck-lesson"), `${lesson.title} renders ${anchor}`).toContainText(block.kind === "text" ? block.body[0].replace(/[`*]/g, "") : block.kind === "audio" ? block.script : anchor);
            continue;
          }
          const article = page.locator(`article[id="${block.id}"]`);
          await expect(article.getByText(anchor, { exact: true }).first(), `${lesson.title} renders ${anchor}`).toBeVisible();
        }
      });
    }
  });
}
