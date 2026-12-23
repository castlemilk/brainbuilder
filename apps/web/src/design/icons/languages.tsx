import type { Language } from "@brainbuilder/courseware/runner";
import cpp from "./marks/cpp.svg";
import javascript from "./marks/javascript.svg";
import python from "./marks/python.svg";
import typescript from "./marks/typescript.svg";

export const languageNames: Record<Language, string> = { javascript: "JavaScript", typescript: "TypeScript", python: "Python", java: "Java", cpp: "C++", go: "Go" };
/** The order they're offered in. */
export const languageOrder: readonly Language[] = ["javascript", "typescript", "python", "java", "cpp", "go"];
const marks: Partial<Record<Language, string>> = { javascript, typescript, python, cpp };
/** The language's own mark, just as its makers drew it. It's always beside the name, so it's hidden from screen readers. Java's needs a licence and Go's makers want asking first, so those two have plain badges. */
export function LanguageMark({ language, size = 22 }: { language: Language; size?: number }) {
  const file = marks[language];
  if (file) return <img className="bb-mark" src={file} alt="" width={size} height={size} />;
  return <svg className="bb-mark" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#101538" /><path d={language === "go" ? "M10.7 9.2a3.3 3.3 0 1 0 .3 3H8.6M18.3 11.9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0" : "M14.5 6.5v7.7a3 3 0 0 1-5.9.8"} fill="none" stroke="#FFC800" strokeWidth={language === "go" ? 2 : 2.8} strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
/** What the page can and can't do with a language, said once where somebody picks it. */
export const checkedOnServer = (language: Language) => language === "javascript" || language === "typescript" || language === "python";
