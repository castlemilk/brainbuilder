import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import { expect, test, type Page } from "@playwright/test";
import { navigateTo } from "./navigation";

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

test("new learner builds an algorithms plan, completes a lesson and practises without skipping ahead", async ({ page }) => {
  await page.goto("/signin");

  await expect(page.getByRole("heading", { name: /build your learning plan/i })).toBeVisible();
  await page.getByLabel("Name").fill("Jordan");
  await page.getByLabel("Email").fill("jordan@example.com");
  await expect(page.getByRole("button", { name: /algorithms and data structures objective/i })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /interview prep objective/i }).click();
  await page.getByRole("button", { name: /build learning plan/i }).click();

  await expect(page).toHaveURL(/\/browse$/);
  await page.getByText(/learning plan for jordan/i).click();
  await expect(page.getByText(/algorithms and data structures.*interview prep/i)).toBeVisible();

  await page.getByRole("searchbox", { name: /search all learning/i }).fill("algorithm");
  await expect(page.getByRole("link", { name: /open algorithms & data structures course/i })).toBeVisible();
  await page.getByRole("link", { name: /open algorithms & data structures course/i }).click();

  await expect(page).toHaveURL(/\/courses\/algorithms-data-structures$/);
  await page.getByRole("button", { name: /enroll in course/i }).click();
  await expect(page.getByText(/enrolled/i)).toBeVisible();
  await page.getByRole("link", { name: /start first lesson/i }).click();

  await expect(page).toHaveURL(/\/courses\/algorithms-data-structures\/lessons\/big-o-as-shape$/);
  await expect(page.getByRole("heading", { level: 1, name: /big-o as shape/i })).toBeVisible();
  await expect(page.getByText(/^0\/\d+ lessons complete$/i)).toBeVisible();
  const example = page.getByRole("article").filter({ has: page.locator("[data-animated-stage]") }).first();
  await example.getByRole("button", { name: "Next stage" }).click();
  await expect(example.locator("[data-animated-stage]").first()).toHaveAttribute("data-stage-step", "1");

  const answer = page.getByRole("radio", { name: /how the amount of work grows as input size changes/i });
  const check = page.getByRole("article").filter({ has: answer });
  const complete = page.getByRole("button", { name: "Complete lesson", exact: true });
  await answer.check();
  await expect(complete).toBeDisabled();
  await check.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(check).toHaveAttribute("data-result", "correct");
  await complete.click();
  await expect(page.getByText(/lesson complete/i)).toBeVisible();
  await expect(page.getByRole("link", { name: /next lesson/i })).toHaveAttribute("href", "/courses/algorithms-data-structures/lessons/loops-and-growth");

  await navigateTo(page, "Play");
  await expect(page.getByRole("heading", { name: "Practice labs" })).toBeVisible();
  await page.getByText("Choose a lab", { exact: true }).click();
  await page.getByRole("navigation", { name: "Practice labs" }).getByRole("link", { name: /sort it: bubble sort/i }).click();
  await page.getByRole("button", { name: "Select bar 1" }).click();
  await page.getByRole("button", { name: "Select bar 2" }).click();
  await expect(page.getByText("swaps: 1")).toBeVisible();

  await page.goto("/courses/algorithms-data-structures/lessons/capstone-arcade");
  await expect(page.getByRole("heading", { level: 1, name: /capstone arcade/i })).toBeVisible();
  const sortLab = page.locator("[data-animated-stage='capstone-sort-lab']");
  await expect(sortLab).toBeVisible();
  await page.getByRole("article").filter({ has: sortLab }).getByRole("button", { name: "Next stage" }).click();
  await expect(sortLab).toHaveAttribute("data-stage-step", "1");
  await complete.click();
  await expect(page.getByText("Lesson complete", { exact: true })).toBeVisible();

  await navigateTo(page, "Progress");
  await expect(page).toHaveURL(/\/progress$/);
  await expect(page.getByRole("heading", { name: "Course progress", exact: true })).toBeVisible();
  await expect(page.getByText(/^2 of \d+ lessons complete$/i)).toBeVisible();
  await expect(page.getByText(/course complete|certificate ready/i)).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
});

test("a returning learner earns a certificate when the capstone is the only remaining lesson", async ({ page }) => {
  const course = buildAlgorithmsDataStructuresCourse();
  const lessons = course.units.flatMap(unit => unit.lessons);
  const previous = lessons.filter(lesson => lesson.id !== "capstone-arcade");
  const completedLessons = Object.fromEntries(previous.map(lesson => [lesson.id, true]));
  await page.addInitScript(enrollment => {
    localStorage.setItem("brainbuilder.course-enrollments", JSON.stringify(enrollment));
  }, { [course.id]: { status: "active", completedLessons } });

  await page.goto(`/courses/${course.id}`);
  await page.getByRole("link", { name: "Continue learning" }).click();
  await expect(page).toHaveURL(/\/lessons\/capstone-arcade$/);
  await expect(page.getByText("Certificate ready")).toHaveCount(0);
  await page.getByRole("button", { name: "Complete lesson" }).click();
  await expect(page.getByText("Certificate ready")).toBeVisible();
  await page.getByRole("link", { name: "View completion" }).click();
  await expect(page).toHaveURL(/\/progress$/);
  await expect(page.getByText(`${lessons.length} of ${lessons.length} lessons complete`)).toBeVisible();
  await expect(page.getByText(/^Course complete\./)).toBeVisible();
});
