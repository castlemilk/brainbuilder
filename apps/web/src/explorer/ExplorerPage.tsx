import { entry as findEntry, fieldsFor, growth, jobOf, numbersIn, show, tidyAll, type Act, type Entry, type Field, type Show, type Values } from "@brainbuilder/courseware/explorer";
import type { Language } from "@brainbuilder/courseware/runner";
import { explainer as findExplainer, type Figure } from "@brainbuilder/courseware/kit";
import { findCodingProblem } from "@brainbuilder/learning-model";
import { ArrowLeft, Beside, BookOpen, Code2, Dice, MonitorPlay, X } from "../design/icons/glyphs";
import { useId, useMemo, useRef, useState } from "react";
import { MissingPage } from "../components/RouteContent";
import { RouteLink } from "../components/RouteLink";
import { ActionLink, Button } from "../design/components";
import { LanguagePicker, TopicIcon } from "../design/icons";
import { FigureView, Rich, Slider } from "../design/course";
import type { Navigate } from "../lib/navigation";
import { VideoWalkthrough } from "../practice/VideoWalkthrough";
import { videoForProblems } from "../practice/videos";
import { ExplainerSheet } from "../stepper/Explainer";
import { PlayerBar, stepKeys } from "../stepper/PlayerBar";
import { Sheet } from "../stepper/Sheet";
import { Stage } from "../stepper/Stage";
import { useCodeLanguage } from "../stepper/language";
import { usePlayer } from "../stepper/usePlayer";
import "../courses/courses.css";
import "../practice/practice.css";
import "./explorer.css";

const count = (number: number, one: string) => `${number.toLocaleString()} ${one}${number === 1 ? "" : "s"}`;
export function ExplorerPage({ id, beside, act: wanted, onNavigate }: { id: string; beside?: string; act?: string; onNavigate: Navigate }) {
  const entry = findEntry(id), job = jobOf(id), other = beside && beside !== id ? job?.entries.find((one) => one.id === beside) : undefined;
  if (!entry || !job) return <MissingPage kind="page" onNavigate={onNavigate} />;
  return <Explorer key={job.id} entry={entry} other={other} wanted={wanted} onNavigate={onNavigate} />;
}

