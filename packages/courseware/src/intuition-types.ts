/** Original, bounded decision boards. They teach a mechanism; they are not code-runner results. */
export type IntuitionPuzzle = {
  id: string;
  title: string;
  level: "guided" | "apply" | "transfer";
  prompt: string;
  hint: string;
  success: string;
  misconception: string;
  board: {
    caption: string;
    tiles: { id: string; label: string; detail?: string; amount?: number }[];
    edges?: { from: string; to: string; label?: string }[];
  };
  selection: "single" | "multiple";
  answer: string[];
  explanation: string;
  metrics?: { label: string; target: number; targetLabel?: string };
};

export type IntuitionTopic = {
  id: string;
  revision: number;
  title: string;
  lessonIds: string[];
  dpLessonIds?: string[];
  eli5: string;
  bridge: string;
  analogyLimit: string;
  objective: string;
  takeaway: string;
  sourceIds: string[];
  puzzles: IntuitionPuzzle[];
};

export type IntuitionState = {
  version: 1;
  topicId: string;
  revision: number;
  currentPuzzle: number;
  selected: string[];
  /** Historical completion survives replay; roundSolved describes the active board. */
  solved: boolean[];
  roundSolved: boolean;
  attempts: number[];
  incorrectAttempts: number[];
  firstAttemptCorrect: (boolean | null)[];
  hintsUsed: boolean[];
  revealed: boolean[];
  feedback: string;
};

export type IntuitionAction =
  | { type: "toggle"; id: string }
  | { type: "select-puzzle"; index: number }
  | { type: "check" | "hint" | "reveal" | "reset" | "next" };
