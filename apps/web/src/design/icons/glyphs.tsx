import type { ReactNode, SVGProps } from "react";

/**
 * The workshop's own icons. Each is drawn on a 24 by 24 grid with one thick line, round at the ends, and most have one
 * part filled in like a lamp that's on. The line takes the colour of the words beside it. The lamp is `--icon-lamp`.
 *
 * An icon on its own needs a name: give the button an `aria-label`. Beside words it's only decoration, so it's hidden
 * from screen readers unless it's given a name of its own.
 */
export type GlyphProps = SVGProps<SVGSVGElement> & { size?: number | string };
export type Glyph = ((props: GlyphProps) => ReactNode) & { glyph: string };
type Drawing = { /** The part that's lit. */ lamp?: string; /** Everything else. */ line?: string; /** Small solid spots. */ dots?: readonly (readonly [number, number, number?])[] };

function draw(name: string, { lamp, line, dots }: Drawing): Glyph {
  const glyph = ({ size = 24, strokeWidth = 2.4, fill, ...props }: GlyphProps) => {
    const named = Boolean(props["aria-label"]);
    return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...(named ? { role: "img" } : { "aria-hidden": true })} {...props} className={`bb-icon ${props.className ?? ""}`} data-icon={name}>
      {lamp && <path d={lamp} style={{ fill: fill && fill !== "none" ? fill : fill === "none" ? "none" : "var(--icon-lamp, transparent)" }} />}
      {line && <path d={line} />}
      {dots?.map(([x, y, r = 1.5]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill="currentColor" stroke="none" />)}
    </svg>;
  };
  return Object.assign(glyph, { glyph: name });
}
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const box = (x: number, y: number, w: number, h: number, r = 1.5) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;

/* ---------- Moving about ---------- */
export const ArrowRight = draw("arrow-right", { lamp: "M13 6v12l7-6z", line: "M3.5 12H13" });
export const ArrowLeft = draw("arrow-left", { lamp: "M11 6v12l-7-6z", line: "M20.5 12H11" });
export const ArrowUp = draw("arrow-up", { lamp: "M6 11h12l-6-7z", line: "M12 20.5V11" });
export const ArrowDown = draw("arrow-down", { lamp: "M6 13h12l-6 7z", line: "M12 3.5V13" });
export const ArrowUpRight = draw("arrow-up-right", { lamp: "M10 5h9v9z", line: "M5 19l9.5-9.5" });
export const ChevronRight = draw("chevron-right", { line: "M9 5l7 7-7 7" });
export const ChevronLeft = draw("chevron-left", { line: "M15 5l-7 7 7 7" });
export const ChevronDown = draw("chevron-down", { line: "M5 9l7 7 7-7" });
export const ChevronUp = draw("chevron-up", { line: "M5 15l7-7 7 7" });
export const ExternalLink = draw("external-link", { lamp: "M14 4h6v6z", line: "M17 7l-6.5 6.5M18.5 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2h4" });
export const RotateCcw = draw("start-over", { lamp: "M3.5 4.5v6.5h6.5z", line: "M6.3 8.2A7.5 7.5 0 1 1 4.8 14.5" });
export const Rotate3D = draw("turn-round", { lamp: "M12 7l4.3 2.5v5L12 17l-4.3-2.5v-5z", line: "M12 12v5M12 12l4.3-2.5M12 12L7.7 9.5M5.5 5.5A9 9 0 0 0 4 16M18.5 18.5A9 9 0 0 0 20 8" });

/* ---------- Playing ---------- */
export const Play = draw("play", { lamp: "M7 4.5v15L19.5 12z" });
export const Pause = draw("pause", { lamp: `${box(5.5, 4.5, 4.5, 15)}${box(14, 4.5, 4.5, 15)}` });
export const StepForward = draw("step-forward", { lamp: "M5 5.5v13L14.5 12z", line: "M19 5v14" });
export const StepBack = draw("step-back", { lamp: "M19 5.5v13L9.5 12z", line: "M5 5v14" });
export const SkipForward = draw("skip-forward", { lamp: "M3.5 6.5v11l7-5.5zM11 6.5v11l7-5.5z", line: "M20.8 6v12" });
export const SkipBack = draw("skip-back", { lamp: "M20.5 6.5v11l-7-5.5zM13 6.5v11L6 12z", line: "M3.2 6v12" });
export const CirclePlay = draw("circle-play", { lamp: ring(12, 12, 8.7), line: "M10.2 8.6v6.8l5.3-3.4z" });
export const CirclePause = draw("circle-pause", { lamp: ring(12, 12, 8.7), line: "M9.8 9v6M14.2 9v6" });
export const Volume2 = draw("sound-on", { lamp: "M3.5 9.5h3.7L12 5.5v13l-4.8-4H3.5z", line: "M15.5 9.3a4 4 0 0 1 0 5.4M18.3 6.5a8 8 0 0 1 0 11" });
export const VolumeX = draw("sound-off", { lamp: "M3.5 9.5h3.7L12 5.5v13l-4.8-4H3.5z", line: "M16 9.5l5 5M21 9.5l-5 5" });
export const Captions = draw("captions", { lamp: box(3, 5.5, 18, 13, 3), line: "M7 11h4M14 11h3M7 14.8h2M12 14.8h5" });
export const MonitorPlay = draw("film", { lamp: box(3, 4.5, 18, 12, 2.5), line: "M8.5 20h7M10.5 8v5l4-2.5z" });