function Explorer({ entry, other, wanted, onNavigate }: { entry: Entry; other?: Entry; wanted?: string; onNavigate: Navigate }) {
  const job = jobOf(entry.id)!, act = entry.acts.find((one) => one.id === wanted) ?? entry.acts[0], otherAct = other?.acts.find((one) => one.id === act.id) ?? other?.acts[0];
  const fields = useMemo(() => fieldsFor(otherAct ? [act, otherAct] : [act]), [act, otherAct]);
  const [values, setValues] = useState<Values>(job.presets[0].values), [language, setLanguage] = useCodeLanguage(), [explaining, setExplaining] = useState<Entry>(), [watching, setWatching] = useState(false);
  const given = useMemo(() => tidyAll(fields, values), [fields, values]);
  const one = useMemo(() => show(act, language, given), [act, language, given]), two = useMemo(() => (otherAct ? show(otherAct, language, given) : undefined), [otherAct, language, given]);
  const steps = usePlayer(Math.max(one.beats.length, two?.beats.length ?? 0), one === undefined ? 0 : given);
  const go = (to: { id?: string; beside?: string; act?: string }) => { const next = { id: entry.id, beside: other?.id, act: act.id, ...to }, query = new URLSearchParams({ ...(next.beside && { beside: next.beside }), ...(next.act && next.act !== entry.acts[0].id && { do: next.act }) }).toString(); onNavigate(`/algorithms/${next.id}${query ? `?${query}` : ""}`); };
  const explainer = findExplainer(explaining?.lesson);
  const video = other ? undefined : videoForProblems(entry.problems);
  const lab = useRef<HTMLElement>(null);
  const bringUp = () => lab.current?.scrollIntoView?.({ block: "start", behavior: matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth" });
  // On a phone the keys stay at the bottom, so starting it makes sure every drawing is above them.
  const reveal = () => { const stages = lab.current?.querySelectorAll(".st-stage"), keys = lab.current?.querySelector(".st-bar"); if (!stages?.length || !keys || getComputedStyle(keys).position !== "sticky") return; if (stages[stages.length - 1].getBoundingClientRect().bottom > keys.getBoundingClientRect().top + 8 || stages[0].getBoundingClientRect().top < 0) bringUp(); };
  const player = { ...steps, toggle: () => { if (!steps.playing) reveal(); steps.toggle(); } };
  const inputs = <Inputs key={fields.map((field) => field.id + (field.kind === "numbers" && field.sorted ? "s" : "")).join()} fields={fields} values={given} presets={job.presets.map((preset) => ({ title: preset.title, values: preset.values }))}
    onChange={(next) => { setValues(next); if ((lab.current?.getBoundingClientRect().top ?? 0) < -40) bringUp(); }} />;
  const swaps = job.entries.filter((one) => one.id !== entry.id && one.id !== other?.id);
  return <div className="ck-course ex-page" onKeyDown={stepKeys(player)}>
    <header className="ex-top"><RouteLink className="ex-back" to="/algorithms" onNavigate={onNavigate}><ArrowLeft size={18} aria-hidden="true" />All the jobs</RouteLink>
      <h1>{!other && <TopicIcon id={entry.id} size={72} />}{other ? job.title : entry.title}</h1><p><Rich>{other ? job.ask : entry.idea}</Rich></p></header>
    <section className="ex-lab" ref={lab} data-two={other ? true : undefined} aria-label="Watch it work">
      {entry.acts.length > 1 && <fieldset className="ck-switch"><legend className="sr-only">What to do</legend>{entry.acts.map((one) => <label key={one.id}><input type="radio" name="act" checked={one.id === act.id} onChange={() => go({ act: one.id })} /><span>{one.title}</span></label>)}</fieldset>}
      {two && otherAct && other
        ? <div className="ex-both">{([[entry, one, act], [other, two, otherAct]] as const).map(([which, ran], i) => <Runner key={which.id} entry={which} show={ran} at={player.at} onExplain={() => setExplaining(which)}>
            <select className="ex-pick" aria-label={i ? "The second way" : "The first way"} value={which.id} onChange={(event) => go(i ? { beside: event.target.value } : { id: event.target.value })}>{[which, ...swaps].map((one) => <option key={one.id} value={one.id}>{one.title}</option>)}</select>
          </Runner>)}</div>
        : <div className="ex-one"><div className="ex-side"><Runner entry={entry} show={one} at={player.at} /><PlayerBar player={player} />{inputs}</div><CodeSide show={one} act={act} at={player.at} language={language} onLanguage={setLanguage} /></div>}
      {two && <><PlayerBar player={player} />{inputs}</>}
      {other ? <div className="ex-doors"><Button variant="secondary" onClick={() => go({ beside: undefined })}><X size={20} aria-hidden="true" />Just one</Button></div>
        : <div className="ex-presets ex-against" role="group" aria-label="Run another beside it"><strong><Beside size={20} />Run it beside</strong>{swaps.map((one) => <button key={one.id} type="button" onClick={() => go({ beside: one.id })}><TopicIcon id={one.id} size={32} />{one.title}</button>)}</div>}
    </section>
    <Growth job={job.id} entries={other ? [entry, other] : [entry, ...job.entries.filter((one) => one.id !== entry.id)]} act={act.id} main={entry.id} />
    <section className="ex-facts" aria-label="Good to know">{(other ? [entry, other] : [entry]).map((one) => <article key={one.id}>{other && <h2><TopicIcon id={one.id} size={44} />{one.title}</h2>}
      <dl><div><dt>Reach for it when</dt><dd><Rich>{one.reach}</Rich></dd></div><div><dt>How long it takes</dt><dd><strong>{one.time}</strong> <Rich>{one.means}</Rich></dd></div><div><dt>Room it needs</dt><dd>{one.room}.</dd></div></dl>
      <div className="ex-doors">{findExplainer(one.lesson) && <Button onClick={() => setExplaining(one)}><BookOpen size={20} aria-hidden="true" />Explain it</Button>}<ActionLink variant="secondary" href={`/workspace?from=${one.id}${act.id !== one.acts[0].id ? `&do=${act.id}` : ""}`} onNavigate={onNavigate}><Code2 size={20} aria-hidden="true" />Change the code</ActionLink>{video && <Button variant="secondary" onClick={() => setWatching(true)}><MonitorPlay size={20} aria-hidden="true" />Watch the film</Button>}</div>
      {one.problems && <p className="ex-problems"><strong>Problems that use it</strong>{one.problems.map((id) => { const problem = findCodingProblem(id); return problem && <RouteLink key={id} to={`/practice/${id}`} onNavigate={onNavigate}>{problem.title}</RouteLink>; })}</p>}
    </article>)}</section>
    {video && <Sheet title="Watch it done" open={watching} onClose={() => setWatching(false)}><VideoWalkthrough video={video} active={watching} /></Sheet>}
    {explainer && <ExplainerSheet explainer={explainer} open={!!explaining} onClose={() => setExplaining(undefined)} onNavigate={onNavigate} />}
  </div>;
}

/** One way of doing it: the drawing, what's happening, and how much work it's been. */
function Runner({ entry, show: ran, at, onExplain, children }: { entry: Entry; show: Show; at: number; onExplain?: () => void; children?: React.ReactNode }) {
  const now = Math.min(at, ran.beats.length - 1), beat = ran.beats[now], over = now === ran.beats.length - 1;
  const picture = useMemo(() => ran.picture(now), [ran, now]);
  return <article className="ex-run" aria-label={entry.title}>
    {children && <header><TopicIcon id={entry.id} size={44} />{children}{onExplain && <Button variant="quiet" onClick={onExplain}><BookOpen size={20} />Explain it</Button>}</header>}
    <Stage picture={picture} run={ran} />
    <div className="ex-said"><p aria-live="polite" key={now}><Rich>{beat?.says ?? "There’s nothing to do."}</Rich></p>
      <dl className="ex-work"><div><dt>{beat?.looks === 1 ? "look" : "looks"}</dt><dd>{beat?.looks ?? 0}</dd></div><div><dt>{beat?.moves === 1 ? "move" : "moves"}</dt><dd>{beat?.moves ?? 0}</dd></div>{children && over && <div className="ex-over"><dt className="sr-only">State</dt><dd>Finished</dd></div>}</dl></div>
  </article>;
}

function CodeSide({ show: ran, at, language, onLanguage }: { show: Show; act: Act; at: number; language: Language; onLanguage: (language: Language) => void }) {
  const beat = ran.beats[Math.min(at, ran.beats.length - 1)];
  const figure = useMemo<Figure>(() => ({ kind: "code", label: "The code", language, code: ran.code, frames: ran.beats.length ? ran.beats.map((one) => ({ lines: [one.line] })) : [{ lines: [] }] }), [ran, language]);
  return <div className="ex-code"><LanguagePicker language={language} onPick={onLanguage} start />
    <FigureView figure={figure} frame={beat ? Math.min(at, ran.beats.length - 1) : 0} />
    {beat && beat.calls.length > 1 && <p className="ex-calls"><strong>Inside</strong>{beat.calls.map((call, i) => <code key={i}>{call}</code>)}</p>}
  </div>;
}

/** What goes in. Anything typed is tidied up when you leave the box, and never on the way. */
function Inputs({ fields, values, onChange, presets }: { fields: readonly Field[]; values: Values; onChange: (values: Values) => void; presets: readonly { title: string; values: Values }[] }) {
  const name = useId(), [typing, setTyping] = useState<Record<string, string>>({});
  const text = (field: Field) => typing[field.id] ?? (field.kind === "numbers" ? (values[field.id] as readonly number[]).join(", ") : String(values[field.id]));
  const settle = (field: Field) => { const typed = typing[field.id]; if (typed === undefined) return; const list = numbersIn(typed), next = field.kind === "numbers" ? (list.length >= (field.least ?? 0) ? list : values[field.id]) : typed.trim() ? typed : values[field.id]; onChange({ ...values, [field.id]: next }); setTyping({}); };
  const same = (preset: Values) => JSON.stringify(tidyAll(fields, preset)) === JSON.stringify(values);
  const sorted = fields.find((field) => field.kind === "numbers" && field.sorted);
  return <div className="ex-inputs"><h2>Try it on something else</h2>
    <div className="ex-presets" role="group" aria-label="Things to try">{presets.map((preset) => <button key={preset.title} type="button" aria-pressed={same(preset.values)} onClick={() => { setTyping({}); onChange(preset.values); }}>{preset.title}</button>)}
      <button type="button" onClick={() => { setTyping({}); onChange(Object.fromEntries(fields.map((field) => [field.id, surprise(field)]))); }}><Dice size={20} />Surprise me</button></div>
    <div className="ex-fields">{fields.map((field) => field.kind === "number"
      ? <Slider key={field.id} label={field.label} value={values[field.id] as number} min={field.min} max={field.max} step={1} tone="flow" onChange={(value) => onChange({ ...values, [field.id]: value })} />
      : <div key={field.id} className="ex-field"><label htmlFor={`${name}-${field.id}`}>{field.label}</label><input id={`${name}-${field.id}`} value={text(field)} inputMode="text" autoComplete="off" spellCheck={false} onChange={(event) => setTyping({ [field.id]: event.target.value })} onBlur={() => settle(field)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); settle(field); } }} /></div>)}</div>
    {sorted && <p className="ex-note">This only works when they’re in order, so they’re put in order for you.</p>}
  </div>;
}
function surprise(field: Field): Values[string] {
  const roll = (low: number, high: number) => low + Math.floor(Math.random() * (high - low + 1));
  if (field.kind === "number") return roll(field.min, Math.min(field.max, 40));
  if (field.kind === "word") { const words = ["banana", "keyboard", "mississippi", "workshop", "pineapple", "tattoo", "playground"]; return words[roll(0, words.length - 1)]; }
  return Array.from({ length: roll(Math.max(4, field.least ?? 0), Math.min(9, field.most ?? 9)) }, () => roll(1, 40));
}

