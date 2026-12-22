/**
 * A small, deterministic probability lab.
 *
 * The reducer deliberately keeps the bag counts and prediction separate from
 * any renderer. Web and native controls therefore evaluate the same actions,
 * including the evidence used for independent practice.
 */
export type ProbabilityColor = "teal" | "coral";
export type ProbabilityRoundIndex = 0 | 1 | 2;
export type ProbabilityPrediction = "1/2" | "3/4" | "2/3" | "1/3";

export const PROBABILITY_MAX_COUNT = 8;

export const probabilityLabDetails = {
  title: "Build the odds",
  instruction:
    "Build a bag of equally likely counters, then use the number of teal counters over the total to find P(teal).",
  hint:
    "Probability is favorable outcomes over all equally likely outcomes. Multiply across the fraction instead of rounding a decimal.",
  takeaway:
    "For equally likely counters, P(teal) is teal count divided by total count. Different bag compositions can simplify to the same probability.",
} as const;

export const probabilityRounds = [
  {
    kind: "build",
    instruction: "Build a nonempty bag with P(teal) = 1/2.",
    targetNumerator: 1,
    targetDenominator: 2,
    targetLabel: "1/2",
    solution:
      "Use equal counts, such as 1 teal and 1 coral. A 2 teal + 2 coral bag also gives 1/2.",
  },
  {
    kind: "build",
    instruction: "Build a bag with P(teal) = 3/4.",
    targetNumerator: 3,
    targetDenominator: 4,
    targetLabel: "3/4",
    solution:
      "Use a 3:1 mix, such as 3 teal and 1 coral. Doubling it to 6 teal + 2 coral gives the same probability.",
  },
  {
    kind: "predict",
    instruction:
      "A bag starts with 3 teal and 1 coral. Remove 1 teal. Predict the new P(teal).",
    targetNumerator: 2,
    targetDenominator: 3,
    targetLabel: "2/3",
    solution:
      "Removing one teal leaves 2 teal counters among 3 total counters, so P(teal) = 2/3.",
  },
] as const;

export const probabilityPredictionOptions: readonly {
  value: ProbabilityPrediction;
  label: string;
}[] = [
  { value: "1/2", label: "1/2 · one half" },
  { value: "3/4", label: "3/4 · three quarters" },
  { value: "2/3", label: "2/3 · two thirds" },
  { value: "1/3", label: "1/3 · one third" },
];

export type ProbabilityLabState = {
  kind: "probability";
  round: ProbabilityRoundIndex;
  teal: number;
  coral: number;
  prediction: ProbabilityPrediction | null;
  moves: number;
  mistakes: number;
  hinted: boolean;
  hintVisible: boolean;
  revealed: boolean;
  solutionVisible: boolean;
  feedback: string;
  roundSolved: boolean;
  complete: boolean;
};

export type ProbabilityLabAction =
  | { type: "adjust"; color: ProbabilityColor; delta: -1 | 1 }
  | { type: "choose"; prediction: ProbabilityPrediction }
  | { type: "check" | "hint" | "reveal" | "reset" | "next" };

export function createProbabilityLab(): ProbabilityLabState {
  return {
    kind: "probability",
    round: 0,
    teal: 0,
    coral: 0,
    prediction: null,
    moves: 0,
    mistakes: 0,
    hinted: false,
    hintVisible: false,
    revealed: false,
    solutionVisible: false,
    feedback: "Use the + and − controls to build the bag, then check the fraction.",
    roundSolved: false,
    complete: false,
  };
}

export function probabilityLabUnassisted(state: ProbabilityLabState) {
  return state.complete && !state.hinted && !state.revealed && state.mistakes === 0;
}

export function probabilityLabProgress(state: ProbabilityLabState) {
  return {
    value: state.complete ? 3 : state.round + Number(state.roundSolved),
    total: 3,
  };
}

export function probabilityTotal(state: ProbabilityLabState) {
  return state.teal + state.coral;
}

export function probabilitySolution(state: ProbabilityLabState) {
  return probabilityRounds[state.round].solution;
}

/** Exact ratio comparison using cross multiplication; no decimal rounding. */
export function probabilityMatchesTarget(
  teal: number,
  coral: number,
  numerator: number,
  denominator: number,
) {
  const total = teal + coral;
  return total > 0 && teal * denominator === total * numerator;
}

function roundCounts(round: ProbabilityRoundIndex) {
  return round === 2 ? { teal: 2, coral: 1 } : { teal: 0, coral: 0 };
}

function roundFeedback(round: ProbabilityRoundIndex) {
  return round === 2
    ? "Compare the teal counters with all counters, choose a fraction, then check it."
    : "Use the + and − controls to build the bag, then check the fraction.";
}

