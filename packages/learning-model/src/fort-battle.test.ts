import { describe, expect, it } from "vitest";
import {
  advanceBattle, commandBattle, createBattle, fortMaps, fortPath, fortPoint, fortSites, fortWaves, gateDistance,
  spellTicks, validFortValue, type Battle, type FortCommand, type FortFactor, type FortMap,
} from "./fort-battle";

const pad = (state: Battle, site: number) => commandBattle(state, { type: "pad", site });
const choose = (state: Battle, factor: FortFactor) => commandBattle(state, { type: "choose", factor });
const cast = (state: Battle, id: number) => commandBattle(state, { type: "spell", id });
const command = (state: Battle, type: Exclude<FortCommand["type"], "pad" | "spell" | "choose" | "configure" | "practice">) =>
  commandBattle(state, { type });
const configure = (state: Battle, map: number, values?: number[]) => commandBattle(state, { type: "configure", map, values });
const build = (state: Battle, factor: FortFactor, site: number) => pad(choose(state, factor), site);
const upgrade = (state: Battle, site: number) => command(pad(state, site), "upgrade");

function runWave(plan: Battle) {
  let state = command(plan, "start");
  expect(state.phase).toBe("run");
  for (let i = 0; i < 1000 && state.phase === "run"; i++) state = advanceBattle(state);
  expect(state.phase).not.toBe("run");
  return state;
}

