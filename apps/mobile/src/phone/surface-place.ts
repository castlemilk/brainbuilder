import type { Place } from "../../../web/src/lib/place";
import type { Stop } from "./trail";

export type SurfaceMove = { do: "go" | "change"; url: string; id: string } | { do: "back" | "close" };

/**
 * Stands in for the address bar inside the phone app. A page moves on straight away and tells the app, and the app's
 * own moves arrive through `follow`. Each stop has a name, so hearing about its own move back again changes nothing.
 */
export function surfacePlace(first: Stop, canGoBack: boolean, tell: (step: SurfaceMove) => void) {
  let now = first, back = canGoBack, heard = first.id, made = 0;
  const states = new Map<string, Record<string, unknown>>(), returning = new Set<() => void>(), sent = new Set<string>();
  const parts = () => /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(now.url)!;
  const place: Place = {
    get path() { return parts()[1] || "/"; },
    get search() { const search = parts()[2] ?? ""; return search === "?" ? "" : search; },
    get hash() { return parts()[3] ?? ""; },
    get state() { return states.get(now.id) ?? null; },
    get canGoBack() { return back; },
    push(url, state = {}) {
      now = { id: `page-${++made}`, url };
      back = true;
      states.set(now.id, state as Record<string, unknown>);
      sent.add(now.id);
      tell({ do: "go", ...now });
    },
    replace(url, state = place.state) {
      if (state) states.set(now.id, state as Record<string, unknown>); else states.delete(now.id);
      if (url === now.url) return;
      now = { ...now, url };
      tell({ do: "change", ...now });
    },
    back: () => tell({ do: "back" }),
    close: () => tell({ do: "close" }),
    onReturn(listener) { returning.add(listener); return () => { returning.delete(listener); }; },
  };
  return {
    place,
    /** Says whether the page has to change. */
    follow(stop: Stop, canGoBack: boolean): boolean {
      back = canGoBack || sent.size > 0;
      if (stop.id === heard) return false;
      heard = stop.id;
      if (sent.delete(stop.id) || stop.id === now.id) return false;
      now = stop;
      // Wherever it was heading, the app has settled it.
      sent.clear();
      back = canGoBack;
      return true;
    },
    returned: () => { for (const listener of [...returning]) listener(); },
    get now() { return now; },
  };
}
