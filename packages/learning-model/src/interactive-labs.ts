/** Authored mechanics are opt-in by lesson identity. Imported prose never selects a simulator. */
import { probabilityLabDetails } from "./probability-lab";

export type LabId = "search" | "stack" | "water" | "probability";
export type ClassicLabId = Exclude<LabId, "probability">;
export function labForLesson(
  lessonId: string | undefined,
  kind: string,
): LabId | undefined {
  if (kind !== "choice") return;
  if (lessonId === "binary-search-window") return "search";
  if (lessonId === "stack-undo") return "stack";
  if (lessonId === "water-cycle") return "water";
  if (lessonId === "probability-chance-and-counts") return "probability";
}
export const labDetails = {
  search: {
    title: "Search expedition",
    instruction:
      "Find each target. Inspect the middle candidate, then keep only the half that can contain the target.",
    hint: "Compare the middle value with the target. A smaller middle means keep the right half; a larger middle means keep the left half.",
    takeaway:
      "Each comparison removes an impossible half. The target stays inside your sorted search window.",
  },
  stack: {
    title: "Undo workshop",
    instruction:
      "Make your stack match the target, from bottom to top. You can add a tile or remove only the top tile. Check it when you’re ready.",
    hint: "Work from the bottom up. Pop the tiles above the first mismatch, then push the required tiles in order.",
    takeaway:
      "To reach an earlier action, you must undo the actions above it. A stack is last in, first out.",
  },
  water: {
    title: "A drop’s journey",
    instruction:
      "Guide water from the pond to the air, into a cloud, and back to the pond. Choose the process that makes the next change possible.",
    hint: "Warm liquid water, cool the vapor, let cloud droplets grow and fall, then collect the runoff.",
    takeaway:
      "Energy drives evaporation. Cooling enables condensation. Water changes state and location throughout its journey.",
  },
  probability: probabilityLabDetails,
} as const;
type Common = {
  moves: number;
  mistakes: number;
  hinted: boolean;
  feedback: string;
  complete: boolean;
  round: number;
  roundSolved: boolean;
};
export type SearchLab = Common & {
  kind: "search";
  values: number[];
  low: number;
  high: number;
  inspected: number | null;
  target: number;
};
export type StackLab = Common & { kind: "stack"; tiles: string[] };
export type WaterLab = Common & { kind: "water"; phase: number };
export type LabState = SearchLab | StackLab | WaterLab;
export type LabAction =
  | { type: "inspect"; index: number }
  | {
      type:
        | "left"
        | "right"
        | "found"
        | "pop"
        | "check"
        | "heat"
        | "cool"
        | "rain"
        | "collect"
        | "next"
        | "hint"
        | "reset";
    }
  | { type: "push"; color: string }
  | { type: "pick-stack"; index: number };
