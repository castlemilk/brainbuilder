import { usePreferences } from "../../settings/Preferences";
import { useEffect, useState } from "react";
import { animate } from "animejs";
export function useReducedMotion() {
  const { preferences } = usePreferences();
  const [reduced, setReduced] = useState(
    () =>
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(query.matches);
    change();
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  return reduced || preferences.motion === "reduced";
}
/** The model changes first. Motion is cancellable decoration, never a scoring clock. */
export function animateArrival(element: HTMLElement | null, reduced: boolean) {
  if (!element || reduced) return;
  return animate(element, {
    opacity: [0.5, 1],
    translateY: [8, 0],
    duration: 240,
    ease: "out(3)",
  });
}
