import { Group, Mesh } from "three";
import { describe, expect, it } from "vitest";
import { partIds } from "@brainbuilder/design-system";
import { Toolbox } from "./materials";
import { drawerFor, halvingLooks, makePart, networkCosts } from "./parts";
import type { Stage } from "./stage";

/** Plays every tween to its end at once, so the rules can be tested without a renderer. */
const stage = {
  tween: async (_seconds: number, apply: (t: number) => void) => { for (const t of [0, 0.25, 0.5, 0.75, 1]) apply(t); },
  wait: async () => {},
} as unknown as Stage;

describe("working parts", () => {
  it.each(partIds)("%s runs ten times and always says what happened", async (id) => {
    const part = makePart(id, new Toolbox(), stage);
    expect(part.id).toBe(id);
    for (let i = 0; i < 10; i++) expect(await part.operate()).toMatch(/^[A-Z“\d].*[.]$/);
    part.group.traverse((node) => { for (const value of [...node.position, ...node.scale]) expect(Number.isFinite(value)).toBe(true); });
  });
  it.each(partIds)("%s closes back to where it started", (id) => {
    const part = makePart(id, new Toolbox(), stage);
    const places = () => part.group.children.map((child) => child.position.toArray());
    const before = places();
    part.open(1);
    expect(places()).not.toEqual(before);
    part.open(0);
    expect(places()).toEqual(before);
    expect(part.group.children.some((child) => child instanceof Group || child instanceof Mesh)).toBe(true);
  });

  it("finds by halving, and never needs more than three looks among seven", () => {
    expect(halvingLooks(5)).toEqual([3, 5]);
    expect(halvingLooks(4)).toEqual([3, 5, 4]);
    for (let target = 0; target < 7; target++) {
      expect(halvingLooks(target).at(-1)).toBe(target);
      expect(halvingLooks(target).length).toBeLessThanOrEqual(3);
    }
  });
  it("always sends the same word to the same drawer", () => {
    expect(drawerFor("kiwi")).toBe(8); // 52 leaves 7 after nines, and drawers count from 1
    expect(drawerFor("plum")).toBe(9);
    expect(drawerFor("kiwi")).toBe(drawerFor("kiwi"));
  });
  it("changes the cheapest route when one tube gets dearer", () => {
    const total = (costs: number[]) => costs.reduce((sum, cost) => sum + cost, 0);
    expect(total(networkCosts[0].upper)).toBeLessThan(total(networkCosts[0].lower));
    expect(total(networkCosts[1].upper)).toBeGreaterThan(total(networkCosts[1].lower));
  });
});