function mistake(state: ProbabilityLabState, feedback: string) {
  return {
    ...state,
    mistakes: state.mistakes + 1,
    moves: state.moves + 1,
    hintVisible: false,
    solutionVisible: false,
    feedback,
  };
}

function solveRound(state: ProbabilityLabState, feedback: string) {
  return {
    ...state,
    roundSolved: true,
    complete: state.round === 2,
    moves: state.moves + 1,
    hintVisible: false,
    solutionVisible: false,
    feedback,
  };
}

function selectedPrediction(action: ProbabilityLabAction) {
  if (action.type === "choose") return action.prediction;
  return null;
}

function adjustedCount(
  state: ProbabilityLabState,
  color: ProbabilityColor,
  delta: -1 | 1,
) {
  const count = state[color] + delta;
  if (count < 0 || count > PROBABILITY_MAX_COUNT) return state;
  return {
    ...state,
    [color]: count,
    moves: state.moves + 1,
    hintVisible: false,
    solutionVisible: false,
    feedback: `${color === "teal" ? "Teal" : "Coral"} counters: ${count}. Check the fraction when your bag is ready.`,
  };
}

export function actOnProbabilityLab(
  state: ProbabilityLabState,
  action: ProbabilityLabAction,
): ProbabilityLabState {
  if (state.complete) return state;

  if (action.type === "hint")
    return {
      ...state,
      hinted: true,
      hintVisible: true,
      solutionVisible: false,
      feedback: probabilityLabDetails.hint,
    };

  if (action.type === "reveal")
    return {
      ...state,
      hinted: true,
      hintVisible: false,
      revealed: true,
      solutionVisible: true,
      feedback: `Solution: ${probabilitySolution(state)}`,
    };

  if (action.type === "reset") {
    const counts = roundCounts(state.round);
    return {
      ...createProbabilityLab(),
      round: state.round,
      teal: counts.teal,
      coral: counts.coral,
      mistakes: state.mistakes,
      hinted: state.hinted,
      hintVisible: false,
      revealed: state.revealed,
      solutionVisible: false,
      moves: state.moves,
      feedback: roundFeedback(state.round),
    };
  }

  if (action.type === "next" && state.roundSolved && state.round < 2) {
    const round = (state.round + 1) as ProbabilityRoundIndex;
    const counts = roundCounts(round);
    return {
      ...state,
      round,
      teal: counts.teal,
      coral: counts.coral,
      prediction: null,
      roundSolved: false,
      hintVisible: false,
      solutionVisible: false,
      feedback: roundFeedback(round),
    };
  }

  if (state.roundSolved) return state;

  if (state.round < 2) {
    let color: ProbabilityColor | null = null;
    let delta: -1 | 1 | null = null;
    if (action.type === "adjust") {
      color = action.color;
      delta = action.delta;
    }
    if (color && delta) return adjustedCount(state, color, delta);

    if (action.type === "check") {
      const round = probabilityRounds[state.round];
      const total = probabilityTotal(state);
      if (total === 0)
        return mistake(
          state,
          "An empty bag has no possible draw, so its probability is undefined. Add at least one counter first.",
        );
      if (probabilityMatchesTarget(state.teal, state.coral, round.targetNumerator, round.targetDenominator))
        return solveRound(
          state,
          `Correct: ${state.teal} teal out of ${total} counters simplifies to ${round.targetLabel}.`,
        );
      return mistake(
        state,
        `Not yet. Your bag has ${state.teal} teal out of ${total}. For ${round.targetLabel}, compare ${state.teal} × ${round.targetDenominator} with ${total} × ${round.targetNumerator}.`,
      );
    }
    return state;
  }

  const prediction = selectedPrediction(action);
  if (prediction) {
    if (!["1/2", "3/4", "2/3", "1/3"].includes(prediction)) return state;
    return {
      ...state,
      prediction,
      moves: state.moves + 1,
      hintVisible: false,
      solutionVisible: false,
      feedback: `Prediction selected: ${prediction}. Check it against the 2 teal counters and 3 total counters.`,
    };
  }
  if (action.type === "check") {
    if (!state.prediction)
      return {
        ...state,
        hintVisible: false,
        solutionVisible: false,
        feedback: "Choose a fraction before checking your prediction.",
      };
    if (state.prediction === "2/3")
      return solveRound(
        state,
        "Correct: after removing one teal, 2 teal counters remain out of 3 total counters, so P(teal) = 2/3.",
      );
    return mistake(
      state,
      `Not quite. Removing one teal leaves 2 teal counters and 3 total counters, so P(teal) = 2/3, not ${state.prediction}.`,
    );
  }
  return state;
}
