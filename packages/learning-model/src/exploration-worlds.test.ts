import { describe, expect, it } from "vitest";
import {
  actOnWorld,
  createWorld,
  explorationWorlds,
  getWorldDefinition,
  worldConnections,
  worldUnassisted,
  worldView,
  type WorldAction,
  type WorldState,
} from "./exploration-worlds";

function run(state: WorldState, actions: WorldAction[]) {
  return actions.reduce(actOnWorld, state);
}

const watershedSurface: WorldAction[] = [
  { type: "perform", actionId: "evaporate" },
  { type: "perform", actionId: "condense" },
  { type: "perform", actionId: "precipitate" },
  { type: "perform", actionId: "runoff" },
];

const watershedStorage: WorldAction[] = [
  { type: "perform", actionId: "precipitate" },
  { type: "perform", actionId: "infiltrate" },
  { type: "perform", actionId: "store" },
];

function solveWatershed(state = createWorld("watershed")) {
  let current = run(state, watershedSurface);
  expect(current.mission).toBe(0);
  expect(worldView(current).missionComplete).toBe(true);
  current = actOnWorld(current, { type: "next" });
  return run(current, watershedStorage);
}

function solveNetworkMissionOne(state = createWorld("network")) {
  return run(state, [
    { type: "perform", actionId: "travel-wetland" },
    { type: "perform", actionId: "travel-ridge" },
    { type: "perform", actionId: "travel-observatory" },
  ]);
}

