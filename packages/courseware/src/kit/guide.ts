import type { Block, BlockKind, Figure, KitCourse } from "./types";

/** What each piece is for. The design book shows these beside working examples, and `docs/course-kit.md` points here. */
export type Guide = { name: string; use: string; care: string };
export const blockGuide: Record<BlockKind, Guide> = {
  say: { name: "Words", use: "Set a scene or join two things up.", care: "Three short paragraphs at most, then something to look at or do." },
  walk: { name: "Explainer", use: "Show how something works, one change at a time.", care: "One drawing all the way through. If the drawing has to change, it’s two explainers." },
  figure: { name: "Diagram", use: "Show something that doesn’t need steps.", care: "The caption says what to notice, not what it is." },
  depth: { name: "Three depths", use: "Answer a “why” for people who want different amounts.", care: "Each depth stands on its own. The short one is true, not vague." },
  trap: { name: "Easy to get wrong", use: "Meet a common wrong idea head on.", care: "Say why it’s tempting. Only for mistakes people really make." },
  check: { name: "Quick question", use: "Find out if an idea landed.", care: "Every wrong answer gets its own reason, because each one is a different mistake." },
  guess: { name: "Guess first", use: "Get a number out of someone before you tell them.", care: "Use it when the real answer’s surprising. It opens a section better than it closes one." },
  order: { name: "Put in order", use: "Practise a sequence.", care: "Four to six steps, and only when the order matters." },
  sort: { name: "Sort into bins", use: "Practise telling two or three kinds apart.", care: "One thing at a time, and it says why after each." },
  model: { name: "Try it", use: "Let people change something and see what it does.", care: "Two dials at most, and a goal, so there’s a reason to touch them." },
  worked: { name: "Worked example", use: "Do one together, handing over the last steps.", care: "Start with yours, end with theirs." },
  drive: { name: "Your move", use: "Let people run it, one decision at a time.", care: "Every turn is a real choice the method makes. Four to eight turns, then stop." },
  program: { name: "Whole answer", use: "Show the code that does it, in the reader’s own language.", care: "Only after they’ve run it by hand. It comes from the problem, so it’s always one that’s been tested." },
  aside: { name: "Aside", use: "A story, or somewhere this turns up in the world.", care: "One in a lesson. If it’s needed to follow the rest, it isn’t an aside." },
  machine: { name: "Machine link", use: "Point at the machine that does this job.", care: "Only when the machine shows the same idea." },
  explain: { name: "Say it back", use: "Let people put it in their own words.", care: "Never marked. Ours is there to compare with." },
};
export const figureGuide: Record<Figure["kind"], Guide> = {
  cells: { name: "Row", use: "Things in a line, with some ruled out or pointed at.", care: "Marks are shapes as well as colours." },
  rows: { name: "Stacked rows", use: "A list going in, something kept on the side, and what comes out.", care: "Three rows at most, each with a name." },
  grid: { name: "Grid", use: "A map, a board, or a table filled in square by square.", care: "Eight across on a phone. Light the squares an answer came from." },
  net: { name: "Things and links", use: "Chains, trees and networks that change as you go.", care: "Nine things at most. Let them move rather than redraw." },
  bars: { name: "Bars", use: "Compare a few amounts.", care: "Longest first, unless the order means something." },
  chart: { name: "Chart", use: "How one thing changes as another grows.", care: "Name the lines on the lines. No legend." },
  flow: { name: "Flow", use: "Where things go, or what causes what.", care: "Seven places at most." },
  picture: { name: "Labelled picture", use: "A real thing with parts worth naming.", care: "Every spot opens with a tap, and is listed underneath." },
  compare: { name: "Side by side", use: "Two things that are easy to mix up.", care: "The same points on both sides, in the same order." },
  code: { name: "Code", use: "The lines being talked about.", care: "Fifteen lines at most, with the current ones lit." },
  timeline: { name: "Timeline", use: "When things happened.", care: "Gaps in time are said out loud." },
  table: { name: "Table", use: "Several things against the same few questions.", care: "Three columns, or it won’t fit a phone." },
  earth: { name: "3D Earth", use: "Anything about where something is on the Earth, or inside it.", care: "It turns with a drag. Say what to look for, and keep the crust’s true thickness in the caption." },
  waves: { name: "Waves through the Earth", use: "How we know what’s down there.", care: "The paths are worked out from real speeds. Show the quiet patch before you explain it." },
  ground: { name: "Moving ground", use: "What happens where two plates meet, or over a hot spot.", care: "One scene, moved along step by step. The scale isn’t real, so say so." },
  pair: { name: "Pair", use: "Two drawings that move together, like code and its list.", care: "Both have to change on the same step." },
};
const blocksOf = (course: KitCourse) => course.lessons.flatMap((lesson) => lesson.sections.flatMap((section) => section.blocks));
export const exampleBlock = (course: KitCourse, kind: BlockKind): Block | undefined => blocksOf(course).find((block) => block.kind === kind);
/** An explainer or diagram that uses this kind of drawing, with the walk ones first because they move. */
export function exampleFigure(course: KitCourse, kind: Figure["kind"]): Extract<Block, { kind: "walk" | "figure" }> | undefined {
  const drawn = blocksOf(course).filter((block) => block.kind === "walk" || block.kind === "figure");
  const whole = drawn.find((block) => block.kind === "walk" && block.figure.kind === kind) ?? drawn.find((block) => block.figure.kind === kind);
  if (whole) return whole;
  // Some only turn up as half of a pair. They move on the same steps, so either half stands on its own.
  for (const block of drawn) if (block.figure.kind === "pair") { const half = block.figure.figures.find((one) => one.kind === kind); if (half) return { ...block, figure: half }; }
}
