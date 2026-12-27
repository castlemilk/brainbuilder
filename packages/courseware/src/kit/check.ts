import type { Block, Choice, Figure, KitCourse, RowFrame, Words } from "./types";
import { termsIn } from "./words";

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
export const startOf = (block: Extract<Block, { kind: "model" }>) => Object.fromEntries(block.knobs.map((knob) => [knob.id, knob.start]));
/** Every piece of writing in a block, so marks and lengths can be checked wherever they turn up. */
export function wordsIn(block: Block): Words[] {
  const figure = figureIn(block);
  return [...ownWords(block), ...(figure ? figureWords(figure) : [])];
}
function figureWords(figure: Figure): Words[] {
  switch (figure.kind) {
    case "picture": return figure.spots.map((spot) => spot.body);
    case "compare": return figure.sides.flatMap((side) => [...side.points]);
    case "timeline": return figure.events.map((event) => event.body);
    case "table": return figure.rows.flatMap((row) => [...row]);
    case "pair": return figure.figures.flatMap(figureWords);
    default: return [];
  }
}
function ownWords(block: Block): Words[] {
  const choices = (list: readonly Choice[]) => list.flatMap((choice) => [choice.text, choice.why]);
  switch (block.kind) {
    case "say": return [...block.text];
    case "walk": return block.steps.map((step) => step.text);
    case "figure": return [block.caption];
    case "depth": return [...block.levels];
    case "trap": return [block.think, block.really, block.why];
    case "check": return [block.ask, ...choices(block.choices)];
    case "guess": return [block.ask, block.why];
    case "order": return [block.ask, block.why];
    case "sort": return [block.ask, ...block.items.flatMap((item) => [item.text, item.why])];
    case "model": return [block.text, ...(block.goal ? [block.goal.text, block.goal.done] : [])];
    case "worked": return [block.problem, ...block.steps.flatMap((step) => [step.say, ...(step.yours ? [step.yours.ask, ...choices(step.yours.choices)] : [])])];
    case "drive": return [block.text, block.done, ...block.turns.flatMap((turn) => [turn.ask, ...choices(turn.choices)])];
    case "program": return [block.text];
    case "aside": return [block.text];
    case "machine": return [block.text];
    case "explain": return [block.ask, block.ours];
  }
}
export const figureIn = (block: Block): Figure | undefined => (block.kind === "walk" || block.kind === "figure" || block.kind === "drive" ? block.figure : block.kind === "model" ? block.figure(startOf(block)) : undefined);
/** Blocks where the reader commits to something. */
export const asks = (block: Block) => ["check", "guess", "order", "sort", "worked", "drive"].includes(block.kind);

function figureFaults(figure: Figure, where: string): string[] {
  const faults: string[] = [];
  if (!figure.frames.length) faults.push(`${where}: no frames`);
  if (!figure.label.trim()) faults.push(`${where}: the drawing has no label`);
  if (figure.kind === "flow") {
    const ids = new Set(figure.nodes.map((node) => node.id));
    for (const link of figure.links) if (!ids.has(link.from) || !ids.has(link.to)) faults.push(`${where}: link ${link.from} to ${link.to} goes nowhere`);
    for (const frame of figure.frames) for (const lit of frame.lit) if (!ids.has(lit)) faults.push(`${where}: lights ${lit}, which isn't there`);
  }
  if (figure.kind === "picture") for (const frame of figure.frames) for (const spot of frame.spots) if (!figure.spots.some((one) => one.id === spot)) faults.push(`${where}: no spot ${spot}`);
  if (figure.kind === "chart") for (const frame of figure.frames) for (const line of frame.show) if (!figure.lines.some((one) => one.id === line)) faults.push(`${where}: no line ${line}`);
  if (figure.kind === "code") { const lines = figure.code.split("\n").length; for (const frame of figure.frames) for (const line of frame.lines) if (line < 1 || line > lines) faults.push(`${where}: no line ${line}`); }
  const row = ({ cells, pointers = [], span }: RowFrame, step: number) => {
    for (const one of pointers) if (one.at < -1 || one.at > cells.length) faults.push(`${where}: step ${step + 1} points at ${one.at}, off the row`);
    if (span && (span.from < 0 || span.to >= cells.length || span.to < span.from)) faults.push(`${where}: step ${step + 1} frames ${span.from} to ${span.to}, off the row`);
    const ids = cells.flatMap((cell) => cell.id ?? []);
    if (new Set(ids).size !== ids.length) faults.push(`${where}: step ${step + 1} uses a cell twice`);
  };
  if (figure.kind === "cells") figure.frames.forEach(row);
  if (figure.kind === "rows") figure.frames.forEach((frame, step) => frame.rows.forEach((one) => row(one, step)));
  if (figure.kind === "grid") figure.frames.forEach((frame, step) => { const width = frame.head?.length ?? frame.rows[0].cells.length; if (frame.rows.some((one) => one.cells.length !== width)) faults.push(`${where}: step ${step + 1} has uneven rows`); });
  if (figure.kind === "net") figure.frames.forEach((frame, step) => {
    const ids = new Set(frame.nodes.map((node) => node.id));
    if (ids.size !== frame.nodes.length) faults.push(`${where}: step ${step + 1} uses a node twice`);
    for (const link of frame.links) if (!ids.has(link.from) || !ids.has(link.to)) faults.push(`${where}: step ${step + 1} links ${link.from} to ${link.to}, which isn't there`);
    for (const one of frame.pointers ?? []) if (!ids.has(one.at)) faults.push(`${where}: step ${step + 1} points at ${one.at}, which isn't there`);
    for (const node of frame.nodes) if (node.x < 0 || node.x > 100 || node.y < 0 || node.y > 100) faults.push(`${where}: step ${step + 1} puts ${node.id} off the drawing`);
  });
  if (figure.kind === "pair") for (const one of figure.figures) { if (one.frames.length !== figure.frames.length) faults.push(`${where}: the two drawings are out of step`); faults.push(...figureFaults(one, where)); }
  return faults;
}
const choiceFaults = (choices: readonly Choice[], where: string) => (choices.filter((choice) => choice.right).length === 1 && choices.length >= 2 ? [] : [`${where}: needs exactly one right answer`]);

