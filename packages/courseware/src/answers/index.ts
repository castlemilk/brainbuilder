import { open, type Answer, type TypedLanguage } from "./book";
import { cpp } from "./cpp";
import { go } from "./go";
import { java } from "./java";
import { typescript } from "./typescript";

export type { Answer, TypedLanguage };
const books: Record<TypedLanguage, string> = { typescript, java, cpp, go }, kept = new Map<TypedLanguage, Record<string, Answer>>();
/** The starting code and worked answer for every problem. `names` says what each problem's function is called. */
export function answersIn(language: TypedLanguage, names: Readonly<Record<string, string>>): Record<string, Answer> {
  const found = kept.get(language) ?? open(language, books[language], names); kept.set(language, found); return found;
}
