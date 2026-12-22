import { useRef, useState } from "react";
import { quizForBite, scoreLearningQuiz, type LearningHome, type QuizResult } from "@brainbuilder/learning-model";
import { getSavedLessons, setSavedLessons } from "../adaptive/store";
import { answerQuiz } from "./api";
import type { AppRoute } from "./routes";

type Attempt = { optionId: string; result: QuizResult | null };
type Options = {
  home: LearningHome;
  route: AppRoute;
  apiUrl?: string;
  completeCustom: (id: string) => boolean;
  onAward: (xp: number) => void;
  onOffline: () => void;
};

export function useBiteProgress({ home, route, apiUrl, completeCustom, onAward, onOffline }: Options) {
  const [answers, setAnswers] = useState<Record<string, Attempt>>({});
  const [likedBites, setLikedBites] = useState<Record<string, boolean>>({});
  const [saveFailure, setSaveFailure] = useState<{ id: string; notice: string }>();
  const rewarded = useRef(new Set<string>());
  const pending = useRef(new Set<string>());
  const biteId = route.name === "feed" ? route.biteId : undefined;
  const quiz = biteId ? quizForBite(home, biteId) : undefined;
  const attempt = quiz && answers[quiz.id];

  async function onAnswer(optionId: string) {
    if (!biteId || !quiz || pending.current.has(quiz.id)) return;
    const { id } = quiz;
    const custom = id.startsWith("custom-");
    pending.current.add(id);
    setAnswers((current) => ({ ...current, [id]: { optionId, result: null } }));
    let result: QuizResult;
    try {
      result = custom ? scoreLearningQuiz(home, id, optionId) : await answerQuiz(apiUrl, id, optionId);
    } catch {
      onOffline();
      result = scoreLearningQuiz(home, id, optionId);
    } finally {
      pending.current.delete(id);
    }
    if (result.correct) {
      const first = custom ? completeCustom(biteId) : !rewarded.current.has(id);
      if (first) {
        rewarded.current.add(id);
        onAward(result.xpAwarded);
      } else result = { ...result, xpAwarded: 0 };
    } else if (custom && "hint" in quiz && typeof quiz.hint === "string") {
      result = { ...result, feedback: quiz.hint };
    }
    setAnswers((current) => ({ ...current, [id]: { optionId, result } }));
  }

  function onToggleLike(id: string) {
    setLikedBites((current) => ({ ...current, [id]: !current[id] }));
  }

  function onToggleSave({ id }: LearningHome["feed"][number]) {
    const ids = getSavedLessons();
    const saved = !ids.includes(id);
    const persisted = setSavedLessons(saved ? [...ids, id] : ids.filter((item) => item !== id));
    setSaveFailure(
      persisted
        ? undefined
        : {
            id,
            notice: `${saved ? "Saved" : "Removed"} for this visit. This browser could not save the change.`,
          },
    );
  }

  return {
    savedLearningNotice: saveFailure?.id === biteId ? saveFailure?.notice : undefined,
    feedProps: {
      quiz,
      quizResult: attempt?.result ?? null,
      answer: attempt?.optionId,
      quizStatus: attempt?.result === null ? ("checking" as const) : ("idle" as const),
      likedBites,
      onToggleLike,
      onToggleSave,
      onAnswer,
    },
  };
}
