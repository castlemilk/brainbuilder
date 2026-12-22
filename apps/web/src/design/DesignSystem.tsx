import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { foundation, designPrinciples } from "@brainbuilder/design-system";
import { ActionLink, Button, ChoiceGroup, LearningRow, PageHeader, SearchField, TextField, Section } from "./components";
import { ScreenState, StateNotice } from "../states/ScreenState";
import "./catalogue.css";
import { ReferenceLibrary } from "./ReferenceLibrary";
import { ElementsWorkshop } from "./ElementsWorkshop";

const topics = [
  { title: "Binary search", subject: "Algorithms" },
  { title: "Dynamic programming", subject: "Algorithms" },
  { title: "Compound interest", subject: "Finance" },
];
/** Developer reference: composed from production components; no learner records are written. */
export function DesignSystem({elements=false,references=false}:{elements?:boolean;references?:boolean}) { return references ? <ReferenceLibrary/> : elements ? <ElementsWorkshop/> : <FoundationsWorkshop/>; }
function FoundationsWorkshop() {
  const [mode,setMode] = useState("system"), [query,setQuery] = useState(""), [timing,setTiming] = useState("due"), [saved,setSaved] = useState(false), [retried,setRetried] = useState(false);
  const [systemDark,setSystemDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  useEffect(() => { const media=window.matchMedia("(prefers-color-scheme: dark)"); const update=()=>setSystemDark(media.matches); media.addEventListener("change",update); return ()=>media.removeEventListener("change",update); }, []);
  const effectiveMode = mode === "system" ? systemDark ? "dark" : "light" : mode === "dark" ? "dark" : "light";
  const results = topics.filter(topic => topic.title.toLowerCase().includes(query.toLowerCase()));
  return <div className="bb-system bb-catalogue" data-bb-theme={mode === "system" ? undefined : mode}>
    <aside className="bb-catalogue-nav"><a href="/" className="bb-catalogue-brand">Brainbuilder</a><nav aria-label="Design reference">{["Foundations","Actions","Choices","Fields","Learning rows","States","Composition"].map(title => <a key={title} href={`#${title.toLowerCase().replaceAll(" ","-")}`}>{title}</a>)}<a href="/design-system/elements">Elements and motion</a><a href="/design-system/references">Patterns and assets</a></nav><a href="/reviews">Back to the app<ArrowRight size={18} aria-hidden="true" /></a></aside>
    <main className="bb-page">
      <PageHeader title="The learning workspace.">A shared language for focused study, from the first session to the next review.</PageHeader>
      <ChoiceGroup label="Preview appearance" choices={[{value:"system",label:"System"},{value:"light",label:"Light"},{value:"dark",label:"Dark"}]} value={mode} onChange={setMode} />
      <section id="foundations" className="bb-catalogue-section">
        <h2>Foundations</h2><p>Warm paper, quiet sage and a deliberate teal. Serif headings give learning a voice; clear body text keeps the work readable.</p>
        <div className="bb-palette">{(["canvas","surface","ink","muted","boundary","action","selection","danger"] as const).map(name => <div key={name}><span style={{background:`var(--bb-${name})`}} /><strong>{name}</strong><code>{foundation.color[effectiveMode][name]}</code></div>)}</div>
        <div className="bb-type-specimen"><h1>Make room for the idea.</h1><h2>Your next session</h2><h3>One concept at a time</h3><p>Body text stays at 17 pixels, with space to read, choose and explain. Longer lines stop at a comfortable reading measure.</p><small>Supporting detail stays readable. Numbers use tabular spacing when compared.</small></div>
        <dl className="bb-rules">{designPrinciples.map(item => <div key={item.title}><dt>{item.title}</dt><dd>{item.detail}</dd></div>)}</dl>
      </section>
      <section id="actions" className="bb-catalogue-section"><h2>Actions</h2><p>One primary action per decision. Navigation uses links; an action on this screen uses a button.</p>
        <div className="bb-demo-actions"><ActionLink href="/learn">Start session<ArrowRight size={18} aria-hidden="true" /></ActionLink><Button variant="secondary" aria-pressed={saved} onClick={() => setSaved(!saved)}>{saved ? "Saved example" : "Save example"}</Button><ActionLink href="/progress" variant="quiet">Back to progress</ActionLink></div>
        <div className="bb-demo-actions"><Button loading>Saving example</Button><Button disabled variant="secondary">Unavailable</Button></div>
        <p role="status">{saved ? "The example is selected. No learning records were changed." : "Try the save control to see its selected state."}</p>
        <details><summary>Use an action</summary><pre>{'<Button variant="secondary" onClick={save}>Save</Button>\n<ActionLink href="/learn">Start session</ActionLink>'}</pre></details>
      </section>
      <section id="choices" className="bb-catalogue-section"><h2>Choices</h2><p>Short options wrap instead of shrinking. Arrow keys, Home and End move selection and focus together.</p><ChoiceGroup label="Example review timing" choices={[{value:"due",label:"Due now"},{value:"upcoming",label:"Upcoming"}]} value={timing} onChange={setTiming}/><p role="status">{timing === "due" ? "Showing the due review example." : "Showing the upcoming review example."}</p></section>
      <section id="fields" className="bb-catalogue-section"><h2>Fields</h2><SearchField label="Find a learning topic" value={query} onChange={setQuery} description="Filters the example learning rows below."/><div style={{marginTop:24}}><TextField label="Example name" placeholder="Your name" description="Use a persistent visible label. A placeholder is only an example."/></div><details><summary>Use a search field</summary><pre>{'<SearchField label="Find a subject" value={query} onChange={setQuery} />'}</pre></details></section>
      <section id="learning-rows" className="bb-catalogue-section"><h2>Learning rows</h2><p>Content carries the collection. Fine dividers separate ideas without turning every item into a card.</p><div aria-live="polite">{results.length ? results.map(topic => <LearningRow key={topic.title} title={topic.title} detail={`${topic.subject} · ${timing === "due" ? "Due review example" : "Upcoming review example"}`} href="/learn"/>) : <ScreenState kind="empty" title="No matching examples" description="Try another word or clear the search." action={{label:"Clear search",onAction:()=>setQuery("")}}/>}</div></section>
      <section id="states" className="bb-catalogue-section"><h2>States</h2><p>Explain what is happening and what the learner can do next. Loading placeholders carry no invented results.</p><ScreenState kind="empty" title="No reviews due right now" description="You can explore another idea or return to an upcoming review." action={{label:"Choose an idea",href:"/learn"}}/><ScreenState kind="loading" title="Loading example…" description="This is the component’s loading state."/><StateNotice title={retried ? "Example recovered" : "Couldn’t save this example"} error={!retried} action={{label:retried ? "Reset example" : "Try again",onAction:()=>setRetried(!retried)}}>{retried ? "The recovery control changed this example state." : "Your existing learning records are preserved."}</StateNotice></section>
      <section id="composition" className="bb-catalogue-section"><h2>Composition</h2><p>Use a single surface for a focused task. Keep supporting collections flat, with the action close to its context.</p><div className="bb-session-example"><h2>Your next session</h2><p>Two ideas, one focused review. This composition is an example.</p><LearningRow title="Binary search" detail="Algorithms"/><LearningRow title="Dynamic programming" detail="Algorithms"/><ActionLink href="/reviews">Open review queue<ArrowRight size={18} aria-hidden="true"/></ActionLink></div><Section title="Across web and native"><p>The same color, spacing and control tokens drive both apps. Native controls keep platform text scaling, familiar touch behavior and system appearance.</p></Section></section>
    </main>
  </div>;
}
