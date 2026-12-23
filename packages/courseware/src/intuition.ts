import { intuitionTopics as reviewed } from "./intuition-content";
import { plainIntuition } from "./intuition-plain";
import type { IntuitionAction, IntuitionPuzzle, IntuitionState, IntuitionTopic } from "./intuition-types";

/** The reviewed boards, in everyday words. */
export const intuitionTopics = reviewed.map(plainIntuition);
export { intuitionSources } from "./intuition-sources";
export type { IntuitionAction, IntuitionPuzzle, IntuitionState, IntuitionTopic } from "./intuition-types";

export function intuitionForLesson(lessonId: string): IntuitionTopic | undefined {
  return intuitionTopics.find(topic => topic.lessonIds.includes(lessonId) || topic.dpLessonIds?.includes(lessonId));
}

export function createIntuitionState(topic: IntuitionTopic): IntuitionState {
  return {
    version: 1, topicId: topic.id, revision: topic.revision, currentPuzzle: 0, selected: [],
    solved: topic.puzzles.map(() => false), roundSolved: false,
    attempts: topic.puzzles.map(() => 0), incorrectAttempts: topic.puzzles.map(() => 0), firstAttemptCorrect: topic.puzzles.map(() => null),
    hintsUsed: topic.puzzles.map(() => false), revealed: topic.puzzles.map(() => false),
    feedback: "Select tiles on the board, then check your reasoning.",
  };
}

export function isIntuitionSelectionCorrect(puzzle: IntuitionPuzzle, selected: string[]): boolean {
  return selected.length === puzzle.answer.length && new Set(selected).size === selected.length &&
    puzzle.answer.every(id => selected.includes(id));
}

export function intuitionSelectionAmount(topic: IntuitionTopic, state: IntuitionState): number {
  return topic.puzzles[state.currentPuzzle].board.tiles.reduce((sum, tile) => sum + (state.selected.includes(tile.id) ? tile.amount ?? 0 : 0), 0);
}

export function intuitionSummary(topic: IntuitionTopic, state: IntuitionState) {
  const completed = state.solved.filter(Boolean).length;
  const firstTry = state.solved.filter((passed, index) => passed && state.firstAttemptCorrect[index] === true && !state.hintsUsed[index] && !state.revealed[index]).length;
  return { completed, total: topic.puzzles.length, complete: completed === topic.puzzles.length,
    firstTry, assisted: state.hintsUsed.some(Boolean) || state.revealed.some(Boolean),
    mistakes: state.incorrectAttempts.reduce((sum, count) => sum + count, 0) };
}

/** Semantic actions commit immediately. Renderers neither evaluate answers nor erase evidence. */
export function actOnIntuition(topic: IntuitionTopic, state: IntuitionState, action: IntuitionAction): IntuitionState {
  if (state.topicId !== topic.id || state.revision !== topic.revision) return state;
  const i = state.currentPuzzle;
  const puzzle = topic.puzzles[i];
  if (!puzzle) return state;
  if (action.type === "select-puzzle" || action.type === "next") {
    const index = action.type === "select-puzzle" ? action.index : i + 1;
    if (!Number.isInteger(index) || index < 0 || index >= topic.puzzles.length ||
        topic.puzzles.slice(0, index).some((_, previous) => !state.solved[previous])) return state;
    const passed = state.solved[index];
    return { ...state, currentPuzzle: index, selected: passed ? [...topic.puzzles[index].answer] : [],
      roundSolved: passed, feedback: passed ? topic.puzzles[index].explanation : "New board. Apply the same idea to this case." };
  }
  if (action.type === "reset") return { ...state, selected: [], roundSolved: false,
    feedback: "Board restarted. Your earlier attempts and help stay recorded." };
  if (state.roundSolved) return state;
  if (action.type === "toggle") {
    if (!puzzle.board.tiles.some(tile => tile.id === action.id)) return state;
    const selected = state.selected.includes(action.id) ? state.selected.filter(id => id !== action.id) :
      puzzle.selection === "single" ? [action.id] : [...state.selected, action.id];
    return { ...state, selected, feedback: "Selection changed. Check when you are ready." };
  }
  if (action.type === "hint") return { ...state, hintsUsed: state.hintsUsed.map((used, index) => used || index === i), feedback: puzzle.hint };
  if (action.type === "reveal") return { ...state, selected: [...puzzle.answer],
    revealed: state.revealed.map((shown, index) => shown || index === i),
    feedback: `Solution shown: ${puzzle.explanation} Check this board to finish with help recorded.` };
  if (action.type !== "check" || state.selected.length === 0) return state;
  const correct = isIntuitionSelectionCorrect(puzzle, state.selected);
  return { ...state,
    attempts: state.attempts.map((count, index) => count + Number(index === i)),
    incorrectAttempts: state.incorrectAttempts.map((count, index) => count + Number(index === i && !correct)),
    firstAttemptCorrect: state.firstAttemptCorrect.map((first, index) => index === i && first === null ? correct : first),
    solved: state.solved.map((passed, index) => passed || index === i && correct), roundSolved: correct,
    feedback: correct ? `${puzzle.success} ${puzzle.explanation}` : puzzle.misconception,
  };
}

