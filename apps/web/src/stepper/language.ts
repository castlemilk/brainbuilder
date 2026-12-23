import { languages, type Language } from "@brainbuilder/courseware/runner";
import { useState } from "react";

const key = "brainbuilder.code-language";
/** The language somebody reads and writes in, kept from page to page. */
export function useCodeLanguage() {
  const [language, setLanguage] = useState<Language>(() => { try { const kept = localStorage.getItem(key); return languages.find((one) => one === kept) ?? "javascript"; } catch { return "javascript"; } });
  return [language, (next: Language) => { setLanguage(next); try { localStorage.setItem(key, next); } catch { /* It still works for this visit. */ } }] as const;
}
