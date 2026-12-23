"use dom";

import type { DOMProps } from "expo/dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AppContent } from "../../../web/src/App";
import { learningChanged } from "../../../web/src/adaptive/store";
import { putOutside } from "../../../web/src/lib/outside";
import { putPlace } from "../../../web/src/lib/place";
import { PreferencesProvider } from "../../../web/src/settings/Preferences";
import { RecoveryBoundary } from "../../../web/src/states/RecoveryBoundary";
import "../../../web/src/index.css";
import "../../../web/src/design/system.css";
import "../../../web/src/design/keys.css";
import "../../../web/src/design/icons/icons.css";
import "./surface.css";
import { shareSaved, type News } from "./share";
import { surfacePlace, type SurfaceMove } from "./surface-place";
import { topIsDark } from "./tone";
import type { Stop } from "./trail";

/** Everything saved, handed over once to the page that asked for it. */
export type Handover = { to: string; saved: Record<string, string>; at: number };
export type Answer = { status: number; body: string };
export type SurfaceProps = {
  at: Stop;
  canGoBack: boolean;
  /** Nothing's drawn while one of the app's own screens is up, so no machine or clip is left running. */
  showing: boolean;
  /** In a browser the pages share the real `localStorage`, so there's nothing to hand over. */
  boxed: boolean;
  handover?: Handover;
  news: readonly News[];
  edges: { top: number; right: number; bottom: number; left: number };
  textScale: number;
  /** Where the site is. The films are there, and so is the code checker. */
  site: string;
  /** A page has opened, or opened again after the phone put it away. It waits for a handover with its own name on it. */
  onOpen: (name: string) => Promise<void>;
  onMove: (step: SurfaceMove) => Promise<void>;
  onKeep: (key: string, value: string | null) => Promise<void>;
  /** The page for this stop has been drawn. */
  onDrawn: (id: string) => Promise<void>;
  /** Whether the top of the page is dark, so the phone can write the time in a colour that shows. */
  onTop: (dark: boolean) => Promise<void>;
  /** Asks the site for something. A page inside an app isn't allowed to ask across for itself. */
  onAsk: (url: string, method: string, body: string | null) => Promise<Answer>;
  /** Opens a page that isn't ours, in the phone's own browser. */
  onLeave: (url: string) => Promise<void>;
  onSave: (name: string, text: string) => Promise<void>;
  dom?: DOMProps;
};

/** Every page the phone doesn't draw itself: the feed, lessons, machines and the rest, from the web app's own code. */
export default function Surface(props: SurfaceProps) {
  const [name] = useState(() => `${Date.now()}-${Math.random()}`), { boxed, handover, onOpen } = props;
  useEffect(() => { if (!boxed) void onOpen(name); }, [boxed, name]);
  return boxed || handover?.to === name ? <Pages {...props} /> : null;
}

function Pages(props: SurfaceProps) {
  const { at, canGoBack, showing, boxed, news, edges, textScale } = props, latest = useRef(props);
  latest.current = props;
  const [{ route, shared }] = useState(() => {
    const { site, handover } = props, now = () => latest.current;
    const route = surfacePlace(at, canGoBack, (step) => void now().onMove(step));
    putPlace(route.place);
    if (boxed) { putOutside({ site, fetch: (...ask) => fetch(...ask), save: (name, text) => void now().onSave(name, text) }); return { route, shared: undefined }; }
    putOutside({
      site,
      async fetch(url, init) {
        // It can't be called back once it's gone, but nobody's kept waiting for the answer.
        const stopped = new Promise<never>((_, stop) => init?.signal?.addEventListener("abort", () => stop(init.signal!.reason)));
        const { status, body } = await Promise.race([now().onAsk(String(url), init?.method ?? "GET", (init?.body as string | undefined) ?? null), stopped]).catch((why) => { throw init?.signal?.aborted ? why : new TypeError("The site can’t be reached."); });
        return new Response(body, { status });
      },
      save: (name, text) => void now().onSave(name, text),
    });
    const shared = shareSaved(handover!.saved, handover!.at, (key, value) => void now().onKeep(key, value));
    Object.defineProperty(window, "localStorage", { configurable: true, value: shared.storage });
    return { route, shared };
  });
  // Before the page below reads where it is.
  const moved = useRef(false);
  if (route.follow(at, canGoBack)) moved.current = true;
  useLayoutEffect(() => { if (moved.current) { moved.current = false; route.returned(); } });
  useEffect(() => { if (shared?.take(news)) window.dispatchEvent(new Event(learningChanged)); }, [shared, news]);
  useEffect(() => { if (showing) requestAnimationFrame(() => requestAnimationFrame(() => void latest.current.onDrawn(at.id))); }, [showing, at.id]);
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    for (const [side, size] of Object.entries(edges)) style.setProperty(`--phone-${side}`, `${size}px`);
    style.setProperty("-webkit-text-size-adjust", `${Math.round(textScale * 100)}%`);
  }, [edges, textScale]);
  // In a browser the page is only part of the window, so what counts as a full screen is however tall this is.
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const space = box.current?.parentElement;
    if (!boxed || !space) return;
    const fit = () => document.documentElement.style.setProperty("--dvh", `${space.clientHeight / 100}px`), watching = new ResizeObserver(fit);
    watching.observe(space);
    fit();
    return () => watching.disconnect();
  }, [boxed, showing]);
  useEffect(() => {
    if (!showing || boxed) return;
    let last: boolean | undefined;
    const look = () => { const dark = topIsDark(); if (dark !== last) { last = dark; void latest.current.onTop(dark); } }, looking = setInterval(look, 400);
    look();
    return () => clearInterval(looking);
  }, [showing, boxed]);
  // Anything that isn't one of our pages belongs in the phone's own browser. Following it here would leave no way back.
  useEffect(() => {
    const leave = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null, href = link?.getAttribute("href");
      if (!link || !href) return;
      const away = /^https?:/i.test(href) ? href : link.hasAttribute("download") && href.startsWith("/") ? latest.current.site + href : undefined;
      if (away) { event.preventDefault(); void latest.current.onLeave(away); }
    };
    document.addEventListener("click", leave, true);
    return () => document.removeEventListener("click", leave, true);
  }, []);
  if (!showing) return null;
  return <div ref={box} className="phone-surface" data-boxed={boxed || undefined}><RecoveryBoundary><PreferencesProvider><AppContent bare /></PreferencesProvider></RecoveryBoundary></div>;
}