describe("Factor fort battle", () => {
  it.each([
    { map: 0, three: 1, five: 4, seven: 3 },
    { map: 1, three: 2, five: 3, seven: 4 },
    { map: 2, three: 5, five: 1, seven: 3 },
  ])("stops every slime including the king on map $map using earned gold and placement", ({ map, three, five, seven }) => {
    const plans = [
      (s: Battle) => build(s, 3, three),
      (s: Battle) => build(s, 5, five),
      (s: Battle) => upgrade(build(s, 7, seven), three),
      (s: Battle) => upgrade(s, 0),
      (s: Battle) => upgrade(upgrade(s, five), seven),
    ];
    const initial = configure(createBattle(), map);
    let state = initial;
    expect(plans).toHaveLength(fortWaves.length);
    for (const [wave, plan] of plans.entries()) {
      expect(state).toMatchObject({ phase: "build", wave, tick: 0 });
      expect(state.map).toBe(fortMaps[map]);
      expect(state.waves).toBe(fortWaves);
      expect(state.custom).toBe(false);
      const prepared = plan(state);
      const result = runWave(prepared);
      expect(runWave(prepared)).toEqual(result);
      expect(result).toMatchObject({
        lives: 5, misses: [], slimes: [], cleared: state.cleared + fortWaves[wave].values.length,
        phase: wave === plans.length - 1 ? "won" : "clear",
      });
      expect(advanceBattle(result)).toBe(result);
      state = command(result, "next");
      if (result.phase === "clear") {
        expect(state.gold).toBe(result.gold + 30);
        expect(state.towers.every(t => t.ready === 0)).toBe(true);
        expect(command(state, "next")).toBe(state);
      }
    }
    expect(state).toMatchObject({ phase: "won", gold: 115, cleared: 46 });
    expect(state.events).toContainEqual(expect.objectContaining({
      type: "pop", target: expect.objectContaining({ value: 105, hp: 0, boss: true }),
    }));
    expect(command(state, "new")).toEqual(initial);
  });

  it("charges once per tower and upgrade, with full refunds only during planning", () => {
    const start = createBattle();
    expect(pad(start, -1)).toBe(start);
    expect(pad(start, 2.5)).toBe(start);
    const built = pad(start, 1);
    expect(built).toMatchObject({ gold: 60, inspected: 1 });
    const tapped = pad(built, 1);
    expect(tapped).toMatchObject({ gold: 60, inspected: null, towers: built.towers });
    const upgraded = upgrade(tapped, 1);
    expect(upgraded.towers[1]).toMatchObject({ level: 2, factor: 3 });
    expect(upgraded.gold).toBe(10);
    expect(command(upgraded, "upgrade")).toBe(upgraded);
    expect(pad(upgraded, 2)).toMatchObject({ gold: 10, towers: upgraded.towers });
    const sold = command(upgraded, "sell");
    expect(sold).toMatchObject({ gold: 120, towers: start.towers });
    expect(command(sold, "sell")).toBe(sold);
    const empty = command(pad(sold, 0), "sell");
    expect(command(empty, "start")).toBe(empty);
    const running = command(upgraded, "start");
    expect(command(running, "start")).toBe(running);
    const liveSale = command(pad(running, 1), "sell");
    expect(liveSale).toMatchObject({ gold: 92, towers: start.towers });
    expect(command(liveSale, "sell")).toBe(liveSale);
  });

  it("freezes time while paused and steps half a second without resuming", () => {
    const running = command(createBattle(), "start");
    expect(command(running, "step")).toBe(running);
    const paused = command(running, "pause");
    expect(advanceBattle(paused)).toBe(paused);
    expect(command(paused, "pause")).toBe(paused);
    const stepped = command(paused, "step");
    expect(stepped).toMatchObject({ phase: "paused", tick: 10, spawned: 1 });
    expect(advanceBattle(stepped)).toBe(stepped);
    let uninterrupted = running;
    for (let i = 0; i < 10; i++) uninterrupted = advanceBattle(uninterrupted);
    expect(command(stepped, "resume")).toEqual(uninterrupted);
  });

  it("explains wrong factors, rewards a matching spell once and enforces its cooldown", () => {
    const first = advanceBattle(command(createBattle(), "start"));
    expect(first.slimes[0].value).toBe(4);
    expect(cast(first, 999)).toBe(first);
    const wrong = cast(first, 0);
    expect(wrong.message).toContain("4 isn’t a multiple of 3");
    expect(wrong).toMatchObject({ spellReady: 0, slimes: first.slimes, gold: first.gold });
    const matched = cast(choose(wrong, 2), 0);
    expect(matched).toMatchObject({
      slimes: [], cleared: 1, gold: first.gold + 5, spellReady: first.tick + spellTicks, message: "2 × 2 = 4",
    });
    expect(cast(matched, 0)).toBe(matched);
    // The third wave sends a second target one tick before the spell recharges.
    const third = command({ ...createBattle(), wave: 2 }, "start");
    const hit = cast(choose(advanceBattle(third), 7), 0);
    expect(hit.slimes[0]).toMatchObject({ value: 7, hp: 1 });
    let waiting = hit;
    for (let i = 1; i < spellTicks; i++) waiting = advanceBattle(waiting);
    expect(cast(waiting, 0)).toBe(waiting);
    expect(cast(advanceBattle(waiting), 0).cleared).toBe(1);
  });

  it("restores the last wave checkpoint after a loss and preserves help and retries", () => {
    const second = command(runWave(createBattle()), "next");
    expect(second).toMatchObject({ wave: 1, phase: "build", lives: 3, cleared: 4 });
    const lost = runWave(command(second, "hint"));
    expect(lost).toMatchObject({ phase: "lost", lives: 0, misses: [15, 25, 5] });
    expect(advanceBattle(lost)).toBe(lost);
    expect(command(lost, "next")).toBe(lost);
    const retry = command(lost, "retry");
    expect(retry).toEqual({ ...second, attempts: 1, hinted: true });
    expect(command(retry, "retry")).toBe(retry);
    const recovered = runWave(build(build(retry, 3, 1), 5, 4));
    expect(recovered).toMatchObject({ phase: "clear", lives: 3, attempts: 1, hinted: true });
    expect(command(recovered, "next")).toMatchObject({ wave: 2, attempts: 1, hinted: true });
  });
});

type Point = FortMap["sites"][number];
const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.z - a.z);

// Measure the nearest point on each road segment, including between samples.
function clearance(point: Point, { path }: FortMap) {
  return Math.min(...path.slice(1).map((b, i) => {
    const a = path[i], dx = b.x - a.x, dz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.z - a.z) * dz) / (dx * dx + dz * dz)));
    return distance(point, { x: a.x + dx * t, z: a.z + dz * t });
  }));
}

