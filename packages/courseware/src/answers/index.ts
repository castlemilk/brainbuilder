import { open, type Answer, type TypedLanguage } from "./book";
import { cpp } from "./cpp";
import { go } from "./go";
import { java } from "./java";
import { typescript } from "./typescript";
import { cpp as cppHere } from "./here/cpp";
import { go as goHere } from "./here/go";
import { java as javaHere } from "./here/java";
import { typescript as typescriptHere } from "./here/typescript";
import { files } from "./here";

export type { Answer, TypedLanguage };
const books: Record<TypedLanguage, string> = { typescript: typescript + typescriptHere, java: java + javaHere, cpp: cpp + cppHere, go: go + goHere }, kept = new Map<TypedLanguage, Record<string, Answer>>();
const ready = new Set<string>(), coming = new Map<string, Promise<void>>();
/** Fetches the answers for one set of problems. Hands back nothing at all when they're already here, or were all along. */
export function loadAnswers(set: string | undefined): Promise<void> | undefined {
  if (set === undefined || !Object.hasOwn(files, set) || ready.has(set)) return undefined;
  const now = coming.get(set) ?? files[set]().then((more) => { for (const language of Object.keys(books) as TypedLanguage[]) books[language] += more[language]; kept.clear(); ready.add(set); }).catch((error: unknown) => { coming.delete(set); throw error; });
  coming.set(set, now); return now;
}
/** Every answer there is, for the checks that go through them all. */
export const loadEveryAnswer = async () => { await Promise.all(Object.keys(files).map(loadAnswers)); };
/** The starting code and worked answer for every problem that's been fetched. `names` says what each problem's function is called. */
export function answersIn(language: TypedLanguage, names: Readonly<Record<string, string>>): Record<string, Answer> {
  const found = kept.get(language) ?? open(language, books[language], names); kept.set(language, found); return found;
}