describe("exploration world model", () => {
  it("publishes two authored worlds with bounded spatial coordinates", () => {
    expect(explorationWorlds.map((world) => world.id)).toEqual([
      "watershed",
      "network",
    ]);
    for (const world of explorationWorlds) {
      expect(world.stations.length).toBeGreaterThanOrEqual(6);
      for (const station of world.stations) {
        expect(station.position[0]).toBeGreaterThanOrEqual(-5);
        expect(station.position[0]).toBeLessThanOrEqual(5);
        expect(station.position[1]).toBeGreaterThanOrEqual(0);
        expect(station.position[1]).toBeLessThanOrEqual(3);
        expect(station.position[2]).toBeGreaterThanOrEqual(-5);
        expect(station.position[2]).toBeLessThanOrEqual(5);
      }
    }
    expect(getWorldDefinition("watershed")?.stations.map((station) => station.id)).toEqual([
      "pond",
      "air",
      "cloud",
      "hillside",
      "soil",
      "aquifer",
    ]);
    expect(getWorldDefinition("not-a-world")).toBeUndefined();
  });

  it("treats station selection as exploration, separate from water progress", () => {
    const initial = createWorld("watershed");
    const selected = actOnWorld(initial, { type: "select", stationId: "cloud" });
    expect(selected).toMatchObject({ selected: "cloud", waterStage: 0, moves: 0, mistakes: 0 });
    expect(actOnWorld(selected, { type: "select", stationId: "unknown" })).toBe(selected);
    const wrongProcess = actOnWorld(selected, { type: "perform", actionId: "condense" });
    expect(wrongProcess).toMatchObject({ waterStage: 0, mistakes: 1, selected: "cloud" });
    expect(wrongProcess.feedback).toContain("Pond is ready for a different process");
  });

  it("teaches both a surface route and an infiltration/storage branch", () => {
    const final = solveWatershed();
    expect(final).toMatchObject({
      mission: 1,
      route: ["cloud", "hillside", "soil", "aquifer"],
      waterStage: 3,
      complete: true,
      mistakes: 0,
      helped: false,
    });
    expect(worldUnassisted(final)).toBe(true);
    expect(worldView(final)).toMatchObject({ progress: 3, total: 3, missionComplete: true });
  });

  it("explains a valid alternate water branch without treating it as the mission answer", () => {
    let state = run(createWorld("watershed"), watershedSurface);
    state = actOnWorld(state, { type: "next" });
    state = run(state, [
      { type: "perform", actionId: "precipitate" },
      { type: "perform", actionId: "runoff" },
    ]);
    expect(state).toMatchObject({ waterStage: 1, mistakes: 1 });
    expect(state.feedback).toContain("valid watershed pathway");
    expect(state.feedback).toContain("infiltration into storage");
    const reset = actOnWorld(state, { type: "reset" });
    expect(reset).toMatchObject({ waterStage: 0, mistakes: 1, helped: false });
  });

  it("keeps hints and mistakes through reset and mission progression", () => {
    let state = actOnWorld(createWorld("watershed"), { type: "hint" });
    state = actOnWorld(state, { type: "perform", actionId: "condense" });
    expect(state).toMatchObject({ waterStage: 0, helped: true, mistakes: 1 });
    state = actOnWorld(state, { type: "reset" });
    expect(state).toMatchObject({ waterStage: 0, helped: true, mistakes: 1 });
    state = run(state, watershedSurface);
    state = actOnWorld(state, { type: "next" });
    expect(state).toMatchObject({ mission: 1, helped: true, mistakes: 1 });
    expect(worldView(state).actions.find((action) => action.id === "hint")).toEqual({
      id: "hint",
      label: "Show the hint again",
    });
  });

  it("freezes solved mission actions while allowing useful selection", () => {
    const firstMission = run(createWorld("watershed"), watershedSurface);
    expect(actOnWorld(firstMission, { type: "reset" })).toBe(firstMission);
    expect(actOnWorld(firstMission, { type: "perform", actionId: "evaporate" })).toBe(firstMission);
    const selected = actOnWorld(firstMission, { type: "select", stationId: "soil" });
    expect(selected).toMatchObject({ selected: "soil", waterStage: 4 });
    const final = solveWatershed();
    expect(actOnWorld(final, { type: "next" })).toBe(final);
    expect(actOnWorld(final, { type: "reset" })).toBe(final);
  });

  it("requires legal bridge movement and exact least cost on the network", () => {
    const initial = createWorld("network");
    const invalid = actOnWorld(initial, { type: "perform", actionId: "travel-observatory" });
    expect(invalid).toMatchObject({ route: ["harbor"], moves: 1, mistakes: 1 });
    const suboptimal = run(initial, [
      { type: "perform", actionId: "travel-market" },
      { type: "perform", actionId: "travel-observatory" },
    ]);
    expect(suboptimal).toMatchObject({
      route: ["harbor", "market", "observatory"],
      complete: false,
      mistakes: 1,
    });
    expect(suboptimal.feedback).toContain("costs 10");
    expect(suboptimal.feedback).toContain("least-cost open route is 7");
    const undone = actOnWorld(suboptimal, { type: "perform", actionId: "undo-route" });
    expect(undone.route).toEqual(["harbor", "market"]);
    const solved = solveNetworkMissionOne();
    expect(solved).toMatchObject({
      route: ["harbor", "wetland", "ridge", "observatory"],
      waterStage: 3,
      complete: false,
      mistakes: 0,
    });
    expect(worldView(solved).missionComplete).toBe(true);
    expect(worldView(solved).readout).toContain("Bridges travelled: 3");
  });

  it("does not treat a legal cycle as network mission progress", () => {
    const cycled = run(createWorld("network"), [
      { type: "perform", actionId: "travel-market" },
      { type: "perform", actionId: "travel-harbor" },
      { type: "perform", actionId: "travel-market" },
    ]);
    expect(cycled.route).toEqual(["harbor", "market", "harbor", "market"]);
    expect(worldView(cycled)).toMatchObject({
      progress: 0,
      total: 1,
      missionComplete: false,
    });
    expect(worldView(cycled).readout).toContain("Bridges travelled: 3");
  });

  it("marks a closed bridge and recomputes the second network mission", () => {
    let state = solveNetworkMissionOne();
    state = actOnWorld(state, { type: "next" });
    const closed = worldConnections(state).find(
      (edge) => edge.from === "ridge" && edge.to === "observatory",
    );
    expect(closed).toMatchObject({ cost: 2, blocked: true });
    const illegal = actOnWorld(state, { type: "perform", actionId: "travel-ridge" });
    expect(illegal).toMatchObject({ route: ["harbor"], mistakes: 1 });
    const final = run(state, [
      { type: "perform", actionId: "travel-pine-pass" },
      { type: "perform", actionId: "travel-observatory" },
    ]);
    expect(final).toMatchObject({
      route: ["harbor", "pine-pass", "observatory"],
      waterStage: 2,
      complete: true,
    });
    expect(worldUnassisted(final)).toBe(true);
  });
});
