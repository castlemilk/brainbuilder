import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { Navigate } from "./navigation";
import { readRoute, type AppRoute } from "./routes";

type Visit = { route: AppRoute; top?: number };

function localPage(to: string) {
  if (!to.startsWith("/") || to.startsWith("//") || to.includes("\\")) return false;
  try {
    return new URL(to, location.href).origin === location.origin;
  } catch {
    return false;
  }
}

// A URL can occur several times in the same history, each with a different
// reading position. Assign a key only when there is something to remember.
function rememberPosition(positions: Map<string, number>) {
  const top = document.getElementById("main-content")?.scrollTop || window.scrollY;
  let id = history.state?.brainbuilderEntry;
  if (top <= 0) {
    positions.delete(id);
    return;
  }
  if (!id) {
    id = crypto.getRandomValues(new Uint32Array(2)).join("-");
    try {
      history.replaceState({ ...history.state, brainbuilderEntry: id }, "");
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
  const displayedUrl = useRef(location.href);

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
        displayedUrl.current = location.href;
      }
    }
    function onPop() {
      returningToPlay.current = false;
      const previous = displayedUrl.current;
      displayedUrl.current = location.href;
      // Native fragment jumps (including Skip to content) must not restart
      // the active lesson or take over the browser's anchor positioning.
      if (previous !== location.href && previous.split("#")[0] === location.href.split("#")[0]) return;
      setVisit({ route: readRoute(), top: positions.current.get(history.state?.brainbuilderEntry) ?? 0 });
    }
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("click", beforeAnchor, true);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("click", beforeAnchor, true);
      window.removeEventListener("popstate", onPop);
      history.scrollRestoration = restoration;
    };
  }, []);

  const navigate = useCallback<Navigate>((to) => {
    if (!localPage(to) || returningToPlay.current) return;
    const request = new CustomEvent("brainbuilder:before-navigate", { detail: to, cancelable: true });
    if (!window.dispatchEvent(request)) return;

    const here = location.pathname + location.search + location.hash;
    if (here !== to) {
      rememberPosition(positions.current);
      if (
        to === "/play" &&
        here.startsWith("/play?") &&
        history.state?.brainbuilderFromPlay === true &&
        history.length > 1
      ) {
        returningToPlay.current = true;
        history.back();
        return;
      }
      const fromPlay = here === "/play" && to.startsWith("/play?");
      history.pushState(fromPlay ? { brainbuilderFromPlay: true } : {}, "", to);
    }
    displayedUrl.current = location.href;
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
