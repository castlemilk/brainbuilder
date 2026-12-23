import { open, type Answer, type TypedLanguage } from "./book";

export type { Answer, TypedLanguage };
const books: Record<TypedLanguage, () => Promise<string>> = {
  typescript: async () => (await import("./typescript")).typescript,
  java: async () => (await import("./java")).java,
  cpp: async () => (await import("./cpp")).cpp,
  go: async () => (await import("./go")).go,
};
const kept = new Map<TypedLanguage, Promise<Record<string, Answer>>>();
/** The starting code and worked answer for every problem. `names` says what each problem's function is called. A language is only fetched when somebody picks it. */
export function answersIn(language: TypedLanguage, names: Readonly<Record<string, string>>): Promise<Record<string, Answer>> {
  const found = kept.get(language) ?? books[language]().then((raw) => open(language, raw, names)); kept.set(language, found); return found;
}
