import type { Language } from "../runner";
import type { LayerId, WaveKind } from "./earth";
/**
 * The course kit. A course is data: pictures are drawn from states, and every number on the page comes from the
 * same place the explanation does. Web and native draw it, neither of them decides anything.
 *
 * Words can carry three marks: **strong**, `code`, and [[term]] or [[term|as it reads here]], which opens that
 * word's card.
 */
export type Words = string;

export const pictureIds = [
  "card-drawer", "coat-rail", "sorted-cards", "first-broken", "markers", "rain-cloud", "hillside", "street", "pebble-tank", "tray",
  "apprentice-reading", "apprentice-asleep", "apprentice-looking",
  "plates", "cold-glass", "food-chain", "station", "old-letter", "ball-game", "bus-window", "cat-book", "blue-cushion", "fallen-tower", "notes-and-phone", "counter-bag", "three-blues", "sweet-jar", "ten-beads",
  "earth-cutaway", "drill-rig", "quake-drum", "slow-putty", "puzzle-globe", "fault-blocks", "volcano", "island-belt",
] as const;
export type PictureId = (typeof pictureIds)[number];

/** A word with a card behind it. Say what it means first, then one more thing worth knowing. */
export type Term = { id: string; word: string; means: Words; more?: Words; also?: readonly string[]; lesson?: string; machine?: string };

/* ---------- Figures: one drawing, several states ---------- */
export type Mark = "plain" | "now" | "keep" | "gone" | "good" | "bad";
/** Give a cell an id and it keeps being the same thing from step to step, so a swap is seen as a swap. */
export type Cell = { text: string; mark?: Mark; under?: string; id?: string; /** A coloured counter over the word, for counting things out of a bag. */ dot?: "blue" | "red" | "yellow" | "white" };
export type Pointer = { at: number; label: string };
/** A frame drawn round a stretch of cells, both ends included. */
export type Span = { from: number; to: number; label?: string };
export type Count = { label: string; value: number | string };
export type RowFrame = { cells: readonly Cell[]; pointers?: readonly Pointer[]; span?: Span; /** Space to keep under it for this many pointers, one on another, when the frames can't say. */ room?: number };
export type CellsFrame = RowFrame & { count?: Count };
export type RowsFrame = { rows: readonly (RowFrame & { name: string })[]; count?: Count };
export type GridFrame = { head?: readonly string[]; rows: readonly { name?: string; cells: readonly Cell[] }[]; count?: Count };
/** `x` and `y` are percentages. A node keeps its id, so moving one is seen. */
export type NetNode = { id: string; text: string; x: number; y: number; mark?: Mark; note?: string };
export type NetLink = { from: string; to: string; mark?: Mark; label?: string; /** Curves away from the straight line, for links that go back. */ bend?: number };
export type NetFrame = { nodes: readonly NetNode[]; links: readonly NetLink[]; pointers?: readonly { at: string; label: string }[]; count?: Count; /** Things kept on the side, such as a queue or the answer so far. */ kept?: readonly { label: string; items: readonly string[] }[] };
export type Line = { id: string; label: string; points: readonly (readonly [number, number])[] };
export type ChartFrame = { show: readonly string[]; at?: number };
export type FlowNode = { id: string; label: string; detail?: string; x: number; y: number; picture?: PictureId };
export type FlowLink = { from: string; to: string; label?: string; bend?: number };
export type Spot = { id: string; x: number; y: number; label: string; body: Words };
export type Bar = { label: string; value: number; shown?: string; mark?: "plain" | "now" | "good" | "bad" };
export type Figure =
  /** A row of things in order: lists, lines, timelines of steps. */
  | { kind: "cells"; label: string; /** Draw each number as tall as it's worth. */ tall?: boolean; frames: readonly CellsFrame[] }
  /** Several rows together: what goes in, what's kept on the side, and what comes out. */
  | { kind: "rows"; label: string; frames: readonly RowsFrame[] }
  /** Small squares in rows and columns: a map, a board, or answers filled in one by one. */
  | { kind: "grid"; label: string; frames: readonly GridFrame[] }
  /** Things and the links between them: chains, trees and networks. */
  | { kind: "net"; label: string; arrows?: boolean; /** Height for its width. 0.5 unless it needs more. */ tall?: number; frames: readonly NetFrame[] }
  /** Lines on axes. `at` puts a marker on the lines and reads them out. */
  | { kind: "chart"; label: string; x: { label: string; max: number }; y: { label: string; max: number }; lines: readonly Line[]; frames: readonly ChartFrame[] }
  /** Places and the ways between them: cycles, chains of cause, decisions. */
  | { kind: "flow"; label: string; nodes: readonly FlowNode[]; links: readonly FlowLink[]; frames: readonly { lit: readonly string[] }[] }
  /** A picture with places to press. */
  | { kind: "picture"; label: string; picture: PictureId; spots: readonly Spot[]; frames: readonly { spots: readonly string[] }[] }
  /** Two things side by side, point by point. */
  | { kind: "compare"; label: string; sides: readonly [CompareSide, CompareSide]; frames: readonly { points: number }[] }
  /** Amounts, longest at the full width. */
  | { kind: "bars"; label: string; max?: number; frames: readonly { bars: readonly Bar[] }[] }
  /** Code with the lines being talked about lit. */
  | { kind: "code"; label: string; language: Language; code: string; frames: readonly { lines: readonly number[] }[] }
  | { kind: "timeline"; label: string; events: readonly { when: string; title: string; body: Words }[]; frames: readonly { at: number }[] }
  | { kind: "table"; label: string; head: readonly string[]; rows: readonly (readonly Words[])[]; frames: readonly { row?: number }[] }
  /** The Earth in 3D: turn it, cut it open, go down into it, or light up the edges of its plates. */
  | { kind: "earth"; label: string; frames: readonly EarthFrame[] }
  /** Waves from one earthquake, traced through the Earth. */
  | { kind: "waves"; label: string; frames: readonly WavesFrame[] }
  /** A slice of ground that moves: plates parting, meeting or sliding, a hot spot, or the mantle turning over. */
  | { kind: "ground"; label: string; scene: GroundScene; frames: readonly GroundFrame[] }
  /** Two drawings that move together, such as code and the list it's working on. */
  | { kind: "pair"; label: string; figures: readonly [Figure, Figure]; frames: readonly object[] };
