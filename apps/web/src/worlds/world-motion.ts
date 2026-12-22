import { useReducedMotion } from "../adaptive/games/motion";

/** Reduced motion is a rendering preference; it never changes world rules. */
export function useWorldReducedMotion() { return useReducedMotion(); }
