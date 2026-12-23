import type { Block, Choice, Figure, Keep, KitLesson, OnItsOwn, PictureId, Section, Words } from "../types";

/** Short ways to write a lesson, so the files read as lessons. */
export const ok = (text: Words, why: Words): Choice => ({ text, right: true, why });
export const no = (text: Words, why: Words): Choice => ({ text, why });
export const say = (...text: Words[]): Block => ({ kind: "say", text });
export const check = (id: string, ask: Words, ...choices: Choice[]): Block => ({ kind: "check", id, ask, choices });
export const walk = (id: string, title: string, figure: Figure, steps: readonly (readonly [string, Words])[], feed?: OnItsOwn["feed"]): Block => ({ kind: "walk", id, title, figure, steps: steps.map(([title, text]) => ({ title, text })), ...(feed && { feed }) });
export const drive = (id: string, title: string, text: Words, figure: Figure, turns: readonly (readonly [Words, ...Choice[]])[], done: Words): Block => ({ kind: "drive", id, title, text, figure, turns: turns.map(([ask, ...choices]) => ({ ask, choices })), done });
export const sort = (id: string, ask: Words, bins: readonly string[], ...items: (readonly [string, number, Words])[]): Block => ({ kind: "sort", id, ask, bins, items: items.map(([text, bin, why]) => ({ text, bin, why })) });
export const order = (id: string, ask: Words, items: readonly string[], why: Words): Block => ({ kind: "order", id, ask, items, why });
export const trap = (think: Words, really: Words, why: Words, feed: OnItsOwn["feed"] | null = {}): Block => ({ kind: "trap", think, really, why, ...(feed && { feed }) });
export const depth = (id: string, question: string, ...levels: [Words, Words, Words]): Block => ({ kind: "depth", id, question, levels });
export const explain = (ask: Words, ours: Words): Block => ({ kind: "explain", id: "say", ask, ours });
export const shown = (id: string, figure: Figure, caption: Words): Block => ({ kind: "figure", id, figure, caption });
export const guess = (id: string, ask: Words, answer: number, unit: string, why: Words, { min = 0, max, step = 1, start, near }: { min?: number; max: number; step?: number; start: number; near: number }): Block => ({ kind: "guess", id, ask, min, max, step, start, unit, answer, near, why });
export const part = (id: string, title: string, ...blocks: Block[]): Section => ({ id, title, blocks });
export const keep = (id: string, idea: Words, ask: Words, ...choices: Choice[]): Keep => ({ id, idea, ask, choices });
export const last = (ask: Words, ...choices: Choice[]) => ({ ask, choices });
export const lesson = (id: string, title: string, promise: string, minutes: number, picture: PictureId, sections: readonly Section[], keeps: Keep | readonly Keep[], ...final: ReturnType<typeof last>[]): KitLesson => ({ id, title, promise, minutes, picture, sections, keeps: Array.isArray(keeps) ? keeps : [keeps as Keep], final });