describe("Fort maps and custom waves", () => {
  it("retains the original route as the default", () => {
    expect(fortMaps[0]).toMatchObject({ sites: fortSites, path: fortPath, gateDistance });
    expect(createBattle()).toEqual(configure(createBattle(), 0));
    expect(fortPoint(8)).toEqual(fortPoint(8, fortMaps[0]));
    expect(new Set(fortMaps.map(map => map.id)).size).toBe(3);
    expect(new Set(fortMaps.map(map => map.gateDistance)).size).toBe(3);
  });

  it.each(fortMaps)("keeps the road, tower pads and mill clear on $name", map => {
    const mill = { x: -7.4, z: -3.61 };
    expect(fortPoint(0, map)).toEqual({ x: -9, z: 2 });
    expect(distance(map.path.at(-1)!, { x: 8, z: -2 })).toBeLessThan(.2);
    expect(distance(map.sites[0], map.path[0])).toBeLessThan(3.5);
    expect(map.path.every((point, i) => !i || point.distance > map.path[i - 1].distance)).toBe(true);
    expect([...map.sites, ...map.path].every(p => Math.abs(p.x) <= 9.2 && Math.abs(p.z) <= 4.2)).toBe(true);
    expect(clearance(mill, map)).toBeGreaterThan(1.7);
    for (const [i, site] of map.sites.entries()) {
      expect(clearance(site, map)).toBeGreaterThan(1.55);
      expect(distance(site, mill)).toBeGreaterThan(1.7);
      for (const next of map.sites.slice(i + 1)) expect(distance(site, next)).toBeGreaterThan(2.1);
    }
  });

  it("rejects invalid maps and numbers without disturbing a battle in progress", () => {
    const active = advanceBattle(command(createBattle(), "start"));
    for (const index of [-1, .5, fortMaps.length, NaN]) expect(configure(active, index)).toBe(active);
    for (const value of [0, 1, 11, 13, 97, 100, 105, -7, 4.5, NaN, Infinity]) {
      expect(validFortValue(value)).toBe(false);
      expect(configure(active, 1, [2, value, 7])).toBe(active);
    }
    for (const value of [2, 3, 5, 7, 49, 98, 99]) expect(validFortValue(value)).toBe(true);
    for (const values of [[], new Array<number>(3), Array(13).fill(2)]) expect(configure(active, 1, values)).toBe(active);
  });

  it("uses each selected route's gate and ends a custom game after one wave", () => {
    for (const [index, map] of fortMaps.entries()) {
      const battle = configure(createBattle(), index, [99]);
      const result = runWave(battle);
      expect(result).toMatchObject({ phase: "won", lives: 4, misses: [99], cleared: 0 });
      expect(result.tick).toBe(1 + Math.ceil(map.gateDistance * 20 / battle.waves[0].speed));
      expect(command(result, "next")).toBe(result);
    }
  });

  it("copies the wave, teaches the chosen factors and retains the setup across retries and restarts", () => {
    const values = [49, 15, 25, 7, 35, 5, 10, 2, 4, 20, 14, 21];
    const start = configure(advanceBattle(command(createBattle(), "start")), 1, values);
    expect(start.map).toBe(fortMaps[1]);
    expect(start).toMatchObject({ custom: true, phase: "build", wave: 0, tick: 0, lives: 5, gold: 120,
      waves: [{ name: "Your wave", values, hp: 2 }] });
    values[0] = 2;
    const first = advanceBattle(command(command(start, "hint"), "start"));
    expect(first.slimes[0]).toMatchObject({ value: 49, max: 2, boss: false });
    expect(command(first, "hint").message).toContain("7 × 7 = 49");
    const lost = runWave(command(start, "hint"));
    expect(lost.phase).toBe("lost");
    const retry = command(lost, "retry");
    expect(retry).toEqual({ ...start, attempts: 1, hinted: true });
    const won = runWave(build(build(retry, 7, 4), 5, 3));
    expect(won).toMatchObject({ phase: "won", lives: 5, cleared: 12, attempts: 1, hinted: true });
    expect(command(won, "new")).toEqual(start);
    expect(configure(won, 0)).toEqual(createBattle());
  });
});
