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
] as const;
export type PictureId = (typeof pictureIds)[number];

/** A word with a card behind it. Say what it means first, then one more thing worth knowing. */
export type Term = { id: string; word: string; means: Words; more?: Words; also?: readonly string[]; lesson?: string; machine?: string };

/* ---------- Figures: one drawing, several states ---------- */
export type Mark = "plain" | "now" | "keep" | "gone" | "good" | "bad";
export type Cell = { text: string; mark?: Mark; under?: string };
export type CellsFrame = { cells: readonly Cell[]; pointers?: readonly { at: number; label: string }[]; count?: { label: string; value: number | string } };
export type Line = { id: string; label: string; points: readonly (readonly [number, number])[] };
export type ChartFrame = { show: readonly string[]; at?: number };
export type FlowNode = { id: string; label: string; detail?: string; x: number; y: number; picture?: PictureId };
export type FlowLink = { from: string; to: string; label?: string; bend?: number };
export type Spot = { id: string; x: number; y: number; label: string; body: Words };
export type Bar = { label: string; value: number; shown?: string; mark?: "plain" | "now" | "good" | "bad" };
export type Figure =
  /** A row of things in order: lists, lines, timelines of steps. */
  | { kind: "cells"; label: string; frames: readonly CellsFrame[] }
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
  | { kind: "code"; label: string; language: "javascript" | "python"; code: string; frames: readonly { lines: readonly number[] }[] }
  | { kind: "timeline"; label: string; events: readonly { when: string; title: string; body: Words }[]; frames: readonly { at: number }[] }
  | { kind: "table"; label: string; head: readonly string[]; rows: readonly (readonly Words[])[]; frames: readonly { row?: number }[] }
  /** Two drawings that move together, such as code and the list it's working on. */
  | { kind: "pair"; label: string; figures: readonly [Figure, Figure]; frames: readonly object[] };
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
};
export type KitSource = { title: string; by: string; url: string; for: string };
export type KitCourse = {
  id: string; version: number; title: string; subject: string; picture: PictureId;
  promise: string; opening: Words;
  can: readonly string[];
  terms: readonly Term[];
  lessons: readonly KitLesson[];
  sources: readonly KitSource[];
};
