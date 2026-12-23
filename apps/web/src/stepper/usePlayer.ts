import { useCallback, useEffect, useState } from "react";

export const speeds = [{ id: "slow", label: "Slow", wait: 1900 }, { id: "normal", label: "Normal", wait: 950 }, { id: "quick", label: "Quick", wait: 300 }] as const;
export type Speed = (typeof speeds)[number]["id"];
/** Where you are in something with steps, and whether it's playing. `key` starts it again. */
export function usePlayer(steps: number, key: unknown) {
  const [state, setState] = useState({ key, at: 0, playing: false });
  const [speed, setSpeed] = useState<Speed>("normal");
  const now = Object.is(state.key, key) ? state : { key, at: 0, playing: false }, last = Math.max(0, steps - 1), at = Math.min(now.at, last), playing = now.playing && at < last;
  const go = useCallback((to: number, keep = false) => setState((before) => ({ key, at: Math.max(0, Math.min(to, last)), playing: keep && before.playing })), [key, last]);
  const toggle = useCallback(() => setState((before) => { const same = Object.is(before.key, key), from = same ? before.at : 0; return same && before.playing && from < last ? { key, at: from, playing: false } : { key, at: from >= last ? 0 : from, playing: true }; }), [key, last]);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setState((before) => ({ ...before, at: before.at + 1 })), speeds.find((one) => one.id === speed)!.wait);
    return () => window.clearTimeout(timer);
  }, [playing, at, speed]);
  return { at, last, playing, speed, setSpeed, go, toggle };
}
export type Player = ReturnType<typeof usePlayer>;
