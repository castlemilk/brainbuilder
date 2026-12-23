import type { ReactNode } from "react";

/**
 * A little picture for every topic, algorithm and structure. White is a thing, yellow is the one that matters just now,
 * red is what's moved or thrown out, and they all stand on the blue bench. Each shows the idea itself, so two ways of
 * doing the same job never look alike.
 */
type Tone = "w" | "y" | "r" | "b" | "n";
const box = (x: number, y: number, tone: Tone = "w", w = 8, h = 8) => <rect key={`${x} ${y} ${w}`} x={x} y={y} width={w} height={h} rx={2} data-tone={tone} />;
const row = (tones: string, y = 20, size = 8, gap = 1) => { const all = [...tones], wide = all.length * size + (all.length - 1) * gap, from = 24 - wide / 2; return all.map((tone, i) => (tone === " " ? null : box(from + i * (size + gap), y, tone as Tone, size, size))); };
/** Bars that stand on the same line, as tall as what's in them. */
const bars = (heights: readonly number[], tones: string, foot = 39, w = 6, gap = 1.5) => { const from = 24 - (heights.length * w + (heights.length - 1) * gap) / 2; return heights.map((h, i) => box(from + i * (w + gap), foot - h, (tones[i] ?? "w") as Tone, w, h)); };
const ball = (x: number, y: number, tone: Tone = "w", r = 4.6) => <circle key={`${x} ${y}`} cx={x} cy={y} r={r} data-tone={tone} />;
const line = (d: string, tone?: "y" | "r") => <path key={d} d={d} data-line={tone ?? "w"} />;
/** A line with a head on it, pointing the last way it went. */
const arrow = (d: string, x: number, y: number, way: "r" | "l" | "u" | "d", tone?: "y" | "r") => [line(d, tone), <path key={`${d}h`} data-line={tone ?? "w"} d={way === "r" ? `M${x - 3.6} ${y - 3.6}L${x} ${y}l-3.6 3.6` : way === "l" ? `M${x + 3.6} ${y - 3.6}L${x} ${y}l3.6 3.6` : way === "u" ? `M${x - 3.6} ${y + 3.6}L${x} ${y}l3.6 3.6` : `M${x - 3.6} ${y - 3.6}L${x} ${y}l3.6-3.6`} />];
const finger = (x: number, y: number, tone: Tone = "r") => <path key={`f${x} ${y}`} d={`M${x} ${y}l4.5 6h-9z`} data-tone={tone} />;

