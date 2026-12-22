import { describe, expect, it } from "vitest";
import { createShelf, shelfOptions, shelfTurn, type ShelfState } from "./shelf";

describe("Shelf appeal", () => {
  it("accepts just the distinctive designs for each brief", () => {
    function wins(s: ShelfState) {
      const result = shelfTurn(s, { type: "check" });
      return result.recognition || result.outcome === "won";
    }
    for (const value of shelfOptions.colour) {
      expect(wins(shelfTurn(createShelf(), { type: "colour", value }))).toBe(value === "teal" || value === "berry");
    }
    for (const value of shelfOptions.mark) {
      expect(wins(shelfTurn(createShelf(1), { type: "mark", value }))).toBe(value === "peak" || value === "leaf");
      const can = shelfTurn(createShelf(2), { type: "mark", value });
      for (const pattern of shelfOptions.pattern) {
        expect(wins(shelfTurn(can, { type: "pattern", value: pattern }))).toBe(value === "peak" && (pattern === "stripe" || pattern === "checks"));
      }
    }
  });

  it("carries all eight designs into the shelf test, including after reset and replay", () => {
    for (const colour of ["teal", "berry"] as const) {
      for (const mark of ["leaf", "peak"] as const) {
        for (const pattern of ["stripe", "checks"] as const) {
          for (const slot of [0, 1, 2]) {
            let state = createShelf(0, slot);
            const send = (action: Parameters<typeof shelfTurn>[1]) => { state = shelfTurn(state, action); };
            send({ type: "colour", value: colour });
            send({ type: "check" });
            send({ type: "next" });
            send({ type: "mark", value: mark });
            send({ type: "check" });
            send({ type: "next" });
            send({ type: "reset" });
            expect(state.prompt).toContain(mark);
            send({ type: "mark", value: mark });
            send({ type: "pattern", value: pattern });
            send({ type: "check" });
            expect(state.recognition).toBe(true);
            expect(shelfTurn(state, { type: "next" })).toBe(state);
            state.cans.forEach((can, index) => {
              expect(can.colour).toBe(colour);
              expect(can.mark === mark && can.pattern === pattern).toBe(index === slot);
              const result = shelfTurn(state, { type: "identify", index });
              expect(result.outcome).toBe(index === slot ? "won" : "error");
              if (index === slot) expect(shelfTurn(result, { type: "next" }).slot).not.toBe(slot);
            });
          }
        }
      }
    }
  });

  it("retains help and attempts after reset", () => {
    const initial = createShelf();
    expect(shelfTurn(initial, { type: "next" })).toBe(initial);
    expect(shelfTurn(initial, { type: "mark", value: "peak" })).toBe(initial);
    const hint = shelfTurn(shelfTurn(initial, { type: "check" }), { type: "hint" });
    const reset = shelfTurn(hint, { type: "reset" });
    const solved = shelfTurn(shelfTurn(reset, { type: "colour", value: "teal" }), { type: "check" });
    expect(shelfTurn(solved, { type: "check" })).toBe(solved);
    expect(shelfTurn(solved, { type: "colour", value: "orange" })).toBe(solved);
    const next = shelfTurn(solved, { type: "next" });
    expect(next).toMatchObject({ round: 1, mistakes: 1, hinted: true, monochrome: true });
    expect(shelfTurn(next, { type: "next" })).toBe(next);
  });
});
