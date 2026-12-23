import { expect, it } from "vitest";
import { findInCatalog, slips, stem } from "./search";

const one = (id: string, title: string, summary = "", subject = "Algorithms", keywords = "") => ({ id, title, summary, subject, keywords });
const items = [
  one("algorithms-data-structures", "Algorithms & Data Structures", "From first loops to hard graphs", "Algorithms", "sorting searching"),
  one("coding-practice", "Coding practice", "Write, run and check solutions"),
  one("binary-search-code", "Binary search", "Look in the middle"),
  one("binary-search-window", "Cut the search in half", "If things are in order, one look rules out half", "Software engineering"),
  one("bubble-sort", "Bubble sort", "Swap neighbours"), one("quick-sort", "Quick sort", "Pick one, split the rest"),
  one("water-cycle", "Follow a drop of water", "Water never gets used up", "Science"),
  one("food-web-energy", "What it takes to feed one heron", "Most of the energy goes on staying alive", "Science"),
  one("probability-chance-and-counts", "Count the chance", "Count the ways", "Everyday probability"),
];
const find = (query: string) => findInCatalog(items, query), first = (query: string) => find(query).items[0]?.id;

it("knows everyday words for things", () => {
  expect(first("weather")).toBe("water-cycle"); expect(first("photosynthesis")).toBe("food-web-energy");
  expect(first("fractions")).toBe("probability-chance-and-counts"); expect(first("python")).toBe("coding-practice");
});
it("puts up with slips, and says what it read", () => {
  expect(find("binary serach")).toMatchObject({ read: "binary search", near: false }); expect(first("binary serach")).toBe("binary-search-code");
  expect(findInCatalog([...items, one("question", "Whether to ask", "", "", "whether")], "wether").read).toBe("weather");
  expect(first("bubbel sort")).toBe("bubble-sort"); expect(find("bubble sort").read).toBeUndefined();
});
it("ignores the words around the question", () => {
  expect(first("how does binary search work?")).toBe("binary-search-code"); expect(first("teach me about the weather")).toBe("water-cycle");
  expect(find("something about nothing much").items).toEqual([]);
});
it("takes half a word, or another form of it", () => {
  expect(first("bin")).toBe("binary-search-code"); expect(find("sorts").items.map((item) => item.id)).toEqual(expect.arrayContaining(["bubble-sort", "quick-sort"]));
  expect(stem("sorting")).toBe(stem("sorted")); expect(stem("swapping")).toBe(stem("swaps"));
});
it("puts a title above a passing mention", () => expect(first("search")).toBe("binary-search-code"));
it("offers the nearest when nothing has every word, and nothing when nothing's close", () => {
  expect(find("quick volcanoes")).toMatchObject({ near: true, items: [{ id: "quick-sort" }] });
  expect(find("volcanoes")).toEqual({ items: [], near: false }); expect(find("  ").items).toHaveLength(items.length);
});
it("counts a swap as one slip and gives up early", () => {
  expect(slips("serach", "search", 2)).toBe(1); expect(slips("tree", "three", 1)).toBe(1); expect(slips("volcano", "balcony", 2)).toBe(3);
});
it("treats one and many as the same word", () => { for (const [a, b] of [["game", "games"], ["change", "changing"], ["search", "searches"], ["class", "classes"], ["story", "stories"]]) expect(stem(a), a).toBe(stem(b)); });
