import { useLayoutEffect, useRef, useState, type UIEvent } from "react";
import { useReducedMotion } from "../adaptive/games/motion";

/** Guided stories and reading slides keep the same page across resizes,
 * including the transition back from the interest picker. */
export function useCarousel(count: number) {
  const [page, setPage] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const cursor = useRef(page);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const node = track.current;
    if (!node) return;
    let width = node.clientWidth;
    const align = () => {
      if (node.clientWidth === width) return;
      width = node.clientWidth;
      if (width) node.scrollTo?.({ left: cursor.current * width, behavior: "instant" });
    };
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(align);
    observer?.observe(node);
    window.addEventListener("resize", align);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", align);
    };
  }, []);

  function update(index: number) {
    cursor.current = Math.max(0, Math.min(count - 1, index));
    setPage(cursor.current);
  }

  function go(index: number) {
    update(index);
    track.current?.scrollTo?.({
      left: cursor.current * track.current.clientWidth,
      behavior: reduced ? "instant" : "smooth",
    });
  }

  function onScroll(event: UIEvent<HTMLDivElement>) {
    const node = event.currentTarget;
    if (node.clientWidth) update(Math.round(node.scrollLeft / node.clientWidth));
  }

  return { track, page, go, onScroll };
}
