import { findCodingProblem } from "@brainbuilder/learning-model";
import { isBenchGame } from "../../../web/src/games/bench/ids";

/** Where somebody is and how they got there. The app keeps this, and the pages drawn from the web app follow it. */
export type Stop = { id: string; url: string };
export type Trail = readonly [Stop, ...Stop[]];
export type TabId = "bench" | "feed" | "shelf" | "explore";
export const tabs: readonly { id: TabId; label: string; url: string }[] = [
  { id: "bench", label: "Bench", url: "/" },
  { id: "feed", label: "For you", url: "/feed" },
  { id: "shelf", label: "Shelf", url: "/shelf" },
  { id: "explore", label: "Explore", url: "/explore" },
];

let made = 0;
export const stop = (url: string): Stop => ({ id: `app-${++made}`, url });
export const at = (trail: Trail) => trail[trail.length - 1];
export const start = (url = "/"): Trail => (url === "/" ? [stop("/")] : [stop("/"), stop(url)]);

export type Move =
  | { do: "go"; url: string; id?: string }
  /** A tab starts again from its first page, with only the bench behind it. */
  | { do: "tab"; url: string }
  | { do: "change"; url: string; id: string }
  | { do: "back" }
  /** Out of a lesson, however many were read one after another, to the page the first was opened from, or to a test that's still going. */
  | { do: "close" };
export function move(trail: Trail, step: Move): Trail {
  switch (step.do) {
    // Somewhere they've already been is a way back to it, not another copy of it on top.
    case "go": if (step.url === "/") return trail.length > 1 ? [trail[0]] : trail; { const been = trail.findIndex((one) => one.url === step.url); if (been >= 0 && been < trail.length - 1) return trail.slice(0, been + 1) as unknown as Trail; }
      return at(trail).url === step.url && !step.id ? trail : [...trail, { ...stop(step.url), ...(step.id ? { id: step.id } : {}) }] as unknown as Trail;
    case "tab": return at(trail).url === step.url ? trail : start(step.url);
    case "change": return trail.map((one) => (one.id === step.id ? { ...one, url: step.url } : one)) as unknown as Trail;
    case "close": { let left = move(trail, { do: "back" }); if (takesTheScreen(at(trail).url)) while (left.length > 1 && takesTheScreen(at(left).url) && !hasPagesOfItsOwn(at(left).url)) left = move(left, { do: "back" }); return left; }
    case "back": return trail.length > 1 ? (trail.slice(0, -1) as unknown as Trail) : at(trail).url === "/" ? trail : start();
  }
}

const split = (url: string) => { const [, path, search = ""] = /^([^?#]*)(\?[^#]*)?/.exec(url)!; return { path: path.replace(/\/+$/, "") || "/", asks: new URLSearchParams(search) }; };
/** The tab a page belongs to. Settings and your own page don't belong to any. */
export function tabFor(url: string): TabId | undefined {
  const { path, asks } = split(url);
  if (path === "/") return "bench";
  if (path === "/feed") return asks.has("bite") ? "explore" : "feed";
  if (/^\/(shelf|build)(\/|$)/.test(path)) return "shelf";
  if (/^\/(settings|help|notifications|signin|profile)(\/|$)/.test(path)) return;
  return "explore";
}
/** A lesson, a machine or a game has the whole screen, with its own way out. A browser test holds this to what the pages do. */
export function takesTheScreen(url: string) {
  const { path, asks } = split(url);
  return /^\/build\/[^/]+$/.test(path) || /^\/courses\/[^/]+\/lessons\/[^/]+$/.test(path) || !!findCodingProblem(path.replace(/^\/practice\//, "")) || /^\/practice\/[^/]+\/(lines|plan)$/.test(path) || /^\/interviews\/(spot|about-you|recap|mock|(round|test|friend)(\/[^/]+)?)$/.test(path) || path === "/workspace" || path === "/learn/scroll"
    || (path === "/learn" && asks.get("start") === "1" && !asks.has("game")) || (path === "/play" && (asks.get("game") === "fort" || isBenchGame(asks.get("game") ?? undefined)));
}
/** A test's questions, an interview's problem and a friend's notes are opened from a page that has the whole screen too. Closing one goes back to it. */
const hasPagesOfItsOwn = (url: string) => /^\/interviews\/(about-you|recap|mock|test|friend(\/[^/]+)?)$/.test(split(url).path);
