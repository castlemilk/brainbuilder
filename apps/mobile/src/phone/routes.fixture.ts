import type { TabId } from "./trail";

/** A page of each kind, the tab it belongs to, and whether it has the whole screen. */
export const appRoutes: readonly (readonly [string, TabId | undefined, boolean])[] = [
  ["/", "bench", false], ["/feed", "feed", false], ["/feed?at=rice", "feed", false], ["/shelf", "shelf", false], ["/shelf/peach-sorter", "shelf", false],
  ["/build/peach-sorter", "shelf", true], ["/shelf/peach-sorter/retune", "shelf", false], ["/explore", "explore", false], ["/courses/inside-the-earth", "explore", false],
  ["/courses/inside-the-earth/lessons/a-long-way-down", "explore", true], ["/practice", "explore", false], ["/practice/pair-indices", "explore", true], ["/practice/no-such-problem", "explore", false], ["/workspace", "explore", true], ["/courses/coding-interviews", "explore", false],
  ["/practice/pair-indices/lines", "explore", true], ["/practice/pair-indices/plan", "explore", true], ["/interviews/spot", "explore", true], ["/interviews/round/best-days", "explore", true],
  ["/interviews/about-you", "explore", true], ["/interviews/recap", "explore", true], ["/interviews/mock", "explore", true], ["/interviews/test", "explore", true], ["/interviews/friend", "explore", true], ["/interviews/friend/best-days", "explore", true],
  ["/learn?start=1&idea=water-cycle", "explore", true], ["/learn", "explore", false], ["/learn/scroll", "explore", true], ["/play", "explore", false], ["/play?game=coats", "explore", true],
  ["/progress", "explore", false], ["/settings", undefined, false], ["/play?world=island", "explore", false], ["/algorithms/binary-search", "explore", false],
];
