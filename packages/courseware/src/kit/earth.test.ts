import { describe, expect, it } from "vitest";
import { drift, dragged, energyRatio, fan, layerAt, meltsAt, pressureAt, shadowEnd, shadowStart, temperatureAt, trace } from "./earth";
import { insideTheEarth } from "./courses/inside-the-earth";
import { plain } from "./words";

describe("waves through the Earth", () => {
  it("casts the shadow real earthquakes cast", () => {
    // PREM puts the last straight P wave near 98 degrees and the core waves back from about 145.
    expect(shadowStart()).toBeGreaterThan(96); expect(shadowStart()).toBeLessThan(100);
    expect(shadowEnd()).toBeGreaterThan(141); expect(shadowEnd()).toBeLessThan(147);
  });
  it("casts a bigger shadow with a bigger core, all the way along the dial", () => {
    let last = 181;
    for (let core = 1500; core <= 5000; core += 50) { const edge = shadowStart(core); expect(edge, `${core} km`).toBeLessThan(last); last = edge; }
  });
  it("takes about twenty minutes straight through, and stops S waves at the core", () => {
    const through = trace(0.5, "p");
    expect(through.minutes).toBeGreaterThan(19); expect(through.minutes).toBeLessThan(21); expect(through.reach).toBe("inner"); expect(through.angle).toBeGreaterThan(175);
    expect(trace(0.5, "s")).toMatchObject({ stopped: true, reach: "mantle" });
    for (const ray of fan("s")) if (!ray.stopped) expect(ray.angle).toBeLessThan(105);
    expect(trace(0.5, "p", { inner: false }).reach).toBe("outer");
  });
  it("leaves the quiet ring empty when there's no inner core to bounce off", () => {
    for (const ray of fan("p", { inner: false }, 200)) { const angle = ray.angle > 180 ? 360 - ray.angle : ray.angle; expect(angle > shadowStart() + 0.5 && angle < shadowEnd() - 0.5, `${angle}`).toBe(false); }
  });
  it("keeps every path inside the Earth and in order", () => {
    for (const ray of [...fan("p"), ...fan("s"), ...fan("p", { core: 1500, inner: false })]) for (let i = 1; i < ray.points.length; i += 1) { const [angle, radius, minutes] = ray.points[i]; expect(radius).toBeGreaterThan(0); expect(radius).toBeLessThanOrEqual(6371); expect(angle).toBeGreaterThanOrEqual(ray.points[i - 1][0]); expect(minutes).toBeGreaterThanOrEqual(ray.points[i - 1][2]); }
  });
});

describe("numbers the course quotes", () => {
  it("knows which layer it's in", () => expect([5, 100, 2890, 2900, 5149, 5151, 6371].map((depth) => layerAt(depth).id)).toEqual(["crust", "mantle", "mantle", "outer", "outer", "inner", "inner"]));
  it("gets hotter and tighter all the way down", () => { for (let depth = 20; depth <= 6371; depth += 20) { expect(temperatureAt(depth)).toBeGreaterThanOrEqual(temperatureAt(depth - 20)); expect(pressureAt(depth)).toBeGreaterThanOrEqual(pressureAt(depth - 20)); } expect(Math.round(pressureAt(6371))).toBe(364); });
  it("keeps the mantle solid, and closest to melting about 100 km down", () => {
    const gaps = Array.from({ length: 26 }, (_, i) => meltsAt(i * 10) - temperatureAt(i * 10));
    expect(Math.min(...gaps)).toBeGreaterThan(0); expect(gaps.indexOf(Math.min(...gaps)) * 10).toBe(100);
  });
  it("gets the sums right", () => {
    expect(energyRatio(6, 5)).toBeCloseTo(31.6, 1); expect(energyRatio(7, 5)).toBeCloseTo(1000); expect(energyRatio(9, 5)).toBeCloseTo(1_000_000);
    expect(drift(2.5, 1e6)).toBe(25); expect(drift(2.5, 2e8)).toBe(5000);
    expect(dragged(0, 4)).toBe(0); expect(dragged(1e6, 4)).toBeCloseTo(2); expect(dragged(-1e6, 4)).toBeCloseTo(-2);
    expect(100 * 60 * 3.5 / 100).toBeCloseTo(210);
  });
  it("melts the rock both ways and neither by heating it", () => {
    const melt = insideTheEarth.lessons.at(-1)!.sections[0].blocks.find((block) => block.kind === "model")!;
    if (melt.kind !== "model") throw new Error("not a model");
    expect([{ depth: 100, water: 0 }, { depth: 40, water: 0 }, { depth: 100, water: 60 }].map((knobs) => melt.goal!.met(knobs))).toEqual([false, true, true]);
    expect(melt.says({ depth: 100, water: 0 })).toMatch(/^Still solid/); expect(melt.says({ depth: 40, water: 0 })).toMatch(/^It’s melting/);
  });
  it("says what it's like at every stop of the lift", () => {
    const ride = insideTheEarth.lessons[0].sections[2].blocks[0];
    if (ride.kind !== "model") throw new Error("not a model");
    expect(ride.says({ depth: 0 })).toMatch(/surface/); expect(ride.says({ depth: 6370 })).toMatch(/inner core.*5,400°C.*3\.6 million/); expect(ride.says({ depth: 100 })).toMatch(/mantle.*1,300°C/);
    for (let depth = 0; depth <= 6370; depth += 10) expect(plain(ride.says({ depth }))).not.toMatch(/NaN|undefined|about 0 times/);
  });
});