/** Reject stale/malformed saves instead of accepting impossible unlocks or forged clean history. */
export function restoreIntuitionState(topic: IntuitionTopic, saved: unknown): IntuitionState {
  const fresh = createIntuitionState(topic);
  if (!saved || typeof saved !== "object") return fresh;
  const s = saved as IntuitionState;
  const n = topic.puzzles.length;
  const bools = (value: unknown): value is boolean[] => Array.isArray(value) && value.length === n && value.every(item => typeof item === "boolean");
  if (s.version !== 1 || s.topicId !== topic.id || s.revision !== topic.revision ||
      !Number.isInteger(s.currentPuzzle) || s.currentPuzzle < 0 || s.currentPuzzle >= n ||
      !bools(s.solved) || !bools(s.hintsUsed) || !bools(s.revealed) ||
      !Array.isArray(s.attempts) || s.attempts.length !== n || s.attempts.some(value => !Number.isSafeInteger(value) || value < 0) ||
      !Array.isArray(s.incorrectAttempts) || s.incorrectAttempts.length !== n || s.incorrectAttempts.some((value, i) => !Number.isSafeInteger(value) || value < 0 || value > s.attempts[i]) ||
      !Array.isArray(s.firstAttemptCorrect) || s.firstAttemptCorrect.length !== n || s.firstAttemptCorrect.some(value => value !== null && typeof value !== "boolean") ||
      typeof s.roundSolved !== "boolean" || !Array.isArray(s.selected) || s.selected.some(id => typeof id !== "string") ||
      new Set(s.selected).size !== s.selected.length || typeof s.feedback !== "string" || s.feedback.length > 12000) return fresh;
  const puzzle = topic.puzzles[s.currentPuzzle];
  if (s.selected.some(id => !puzzle.board.tiles.some(tile => tile.id === id)) ||
      puzzle.selection === "single" && s.selected.length > 1 ||
      s.solved.some((passed, i) => passed && (s.attempts[i] < 1 || topic.puzzles.slice(0, i).some((_, previous) => !s.solved[previous]))) ||
      s.attempts.some((count, i) => (count === 0) !== (s.firstAttemptCorrect[i] === null)) ||
      s.firstAttemptCorrect.some((first, i) => first === true && !s.solved[i]) ||
      s.solved.some((passed, i) => passed !== (s.attempts[i] > s.incorrectAttempts[i])) ||
      s.firstAttemptCorrect.some((first, i) => first === false && s.incorrectAttempts[i] === 0) ||
      s.attempts.some((count, i) => (count > 0 || s.hintsUsed[i] || s.revealed[i]) && topic.puzzles.slice(0, i).some((_, previous) => !s.solved[previous])) ||
      topic.puzzles.slice(0, s.currentPuzzle).some((_, i) => !s.solved[i]) ||
      s.roundSolved && (!s.solved[s.currentPuzzle] || !isIntuitionSelectionCorrect(puzzle, s.selected))) return fresh;
  return { ...s, selected: [...s.selected], solved: [...s.solved], attempts: [...s.attempts], incorrectAttempts: [...s.incorrectAttempts],
    firstAttemptCorrect: [...s.firstAttemptCorrect], hintsUsed: [...s.hintsUsed], revealed: [...s.revealed] };
}
