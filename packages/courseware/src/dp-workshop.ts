import type { DPChallenge, DPChallengeEvidence, DPLesson, DPWorkshopState } from "./dp-types";

const blankEvidence = (): DPChallengeEvidence => ({ attempts: 0, firstAttemptCorrect: null, hintsUsed: 0, revealed: false, passed: false, answer: {}, feedback: "" });

export function createDPWorkshop(lesson: DPLesson): DPWorkshopState {
  return { version: 1, lessonId: lesson.id, revision: lesson.revision, currentChallenge: 0, evidence: Object.fromEntries(lesson.challenges.map(challenge => [challenge.id, blankEvidence()])) };
}

function integer(value: unknown): number | undefined {
  if (typeof value !== "string" || !/^[+-]?\d+$/.test(value.trim())) return undefined;
  const parsed = Number(value.trim());
  return Number.isSafeInteger(parsed) ? parsed : undefined;
}

function evaluate(challenge: DPChallenge, answer: Record<string, string>) {
  if (challenge.kind === "choice") {
    const option = challenge.options.find(item => item.id === answer.choice);
    if (!option) return { valid: false, correct: false, feedback: "Choose an answer before checking." };
    const correct = option.id === challenge.correctOptionId;
    return { valid: true, correct, feedback: correct ? challenge.successFeedback : option.feedback };
  }
  if (challenge.fields.some(field => integer(answer[field.id]) === undefined)) {
    return { valid: false, correct: false, feedback: "Enter a whole number in every labelled field before checking." };
  }
  const wrong = challenge.fields.filter(field => integer(answer[field.id]) !== field.expected);
  return { valid: true, correct: wrong.length === 0, feedback: wrong.length ? `${wrong.map(field => `${field.label}: ${field.feedback}`).join(" ")} ${challenge.incorrectFeedback}` : challenge.successFeedback };
}

/** Restore known evidence only, re-evaluating stored answers against the current content. */
export function restoreDPWorkshop(lesson: DPLesson, stored: unknown): DPWorkshopState {
  const clean = createDPWorkshop(lesson);
  if (!stored || typeof stored !== "object") return clean;
  const candidate = stored as Partial<DPWorkshopState>;
  if (candidate.version !== 1 || candidate.lessonId !== lesson.id || candidate.revision !== lesson.revision || !candidate.evidence || typeof candidate.evidence !== "object") return clean;
  for (const challenge of lesson.challenges) {
    const previous = candidate.evidence[challenge.id];
    if (!previous || typeof previous !== "object") continue;
    const answer = Object.fromEntries(Object.entries(previous.answer ?? {}).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
    const attempts = Number.isSafeInteger(previous.attempts) && previous.attempts >= 0 ? previous.attempts : 0;
    const hintsUsed = Number.isInteger(previous.hintsUsed) ? Math.max(0, Math.min(challenge.hints.length, previous.hintsUsed)) : 0;
    const revealed = previous.revealed === true;
    const evaluated = evaluate(challenge, answer);
    clean.evidence[challenge.id] = {
      attempts, hintsUsed, revealed, answer,
      firstAttemptCorrect: attempts > 0 && typeof previous.firstAttemptCorrect === "boolean" ? previous.firstAttemptCorrect : null,
      passed: attempts > 0 && previous.passed === true && evaluated.correct,
      feedback: attempts > 0 ? evaluated.feedback : "",
    };
  }
  // Future challenges cannot be restored as passed across a missing predecessor.
  let unlocked = 0;
  while (unlocked < lesson.challenges.length - 1 && clean.evidence[lesson.challenges[unlocked]!.id]!.passed) unlocked++;
  for (let i = unlocked + 1; i < lesson.challenges.length; i++) clean.evidence[lesson.challenges[i]!.id] = blankEvidence();
  clean.currentChallenge = Number.isInteger(candidate.currentChallenge) ? Math.max(0, Math.min(candidate.currentChallenge!, unlocked)) : unlocked;
  return clean;
}

function active(lesson: DPLesson, state: DPWorkshopState) {
  const challenge = lesson.challenges[state.currentChallenge];
  if (state.lessonId !== lesson.id || state.revision !== lesson.revision || !challenge) throw new Error("Workshop state does not match this lesson.");
  if (lesson.challenges.slice(0, state.currentChallenge).some(item => !state.evidence[item.id]?.passed)) throw new Error("Complete the preceding challenge before attempting this one.");
  return { challenge, evidence: state.evidence[challenge.id] ?? blankEvidence() };
}

export function submitDPChallenge(lesson: DPLesson, state: DPWorkshopState, answer: Record<string, string>): DPWorkshopState {
  const { challenge, evidence } = active(lesson, state);
  if (evidence.passed) return state;
  const evaluated = evaluate(challenge, answer);
  const nextEvidence = evaluated.valid ? {
    ...evidence, answer: { ...answer }, attempts: evidence.attempts + 1,
    firstAttemptCorrect: evidence.firstAttemptCorrect ?? evaluated.correct,
    passed: evaluated.correct, feedback: evaluated.feedback,
  } : { ...evidence, feedback: evaluated.feedback };
  return { ...state, evidence: { ...state.evidence, [challenge.id]: nextEvidence } };
}

export function useDPHint(lesson: DPLesson, state: DPWorkshopState): DPWorkshopState {
  const { challenge, evidence } = active(lesson, state);
  if (evidence.passed || evidence.hintsUsed >= challenge.hints.length) return state;
  return { ...state, evidence: { ...state.evidence, [challenge.id]: { ...evidence, hintsUsed: evidence.hintsUsed + 1 } } };
}

export function revealDPSolution(lesson: DPLesson, state: DPWorkshopState): DPWorkshopState {
  const { challenge, evidence } = active(lesson, state);
  if (evidence.passed || evidence.revealed) return state;
  return { ...state, evidence: { ...state.evidence, [challenge.id]: { ...evidence, revealed: true } } };
}

export function selectDPChallenge(lesson: DPLesson, state: DPWorkshopState, index: number): DPWorkshopState {
  active(lesson, state);
  if (!Number.isInteger(index) || index < 0 || index >= lesson.challenges.length) return state;
  if (lesson.challenges.slice(0, index).some(challenge => !state.evidence[challenge.id]?.passed)) return state;
  return { ...state, currentChallenge: index };
}

export function advanceDPChallenge(lesson: DPLesson, state: DPWorkshopState): DPWorkshopState {
  const { evidence } = active(lesson, state);
  return evidence.passed ? selectDPChallenge(lesson, state, state.currentChallenge + 1) : state;
}

export function dpWorkshopComplete(lesson: DPLesson, state: DPWorkshopState): boolean {
  return lesson.challenges.length > 0 && state.lessonId === lesson.id && state.revision === lesson.revision && lesson.challenges.every(challenge => state.evidence[challenge.id]?.passed);
}

export function dpWorkshopSummary(lesson: DPLesson, state: DPWorkshopState) {
  const evidence = lesson.challenges.map(challenge => state.evidence[challenge.id] ?? blankEvidence());
  return {
    completed: evidence.filter(item => item.passed).length,
    total: lesson.challenges.length,
    firstAttemptCorrect: evidence.filter(item => item.passed && item.firstAttemptCorrect && item.hintsUsed === 0 && !item.revealed).length,
    assisted: evidence.filter(item => item.passed && (item.hintsUsed > 0 || item.revealed)).length,
    attempts: evidence.reduce((sum, item) => sum + item.attempts, 0),
  };
}