/* ---------- Doing ---------- */
export const Check = draw("tick", { line: "M4.5 12.5L10 18 19.5 6.5" });
export const X = draw("close", { line: "M6 6l12 12M18 6L6 18" });
export const Plus = draw("add", { line: "M12 5v14M5 12h14" });
export const Minus = draw("take-away", { line: "M5 12h14" });
export const Search = draw("search", { lamp: ring(10.5, 10.5, 6.5), line: "M15.5 15.5l5 5" });
export const Copy = draw("copy", { lamp: box(8.5, 8.5, 12, 12, 2.5), line: "M5 15.5A1.5 1.5 0 0 1 3.5 14V5.5a2 2 0 0 1 2-2H14A1.5 1.5 0 0 1 15.5 5" });
export const Download = draw("download", { lamp: "M7 10.5h10L12 16z", line: "M12 3.5v7M4.5 20h15" });
export const Bookmark = draw("save", { lamp: "M6.5 3.8h11V20L12 15.8 6.5 20z" });
export const Heart = draw("like", { lamp: "M12 20C5.5 15.5 3.5 12.5 3.5 9.3 3.5 6.5 5.6 4.5 8 4.5c1.7 0 3.2 1 4 2.5.8-1.5 2.3-2.5 4-2.5 2.4 0 4.5 2 4.5 4.8 0 3.2-2 6.2-8.5 10.7z" });
export const Settings = draw("settings", { lamp: ring(12, 12, 5.3), line: "M12 3.2v3.5M12 17.3v3.5M3.2 12h3.5M17.3 12h3.5M5.8 5.8l2.5 2.5M15.7 15.7l2.5 2.5M18.2 5.8l-2.5 2.5M8.3 15.7l-2.5 2.5", dots: [[12, 12, 1.7]] });
export const SlidersHorizontal = draw("adjust", { lamp: `${ring(9, 7.5, 2.7)}${ring(15, 16.5, 2.7)}`, line: "M3.5 7.5h2.8M11.7 7.5h8.8M3.5 16.5h8.8M17.7 16.5h2.8" });
export const Ellipsis = draw("more", { dots: [[5, 12, 2], [12, 12, 2], [19, 12, 2]] });
export const GripVertical = draw("drag-up-and-down", { dots: [[9, 5.5], [15, 5.5], [9, 12], [15, 12], [9, 18.5], [15, 18.5]] });
export const Grip = draw("drag", { dots: [[5.5, 5.5], [12, 5.5], [18.5, 5.5], [5.5, 12], [12, 12], [18.5, 12], [5.5, 18.5], [12, 18.5], [18.5, 18.5]] });
export const Eye = draw("look", { lamp: "M2.8 12C5 7.8 8.2 5.8 12 5.8s7 2 9.2 6.2c-2.2 4.2-5.4 6.2-9.2 6.2S5 16.2 2.8 12z", dots: [[12, 12, 2.8]] });
export const Dice = draw("surprise", { lamp: box(4, 4, 16, 16, 3.5), dots: [[8.5, 8.5], [15.5, 8.5], [12, 12], [8.5, 15.5], [15.5, 15.5]] });
export const Pencil = draw("write", { lamp: "M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5z", line: "M13.5 7l3.5 3.5" });
export const Swap = draw("swap", { lamp: "M15.5 3.5v8l5-4zM8.5 12.5v8l-5-4z", line: "M4 7.5h11.5M20 16.5H8.5" });

