import { useEffect, useLayoutEffect, useRef } from "react";
import type { LabState, ProbabilityLabState } from "@brainbuilder/learning-model";
import { animateArrival, useReducedMotion } from "./motion";

/** Direct focus by phase, never by the correct answer. A solved round replaces all its controls. */
export function useLabFeedback(state: LabState | ProbabilityLabState) {
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const finished = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();
  const previous = useRef<typeof state | null>(null);

  useEffect(() => {
    const animation = animateArrival(feedback.current, reduced);
    return () => {
      animation?.revert();
    };
  }, [state.feedback, reduced]);

  useLayoutEffect(() => {
    const last = previous.current;
    previous.current = state;
    if (last === state) return;
    if (!last) {
      title.current?.focus();
      return;
    }
    if (state.complete) {
      finished.current?.focus();
      return;
    }
    const lab = root.current;
    if (!lab) return;

    const controls = () => lab.querySelector<HTMLButtonElement>(".lab-controls button:enabled");
    const board = () => lab.querySelector<HTMLButtonElement>(".lab-table button:enabled");
    if (state.roundSolved && !last.roundSolved) {
      controls()?.focus();
    } else if (state.round !== last.round || (last.roundSolved && !state.roundSolved)) {
      (board() ?? controls())?.focus();
    } else if (state.kind === "search" && last.kind === "search" && last.inspected !== state.inspected) {
      (state.inspected === null ? board() : controls())?.focus();
    } else if (document.activeElement === document.body || lab.querySelector("button:disabled:focus")) {
      // A top tile was removed, a hint was spent, or a +/- control reached its limit.
      (board() ?? controls())?.focus();
    }
  }, [state]);

  return { root, title, feedback, finished };
}
