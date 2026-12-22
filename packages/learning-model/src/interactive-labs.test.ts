import { describe, it, expect } from "vitest";
import {
  actOnLab,
  createLab,
  labProgress,
  labUnassisted,
  labForLesson,
  stackRounds,
  type LabState,
  type LabAction,
} from "./interactive-labs";
function solveSearch(input = createLab("search")) {
  let state = input;
  for (let safety = 0; safety < 40 && !state.complete; safety++) {
    if (state.kind !== "search") throw new Error();
    if (state.roundSolved) {
      state = actOnLab(state, { type: "next" });
      continue;
    }
    const middle = Math.floor((state.low + state.high) / 2);
    state = actOnLab(state, { type: "inspect", index: middle });
    if (state.kind !== "search") throw new Error();
    const previous = state;
    state = actOnLab(state, {
      type:
        state.values[middle] === state.target
          ? "found"
          : state.values[middle] > state.target
            ? "left"
            : "right",
    });
    if (state.kind !== "search") throw new Error();
    expect(state.values.slice(state.low, state.high + 1)).toContain(
      state.target,
    );
    if (!state.roundSolved)
      expect(state.high - state.low).toBeLessThan(previous.high - previous.low);
  }
  expect(state.complete).toBe(true);
  return state;
}
const stackSolution: LabAction[] = [
  { type: "pop" },
  { type: "check" },
  { type: "next" },
  { type: "push", color: "Leaf" },
  { type: "push", color: "Ocean" },
  { type: "check" },
  { type: "next" },
  { type: "pop" },
  { type: "pop" },
  { type: "push", color: "Leaf" },
  { type: "check" },
];
const waterSolution: LabAction[] = [
  { type: "heat" },
  { type: "cool" },
  { type: "rain" },
  { type: "collect" },
];
function run(state: LabState, actions: LabAction[]) {
  return actions.reduce(actOnLab, state);
}
describe("interactive lab rules", () => {
  it("narrows all three searches while retaining the target", () => {
    const final = solveSearch();
    expect(labUnassisted(final)).toBe(true);
    expect(labProgress(final)).toEqual({ value: 3, total: 3 });
  });
  it("rejects early actions and unsafe halves without changing the window", () => {
    const initial = createLab("search");
    expect(actOnLab(initial, { type: "next" })).toBe(initial);
    expect(actOnLab(initial, { type: "right" })).toBe(initial);
    const badMiddle = actOnLab(initial, { type: "inspect", index: 0 });
    expect(badMiddle.mistakes).toBe(1);
    expect(badMiddle).toMatchObject({ low: 0, high: 6, inspected: null });
    const inspected = actOnLab(initial, { type: "inspect", index: 3 });
    expect(actOnLab(inspected, { type: "left" })).toMatchObject({
      low: 0,
      high: 6,
      mistakes: 1,
    });
    expect(actOnLab(inspected, { type: "found" })).toMatchObject({
      complete: false,
      mistakes: 1,
    });
  });
  it("uses legal top-only stack operations to solve three distinct targets", () => {
    const initial = createLab("stack");
    const saved = JSON.stringify(stackRounds);
    const buried = actOnLab(initial, { type: "pick-stack", index: 0 });
    expect(buried).toMatchObject({
      tiles: ["Coral", "Ocean", "Leaf"],
      mistakes: 1,
    });
    expect(actOnLab(initial, { type: "pick-stack", index: NaN })).toBe(initial);
    const final = run(initial, stackSolution);
    expect(labUnassisted(final)).toBe(true);
    expect(final).toMatchObject({ tiles: ["Coral", "Leaf"] });
    expect(JSON.stringify(stackRounds)).toBe(saved);
  });
  it("caps stack size, tolerates empty pops, and never accepts unknown colors", () => {
    let state = createLab("stack");
    for (let i = 0; i < 9; i++)
      state = actOnLab(state, { type: "push", color: "Ocean" });
    expect(state).toMatchObject({
      tiles: Array(3)
        .fill("")
        .map((_, i) => ["Coral", "Ocean", "Leaf"][i])
        .concat(["Ocean", "Ocean", "Ocean"]),
    });
    for (let i = 0; i < 8; i++) state = actOnLab(state, { type: "pop" });
    expect(state).toMatchObject({ tiles: [] });
    expect(actOnLab(state, { type: "push", color: "__proto__" })).toBe(state);
  });
  it("follows the water state sequence and keeps wrong actions recoverable", () => {
    const wrong = actOnLab(createLab("water"), { type: "rain" });
    expect(wrong).toMatchObject({ phase: 0, mistakes: 1 });
    const final = run(wrong, waterSolution);
    expect(final).toMatchObject({ phase: 4, complete: true });
    expect(labUnassisted(final)).toBe(false);
    expect(labProgress(final)).toEqual({ value: 4, total: 4 });
  });
  it("preserves assistance through reset and subsequent challenges", () => {
    const hinted = actOnLab(createLab("search"), { type: "hint" });
    const restarted = actOnLab(hinted, { type: "reset" });
    expect(labUnassisted(solveSearch(restarted))).toBe(false);
    const bad = actOnLab(createLab("stack"), { type: "check" });
    const final = run(actOnLab(bad, { type: "reset" }), stackSolution);
    expect(final.mistakes).toBe(1);
    expect(labUnassisted(final)).toBe(false);
  });
  it("freezes completed labs against repeated actions", () => {
    for (const state of [
      solveSearch(),
      run(createLab("stack"), stackSolution),
      run(createLab("water"), waterSolution),
    ])
      for (const action of [
        ...stackSolution,
        ...waterSolution,
        { type: "reset" } as const,
        { type: "hint" } as const,
      ])
        expect(actOnLab(state, action)).toBe(state);
  });
  it("only assigns labs to their authored prediction slot", () => {
    expect(labForLesson("binary-search-window", "choice")).toBe("search");
    expect(labForLesson("stack-undo", "choice")).toBe("stack");
    expect(labForLesson("water-cycle", "choice")).toBe("water");
    expect(labForLesson("water-cycle", "order")).toBeUndefined();
    expect(labForLesson("custom-water-cycle", "choice")).toBeUndefined();
  });
});