/* ---------- Telling ---------- */
export const Circle = draw("not-done", { line: ring(12, 12, 8.7) });
export const CheckCircle2 = draw("done", { lamp: ring(12, 12, 8.7), line: "M8 12.3l2.8 2.8L16 9.5" });
export const CircleX = draw("wrong", { lamp: ring(12, 12, 8.7), line: "M9 9l6 6M15 9l-6 6" });
export const CircleHelp = draw("help", { lamp: ring(12, 12, 8.7), line: "M9.6 9.5A2.5 2.5 0 1 1 12 12.7v.6", dots: [[12, 16.5, 1.4]] });
export const Info = draw("info", { lamp: ring(12, 12, 8.7), line: "M12 11.5V16", dots: [[12, 7.9, 1.5]] });
export const CircleAlert = draw("careful", { lamp: ring(12, 12, 8.7), line: "M12 7.5v5", dots: [[12, 16.3, 1.5]] });
export const AlertCircle = CircleAlert;
export const TriangleAlert = draw("warning", { lamp: "M12 3.8l9 15.7H3z", line: "M12 9.5V14", dots: [[12, 16.8, 1.3]] });
export const Bell = draw("reminders", { lamp: "M5.5 16.5c1.3-1.5 1.5-3 1.5-6a5 5 0 0 1 10 0c0 3 .2 4.5 1.5 6z", line: "M10 20h4M12 3.3v2" });
export const Lightbulb = draw("hint", { lamp: "M9.5 16.5c0-1-.4-1.7-1.1-2.3a6 6 0 1 1 7.2 0c-.7.6-1.1 1.3-1.1 2.3z", line: "M10 20.3h4" });
export const LifeBuoy = draw("support", { lamp: ring(12, 12, 8.7), line: `${ring(12, 12, 3.5)}M5.8 5.8l3.7 3.7M14.5 14.5l3.7 3.7M18.2 5.8l-3.7 3.7M9.5 14.5l-3.7 3.7` });
export const Activity = draw("pulse", { line: "M3 12.5h4L10 5l4 14 3-6.5h4" });
export const Chart = draw("growth", { lamp: "M15.5 5h4v15h-4z", line: "M4.5 20v-4.5h4V20M10 20v-9h4v9M3 20h18" });

/* ---------- Places in the app ---------- */
export const Hammer = draw("bench", { lamp: "M4 4.5h13l3 3.5-3 1.5H4z", line: "M11 9.5V20h-4V9.5" });
export const GalleryVertical = draw("for-you", { lamp: box(5, 7.5, 14, 9, 2.5), line: "M7.5 3.8h9M7.5 20.2h9" });
export const Boxes = draw("shelf", { lamp: "M5.5 6.5h5.5V14H5.5zM14 16.8h4.5", line: "M3 14h18M3 20.5h18M4.5 14v6.5M19.5 14v6.5M14.5 14V9l4-1.5V14" });
export const Telescope = draw("explore", { lamp: "M3.3 11.3L15.5 5l2.6 5.3L5.8 16z", line: "M17.5 3.8l3.7 7.6M11 14.5l-3 6M12.5 13.8l3.5 6.7" });
export const BookOpen = draw("lesson", { lamp: "M12 7c2.3-1.7 5.3-2.2 9-1.7v12.5c-3.7-.5-6.7 0-9 1.7z", line: "M12 7C9.7 5.3 6.7 4.8 3 5.3v12.5c3.7-.5 6.7 0 9 1.7z" });
export const BookA = draw("words", { lamp: "M5 5.5A2 2 0 0 1 7 3.5h12v13H7a2 2 0 0 0-2 2z", line: "M5 18.5a2 2 0 0 0 2 2h12v-4M9.3 13l2.7-6 2.7 6M10.3 11h3.4" });
export const GraduationCap = draw("courses", { lamp: "M2.5 9.5L12 5l9.5 4.5L12 14z", line: "M6.5 11.8v4.5c3.3 2.7 7.7 2.7 11 0v-4.5M21.5 9.5v5" });
export const Code2 = draw("code", { line: "M7.5 7L3 12l4.5 5M16.5 7l4.5 5-4.5 5M13.7 5l-3.4 14" });
export const Gamepad2 = draw("play-something", { lamp: "M7.5 7h9c3 0 4.5 3 4.5 7 0 2.5-1 4-2.5 4-2 0-2.5-2.5-4-2.5h-5C8 15.5 7.5 18 5.5 18 4 18 3 16.5 3 14c0-4 1.5-7 4.5-7z", line: "M8.5 9.8v3.4M6.8 11.5h3.4", dots: [[15, 12.5, 1.2], [17.2, 10.3, 1.2]] });
export const UserRound = draw("you", { lamp: ring(12, 8, 4.2), line: "M4.5 20.3c.7-3.6 3.6-5.3 7.5-5.3s6.8 1.7 7.5 5.3" });
export const Compass = draw("compass", { lamp: ring(12, 12, 8.7), line: "M15.5 8.5l-2.2 4.8-4.8 2.2 2.2-4.8z" });
export const Route = draw("route", { lamp: `${ring(6, 18, 2.5)}${ring(18, 6, 2.5)}`, line: "M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" });
export const Link2 = draw("link", { lamp: box(3, 8, 10, 8, 4), line: "M11 12h2M13.5 8H17a4 4 0 0 1 0 8h-3.5" });
export const Grid2X2 = draw("topics", { lamp: box(4, 4, 7, 7), line: `${box(13, 4, 7, 7)}${box(4, 13, 7, 7)}${box(13, 13, 7, 7)}` });
export const FlaskConical = draw("try-it", { lamp: "M7 15h10l2.5 4a1 1 0 0 1-.9 1.5H5.4A1 1 0 0 1 4.5 19z", line: "M9 3.5h6M10 3.5v6.2L7 15M14 3.5v6.2l3 5.3" });
export const Orbit = draw("orbit", { lamp: ring(12, 12, 3.2), line: "M4.7 9.2C6.3 5 12.7 5.3 17 9.5s4.3 9.3.8 9.5c-3 .2-7.5-1.5-10.8-4.8", dots: [[4.7, 9.2, 1.9]] });
export const Mountain = draw("mountain", { lamp: "M2.8 19.5L9.5 6l4 7.5 2-2.5 5.7 8.5z", line: "M7.3 10.5l2.2 1.5 2-1.8" });
export const Leaf = draw("leaf", { lamp: "M5.5 18.5C3 10 9 4.5 20 4.5c0 11-5.5 17-14.5 14z", line: "M4 20.5L13.5 11" });
export const Sun = draw("light", { lamp: ring(12, 12, 4.2), line: "M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M18.4 5.6l-1.1 1.1M6.7 17.3l-1.1 1.1" });
export const Waves = draw("waves", { line: "M3 7.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 12.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 17.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0" });

