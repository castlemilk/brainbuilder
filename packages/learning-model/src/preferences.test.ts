import { describe, expect, it } from "vitest";
import { defaultLearningPreferences, motionIsReduced, readLearningPreferences } from "./preferences";
describe("learning preferences", () => {
  it("defaults missing data and rejects unsupported stored settings", () => {
    expect(readLearningPreferences(null)).toEqual(defaultLearningPreferences());
    expect(() => readLearningPreferences({ version: 2, motion: "system" })).toThrow();
    expect(() => readLearningPreferences({ version: 1, motion: "full" })).toThrow();
  });
  it("never overrides the device accessibility preference", () => {
    expect(motionIsReduced({ version: 1, motion: "system" }, true)).toBe(true);
    expect(motionIsReduced({ version: 1, motion: "reduced" }, false)).toBe(true);
    expect(motionIsReduced({ version: 1, motion: "system" }, false)).toBe(false);
  });
});
