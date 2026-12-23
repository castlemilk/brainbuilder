import type { Language } from "@brainbuilder/courseware/runner";
import { algorithmChapters } from "@brainbuilder/courseware/kit";
import { entries } from "@brainbuilder/courseware/explorer";
import { useState } from "react";
import { Button } from "../components";
import { BookOpen, Check, Eye, glyphs, Heart, LanguageMark, languageNames, languageOrder, LanguagePicker, Play, TopicIcon } from "../icons";
import { Chapter } from "./Chapter";

const terms: Record<Language, string> = {
  javascript: "The community’s logo, under the MIT licence.", typescript: "Microsoft’s own blue mark. Its shape can’t change.", python: "The Python Software Foundation’s logo, only to mean Python, and never redrawn.",
  cpp: "The C++ Foundation’s logo, unchanged, without looking like they endorse us.", java: "Oracle’s logos need a licence, so this is our own plain badge.", go: "Its makers want asking before it sits near another logo, so this is our own plain badge for now.",
};
export function Icons() {
  const [language, setLanguage] = useState<Language>("typescript");
  return <Chapter title="Icons" intro="Rounded ink lines with one part that’s lit. The lit part is what the icon is about, and it’s yellow, like everything else that’s on.">
    <div className="bk-glyph-how"><div><Eye size={96} /><Heart size={96} /><BookOpen size={96} /></div>
      <ul><li><strong>One grid</strong><p>24 across, with a 2 point line and round ends. Never smaller than 16.</p></li><li><strong>One lit part</strong><p>If nothing deserves the light, nothing gets it. A plain arrow is all line.</p></li><li><strong>Words stay</strong><p>A tab or a button keeps its label. Only close, back and save go without, and they still say their name to a screen reader.</p></li></ul></div>
    {Object.entries(glyphs).map(([group, all]) => <section key={group} className="bk-glyphs"><h3>{group}</h3><ul>{all.map(([One, name]) => <li key={name}><One size={28} />{name}</li>)}</ul></section>)}
    <h3 className="bk-sub">On things you press</h3>
    <div className="bk-row bk-glyph-keys"><Button><Play size={20} />Run it</Button><Button variant="secondary"><Check size={20} />Check it</Button><Button variant="quiet"><BookOpen size={20} />Explain it</Button></div>
    <h3 className="bk-sub">Topics and algorithms</h3>
    <p className="bk-note">Each picture is the idea itself, on the blue bench. White is a thing, yellow is the one that matters just now, and red is what moves. Two ways of doing the same job never look alike.</p>
    <ul className="bk-topics">{algorithmChapters.map((one) => <li key={one.id}><TopicIcon id={one.id} size={76} />{one.title}</li>)}</ul>
    <ul className="bk-topics">{entries.map((one) => <li key={one.id}><TopicIcon id={one.id} size={60} />{one.title}</li>)}</ul>
    <h3 className="bk-sub">Languages</h3>
    <p className="bk-note">These belong to other people. They only say which language some code is in, always beside its name, just as their makers drew them.</p>
    <ul className="bk-marks">{languageOrder.map((one) => <li key={one}><i><LanguageMark language={one} size={44} /></i><strong>{languageNames[one]}</strong><p>{terms[one]}</p></li>)}</ul>
    <div className="bk-pick"><LanguagePicker language={language} onPick={setLanguage} start /></div>
    <p className="bk-note">Python and its logo are trademarks of the Python Software Foundation. TypeScript is a trademark of Microsoft, Java of Oracle and Go of Google. Brainbuilder isn’t connected to any of them.</p>
  </Chapter>;
}
