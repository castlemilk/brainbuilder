import type { Mark, Words } from "../kit/types";
import type { Language, Value } from "../runner";

/** What somebody can change before it runs. They're handed to the code in this order. */
export type Field =
  | { kind: "numbers"; id: string; label: string; /** Has to be smallest first. */ sorted?: true; most?: number; least?: number }
  | { kind: "number"; id: string; label: string; min: number; max: number }
  | { kind: "word"; id: string; label: string; most?: number };
export type Given = string | number | readonly number[];
export type Values = Record<string, Given>;
/** Said when the run gets to a line. `{name}` is filled in with what's in it at that moment, and so is `{list[i]}`. */
export type Note = Words | { yes?: Words; no?: Words };
/** JavaScript and Python are written with the act. The rest are in `code/`, and are added when the jobs are put together. */
export type Written = Readonly<Record<"javascript" | "python", string> & Partial<Record<Language, string>>>;
export type Act = {
  id: string; title: string;
  /** A line that ends with `//= key` or `#= key` is one worth stopping at, and `notes` says what to say there. */
  code: Written;
  call: Written;
  notes: Record<string, Note>;
  fields: readonly Field[];
  /** When what goes in isn't what's typed: a chain is typed as a row. */
  args?: (values: Values) => readonly unknown[];
  mark?: (name: string, at: number, vars: Record<string, Value>) => Mark | undefined;
  hide?: readonly string[];
  tall?: string;
};
export type Preset = { title: string; values: Values };
export type Entry = {
  id: string; title: string;
  /** The way it goes, in a sentence. */
  idea: Words;
  /** When you'd reach for it. */
  reach: Words;
  time: string; room: string;
  /** What the time means, in plain words. */
  means: Words;
  lesson?: string; problems?: readonly string[];
  kind: "way" | "thing";
  acts: readonly Act[];
};
/** Different ways to do the same job. They take the same things, so any two can run side by side. */
export type Job = {
  id: string; title: string; ask: Words; chapter: string;
  presets: readonly Preset[];
  /** The same job with this many things in it, for seeing how the work grows. */
  more: (size: number) => Values;
  moreIs: Words;
  entries: readonly Entry[];
};
