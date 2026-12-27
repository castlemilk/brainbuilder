import type { CodingLanguage } from "../coding";
import { javascript } from "./javascript";
import { python } from "./python";

const open = (raw: string) => new Map(raw.split(/^# (?=[a-z][a-z-]+$)/m).slice(1).map((entry) => { const end = entry.indexOf("\n"); return [entry.slice(0, end).trim(), `${entry.slice(end + 1).trim()}\n`] as const; }));
const books = { javascript: open(javascript), python: open(python) };
/** The answers people are shown. */
export const clearAnswers = (id: string): Record<CodingLanguage, string> => ({ javascript: books.javascript.get(id)!, python: books.python.get(id)! });
