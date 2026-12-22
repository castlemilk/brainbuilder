import { describe, expect, it } from "vitest";
import {
  actOnProbabilityLab,
  createProbabilityLab,
  probabilityLabProgress,
  probabilityLabUnassisted,
  probabilityMatchesTarget,
  probabilityTotal,
  type ProbabilityColor,
} from "./probability-lab";

function adjust(
  state: ReturnType<typeof createProbabilityLab>,
  color: ProbabilityColor,
  count = 1,
) {
  for (let i = 0; i < count; i++)
    state = actOnProbabilityLab(state, { type: "adjust", color, delta: 1 });
  return state;
}

function solveProbability() {
  let state = createProbabilityLab();
  state = adjust(state, "teal");
  state = adjust(state, "coral");
  state = actOnProbabilityLab(state, { type: "check" });
  state = actOnProbabilityLab(state, { type: "next" });
  state = adjust(state, "teal", 3);
  state = adjust(state, "coral");
  state = actOnProbabilityLab(state, { type: "check" });
  state = actOnProbabilityLab(state, { type: "next" });
  state = actOnProbabilityLab(state, { type: "choose", prediction: "2/3" });
  return actOnProbabilityLab(state, { type: "check" });
}

describe("Build the odds lab rules", () => {
  it("requires a nonempty bag and checks ratios by cross multiplication", () => {
    const empty = createProbabilityLab();
    const rejected = actOnProbabilityLab(empty, { type: "check" });
    expect(rejected).toMatchObject({ teal: 0, coral: 0, mistakes: 1 });
    expect(rejected.feedback).toMatch(/empty bag/i);
    expect(probabilityMatchesTarget(2, 2, 1, 2)).toBe(true);
    expect(probabilityMatchesTarget(6, 2, 3, 4)).toBe(true);
    expect(probabilityMatchesTarget(1, 2, 1, 2)).toBe(false);
    expect(probabilityMatchesTarget(0, 0, 1, 2)).toBe(false);
  });

  it("accepts equivalent compositions for the first two build rounds", () => {
    let state = createProbabilityLab();
    state = adjust(state, "teal", 2);
    state = adjust(state, "coral", 2);
    state = actOnProbabilityLab(state, { type: "check" });
    expect(state.roundSolved).toBe(true);
    state = actOnProbabilityLab(state, { type: "next" });
    state = adjust(state, "teal", 6);
    state = adjust(state, "coral", 2);
    expect(probabilityTotal(state)).toBe(8);
    expect(actOnProbabilityLab(state, { type: "check" })).toMatchObject({
      roundSolved: true,
      mistakes: 0,
    });
  });

  it("explains incorrect predictions and recovers without corrupting the round", () => {
    let state = createProbabilityLab();
    state = adjust(state, "teal");
    state = adjust(state, "coral");
    state = actOnProbabilityLab(state, { type: "check" });
    state = actOnProbabilityLab(state, { type: "next" });
    state = adjust(state, "teal", 3);
    state = adjust(state, "coral");
    state = actOnProbabilityLab(state, { type: "check" });
    state = actOnProbabilityLab(state, { type: "next" });
    state = actOnProbabilityLab(state, { type: "choose", prediction: "1/2" });
    const wrong = actOnProbabilityLab(state, { type: "check" });
    expect(wrong).toMatchObject({
      round: 2,
      roundSolved: false,
      mistakes: 1,
      prediction: "1/2",
    });
    expect(wrong.feedback).toContain("2/3");
  });

  it("solves all three rounds and records independent completion exactly", () => {
    const final = solveProbability();
    expect(final).toMatchObject({
      round: 2,
      teal: 2,
      coral: 1,
      prediction: "2/3",
      complete: true,
    });
    expect(probabilityLabProgress(final)).toEqual({ value: 3, total: 3 });
    expect(probabilityLabUnassisted(final)).toBe(true);
    expect(actOnProbabilityLab(final, { type: "reset" })).toBe(final);
  });

  it("keeps hints, reveals, mistakes, and reset evidence", () => {
    let state = createProbabilityLab();
    state = actOnProbabilityLab(state, { type: "hint" });
    expect(state.hintVisible).toBe(true);
    state = actOnProbabilityLab(state, { type: "reveal" });
    expect(state.solutionVisible).toBe(true);
    state = actOnProbabilityLab(state, {
      type: "adjust",
      color: "teal",
      delta: 1,
    });
    expect(state.solutionVisible).toBe(false);
    expect(state.revealed).toBe(true);
    state = actOnProbabilityLab(state, { type: "check" });
    const reset = actOnProbabilityLab(state, { type: "reset" });
    expect(reset).toMatchObject({
      round: 0,
      teal: 0,
      coral: 0,
      hinted: true,
      revealed: true,
      solutionVisible: false,
      mistakes: 1,
      complete: false,
    });
    expect(probabilityLabUnassisted(reset)).toBe(false);
  });

  it("bounds counters at zero and eight", () => {
    let state = createProbabilityLab();
    expect(
      actOnProbabilityLab(state, {
        type: "adjust",
        color: "teal",
        delta: -1,
      }),
    ).toBe(state);
    state = adjust(state, "teal", 10);
    expect(state.teal).toBe(8);
    expect(
      actOnProbabilityLab(state, { type: "adjust", color: "teal", delta: 1 }),
    ).toBe(state);
  });
});
