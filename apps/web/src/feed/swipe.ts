import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

const calm = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.bbReducedMotion === "true";
const typing = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/**
 * A stack of screens, one at a time. A finger drags it and the browser settles it. A wheel or a trackpad moves one
 * screen for each push, however long the push coasts, and so do the arrow keys, Page Up and Down, and space.
 */
export function useSwipeScroll(scroller: RefObject<HTMLDivElement | null>, count: number, start: number) {
  const [at, setAt] = useState(start), latest = useRef({ at, count }); latest.current = { at, count };
  /** Where a key or the wheel is taking us. Nothing on the way there counts as arriving. */
  const bound = useRef<number | undefined>(undefined);
  const screen = (i: number) => scroller.current?.children[i] as HTMLElement | undefined;
  const go = useCallback((to: number, focus = false) => {
    const { at: from, count } = latest.current, next = Math.max(0, Math.min(count - 1, to)), box = scroller.current, one = screen(next);
    if (!box || !one || next === from) return;
    const holding = focus || !!screen(from)?.contains(document.activeElement);
    bound.current = next;
    box.scrollTo({ top: one.offsetTop, behavior: calm() ? "instant" : "smooth" });
    setAt(next);
    if (holding) requestAnimationFrame(() => { if (!focus || !document.activeElement?.closest(".feed-arrows")) one.focus({ preventScroll: true }); });
  }, []);
  /** Most fit. One that doesn't scrolls inside its own screen first, and this is how far it has to go. */
  const inside = () => screen(latest.current.at)?.querySelector<HTMLElement>(".clip-body");
  const left = (way: number) => { const body = inside(); return !body ? 0 : way > 0 ? body.scrollHeight - body.scrollTop - body.clientHeight : body.scrollTop; };

  useLayoutEffect(() => { const one = screen(start); if (one && scroller.current) scroller.current.scrollTop = one.offsetTop; }, []);
  useEffect(() => {
    const box = scroller.current; if (!box) return;
    // A finger, or the browser restoring the page, can land anywhere. Whatever covers the middle is the one showing.
    let settling: ReturnType<typeof setTimeout>;
    const settle = () => {
      const going = bound.current === undefined ? undefined : screen(bound.current);
      bound.current = undefined;
      // The browser can stop a key's scroll short when another one starts, so finish the job.
      if (going) { if (Math.abs(box.scrollTop - going.offsetTop) > 2) box.scrollTo({ top: going.offsetTop, behavior: "instant" }); return; }
      const middle = box.scrollTop + box.clientHeight / 2, i = [...box.children].findIndex((one) => (one as HTMLElement).offsetTop + (one as HTMLElement).offsetHeight > middle);
      if (i >= 0) setAt(i);
    };
    const onScroll = () => { clearTimeout(settling); settling = setTimeout(settle, 140); };
    const onTouch = () => { bound.current = undefined; };
    let quietAt = 0, before = 0, moved = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const size = event.deltaMode ? event.deltaY * 34 : event.deltaY, way = Math.sign(size), time = event.timeStamp;
      // Coasting only ever slows down, so a quiet moment or a fresh burst means a new push.
      const fresh = time - quietAt > 160 || (time - moved > 420 && Math.abs(size) > Math.abs(before) * 1.6 + 8);
      quietAt = time; before = size;
      if (left(way) > 6) return;
      event.preventDefault();
      if (fresh && time - moved > 260) { moved = time; go(latest.current.at + way); }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented || typing(event.target)) return;
      const button = event.target instanceof Element && !!event.target.closest("button, a, summary, [role=dialog]");
      const way = event.key === "ArrowDown" || event.key === "PageDown" || (event.key === " " && !button && !event.shiftKey) ? 1 : event.key === "ArrowUp" || event.key === "PageUp" || (event.key === " " && !button) ? -1 : 0;
      if (!way) return;
      event.preventDefault();
      if (left(way) > 6) inside()?.scrollBy({ top: way * Math.min(left(way), box.clientHeight * 0.7), behavior: calm() ? "instant" : "smooth" }); else if (!event.repeat) go(latest.current.at + way);
    };
    const onResize = () => { const one = screen(latest.current.at); if (one) box.scrollTop = one.offsetTop; };
    box.addEventListener("scroll", onScroll, { passive: true }); box.addEventListener("touchstart", onTouch, { passive: true }); box.addEventListener("wheel", onWheel, { passive: false }); window.addEventListener("keydown", onKey); window.addEventListener("resize", onResize);
    return () => { clearTimeout(settling); box.removeEventListener("scroll", onScroll); box.removeEventListener("touchstart", onTouch); box.removeEventListener("wheel", onWheel); window.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
  }, []);
  return { at, go };
}
