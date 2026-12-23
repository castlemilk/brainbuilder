import { test } from "@playwright/test";
import { expectRouteQuality } from "./quality";

const coreRoutes = [
  "/", "/signin", "/browse", "/learn", "/feed", "/play", "/library", "/progress", "/explore", "/algorithms", "/algorithms/binary-search", "/practice",
  "/courses/dynamic-programming", "/courses/dynamic-programming/lessons/dp-knapsack", "/courses/algorithms-data-structures", "/practice/pair-indices"
];

test("learning platform routes are navigable, responsive, accessible, and error-free", async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  for (const path of coreRoutes) {
    await test.step(path, () => expectRouteQuality(page, path, testInfo));
  }
});