/** The same job, bigger. Counted by doing it, not worked out. */
function Growth({ entries, act, main }: { job: string; entries: readonly Entry[]; act: string; main: string }) {
  const job = jobOf(main)!, [size, setSize] = useState(64);
  const lines = useMemo(() => entries.slice(0, 3).map((one) => { const which = one.acts.find((other) => other.id === act) ?? one.acts[0]; return { id: one.id, label: one.title, points: [[0, 0] as const, ...growth(job, which)] }; }), [entries.map((one) => one.id).join(), act, job]); // eslint-disable-line react-hooks/exhaustive-deps
  const sizes = [4, 8, 16, 32, 64], at = sizes.indexOf(size), top = Math.max(...lines.map((line) => line.points[at + 1][1]));
  const figure: Figure = { kind: "bars", label: "Looks and moves together", max: top, frames: [{ bars: lines.map((line) => { const value = line.points[at + 1][1]; return { label: line.label, value, mark: value === Math.min(...lines.map((one) => one.points[at + 1][1])) ? "good" as const : value === top && lines.length > 1 && top > 2 * lines[0].points[at + 1][1] ? "bad" as const : "plain" as const }; }) }] };
  return <section className="ex-growth" aria-labelledby="growth"><div><h2 id="growth">What if there were more?</h2><p>The same job with {job.moreIs}, counted by really doing it. Looks and moves together.</p>
    <Slider label="How many" value={at} min={0} max={4} step={1} show={(i) => count(sizes[i], "thing")} onChange={(i) => setSize(sizes[i])} /></div><FigureView figure={figure} /></section>;
}
