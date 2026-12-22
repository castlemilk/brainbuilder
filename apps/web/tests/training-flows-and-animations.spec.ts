import { expect, test, type Locator, type Page } from "@playwright/test";
import { buildAlgorithmsDataStructuresCourse, type QuizBlock } from "@brainbuilder/courseware";
import { navigateTo } from "./navigation";

const course = buildAlgorithmsDataStructuresCourse();

async function checkAnswer(article: Locator, label: string, result: "correct" | "incorrect", feedback: string | RegExp) {
  const option = article.getByRole("radio", { name: label, exact: true });
  const check = article.getByRole("button", { name: "Check answer" });
  const status = article.getByRole("status");
  await expect(check).toBeDisabled();
  await option.check();
  await expect(option).toBeChecked();
  await expect(status).toHaveAttribute("data-result", "pending");
  await check.click();
  await expect(status).toHaveAttribute("data-result", result);
  await expect(status).toBeVisible();
  await expect(status).toHaveText(feedback);
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const main = document.querySelector("main");
    return {
      html: document.documentElement.scrollWidth > window.innerWidth + 1,
      main: Boolean(main && main.scrollWidth > main.clientWidth + 1)
    };
  });
  expect(overflow).toEqual({ html: false, main: false });
}

function durationToMs(value: string) {
  const first = value.split(",")[0]?.trim() ?? "0s";
  if (first.endsWith("ms")) return Number.parseFloat(first);
  if (first.endsWith("s")) return Number.parseFloat(first) * 1000;
  return Number.parseFloat(first);
}

test("feed training flow retains earned XP separately from recorded practice", async ({ page }) => {
  await page.goto("/feed?bite=binary-search-bite");

  await expect(page.getByRole("heading", { name: /learning feed/i })).toBeVisible();
  await expect(page.getByText(/which is faster on sorted data/i)).toBeVisible();

  await page.getByRole("button", { name: /^Binary search$/ }).click();
  await expect(page.getByText(/nice.*10 xp/i)).toBeVisible();

  await navigateTo(page, "Progress");
  await expect(page).toHaveURL("/progress");
  await expect(page.getByRole("heading", { name: "Progress", level: 1 })).toBeVisible();
  await expect(page.getByText("No practice yet")).toBeVisible();
  await expect(page.getByText(/0 of \d+ lessons complete/)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.goBack();
  await expect(page).toHaveURL("/feed?bite=binary-search-bite");
  await expect(page.getByText(/nice.*10 xp/i)).toBeVisible();
});

test("binary search lesson training flow covers diagram, trace, quiz, and lab feedback", async ({ page }) => {
  await page.goto("/courses/algorithms-data-structures/lessons/binary-search-invariants");

  await expect(page.getByRole("heading", { name: /plain-english model/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /worked example/i })).toBeVisible();

  const searchDiagram = page.locator("[data-animated-diagram='binary-search']");
  await expect(searchDiagram).toHaveAttribute("data-step", "0");
  await expect(page.getByText("Step 1 of 6", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /play full search walkthrough/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /next search step/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /previous search step/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /reset search/i })).toBeVisible();

  await page.getByRole("button", { name: /next search step/i }).click();
  await expect(searchDiagram).toHaveAttribute("data-playing", "true");
  await expect(searchDiagram).toHaveAttribute("data-step", "1");
  await expect(page.getByText(/compare the middle: 16/i)).toBeVisible();
  await page.getByRole("button", { name: /previous search step/i }).click();
  await expect(searchDiagram).toHaveAttribute("data-step", "0");
  await page.getByRole("button", { name: /play full search walkthrough/i }).click();
  await expect(searchDiagram).toHaveAttribute("data-step", "5");
  await expect(page.getByText(/found 20 at position 5/i)).toBeVisible();
  await expect(searchDiagram.locator("circle[data-found=true]")).toHaveCount(1);

  const traceStage = page.locator("[data-animated-stage='binary-search-trace']");
  await expect(traceStage).toHaveAttribute("data-stage-step", "0");
  await expect(page.getByRole("button", { name: /play trace walkthrough/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /next trace step/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /previous trace step/i })).toBeVisible();
  await page.getByRole("button", { name: /next trace step/i }).click();
  await expect(traceStage).toHaveAttribute("data-stage-step", "1");
  await expect(page.getByText(/trace state 2/i)).toBeVisible();

  const quiz = page.locator("article#binary-search-check");
  await checkAnswer(quiz, "Check every earlier item again each time", "incorrect", /not yet.*invariant/i);
  await checkAnswer(quiz, "Keep the target inside the remaining sorted window", "correct", /right.*remaining sorted window/i);

  const labStage = page.locator("[data-animated-stage='binary-search-lab']");
  await expect(labStage).toHaveAttribute("data-stage-step", "0");
  await expect(page.getByRole("button", { name: /play stage walkthrough/i })).toBeVisible();
  await page.getByRole("button", { name: /next stage/i }).click();
  await expect(labStage).toHaveAttribute("data-stage-step", "1");
  await expect(page.getByText(/compare the middle or boundary value/i)).toBeVisible();
  await page.locator("article#binary-search-lab").getByRole("button", { name: /reset stage/i }).click();
  await expect(labStage).toHaveAttribute("data-stage-step", "0");

  await expectNoHorizontalOverflow(page);
});

