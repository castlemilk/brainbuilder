import { describe, expect, it } from "vitest";
import { buildBinarySearchTrace } from "./search-trace";
describe("binary search teaching trace", () => {
  const values = [4, 8, 12, 16, 20, 24, 28];
  it("preserves every present target and only discards after a comparison", () => {
    for (const target of values) {
      const frames = buildBinarySearchTrace(values, target);
      for (let i = 1; i < frames.length; i++) {
        const previous = frames[i - 1]; const frame = frames[i];
        expect(values.indexOf(target)).toBeGreaterThanOrEqual(frame.low);
        expect(values.indexOf(target)).toBeLessThanOrEqual(frame.high);
        if (frame.low !== previous.low || frame.high !== previous.high) expect(previous.middle).not.toBeNull();
      }
      expect(frames.at(-1)).toMatchObject({ found: true, middle: values.indexOf(target) });
    }
  });
  it("teaches the exact comparisons for target 20", () => {
    const trace = buildBinarySearchTrace(values, 20);
    expect(trace.filter(f => f.middle !== null).map(f => values[f.middle!])).toEqual([16, 24, 20]);
    expect(trace.filter(f => f.middle === null).map(f => [f.low, f.high])).toEqual([[0, 6], [4, 6], [4, 4]]);
  });
  it("finishes missing and empty searches without inventing a found item", () => {
    for (const target of [0, 18, 30]) { const trace = buildBinarySearchTrace(values, target); expect(trace.at(-1)?.found).toBe(false); expect(trace.at(-1)!.low).toBeGreaterThan(trace.at(-1)!.high); }
    expect(buildBinarySearchTrace([], 1)).toHaveLength(1);
  });
});