const targets = [34, 89, 8];
export const stackRounds = [
  { initial: ["Coral", "Ocean", "Leaf"], target: ["Coral", "Ocean"] },
  { initial: ["Coral"], target: ["Coral", "Leaf", "Ocean"] },
  { initial: ["Coral", "Ocean", "Leaf"], target: ["Coral", "Leaf"] },
];
export const tileColors: Record<string, string> = {
  Coral: "#c76a4d",
  Ocean: "#287c77",
  Leaf: "#7f9060",
};
export const waterPhases = [
  "Liquid in the pond",
  "Water vapor in the air",
  "Droplets in a cloud",
  "Rain falling to the ground",
  "Water collected in the pond",
];
const waterSteps = ["heat", "cool", "rain", "collect"];
const waterFeedback = [
  "Warming the pond gives some liquid water enough energy to evaporate into vapor.",
  "Cooling water vapor lets it condense into tiny liquid droplets. These droplets form a cloud.",
  "Cloud droplets grow and fall as rain. Precipitation moves water back toward the surface.",
  "Runoff collects in the pond. This drop has completed one possible route through the water cycle.",
];
export function createLab(kind: ClassicLabId): LabState {
  const base: Common = {
    moves: 0,
    mistakes: 0,
    hinted: false,
    feedback: labDetails[kind].instruction,
    complete: false,
    round: 0,
    roundSolved: false,
  };
  if (kind === "search")
    return {
      ...base,
      kind,
      values: [3, 8, 13, 21, 34, 55, 89],
      low: 0,
      high: 6,
      inspected: null,
      target: targets[0],
    };
  if (kind === "stack")
    return { ...base, kind, tiles: [...stackRounds[0].initial] };
  return { ...base, kind, phase: 0 };
}
export function labUnassisted(state: LabState) {
  return state.complete && !state.hinted && state.mistakes === 0;
}
export function labProgress(state: LabState) {
  return state.kind === "water"
    ? { value: state.phase, total: 4 }
    : {
        value: state.complete ? 3 : state.round + Number(state.roundSolved),
        total: 3,
      };
}
function mistake<T extends LabState>(s: T, feedback: string): T {
  return { ...s, mistakes: s.mistakes + 1, moves: s.moves + 1, feedback };
}
function solved<T extends LabState>(s: T, feedback: string): T {
  return {
    ...s,
    roundSolved: true,
    complete: s.round === 2,
    feedback,
    moves: s.moves + 1,
  };
}
export function actOnLab(state: LabState, action: LabAction): LabState {
  if (state.complete) return state;
  if (action.type === "hint")
    return { ...state, hinted: true, feedback: labDetails[state.kind].hint };
  if (action.type === "reset") {
    const reset = createLab(state.kind);
    // Reset is a practice convenience, never a way to erase assistance or mistakes.
    if (reset.kind === "search" && state.kind === "search")
      return {
        ...reset,
        round: state.round,
        target: targets[state.round],
        mistakes: state.mistakes,
        hinted: state.hinted,
        moves: state.moves,
      };
    if (reset.kind === "stack" && state.kind === "stack")
      return {
        ...reset,
        round: state.round,
        tiles: [...stackRounds[state.round].initial],
        mistakes: state.mistakes,
        hinted: state.hinted,
        moves: state.moves,
      };
    return {
      ...reset,
      mistakes: state.mistakes,
      hinted: state.hinted,
      moves: state.moves,
    };
  }
  if (action.type === "next" && state.roundSolved && state.round < 2) {
    if (state.kind === "search")
      return {
        ...state,
        round: state.round + 1,
        target: targets[state.round + 1],
        low: 0,
        high: state.values.length - 1,
        inspected: null,
        roundSolved: false,
        feedback:
          "New target, same rule. Start by inspecting the middle of the full window.",
      };
    if (state.kind === "stack")
      return {
        ...state,
        round: state.round + 1,
        tiles: [...stackRounds[state.round + 1].initial],
        roundSolved: false,
        feedback:
          "New target stack. Plan which tiles to pop and which to push.",
      };
  }
  if (state.roundSolved) return state;
  if (state.kind === "search") {
    const middle = Math.floor((state.low + state.high) / 2);
    if (action.type === "inspect") {
      if (
        !Number.isInteger(action.index) ||
        action.index < state.low ||
        action.index > state.high
      )
        return state;
      if (action.index !== middle)
        return mistake(
          state,
          "That is not the middle of this window. Count the remaining candidates and choose their middle (the left middle if there are two).",
        );
      return {
        ...state,
        inspected: middle,
        moves: state.moves + 1,
        feedback: `Middle: ${state.values[middle]}. Target: ${state.target}. Which part of the window can still contain it?`,
      };
    }
    if (state.inspected !== middle) return state;
    if (action.type === "found")
      return state.values[middle] === state.target
        ? solved(
            state,
            `Found ${state.target}. You kept the target inside every remaining window.`,
          )
        : mistake(
            state,
            `${state.values[middle]} is not ${state.target}. Compare the values before declaring a match.`,
          );
    if (action.type === "left")
      return state.target < state.values[middle]
        ? {
            ...state,
            high: middle - 1,
            inspected: null,
            moves: state.moves + 1,
            feedback:
              "The middle and everything larger are too large. Inspect the middle of the smaller window.",
          }
        : mistake(
            state,
            "Keeping that half would discard the target. Sorted order tells you which values are too small or too large.",
          );
    if (action.type === "right")
      return state.target > state.values[middle]
        ? {
            ...state,
            low: middle + 1,
            inspected: null,
            moves: state.moves + 1,
            feedback:
              "The middle and everything smaller are too small. Inspect the middle of the smaller window.",
          }
        : mistake(
            state,
            "Keeping that half would discard the target. Compare the middle with the target again.",
          );
  }
  if (state.kind === "stack") {
    if (action.type === "push" && Object.hasOwn(tileColors, action.color))
      return state.tiles.length < 6
        ? {
            ...state,
            tiles: [...state.tiles, action.color],
            moves: state.moves + 1,
            feedback: `${action.color} pushed onto the top.`,
          }
        : {
            ...state,
            feedback:
              "The workbench holds six tiles. Pop a tile before adding another.",
          };
    if (action.type === "pick-stack") {
      if (
        !Number.isInteger(action.index) ||
        action.index < 0 ||
        action.index >= state.tiles.length
      )
        return state;
      if (action.index !== state.tiles.length - 1)
        return mistake(
          state,
          "Only the top tile can be removed. Pop the tiles above this one first.",
        );
      return actOnLab(state, { type: "pop" });
    }
    if (action.type === "pop")
      return state.tiles.length
        ? {
            ...state,
            tiles: state.tiles.slice(0, -1),
            moves: state.moves + 1,
            feedback: `${state.tiles[state.tiles.length - 1]} was last in, so it comes out first.`,
          }
        : {
            ...state,
            feedback: "The stack is empty. There is nothing to pop.",
          };
    if (action.type === "check") {
      const target = stackRounds[state.round].target;
      return target.length === state.tiles.length &&
        target.every((t, i) => t === state.tiles[i])
        ? solved(
            state,
            "Stack matched, from bottom to top. You used only legal stack operations.",
          )
        : mistake(
            state,
            "Not quite. Compare your stack with the target from bottom to top, then adjust it.",
          );
    }
  }
  if (state.kind === "water" && waterSteps.includes(action.type)) {
    if (action.type !== waterSteps[state.phase])
      return mistake(
        state,
        [
          "Start with liquid water: which process moves it into the air?",
          "This water is vapor. It needs to cool before it becomes cloud droplets.",
          "Cloud droplets are already liquid. Let them grow and fall to move water toward the ground.",
          "This water is falling rain. Collecting runoff brings it back to the pond.",
        ][state.phase],
      );
    return {
      ...state,
      phase: state.phase + 1,
      complete: state.phase === 3,
      moves: state.moves + 1,
      feedback: waterFeedback[state.phase],
    };
  }
  return state;
}
export type LabControl = {
  label: string;
  action: LabAction;
  disabled?: boolean;
};
export function labControls(s: LabState): LabControl[] {
  if (s.complete) return [];
  if (s.roundSolved)
    return [{ label: "Next challenge", action: { type: "next" } }];
  if (s.kind === "search")
    return [
      {
        label: "Keep smaller values",
        action: { type: "left" },
        disabled: s.inspected === null,
      },
      {
        label: "Found the target",
        action: { type: "found" },
        disabled: s.inspected === null,
      },
      {
        label: "Keep larger values",
        action: { type: "right" },
        disabled: s.inspected === null,
      },
    ];
  if (s.kind === "stack")
    return [
      ...Object.keys(tileColors).map((color) => ({
        label: `Push ${color}`,
        action: { type: "push", color } as LabAction,
        disabled: s.tiles.length >= 6,
      })),
      {
        label: "Pop top tile",
        action: { type: "pop" },
        disabled: !s.tiles.length,
      },
      { label: "Check my stack", action: { type: "check" } },
    ];
  return [
    { label: "Warm the pond", action: { type: "heat" } },
    { label: "Cool the vapor", action: { type: "cool" } },
    { label: "Let rain fall", action: { type: "rain" } },
    { label: "Collect runoff", action: { type: "collect" } },
  ];
}
