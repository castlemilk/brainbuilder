import { expect, it } from "vitest";
import { listed } from "./listed";

it("lists things the way a browser would", () => {
  const all = ["sort", "choose", "learn", "count", "guess"], browser = new Intl.ListFormat("en", { type: "conjunction" });
  for (let many = 0; many <= all.length; many += 1) expect(listed(all.slice(0, many))).toBe(browser.format(all.slice(0, many)));
});
