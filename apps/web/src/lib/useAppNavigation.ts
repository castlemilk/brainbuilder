import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { mayLeave, type Navigate } from "./navigation";
import { here, place } from "./place";
import { readRoute, type AppRoute } from "./routes";

type Visit = { route: AppRoute; top?: number };

function localPage(to: string) {
  // Browsers drop tabs and line breaks from an address, so "/\t/elsewhere" would leave the site.
  return to.startsWith("/") && !to.startsWith("//") && !/[\\\t\n\r]/.test(to);
}

// A URL can occur several times in the same history, each with a different
// reading position. Assign a key only when there is something to remember.
function rememberPosition(positions: Map<string, number>) {
  const top = document.getElementById("main-content")?.scrollTop || window.scrollY;
  let id = place.state?.brainbuilderEntry as string | undefined;
  if (top <= 0) {
    if (id) positions.delete(id);
    return;
  }
  if (!id) {
    id = crypto.getRandomValues(new Uint32Array(2)).join("-");
    try {
      place.replace(here(), { ...place.state, brainbuilderEntry: id });
    } catch {
      // History writes can be rate-limited while filtering. Keep navigation available.
      return;
    }
  }
  positions.set(id, top);
}

export function useAppNavigation() {
  const [visit, setVisit] = useState<Visit>(() => ({ route: readRoute() }));
  const positions = useRef(new Map<string, number>());
  const returningToPlay = useRef(false);
  const displayedUrl = useRef(here());

  useLayoutEffect(() => {
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";

    // Back changes history.state before popstate. Track the outgoing entry
    // while the user reads, ignoring editors, carousels and other nested scrollers.
    function onScroll(event: Event) {
      if (event.target === document || event.target === document.getElementById("main-content")) {
        rememberPosition(positions.current);
      }
    }
    function beforeAnchor(event: MouseEvent) {
      // The workspace can change its query without remounting the shell.
      if (event.target instanceof Element && event.target.closest('a[href^="#"]')) {
        displayedUrl.current = here();
      }
    }
    function onPop() {
      returningToPlay.current = false;
      const previous = displayedUrl.current;
      displayedUrl.current = here();
      // Native fragment jumps (including Skip to content) must not restart
      // the active lesson or take over the browser's anchor positioning.
      if (previous !== here() && previous.split("#")[0] === here().split("#")[0]) return;
      setVisit({ route: readRoute(), top: positions.current.get(place.state?.brainbuilderEntry as string) ?? 0 });
    }
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("click", beforeAnchor, true);
    const stop = place.onReturn(onPop);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("click", beforeAnchor, true);
      stop();
      history.scrollRestoration = restoration;
    };
  }, []);

  const navigate = useCallback<Navigate>((to) => {
    if (!localPage(to) || returningToPlay.current) return;
    if (!mayLeave(to)) return;

    const from = here();
    if (from !== to) {
      rememberPosition(positions.current);
      if (
        to === "/play" &&
        from.startsWith("/play?") &&
        place.state?.brainbuilderFromPlay === true &&
        place.canGoBack
      ) {
        returningToPlay.current = true;
        place.back();
        return;
      }
      const fromPlay = from === "/play" && to.startsWith("/play?");
      place.push(to, fromPlay ? { brainbuilderFromPlay: true } : {});
    }
    displayedUrl.current = here();
    setVisit({ route: readRoute(), top: 0 });
  }, []);

  // Restore after the new view commits, before paint. An older animation
  // frame must never scroll a later view or steal a lesson's own focus.
  useLayoutEffect(() => {
    if (visit.top === undefined) return;
    const main = document.getElementById("main-content");
    if (!main) return;
    if (!main.contains(document.activeElement)) main.focus({ preventScroll: true });
    if (getComputedStyle(main).overflowY === "auto") {
      main.scrollTop = visit.top;
    } else if (window.scrollY !== visit.top) {
      window.scrollTo({ top: visit.top });
    }
  }, [visit]);

  return { route: visit.route, navigate };
}