const pictures = {
  /* ---------- Chapters ---------- */
  growth: ["How work grows", [bars([5, 9, 16, 27], "wwyr", 40, 7, 2)]],
  arrays: ["Rows", [row("wwyw", 17), finger(28.5, 29)]],
  hashing: ["Drawers", [box(10, 9, "w", 28, 9), box(10, 19.5, "y", 28, 9), box(10, 30, "w", 28, 9), line("M21 13.5h6M21 34.5h6"), <path key="k" d="M21 24h6" data-line="n" />]],
  stacks: ["Piles", [box(12, 31, "w", 24, 7), box(12, 22.5, "w", 24, 7), box(12, 14, "y", 24, 7), ...arrow("M41 25V14", 41, 12, "u")]],
  chains: ["Chains", [line("M16 24h5M29 24h5"), ball(12, 24), ball(25, 24, "y"), ball(38, 24)]],
  searching: ["Searching", [bars([7, 11, 15, 19, 23], "wwyww", 38, 5.5, 1.5), <circle key="g" cx="24" cy="25" r="11" data-line="r" fill="none" />, line("M32 33l6 6", "r")]],
  sorting: ["Sorting", [bars([6, 12, 18, 24], "wwwy", 39, 7, 2), ...arrow("M9 9h28", 39, 9, "r", "r")]],
  trees: ["Trees", [line("M24 13L13 25M24 13l11 12M13 25L8 37M13 25l5 12"), ball(24, 12, "y"), ball(13, 25), ball(35, 25), ball(8.5, 37, "w", 3.8), ball(18, 37, "w", 3.8)]],
  heaps: ["Smallest first", [line("M24 13L14 26M24 13l10 13"), ball(24, 13, "y", 6), ball(14, 28, "w", 6), ball(34, 28, "w", 6), ...arrow("M39 13V8", 39, 6, "u", "r")]],
  graphs: ["Networks", [line("M12 14l24-3M12 14l4 21M16 35l20-6M36 11v18M12 14l24 15"), ball(12, 14, "y"), ball(36, 11), ball(16, 35), ball(36, 29)]],
  backtracking: ["Try, then undo", [line("M10 24h9M19 24L30 13M19 24l11 11"), ball(10, 24), ball(32, 12, "r"), ball(32, 36, "y"), <path key="x" d="M39 8l6 6M45 8l-6 6" data-line="r" transform="translate(-1 1)" />]],
  greedy: ["Grab the best", [bars([10, 14, 22, 12], "wwyw", 40, 7, 2), ...arrow("M28.5 7v5", 28.5, 14, "d", "r")]],
  dynamic: ["Write it down", [row("www", 9, 9), row("wwy", 19, 9), row("wyr", 29, 9)]],
  ranges: ["Stretches", [row("wyyyw", 24, 7), line("M16 19v-3h16v3", "y"), line("M24 16v-4")]],
  choosing: ["Putting it together", [box(8, 9, "w", 13, 13), ball(33.5, 15.5, "y", 6.8), <path key="t" d="M14.5 26.5l7 12.5h-14z" data-tone="r" />, line("M27.5 31h12M27.5 37.5h12")]],

  /* ---------- Keeping things ---------- */
  "array": ["Array", [row("wwww", 19), <g key="n" data-line="w"><path d="M10 34v3M19 34v3M28.5 34v3M38 34v3" data-line="w" /></g>, box(19.5, 19, "y")]],
  "linked-list": ["Linked list", [ball(11, 17), ball(25, 28, "y"), ball(39, 17), line("M14.5 20l6.5 5M29 25l6.5-5")]],
  /* ---------- Finding ---------- */
  "linear-search": ["Look at each one", [row("wwwy", 24), line("M9.5 18q4.5-7 9 0M18.5 18q4.5-7 9 0M27.5 18q4.5-7 9 0", "r")]],
  "binary-search": ["Halve it", [row("bbyww", 20, 7.5), line("M23.9 12v24", "r")]],
  "jump-search": ["Leap, then walk", [row("wwwwy", 27, 7), line("M8 22q8-14 16 0M24 22q8-14 15.5 0", "r")]],
  /* ---------- Pairs ---------- */
  "every-pair": ["Try every pair", [row("wwww", 30, 7, 3), line("M10 27q6-9 10.5 0M10 27Q20 10 30.5 27"), line("M10 27Q24-6 38 27", "r")]],
  "two-fingers": ["Two fingers", [row("ywwwy", 13, 7), finger(8, 24), finger(40, 24), ...arrow("M14 34h4", 20, 34, "r"), ...arrow("M34 34h-4", 28, 34, "l")]],
  "remember": ["Remember what you’ve seen", [row("wwy", 9, 8), box(9, 24, "w", 30, 15), line("M14 32h5M23 32h5"), <path key="d" d="M14 32h5M22 32h5" data-line="n" />, ...arrow("M33 18v7", 33, 28, "d", "r")]],
  /* ---------- Stretches ---------- */
  "add-each-stretch": ["Add up each stretch", [row("wwwww", 9, 7), line("M7 21h16M15 27h16M23 33h16", "y"), line("M7 19v4M23 19v4M15 25v4M31 25v4M23 31v4M39 31v4", "y")]],
  "sliding-window": ["Slide a window", [row("wwyyw", 20, 7), <rect key="w" x="22" y="14" width="19" height="19" rx="4" fill="none" data-line="r" />, ...arrow("M10 38h16", 28, 38, "r", "r")]],
  "each-start": ["Start again from each", [line("M9 13h28M16 22h21M23 31h14"), ball(9, 13, "y", 3.8), ball(16, 22, "y", 3.8), ball(23, 31, "y", 3.8)]],
  "distinct-window": ["A window with no repeats", [row("wyyyw", 20, 7), <rect key="w" x="14" y="14" width="20" height="19" rx="4" fill="none" data-line="r" />, <path key="a" d="M19.5 26l.5-4 .5 4" data-line="n" />, ...arrow("M8 38h5", 15, 38, "r", "r")]],
  /* ---------- Turning ---------- */
  "turn-one-at-a-time": ["One step at a time", [row("ywww", 25), ...arrow("M37 21Q24 6 12 19", 11, 21, "d", "r")]],
  "three-flips": ["Three flips", [row("wwyy", 20), ...arrow("M11 16Q17 8 21 15", 21, 16, "d", "r"), ...arrow("M27 16Q32 8 37 15", 37, 16, "d", "r"), ...arrow("M12 33Q24 45 36 34", 36, 33, "u", "r")]],
  "second-row": ["Into a second row", [row("ywww", 9), row("wwyw", 31), ...arrow("M11 20L26 27", 27, 29, "d", "r")]],
  /* ---------- Joining ---------- */
  "merge": ["Zip them together", [row("ww", 9, 7), <g key="l" transform="translate(-12 0)">{row("wy", 9, 7)}</g>, <g key="r" transform="translate(12 0)">{row("ww", 9, 7)}</g>, row("wywy", 32, 7), ...arrow("M24 19v7", 24, 29, "d", "r")]],
  "tip-in-and-sort": ["Tip them in and sort", [box(9, 7, "y"), box(20, 11, "w"), box(31, 6, "w"), <path key="b" d="M8 24h32l-4 16H12z" data-tone="w" />, <path key="s" d="M16 30h16M19 35h10" data-line="n" />]],
  /* ---------- Everything but this one ---------- */
  "start-over": ["Start over for each", [row("wwrw", 14), ...arrow("M34 30a11 9 0 1 1-5-3", 30, 27, "r", "y")]],
  "there-and-back": ["There and back", [row("wwyw", 20), ...arrow("M8 13h30", 40, 13, "r", "y"), ...arrow("M40 36H10", 8, 36, "l", "r")]],
  /* ---------- Sorting ---------- */
  "bubble-sort": ["Swap neighbours", [bars([10, 22, 14, 18], "wyyw", 40, 7, 2), ...arrow("M19.5 14Q24 7 28 14", 28.5, 17, "d", "r")]],
  "selection-sort": ["Find the smallest", [bars([18, 24, 8, 14], "wwyw", 40, 7, 2), ...arrow("M28 27Q26 6 12 14", 11, 16, "d", "r")]],
  "insertion-sort": ["Slot it in", [bars([8, 13, 0, 22], "wwww", 40, 7, 2), box(25, 6, "y", 7, 17), ...arrow("M28.5 27v6", 28.5, 36, "d", "r")]],
  "merge-sort": ["Halve, sort and zip", [box(8, 8, "w", 32, 8), box(8, 21, "y", 14.5, 8), box(25.5, 21, "y", 14.5, 8), box(8, 34, "w", 32, 8), line("M20 16.5l-4 4M28 16.5l4 4M16 29.5l4 4M32 29.5l-4 4", "r")]],
  "quick-sort": ["Split around one", [bars([8, 12, 17, 24, 21], "wwyrr", 40, 6, 2), line("M8 9h13M27 9h13", "y"), line("M24 6v9")]],
} as const satisfies Record<string, readonly [string, ReactNode]>;

export type TopicId = keyof typeof pictures;
export const topicIds = Object.keys(pictures) as TopicId[];
export const topicName = (id: TopicId) => pictures[id][0];
const has = (id: string): id is TopicId => Object.hasOwn(pictures, id);
/** Always beside the topic's name, so it's hidden from screen readers. A topic with no picture of its own shows nothing. */
export function TopicIcon({ id, size = 56, className = "" }: { id: string; size?: number; className?: string }) {
  if (!has(id)) return null;
  return <svg className={`bb-topic ${className}`} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false" data-topic={id}>
    <rect className="bb-topic-bench" width="48" height="48" rx="13" />{pictures[id][1]}
  </svg>;
}
