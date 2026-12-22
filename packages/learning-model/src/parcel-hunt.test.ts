import { describe, expect, it } from "vitest";
import { createParcelHunt, parcelTurn, type ParcelHuntState } from "./parcel-hunt";

const open = (s: ParcelHuntState, index: number) => parcelTurn(s, { type: "open", index });
const next = (s: ParcelHuntState) => parcelTurn(s, { type: "next" });
const missing = (s: ParcelHuntState) => parcelTurn(s, { type: "missing" });
const candidates = (s: ParcelHuntState) => s.parcels.flatMap((p, i) => (p.state === "closed" ? [i] : []));

describe("Parcel hunt", () => {
  it("lets either middle halve the search and changes the final answer on replay", () => {
    for (const bias of [Math.floor, Math.ceil]) {
      let s = createParcelHunt();
      for (let delivery = 0; delivery < 2; delivery++) {
        for (let round = 0; round < 3; round++) {
          expect(s.round).toBe(round);
          while (candidates(s).length) {
            const slots = candidates(s);
            s = open(s, slots[bias((slots.length - 1) / 2)]);
            expect(candidates(s).length).toBeLessThanOrEqual(slots.length / 2);
          }
          if (round === 2 && delivery === 0) {
            expect(s.outcome).not.toBe("won");
            expect(next(s)).toBe(s);
            s = missing(s);
          } else {
            expect(s.parcels.find((p) => p.state === "found")?.order).toBe(s.target);
          }
          expect(s).toMatchObject({ outcome: "won", hinted: false, retried: false, mistakes: 0, offCenter: 0 });
          expect(missing(s)).toBe(s);
          expect(open(s, 0)).toBe(s);
          s = next(s);
          expect(next(s)).toBe(s);
        }
      }
    }
  });

  it("allows inefficient choices, explains the tradeoff and keeps evidence after a retry", () => {
    const start = createParcelHunt();
    expect(missing(start)).toBe(start);
    const edge = open(start, 0);
    expect(edge.feedback).toContain("4 parcels remain");
    expect(edge.feedback).toContain("at most 2");
    const hit = open(edge, 2);
    expect(candidates(hit)).toEqual([3, 4]);
    for (const index of [-1, 0, 1, 2, 3.5, 5, NaN]) expect(open(hit, index)).toBe(hit);
    const retry = parcelTurn(parcelTurn(hit, { type: "hint" }), { type: "reset" });
    expect(retry.parcels).toEqual(start.parcels);
    expect(next(open(retry, 3))).toMatchObject({ round: 1, hinted: true, retried: true, offCenter: 2 });
    const early = missing(createParcelHunt(2));
    expect(early).toMatchObject({ outcome: "error", mistakes: 1 });
    expect(parcelTurn(early, { type: "reset" }).mistakes).toBe(1);
  });

  it("never discards the target, even when opening parcels in any order", () => {
    function visit(s: ParcelHuntState, targetIndex: number) {
      const slots = candidates(s);
      if (!slots.length) {
        expect(s.outcome === "won").toBe(targetIndex !== -1);
        if (targetIndex === -1) expect(s.feedback).toContain("between 68 and 82");
        expect(missing(s).outcome).toBe("won");
        return;
      }
      if (targetIndex >= 0) expect(slots).toContain(targetIndex);
      for (const i of slots) {
        const after = open(s, i);
        expect(after.outcome === "won").toBe(i === targetIndex);
        expect(candidates(after)).toHaveLength(
          i === targetIndex ? 0 : slots.filter((j) => (after.parcels[i].order! < s.target ? j > i : j < i)).length,
        );
        visit(after, targetIndex);
      }
    }
    [
      [3, 2, -1],
      [1, 6, 3],
    ].forEach((targets, delivery) => {
      targets.forEach((index, round) => visit(createParcelHunt(round, delivery), index));
    });
  });
});
