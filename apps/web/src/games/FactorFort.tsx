import { useReducedMotion } from "../adaptive/games/motion";
import { FortGame } from "./fort/FortGame";

export function FactorFort({ onBack }: { onBack: () => void }) {
  return <FortGame onBack={onBack} reduced={useReducedMotion()} />;
}
