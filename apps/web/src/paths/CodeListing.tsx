import type { CodeTraceBlock } from "@brainbuilder/courseware";
import { useId, useState } from "react";
import { FigureView } from "../design/course";

const names: Record<string, string> = { javascript: "JavaScript", typescript: "TypeScript", python: "Python" };
const lastKey = "brainbuilder.code-language";
const last = () => { try { return localStorage.getItem(lastKey); } catch { return null; } };

/** The whole program, in the language you'd rather read. It remembers which. */
export function CodeListing({ blocks }: { blocks: readonly CodeTraceBlock[] }) {
  const languages = [...new Set(blocks.map((block) => block.language))];
  const [wanted, setWanted] = useState(last), name = useId();
  const language = languages.find((one) => one === wanted) ?? languages[0];
  function choose(one: string) { setWanted(one); try { localStorage.setItem(lastKey, one); } catch { /* It's only a preference. */ } }
  return <div className="ck-listing">
    {languages.length > 1 && <fieldset className="ck-switch"><legend className="sr-only">Language</legend>{languages.map((one) => <label key={one}><input type="radio" name={name} checked={one === language} onChange={() => choose(one)} /><span>{names[one] ?? one}</span></label>)}</fieldset>}
    {blocks.filter((block) => block.language === language).map((block) => <div key={block.id} id={block.id}><FigureView figure={{ kind: "code", label: `${block.title}, in ${names[block.language] ?? block.language}`, language: block.language === "python" ? "python" : "javascript", code: block.code, frames: [{ lines: [] }] }} /></div>)}
  </div>;
}