for (const unit of course.units) {
  const lessonsWithQuizzes = unit.lessons
    .map((lesson) => ({
      lesson,
      quizzes: lesson.blocks.filter((block): block is QuizBlock => block.kind === "quiz")
    }))
    .filter((entry) => entry.quizzes.length > 0);

  if (!lessonsWithQuizzes.length) continue;
  test(`every course quiz check accepts correct answers and shows incorrect feedback first — ${unit.title}`, async ({ page }) => {
    test.setTimeout(120_000);
    for (const { lesson, quizzes } of lessonsWithQuizzes) {
      await page.goto(`/courses/${course.id}/lessons/${lesson.id}`);
      await expect(page.getByRole("heading", { level: 1, name: lesson.title, exact: true })).toBeVisible();

      for (const quiz of quizzes) {
        const article = page.locator(`article[id="${quiz.id}"]`);
        const wrong = quiz.options.find(option => option.id !== quiz.correctOptionId);
        const correct = quiz.options.find(option => option.id === quiz.correctOptionId);
        if (!wrong || !correct) throw new Error(`${quiz.id} needs both a correct and an incorrect option`);
        await checkAnswer(article, wrong.label, "incorrect", quiz.optionFeedback?.[wrong.id] ?? quiz.incorrectFeedback);
        await checkAnswer(article, correct.label, "correct", quiz.feedback);
      }

      await expectNoHorizontalOverflow(page);
    }
  });
}

test("all animation families preserve teaching state under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto("/courses/algorithms-data-structures/lessons/binary-search-invariants");
  const diagram = page.locator("[data-animated-diagram='binary-search']");
  const reducedDuration = await diagram.evaluate((element) => getComputedStyle(element).animationDuration);
  expect(durationToMs(reducedDuration)).toBeLessThanOrEqual(1);
  await expect(page.getByRole("button", { name: /play full search walkthrough/i })).toBeDisabled();
  await page.getByRole("button", { name: /next search step/i }).click();
  await expect(diagram).toHaveAttribute("data-step", "1");
  await expect(page.getByText(/compare the middle: 16/i)).toBeVisible();

  const traceStage = page.locator("[data-animated-stage='binary-search-trace']");
  await expect(page.getByRole("button", { name: /play trace walkthrough/i })).toBeDisabled();
  await page.getByRole("button", { name: /next trace step/i }).click();
  await expect(traceStage).toHaveAttribute("data-stage-step", "1");

  await page.goto("/courses/algorithms-data-structures/lessons/dp-table-fill");
  await page.getByRole("button", { name: /play fill wave/i }).click();
  await expect(page.locator("[data-animated-diagram='dp-grid']")).toHaveAttribute("data-wave", "1");
  await expect(page.locator("svg[aria-label='DP grid fill'] rect[data-filled='true']")).toHaveCount(5);
  await expect(page.getByText(/dependencies satisfied for 5 cells/i)).toBeVisible();

  await page.goto("/courses/algorithms-data-structures/lessons/tree-rotations");
  await expect(page.getByRole("img", { name: /three tree rotation scene/i })).toBeVisible();
  const canvas = page.locator("canvas[data-renderer='three']");
  await expect.poll(() => canvas.evaluate(node => (node as HTMLCanvasElement).toDataURL("image/png").length)).toBeGreaterThan(1000);
  await page.getByRole("button", { name: /rotate left/i }).click();
  await expect(page.locator("[data-animated-diagram='tree-rotation']")).toHaveAttribute("data-rotation", "1");
  await expect(page.getByText(/inorder preserved/i)).toBeVisible();

  await page.goto("/courses/algorithms-data-structures/lessons/hash-table-load");
  const animeStage = page.locator("[data-animated-stage='hash-collision-motion']");
  await page.locator("article#hash-collision-motion").getByRole("button", { name: /^next stage$/i }).click();
  await expect(animeStage).toHaveAttribute("data-stage-step", "1");
  await expect(page.getByText(/collision pressure is now visible/i)).toBeVisible();

  await expectNoHorizontalOverflow(page);
});

test("mobile course lesson prioritises its interactive model and keeps animations in viewport", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes("mobile"), "mobile layout gate only applies to mobile project");

  await page.goto("/courses/algorithms-data-structures/lessons/binary-search-invariants");
  await expect(page.getByRole("heading", { level: 1, name: /binary search invariants/i })).toBeVisible();
  await expect(page.getByRole("img", { name: /d3 binary search window/i })).toBeVisible();

  const layout = await page.evaluate(() => {
    const teaching = document.querySelector("section[aria-label='Lesson teaching notes']")?.getBoundingClientRect();
    const guide = document.querySelector("details.lesson-guide");
    const firstAnimation = document.querySelector("[data-animated-stage], [data-animated-diagram]")?.getBoundingClientRect();
    const main = document.querySelector("main");
    return {
      guideCollapsed: Boolean(guide && !guide.hasAttribute("open")),
      learningContentStartsInViewport: Boolean(firstAnimation && firstAnimation.top < window.innerHeight),
      modelBeforeNotes: Boolean(firstAnimation && teaching && firstAnimation.top < teaching.top),
      animationFitsViewportWidth: Boolean(firstAnimation && firstAnimation.left >= 0 && firstAnimation.right <= window.innerWidth + 1),
      mainOverflow: Boolean(main && main.scrollWidth > main.clientWidth + 1),
      htmlOverflow: document.documentElement.scrollWidth > window.innerWidth + 1
    };
  });

  expect(layout).toEqual({
    guideCollapsed: true,
    learningContentStartsInViewport: true,
    modelBeforeNotes: true,
    animationFitsViewportWidth: true,
    mainOverflow: false,
    htmlOverflow: false
  });

  await page.locator("[data-animated-diagram='binary-search']").scrollIntoViewIfNeeded();
  await expect(page.locator("[data-animated-diagram='binary-search']")).toBeVisible();
  await page.getByRole("button", { name: /next search step/i }).click();
  await expect(page.locator("[data-animated-diagram='binary-search']")).toHaveAttribute("data-step", "1");
});
