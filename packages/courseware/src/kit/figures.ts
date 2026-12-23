import type { Cell, CellsFrame, Mark } from "./types";

/** Drawings are worked out by running the thing they explain, so a picture can't disagree with the words. */
export type Look = { lo: number; hi: number; mid: number };

/** Every look a halving search takes, and where it ended. */
export function halve(list: readonly number[], wanted: number): { looks: Look[]; at: number } {
  const looks: Look[] = [];
  let lo = 0, hi = list.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    looks.push({ lo, hi, mid });
    if (list[mid] === wanted) return { looks, at: mid };
    if (list[mid] < wanted) lo = mid + 1; else hi = mid - 1;
  }
  return { looks, at: -1 };
}
/** Every check it takes to find the first yes, when the last one is known to be a yes. */
export function firstYes(count: number, yes: (index: number) => boolean): { looks: Look[]; at: number } {
  const looks: Look[] = [];
  let lo = 0, hi = count - 1;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    looks.push({ lo, hi, mid });
    if (yes(mid)) hi = mid; else lo = mid + 1;
  }
  return { looks, at: lo };
}
/** The most looks halving can take over `count` things. */
export const mostLooks = (count: number) => (count < 1 ? 0 : Math.floor(Math.log2(count)) + 1);

export function row(texts: readonly (string | number)[], mark: (index: number) => Mark = () => "plain", more: Omit<CellsFrame, "cells"> & { under?: (index: number) => string | undefined } = {}): CellsFrame {
  const { under, ...rest } = more;
  return { ...rest, cells: texts.map((text, i): Cell => ({ text: String(text), mark: mark(i), under: under?.(i) })) };
}
/** One frame before the first look, then one for each look. */
export function halvingFrames(list: readonly number[], wanted: number): CellsFrame[] {
  const { looks, at } = halve(list, wanted);
  return [row(list, () => "plain", { count: { label: "Looks", value: 0 } }), ...looks.map(({ lo, hi, mid }, i) =>
    row(list, (index) => (index === mid ? (mid === at ? "good" : "now") : index < lo || index > hi ? "gone" : "plain"), { count: { label: "Looks", value: i + 1 } }))];
}
export function scanFrames(list: readonly number[], wanted: number): CellsFrame[] {
  const at = list.indexOf(wanted);
  const looks = at < 0 ? list.length : at + 1;
  return [row(list, () => "plain", { count: { label: "Looks", value: 0 } }), ...Array.from({ length: looks }, (_, look) =>
    row(list, (index) => (index === look ? (index === at ? "good" : "now") : index < look ? "gone" : "plain"), { count: { label: "Looks", value: look + 1 } }))];
}

/** The small hash the drawers lesson works through by hand: add up the letters, keep the remainder. */
export const letterSum = (name: string) => [...name.toLowerCase()].reduce((sum, letter) => sum + letter.charCodeAt(0) - 96, 0);
export const drawerFor = (name: string, drawers: number) => letterSum(name) % drawers;

/** Evenings to read every chapter at a page limit, when an evening never mixes two chapters. */
export const evenings = (chapters: readonly number[], pages: number) => chapters.reduce((sum, chapter) => sum + Math.ceil(chapter / pages), 0);

export type Storm = { minutes: number[]; rain: number[]; river: number[]; ranOff: number; peak: number; peakAt: number };
/**
 * A simple storm: one steady hour of rain on a catchment, minute by minute. Hard ground sheds everything. Soft ground
 * drinks up to 25 mm an hour when dry and less as it fills. What runs off passes through one store that empties faster
 * when more of the ground is hard. It shows directions, not forecasts.
 */
export function storm({ rain, hard, wet }: { rain: number; hard: number; wet: number }): Storm {
  const soaks = 25 * (1 - wet / 100), share = hard / 100, holds = 12 + 60 * (1 - share);
  const sheds = share * rain + (1 - share) * Math.max(0, rain - soaks);
  const out: Storm = { minutes: [], rain: [], river: [], ranOff: rain ? sheds / rain : 0, peak: 0, peakAt: 0 };
  let store = 0;
  for (let minute = 0; minute <= 240; minute += 1) {
    const raining = minute < 60;
    const flow = store / holds;
    out.minutes.push(minute); out.rain.push(raining ? rain : 0); out.river.push(flow);
    if (flow > out.peak) { out.peak = flow; out.peakAt = minute; }
    store += (raining ? sheds : 0) - flow;
  }
  return out;
}