export type EdgeKind = "apart" | "together" | "past";
export type EarthFrame = { /** Cut a wedge out, so the layers show. */ open?: boolean; lit?: LayerId; /** How far down the probe is, in km. */ depth?: number; /** Draw where plates meet: all of them, or one kind lit. */ edges?: EdgeKind | "all"; /** The place that faces you, as longitude and latitude. */ face?: readonly [number, number] };
export type WavesFrame = { waves: readonly WaveKind[]; /** How long since it started. Leave it out for the whole journey. */ minutes?: number; /** Radius of the core in km, when it isn't the real one. */ core?: number; /** Draw what's inside, instead of leaving it to be worked out. */ inside?: boolean; /** Leave the inner core out, as everybody did until 1936. */ plain?: boolean; /** Mark the stretch where nothing straight arrives. */ shadow?: boolean };
export type GroundScene = "ridge" | "trench" | "crash" | "slide" | "turning" | "hotspot";
/** `at` runs from 0 to 1 and moves the whole scene. On a slide, `pulled` and `slipped` are metres instead. */
export type GroundFrame = { at: number; pulled?: number; slipped?: number; count?: Count };
export type CompareSide = { title: string; picture?: PictureId; points: readonly Words[] };

/* ---------- Blocks: what a step of a lesson is made of ---------- */
export type Choice = { text: Words; right?: true; why: Words };
export type Knob = { id: string; label: string; min: number; max: number; step: number; start: number; show?: (value: number) => string };
export type Knobs = Record<string, number>;
/** Marks a piece that makes sense without the lesson around it. It turns up in For you, as well as where it belongs. */
export type OnItsOwn = { feed?: { /** When the piece's own title needs the lesson. */ title?: string; /** What to know before you look. */ lead?: Words } };
export type Block = OnItsOwn & (
  | { kind: "say"; text: readonly Words[] }
  /** The explainer. One drawing, one thing said about it at a time. Step n uses frame n. */
  | { kind: "walk"; id: string; title: string; figure: Figure; steps: readonly { title?: string; text: Words }[] }
  | { kind: "figure"; id: string; figure: Figure; caption: Words }
  /** The same answer at three depths. The reader picks. */
  | { kind: "depth"; id: string; question: string; levels: readonly [Words, Words, Words] }
  /** What people usually think, and what really happens. */
  | { kind: "trap"; think: Words; really: Words; why: Words }
  | { kind: "check"; id: string; ask: Words; choices: readonly Choice[] }
  /** A number you commit to before you're told. */
  | { kind: "guess"; id: string; ask: Words; min: number; max: number; step: number; start: number; unit: string; answer: number; near: number; why: Words }
  | { kind: "order"; id: string; ask: Words; items: readonly string[]; why: Words }
  | { kind: "sort"; id: string; ask: Words; bins: readonly string[]; items: readonly { text: string; bin: number; why: Words }[] }
  /** Change something and see what it does. The drawing and the sentence are worked out from the knobs. */
  | { kind: "model"; id: string; title: string; text: Words; knobs: readonly Knob[]; figure: (knobs: Knobs) => Figure; says: (knobs: Knobs) => string; goal?: { text: Words; met: (knobs: Knobs) => boolean; done: Words } }
  /** An example worked through with you. The later steps are yours. */
  | { kind: "worked"; id: string; title: string; problem: Words; steps: readonly WorkedStep[] }
  /** You run it. The drawing waits for your move and changes when it's right, so frame n waits for turn n. */
  | { kind: "drive"; id: string; title: string; text: Words; figure: Figure; turns: readonly { ask: Words; choices: readonly Choice[] }[]; done: Words }
  /** A whole answer, in whichever language the reader writes. It's the same one the problem's own page shows. */
  | { kind: "program"; id: string; title: string; text: Words; /** The problem it answers. */ problem: string }
  | { kind: "aside"; tone: "why" | "wild" | "story"; title: string; text: Words; picture?: PictureId }
  | { kind: "machine"; machine: string; text: Words }
  /** Say it back. Kept with the lesson, never marked. */
  | { kind: "explain"; id: string; ask: Words; ours: Words }
);
export type WorkedStep = { say: Words; yours?: { ask: Words; choices: readonly Choice[] } };
export type BlockKind = Block["kind"];

export type Section = { id: string; title: string; blocks: readonly Block[] };
/** An idea to leave with, and the question that brings it back later. */
export type Keep = { id: string; idea: Words; ask: Words; choices: readonly Choice[] };
export type KitLesson = {
  id: string; title: string;
  /** What you'll be able to do. Finishes "By the end you can…". */
  promise: string;
  minutes: number; picture?: PictureId;
  sections: readonly Section[];
  keeps: readonly Keep[];
  /** The check that counts towards finishing, for lessons that had one before they were rebuilt. */
  final?: readonly { ask: Words; choices: readonly Choice[] }[];
};
/** A lesson with no course round it. It opens on the picture and a question, and it's over in about two minutes. */
export type ShortLesson = KitLesson & { picture: PictureId; subject: string; sources?: readonly KitSource[] };
export type KitSource = { title: string; by: string; url: string; for: string };
export type KitCourse = {
  id: string; version: number; title: string; subject: string; picture: PictureId;
  promise: string; opening: Words;
  can: readonly string[];
  terms: readonly Term[];
  lessons: readonly KitLesson[];
  sources: readonly KitSource[];
};