/* ---------- Tabs in the workspace ---------- */
export const Task = draw("task", { lamp: box(5, 5, 14, 15.5, 2.5), line: "M9 3.5h6v3H9zM8.7 11h6.6M8.7 15h4.3" });
export const Key = draw("answer", { lamp: ring(8, 12, 4.3), line: "M12.3 12H21M17 12v3.5M20.5 12v2.5", dots: [[8, 12, 1.3]] });
export const Beside = draw("side-by-side", { lamp: box(13.5, 4.5, 7, 15, 2), line: box(3.5, 4.5, 7, 15, 2) });
export const Trophy = draw("goals", { lamp: "M7.5 4h9v5.5a4.5 4.5 0 0 1-9 0z", line: "M7.5 5.5H4c0 3 1 4.5 3.7 5M16.5 5.5H20c0 3-1 4.5-3.7 5M12 14v3.5M8 20h8M9.5 17.5h5" });

/* ---------- The rest ---------- */
export const Clock3 = draw("time", { lamp: ring(12, 12, 8.7), line: "M12 7v5h4" });
export const Layers = draw("layers", { lamp: "M12 3.5l9 5-9 5-9-5z", line: "M3.5 12.7L12 17.3l8.5-4.6M3.5 16.5L12 21l8.5-4.5" });
export const Castle = draw("fort", { lamp: "M4 20V7h3v2.5h3V7h4v2.5h3V7h3v13z", line: "M10 20v-4a2 2 0 0 1 4 0v4M12 7V3.5l3.5 1.3" });
export const Map = draw("map", { lamp: "M9 5l6 2.5v12L9 17z", line: "M9 5L3.5 7v12L9 17M15 7.5L20.5 5v12L15 19.5" });
export const Sunset = draw("evening", { lamp: "M6.5 16a5.5 5.5 0 0 1 11 0z", line: "M3 16h18M7 20h10M12 4v3M5 8.5l1.7 1.7M19 8.5l-1.7 1.7" });
export const Video = draw("camera", { lamp: box(3, 6.5, 12, 11, 2.5), line: "M15 10.5l5.5-3v9l-5.5-3z" });
export const Crosshair = draw("aim", { lamp: ring(12, 12, 6.5), line: "M12 2.5v6M12 15.5v6M2.5 12h6M15.5 12h6" });
export const FastForward = draw("faster", { lamp: "M3.5 6v12l8-6zM12 6v12l8.5-6z" });
export const RotateCw = draw("turn", { lamp: "M20.5 4.5v6.5H14z", line: "M17.7 8.2A7.5 7.5 0 1 0 19.2 14.5" });
export const ShieldCheck = draw("safe", { lamp: "M12 3.5l7.5 2.8v5.2c0 4.5-3 7.5-7.5 9-4.5-1.5-7.5-4.5-7.5-9V6.3z", line: "M8.5 12l2.5 2.5 4.5-5" });
export const Zap = draw("power", { lamp: "M13.5 3L5.5 13.5h5.5L10 21l8.5-11h-6z" });
export const BookOpenCheck = draw("lesson-done", { lamp: "M12 7c2.3-1.7 5.3-2.2 9-1.7v12.5c-3.7-.5-6.7 0-9 1.7z", line: "M12 7C9.7 5.3 6.7 4.8 3 5.3v12.5c3.7-.5 6.7 0 9 1.7zM14.7 11.7l1.5 1.5 2.3-3" });
export const CalendarDays = draw("days", { lamp: box(3.5, 5.5, 17, 15, 2.5), line: "M3.5 10.5h17M8 3.5V7M16 3.5V7", dots: [[8, 14.5, 1.3], [12, 14.5, 1.3], [16, 14.5, 1.3]] });
export const ListChecks = draw("checklist", { line: "M3.5 7l1.7 1.7L8.5 5M3.5 16l1.7 1.7L8.5 14M12.5 7.5h8M12.5 16.5h8" });
export const Target = draw("target", { lamp: ring(12, 12, 8.7), line: ring(12, 12, 4.5), dots: [[12, 12, 1.7]] });
export const ChartNoAxesCombined = Chart;

