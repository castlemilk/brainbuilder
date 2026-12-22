import { expect, it } from "vitest";
import { buildLearningHome } from "./index";
import { buildBrowseCatalog, emptyBrowseState, searchBrowseCatalog } from "./browse";
const items = buildBrowseCatalog(buildLearningHome("test"), { id: "algorithms-data-structures", title: "Algorithms & Data Structures", subtitle: "Learn algorithms" }, [{ id: "cafe", subject: "Finance", title: "Café costs", idea: "Compare costs and prices", example: "coffee", takeaway: "total cost", games: [] }]);
it("finds accent-insensitive, case-insensitive multiword matches", () => { expect(searchBrowseCatalog(items, { ...emptyBrowseState(), query: "  CAFE costs  " }).map(item => item.id)).toEqual(["cafe"]); });
it("applies type and subject together without leaving courses pinned", () => { expect(searchBrowseCatalog(items, { ...emptyBrowseState(), kind: "lesson", subject: "Finance" }).map(item => item.id)).toEqual(["cafe"]); expect(searchBrowseCatalog(items, { ...emptyBrowseState(), query: "no-such-topic" })).toEqual([]); });
it("indexes path module titles and preserves real destination ids", () => { expect(searchBrowseCatalog(items, { ...emptyBrowseState(), kind: "path", query: "trees" })[0]?.path).toBe("/topics/data-structures"); expect(items.find(item => item.id === "data-structures")?.summary).toBe("5 modules to explore"); expect(items.find(item => item.id === "dynamic-programming")?.path).toBe("/courses/dynamic-programming"); });
it("indexes individual course and DP lessons with their actual teaching routes", () => {
  const catalog = buildBrowseCatalog(buildLearningHome("test"), { id: "course", title: "Course", subtitle: "", units: [{ title: "Trees", lessons: [{ id: "walk", title: "Tree walk", summary: "Follow the branches" }] }] }, [], [{ id: "dp-state", title: "State meaning", summary: "Define a cell" }]);
  expect(catalog.find(item => item.id === "walk")).toMatchObject({ courseId: "course", path: "/courses/course/lessons/walk" });
  expect(catalog.find(item => item.id === "dp-state")).toMatchObject({ courseId: "dynamic-programming", path: "/courses/dynamic-programming/lessons/dp-state" });
});
