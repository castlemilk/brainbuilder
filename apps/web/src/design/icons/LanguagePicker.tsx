import type { Language } from "@brainbuilder/courseware/runner";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "./glyphs";
import { LanguageMark, languageNames, languageOrder } from "./languages";

/** Shows the language you're in, and opens to the rest. */
export function LanguagePicker({ language, onPick, start }: { language: Language; onPick: (language: Language) => void; /** Opens along its left side, for when it's on the left of the page. */ start?: boolean }) {
  const [open, setOpen] = useState(false), id = useId(), whole = useRef<HTMLDivElement>(null), key = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    whole.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
    const away = (event: Event) => { if (!whole.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away); document.addEventListener("focusin", away);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("focusin", away); };
  }, [open]);
  const close = () => { setOpen(false); key.current?.focus(); };
  return <div className="lang-pick" ref={whole} data-start={start || undefined} onKeyDown={(event) => { if (!open) return; if (event.key === "Escape" || event.key === "Enter") { event.preventDefault(); close(); } event.stopPropagation(); }}>
    <button ref={key} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><LanguageMark language={language} /><span className="sr-only">Language: </span>{languageNames[language]}<ChevronDown size={18} aria-hidden="true" /></button>
    {open && <fieldset className="lang-list" id={id}><legend className="sr-only">Language</legend>
      <div>{languageOrder.map((one) => <label key={one} onClick={(event) => { if (event.detail > 0) setTimeout(close); }}><input type="radio" name={id} checked={one === language} onChange={() => onPick(one)} /><span><i><LanguageMark language={one} /></i>{languageNames[one]}</span></label>)}</div>
      <p>They all run right here, a line at a time. Nothing checks your types first, so a real compiler can be stricter.</p></fieldset>}
  </div>;
}