export type LucideIcon = Glyph;
/** Every one of them, for the design system. */
export const glyphs: Readonly<Record<string, readonly (readonly [Glyph, string])[]>> = {
  "Moving about": [[ArrowRight, "Go on"], [ArrowLeft, "Go back"], [ArrowUp, "Up"], [ArrowDown, "Down"], [ArrowUpRight, "Open"], [ExternalLink, "Leaves the app"], [ChevronRight, "Next"], [ChevronLeft, "Before"], [ChevronDown, "Unfold"], [ChevronUp, "Fold"], [RotateCcw, "Start over"], [Rotate3D, "Turn it round"]],
  "Playing": [[Play, "Play"], [Pause, "Pause"], [StepBack, "One step back"], [StepForward, "One step on"], [SkipBack, "To the start"], [SkipForward, "To the end"], [CirclePlay, "Play this"], [CirclePause, "Pause this"], [Volume2, "Sound on"], [VolumeX, "Sound off"], [Captions, "Captions"], [MonitorPlay, "Watch a film"]],
  "Doing": [[Check, "Tick"], [X, "Close"], [Plus, "Add"], [Minus, "Take away"], [Search, "Find"], [Copy, "Copy"], [Download, "Download"], [Bookmark, "Save"], [Heart, "Like"], [Settings, "Settings"], [SlidersHorizontal, "Adjust"], [Ellipsis, "More"], [Grip, "Drag"], [Eye, "Look"], [Dice, "Surprise me"], [Swap, "Swap"], [Pencil, "Write"], [Beside, "Side by side"]],
  "Telling": [[Circle, "Not done"], [CheckCircle2, "Done"], [CircleX, "Wrong"], [CircleHelp, "Help"], [Info, "Good to know"], [CircleAlert, "Careful"], [TriangleAlert, "Warning"], [Bell, "Reminders"], [Lightbulb, "Hint"], [LifeBuoy, "Support"], [Activity, "Pulse"], [Chart, "Growth"]],
  "Places": [[Hammer, "Bench"], [GalleryVertical, "For you"], [Boxes, "Shelf"], [Telescope, "Explore"], [BookOpen, "Lesson"], [BookA, "Words"], [GraduationCap, "Courses"], [Code2, "Code"], [Gamepad2, "Play"], [UserRound, "You"], [Compass, "Browse"], [Route, "Route"], [Link2, "Link"], [Grid2X2, "Topics"], [Trophy, "Goals"], [Target, "Target"], [CalendarDays, "Days"], [Clock3, "Time"], [Layers, "Layers"], [Map, "Map"], [Castle, "Fort"], [Task, "Task"], [Key, "Answer"], [FlaskConical, "Try it"], [Orbit, "Orbit"], [Mountain, "Climb"], [Leaf, "Nature"], [Sun, "Light"], [Waves, "Water"]],
};
