"use dom";

import type { DOMProps } from "expo/dom";
import { FortGame } from "../../../web/src/games/fort/FortGame";

// Expo packages this entry with the app. Only plain preferences and the exit
// action cross the WebView bridge. Keep pointer events and game state local.
export default function FortScene({ onBack, reduced }: {
  onBack: () => void;
  reduced: boolean;
  dom?: DOMProps;
}) {
  return <FortGame reduced={reduced} onBack={() => onBack()} />;
}
