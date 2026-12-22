import { useMemo } from "react";
import { learningDark, useLearningAppearance } from "./learning-theme";

/** Shared chrome for live worlds and teaching boards; model colors stay semantic. */
export function useLabAppearance() {
  const { theme, displayFont } = useLearningAppearance();
  const colors = useMemo(() => {
    const dark = theme === learningDark;
    return {
      paper: theme.canvas, ink: theme.ink, muted: theme.muted,
      surface: theme.surface, soft: theme.selection, line: theme.divider,
      boundary: theme.boundary, action: theme.action, actionText: theme.onAction,
      selected: theme.selection, selectedText: theme.ink,
      error: dark ? "#512B25" : "#FAE3DB", errorText: dark ? "#FFD4C8" : "#8C2F1D",
      teal: dark ? "#23483F" : "#E5EEE7", tealInk: dark ? "#C8F1E6" : "#174B45",
      coral: dark ? "#5B3025" : "#F7DFD5", coralInk: dark ? "#FFD0BB" : "#6F2D1D",
    };
  }, [theme]);
  return { colors, displayFont };
}
