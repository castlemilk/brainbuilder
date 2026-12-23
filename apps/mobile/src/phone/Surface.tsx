"use dom";

import type { DOMProps } from "expo/dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AppContent } from "../../../web/src/App";
import { learningChanged } from "../../../web/src/adaptive/store";
import { putPlace } from "../../../web/src/lib/place";
import { PreferencesProvider } from "../../../web/src/settings/Preferences";
import { RecoveryBoundary } from "../../../web/src/states/RecoveryBoundary";
import "../../../web/src/index.css";
import "../../../web/src/design/system.css";
import "../../../web/src/design/keys.css";
import "../../../web/src/design/icons/icons.css";
import "./surface.css";
import { surfacePlace, type SurfaceMove } from "./surface-place";
import type { Stop } from "./trail";

export type SurfaceProps = {
  at: Stop;
  canGoBack: boolean;
  /** Nothing's drawn while one of the app's own screens is up, so no machine or clip is left running. */
  showing: boolean;
  /** What's kept on the phone. In a browser the pages share the real thing, and this is left out. */
  saved?: Record<string, string>;
  edges: { top: number; right: number; bottom: number; left: number };
  textScale: number;
  onMove: (step: SurfaceMove) => Promise<void>;
  onKeep: (key: string, value: string | null) => Promise<void>;
  /** The page for this stop has been drawn. */
  onDrawn: (id: string) => Promise<void>;
  dom?: DOMProps;
};

/** A stand-in for `localStorage` that says what changed. The phone has the only copy that lasts. */
function shareStorage(saved: Record<string, string>, tell: (key: string, value: string | null) => void) {
  const values = new Map(Object.entries(saved));
  Object.defineProperty(window, "localStorage", { configurable: true, value: {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { if (values.get(key) === String(value)) return; values.set(key, String(value)); tell(key, String(value)); },
    removeItem: (key: string) => { if (values.delete(key)) tell(key, null); },
    clear: () => { for (const key of [...values.keys()]) { values.delete(key); tell(key, null); } },
    key: (at: number) => [...values.keys()][at] ?? null,
    get length() { return values.size; },
  } });
  return (next: Record<string, string>) => {
    let changed = false;
    for (const [key, value] of Object.entries(next)) if (values.get(key) !== value) { values.set(key, value); changed = true; }
    for (const key of [...values.keys()]) if (!(key in next)) { values.delete(key); changed = true; }
    if (changed) window.dispatchEvent(new Event(learningChanged));
  };
}

/** Every page the phone doesn't draw itself: the feed, lessons, machines and the rest, from the web app's own code. */
export default function Surface({ at, canGoBack, showing, saved, edges, textScale, onMove, onKeep, onDrawn }: SurfaceProps) {
  const tell = useRef({ onMove, onKeep, onDrawn });
  tell.current = { onMove, onKeep, onDrawn };
  const [{ route, take }] = useState(() => {
    const route = surfacePlace(at, canGoBack, (step) => void tell.current.onMove(step));
    putPlace(route.place);
    return { route, take: saved && shareStorage(saved, (key, value) => void tell.current.onKeep(key, value)) };
  });
  // Before the page below reads where it is.
  const moved = useRef(false);
  if (route.follow(at, canGoBack)) moved.current = true;
  useLayoutEffect(() => { if (moved.current) { moved.current = false; route.returned(); } });
  useEffect(() => { if (saved) take?.(saved); }, [saved, take]);
  useEffect(() => { if (showing) requestAnimationFrame(() => requestAnimationFrame(() => void tell.current.onDrawn(at.id))); }, [showing, at.id]);
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    for (const [side, size] of Object.entries(edges)) style.setProperty(`--phone-${side}`, `${size}px`);
    style.setProperty("-webkit-text-size-adjust", `${Math.round(textScale * 100)}%`);
  }, [edges, textScale]);
  // In a browser the page is only part of the window, so what counts as a full screen is however tall this is.
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const space = box.current?.parentElement;
    if (saved || !space) return;
    const fit = () => document.documentElement.style.setProperty("--dvh", `${space.clientHeight / 100}px`), watching = new ResizeObserver(fit);
    watching.observe(space);
    fit();
    return () => watching.disconnect();
  }, [saved, showing]);
  if (!showing) return null;
  return <div ref={box} className="phone-surface" data-boxed={!saved || undefined}><RecoveryBoundary><PreferencesProvider><AppContent bare /></PreferencesProvider></RecoveryBoundary></div>;
}
