import { describe, expect, it } from "vitest";
import { arrangements, looks, makePuzzle, noticed, runAll, todaysRuns } from "./run/rules";
import { birthday, dateOf, fewest, fewestCoins, found, newField, newRail, nextDay, rain, rainNeeded, read, ticket } from "./toys/rules";
import { picks, quickest, stall, verdict } from "./walk/rules";

describe("the toys", () => {
  it("never lets a coat be found by luck, and always lets halving find it", () => {
    for (const count of [15, 31]) {
      let rail = newRail(count), looksTaken = 0;
      while (!found(rail)) { rail = read(rail, Math.floor((rail.low + rail.high) / 2)); looksTaken += 1; }
      expect(looksTaken).toBe(fewest(count));
      for (let first = 0; first < count; first++) expect(found(read(newRail(count), first))).toBe(false);
    }
  });
  it("only ever shows numbers that go up along the rail", () => {
    for (let seed = 1; seed < 400; seed++) {
      let rail = newRail(31), n = seed;
      while (!found(rail)) { n = (n * 48271) % 2147483647; rail = read(rail, rail.low + (n % (rail.high - rail.low + 1))); }
      const along = [...rail.reads].sort((a, b) => a.at - b.at);
      for (let i = 1; i < along.length; i++) expect(along[i].number - along[i - 1].number).toBeGreaterThanOrEqual(along[i].at - along[i - 1].at);
      expect(along[0].number).toBeGreaterThan(0); expect(along.some((one) => one.number === ticket)).toBe(true);
    }
  });
  it("floods when it all falls at once, and doesn't when it's spread out", () => {
    let field = newField(); for (let i = 0; i < rainNeeded; i++) field = rain(field); expect(field.spilled).toBe(true);
    field = newField(); while (field.rained < rainNeeded) field = field.water < 4 ? rain(field) : nextDay(field); expect(field.spilled).toBe(false);
  });
  it("gets the coins and the calendar right", () => { expect(fewestCoins(6)).toBe(2); expect(fewestCoins(10)).toBe(3); expect(dateOf(0).words).toBe("1 January"); expect(dateOf(364).words).toBe("31 December"); expect(birthday(() => 0.9999999)).toBe(364); });
});
describe("the runs", () => {
  it("makes a fair set for every kind of visit, every day of a year", () => {
    for (let day = 0; day < 365; day++) for (const who of ["new", "next", "month"] as const) for (const puzzle of todaysRuns(who, `2027-${day}`).puzzles) {
      expect(looks(runAll(puzzle.start, puzzle.answer))).toBe(puzzle.goal.join());
      // Nobody can get there with a place left empty.
      for (const way of arrangements(puzzle.box, puzzle.slots)) if (way.length < puzzle.slots) expect(looks(runAll(puzzle.start, way))).not.toBe(puzzle.goal.join());
    }
  });
  it("gives everybody the same puzzle, and only says order matters when it does", () => {
    const make = () => makePuzzle("today", { slots: 2, box: ["undo", "only", "ripe", "next"], balls: 5 }); expect(make()).toEqual(make());
    const { swapped } = noticed(make(), make().answer); if (swapped) expect(looks(runAll(make().start, swapped))).not.toBe(make().goal.join());
  });
});
describe("the walk", () => {
  it("copies what three examples have in common, right or wrong", () => {
    const [bigRipe, , smallRipe, , , smallRipe2, bigRed] = stall;
    expect(verdict([bigRipe, stall[3], stall[7]])).toMatchObject({ right: false }); expect(verdict([bigRipe, smallRipe, smallRipe2]).right).toBe(true);
    expect(verdict([bigRipe, smallRipe, bigRed]).text).toContain("red"); expect(picks([bigRipe, smallRipe])).toHaveLength(5);
  });
  it("knows the quickest way home", () => { expect(quickest("start", "home")).toBe(6); });
});
