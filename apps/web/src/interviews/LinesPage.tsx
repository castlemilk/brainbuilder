import { patternOfProblem, practised, talks } from "@brainbuilder/courseware/kit";
import { jumble, programOf, shuffled, type Piece } from "@brainbuilder/courseware/practice";
import { casesHere, type CodingProblem } from "@brainbuilder/learning-model";
import { useEffect, useMemo, useState } from "react";
import { ActionLink, Button } from "../design/components";
import { Rich } from "../design/course";
import { LanguagePicker } from "../design/icons";
import { ArrowRight, RotateCcw } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { useCodeLanguage } from "../stepper/language";
import { Shown } from "../workbench/Shown";
import { answerFor } from "../workbench/work";
import { HereVerdict, useHereCheck } from "./HereCheck";
import { Sheet } from "./Sheet";
import { changeInterviews, interviewsHref } from "./store";

/** Every line's here. Putting them in order is most of the thinking and none of the typing, which suits a phone. */
export function LinesPage({ problem, onNavigate }: { problem: CodingProblem; onNavigate: Navigate }) {
  const [language, keep] = useCodeLanguage();
  useEffect(() => { document.title = `Put it in order: ${problem.title} — Brainbuilder`; }, [problem]);
  return <Lines key={language} problem={problem} language={language} onLanguage={keep} onNavigate={onNavigate} />;
}
function Lines({ problem, language, onLanguage, onNavigate }: { problem: CodingProblem; language: ReturnType<typeof useCodeLanguage>[0]; onLanguage: (language: ReturnType<typeof useCodeLanguage>[0]) => void; onNavigate: Navigate }) {
  const { above, loose, below } = useMemo(() => jumble(language, answerFor(problem, language).answer), [problem, language]), pool = useMemo(() => shuffled(loose, problem.id), [loose, problem.id]);
  const [placed, setPlaced] = useState<number[]>([]), [said, setSaid] = useState(""), [hint, setHint] = useState<number>(), { result, busy, check, clear } = useHereCheck(problem);
  const byId = new Map(loose.map((one) => [one.id, one])), left = pool.filter((one) => !placed.includes(one.id)), full = left.length === 0, won = !!result?.passed;
  const put = (one: Piece) => { clear(); setHint(undefined); setPlaced([...placed, one.id]); setSaid(`Line ${placed.length + 1} of ${loose.length}: ${one.text}`); };
  const take = (id: number) => { clear(); setHint(undefined); setPlaced(placed.filter((one) => one !== id)); setSaid(`Took out ${byId.get(id)!.text}`); };
  const talk = talks[problem.id], pattern = patternOfProblem(problem.id);
  const code = programOf(language, [...above, ...placed.map((id) => byId.get(id)!), ...below]);
  // Some lines can go either way round, so this only says where it stops matching ours, once it's been run and it's wrong.
  const slip = () => { const at = placed.findIndex((id, i) => byId.get(id)!.text !== loose[i].text || byId.get(id)!.deep !== loose[i].deep); setHint(at); };
  const row = (one: Piece) => ({ paddingInlineStart: `${12 + one.deep * 6}px` });
  return <Sheet back={{ href: interviewsHref, label: "Back to the interview course" }} steps={2} current={won ? 1 : 0} label="Part" aside={<LanguagePicker language={language} onPick={onLanguage} />} onNavigate={onNavigate}>
    <div className="iv-lines"><div className="iv-lines-ask"><h1>{problem.title}</h1><p>{problem.ask}</p><p className="iv-eg"><Shown values={problem.examples[0].input} /> gives <Shown values={[problem.examples[0].output]} /></p></div>
      <section className="iv-code" aria-label="Your code"><ol>
        {above.map((one) => <li key={one.id} data-given="true" style={row(one)}><code>{one.text}</code></li>)}
        {placed.map((id, i) => <li key={id} data-slip={hint === i || undefined}><button type="button" disabled={won} style={row(byId.get(id)!)} aria-label={`Take out line ${i + 1}: ${byId.get(id)!.text}`} onClick={() => take(id)}><code>{byId.get(id)!.text}</code></button></li>)}
        {left.map((one, i) => <li key={`gap${one.id}`} data-gap={i === 0 ? "next" : "later"}><span className="sr-only">Empty</span></li>)}
        {below.map((one) => <li key={one.id} data-given="true" style={row(one)}><code>{one.text}</code></li>)}
      </ol></section>
      <p className="sr-only" aria-live="polite">{said}</p>
      {!full && <section className="iv-pool" aria-label="Lines to place"><p>Tap the line that comes next. Tap one you’ve placed to take it back.</p><div>{left.map((one) => <button key={one.id} type="button" onClick={() => put(one)}><code>{one.text}</code></button>)}</div></section>}
      {full && !won && <div className="ck-keys"><Button disabled={busy} onClick={() => check(language, code, () => changeInterviews((state) => practised(state, "lines", problem.id, Date.now())))}>{busy ? "Running…" : "Run it"}</Button><Button variant="secondary" onClick={() => { clear(); setHint(undefined); setPlaced([]); }}><RotateCcw size={18} aria-hidden="true" />Start over</Button></div>}
      <div aria-live="polite">{result && <HereVerdict result={result} />}
        {result && !won && (hint === undefined ? <button type="button" className="ck-link-key" onClick={slip}>Where does it first go wrong?</button> : <p className="iv-slip">{hint < 0 ? "It’s the same as ours, so try running it again." : `Line ${hint + 1} of yours is the first that isn’t where ours is. Take it out, and everything after it.`}</p>)}
        {won && <section className="iv-end"><h2>{pattern ? pattern.name : "That’s it"}</h2><p>{talk ? <Rich>{talk.clue}</Rich> : problem.summary}</p><div className="ck-keys"><ActionLink href={`/interviews/round/${problem.id}`} onNavigate={onNavigate}>Now write it yourself<ArrowRight size={20} aria-hidden="true" /></ActionLink><ActionLink variant="secondary" href={interviewsHref} onNavigate={onNavigate}>Later</ActionLink></div></section>}</div>
    </div>
  </Sheet>;
}
export const canOrder = (problem: CodingProblem) => !!casesHere(problem);