/** Everything that would confuse a reader or break a page. An empty list means the course is ready to show. */
export function courseFaults(course: KitCourse): string[] {
  const faults: string[] = [];
  const terms = new Set(course.terms.map((term) => term.id));
  if (terms.size !== course.terms.length) faults.push("Two words share an id");
  const met = new Set<string>();
  const lessonIds = new Set(course.lessons.map((lesson) => lesson.id));
  for (const term of course.terms) if (term.lesson && !lessonIds.has(term.lesson)) faults.push(`${term.id}: no lesson ${term.lesson}`);
  const mark = (words: Words, where: string) => { for (const term of termsIn(words)) { met.add(term); if (!terms.has(term)) faults.push(`${where}: no word called ${term}`); } };
  for (const lesson of course.lessons) {
    const ids = new Set<string>();
    if (sum(lesson.sections.map((section) => section.blocks.filter(asks).length)) < 2) faults.push(`${lesson.id}: asks fewer than two things`);
    for (const section of lesson.sections) for (const block of section.blocks) {
      const where = `${lesson.id}/${section.id}/${block.kind}`;
      if ("id" in block) { if (ids.has(block.id)) faults.push(`${where}: ${block.id} is used twice`); ids.add(block.id); }
      wordsIn(block).forEach((words) => mark(words, where));
      // Titles are shown as they are, so a mark in one would come out as stars.
      for (const words of [section.title, "title" in block ? block.title : "", ...(block.kind === "walk" ? block.steps.map((step) => step.title ?? "") : block.kind === "sort" ? block.bins : block.kind === "order" ? block.items : [])]) if (/\*\*|`|\[\[/.test(words)) faults.push(`${where}: “${words}” can't carry marks`);
      const figure = figureIn(block);
      if (figure) faults.push(...figureFaults(figure, where));
      if (block.kind === "walk" && block.steps.length !== block.figure.frames.length) faults.push(`${where}: ${block.steps.length} steps and ${block.figure.frames.length} drawings`);
      if (block.kind === "drive") { if (block.figure.frames.length !== block.turns.length + 1) faults.push(`${where}: ${block.turns.length} turns need ${block.turns.length + 1} drawings, and there are ${block.figure.frames.length}`); for (const turn of block.turns) faults.push(...choiceFaults(turn.choices, where)); }
      if (block.kind === "check") faults.push(...choiceFaults(block.choices, where));
      if (block.kind === "worked") { for (const step of block.steps) if (step.yours) faults.push(...choiceFaults(step.yours.choices, where)); if (!block.steps.some((step) => step.yours)) faults.push(`${where}: nothing is left for the reader`); }
      if (block.kind === "guess" && (block.answer < block.min || block.answer > block.max || block.start === block.answer)) faults.push(`${where}: the slider can't reach the answer, or starts on it`);
      if (block.kind === "sort") { for (const item of block.items) if (!block.bins[item.bin]) faults.push(`${where}: ${item.text} has no bin`); if (new Set(block.items.map((item) => item.bin)).size !== block.bins.length) faults.push(`${where}: a bin stays empty`); }
      if (block.kind === "model" && block.goal?.met(startOf(block))) faults.push(`${where}: the goal is already met`);
    }
    lesson.keeps.forEach((keep) => { faults.push(...choiceFaults(keep.choices, `${lesson.id}/${keep.id}`)); [keep.idea, keep.ask, ...keep.choices.flatMap((choice) => [choice.text, choice.why])].forEach((words) => mark(words, keep.id)); });
    lesson.final?.forEach((final) => { faults.push(...choiceFaults(final.choices, `${lesson.id}/final`)); [final.ask, ...final.choices.flatMap((choice) => [choice.text, choice.why])].forEach((words) => mark(words, `${lesson.id}/final`)); });
    if (!lesson.keeps.length) faults.push(`${lesson.id}: nothing to keep`);
  }
  for (const term of terms) if (!met.has(term)) faults.push(`${term} is never used`);
  return faults;
}
