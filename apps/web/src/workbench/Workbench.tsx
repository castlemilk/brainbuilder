import type { Language } from "@brainbuilder/courseware/runner";
import { BookOpen, Check, Code2, Eye, Pencil, Play, RotateCcw, X, type Glyph } from "../design/icons/glyphs";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "../design/components";
import { LanguagePicker } from "../design/icons";
import { Rich } from "../design/course";
import { closeLink, type Navigate } from "../lib/navigation";
import { CodeEditor } from "../practice/CodeEditor";
import { readDraft, saveDraft } from "../practice/storage";
import { useCodeLanguage } from "../stepper/language";
import { PlayerBar, stepKeys } from "../stepper/PlayerBar";
import { Stage } from "../stepper/Stage";
import { usePlayer } from "../stepper/usePlayer";
import { useRuns, type Verdict } from "./useRuns";
import { Shown } from "./Shown";
import { namesIn, readValue, shownValue, type Example, type Work } from "./work";
import "./workbench.css";

export type SideTab = { id: string; label: string; icon: Glyph; content: ReactNode };
export type Bench = { language: Language; code: string; verdicts: readonly Verdict[] };
const panes = [{ id: "side", label: "Read", icon: BookOpen }, { id: "code", label: "Code", icon: Code2 }, { id: "show", label: "Watch it run", icon: Eye }] as const;

/**
 * Write on one side, watch it on the other. The drawing is made from what the code really did, so it's as right or as
 * wrong as the code is.
 */
export function Workbench({ work, back, note, actions, tabs, check, pane: opens = "side", onLanguage, onNavigate }: { work: Work; /** Which side a phone opens on. */ pane?: "side" | "code"; back: { href: string; label: string }; note?: ReactNode; actions?: ReactNode; tabs: (bench: Bench) => readonly SideTab[]; /** The check that counts, if there is one. */ check?: (bench: Bench) => ReactNode; onLanguage?: (language: Language) => void; onNavigate: Navigate }) {
  const [language, keepLanguage] = useCodeLanguage(), [code, setCode] = useState(() => draftOf(work, language));
  const [saved, setSaved] = useState(true), [clearing, setClearing] = useState(false), [tab, setTab] = useState(0), [pane, setPane] = useState<(typeof panes)[number]["id"]>(opens);
  const [own, setOwn] = useState<Example>(), [picked, setPicked] = useState(work.examples[0].id);
  const watching = picked === "own" && own ? own : work.examples.find((one) => one.id === picked) ?? work.examples[0];
  const { trace, drawn, old, draw, verdicts, waiting, asked, untouched, runNow } = useRuns(work, language, code, watching);
  const player = usePlayer(drawn.steps.length, drawn), step = drawn.steps[player.at], picture = useMemo(() => draw(player.at), [draw, player.at]);
  const wanted = useRef(false);
  const { toggle, playing } = player;
  // Run means "show me", so it plays from the start once the new run is there.
  useEffect(() => { if (wanted.current && !waiting) { wanted.current = false; if (!playing) toggle(); } }, [waiting, drawn, toggle, playing]);
  const change = (next: string) => { if (next === code) return; setCode(next); setSaved(saveDraft(work.id, language, next)); setClearing(false); };
  const pick = (next: Language) => { if (next === language) return; saveDraft(work.id, language, code); keepLanguage(next); setCode(draftOf(work, next)); setClearing(false); onLanguage?.(next); };
  const go = () => { wanted.current = true; runNow(); setPane("show"); player.go(0); };
  const bench = { language, code, verdicts }, sides = tabs(bench), side = sides[Math.min(tab, sides.length - 1)], trouble = trace.trouble, quiet = trouble?.kind === "spelling" && !asked;
  const jump = (line: number) => { const next = drawn.steps.findIndex((one, i) => i > player.at && one.line === line), first = drawn.steps.findIndex((one) => one.line === line); if (first >= 0) { player.go(next >= 0 ? next : first); setPane("show"); } };
  const names = namesIn(code, language, work.call[language], watching.args.length), verdict = verdicts.find((one) => one.example === watching);
  return <main id="main-content" className="wb" tabIndex={-1} data-pane={pane} onKeyDown={stepKeys(player)}>
    <header className="wb-top bb-on-surface">
      <a href={back.href} className="ck-top-key" aria-label={back.label} onClick={(event) => closeLink(event, onNavigate)}><X size={24} aria-hidden="true" /></a>
      <div className="wb-name"><h1>{work.title}</h1>{note}</div>
      <div className="wb-tools">{actions}<LanguagePicker language={language} onPick={pick} /></div>
    </header>
    <div className="wb-panes" role="group" aria-label="Show">{panes.map((one) => <button key={one.id} type="button" aria-pressed={pane === one.id} onClick={() => setPane(one.id)}><one.icon size={20} />{one.label}</button>)}</div>
    <div className="wb-grid">
      <section className="wb-side bb-on-surface" aria-label="Read">
        <Tabs tabs={sides} at={sides.indexOf(side)} onPick={setTab} />
        <div className="wb-read" role="tabpanel" id="wb-read" aria-labelledby={`wb-tab-${side.id}`} tabIndex={0} key={side.id}>{side.content}</div>
      </section>
      <section className="wb-code" aria-label="Code">
        <CodeEditor key={language} language={language} value={code} label={`Code editor for ${work.title}`} onChange={change} onRun={go} line={old || waiting ? undefined : step?.line} bad={trouble && !quiet && !waiting ? trouble.line : undefined} onLine={jump}
          tools={clearing ? <span className="wb-clear"><span>Put back the code it came with?</span><button type="button" onClick={() => { change(work.start[language]); setClearing(false); }}>Yes, reset</button><button type="button" onClick={() => setClearing(false)}>Keep mine</button></span> : <button type="button" onClick={() => setClearing(true)}><RotateCcw size={15} aria-hidden="true" /> Reset</button>} />
        <div className="wb-do"><Button onClick={go}><Play size={20} aria-hidden="true" />Run it</Button>{check?.(bench)}<p role="status">{saved ? "Kept on this device" : "This device isn’t letting us keep it, so take a copy"}</p></div>
        {trouble && !waiting && <p className="wb-trouble" role={quiet ? undefined : "alert"} data-quiet={quiet || undefined}>{quiet ? "Not finished yet. The drawing will catch up when it can run." : <>{trouble.line && <strong>Line {trouble.line}.</strong>} <Rich>{trouble.says}</Rich></>}</p>}
      </section>
      <section className="wb-show" aria-label="Watch it run">
        <div className="wb-cases" role="group" aria-label="What to run it on">{verdicts.map((one) => <button key={one.example.id} type="button" aria-pressed={one.example === watching} data-right={one.right} onClick={() => setPicked(one.example.id)}>{one.right !== undefined && (one.right ? <Check size={17} strokeWidth={3.5} aria-label="Right:" /> : <X size={17} strokeWidth={3.5} aria-label="Not yet:" />)}{one.example.label}</button>)}
          {!own && <button type="button" onClick={() => { setOwn({ id: "own", label: "Your own", args: watching.args }); setPicked("own"); }}><Pencil size={18} />Try your own</button>}</div>
        {watching === own ? <Own key={work.id} names={names} example={own} onChange={(args) => setOwn({ ...own, args })} /> : <p className="wb-given">{names.map((name, i) => <span key={name}><strong>{name}</strong> <Shown values={[watching.args[i]]} /></span>)}</p>}
        <div className="wb-drawn" data-old={old || waiting || undefined}>
          <Stage picture={picture} run={drawn}><p className="wb-empty">{trouble ? "Nothing ran, so there’s nothing to draw yet." : "Nothing here to draw."}</p></Stage>
          <div className="wb-said"><p aria-live={player.playing ? "off" : "polite"}>{untouched && player.at === 0 ? "This is what you’ve been given. Write something, and watch it run here." : step ? <Rich>{step.says}</Rich> : "Press Run it to see what it does."}</p><dl className="ex-work"><div><dt>{step?.looks === 1 ? "look" : "looks"}</dt><dd>{step?.looks ?? 0}</dd></div><div><dt>{step?.moves === 1 ? "move" : "moves"}</dt><dd>{step?.moves ?? 0}</dd></div></dl></div>
        </div>
        <PlayerBar player={player} />
        {step && step.calls.length > 1 && <p className="ex-calls"><strong>Inside</strong>{step.calls.map((call, i) => <code key={i}>{call}</code>)}</p>}
        {!waiting && !untouched && verdict && <Answer verdict={verdict} />}
        {trace.printed.length > 0 && <details className="wb-printed" open><summary>What it printed</summary><pre>{trace.printed.join("\n")}</pre></details>}
        {trace.cut && <p className="wb-small">Only the first {drawn.steps.length.toLocaleString()} steps are kept. The answer’s from the whole run.</p>}
      </section>
    </div>
  </main>;
}
/** What somebody last wrote. The old empty starts count as nothing written. */
const draftOf = (work: Work, language: Language) => { const kept = readDraft(work.id, language, work.start[language]); return work.empty && /(throw new Error\("Implement|raise NotImplementedError\()/.test(kept) ? work.start[language] : kept; };
function Answer({ verdict: { example, right, result, trouble } }: { verdict: Verdict }) {
  if (trouble) return null;
  return <dl className="wb-answer" data-right={right}><div><dt>It gave back</dt><dd><Shown values={[result]} /></dd></div>{example.expected && !right && <div><dt>It should be</dt><dd><Shown values={[example.expected.value]} /></dd></div>}</dl>;
}
function Tabs({ tabs, at, onPick }: { tabs: readonly SideTab[]; at: number; onPick: (tab: number) => void }) {
  const keys = useRef<(HTMLButtonElement | null)[]>([]);
  return <div className="wb-tabs" role="tablist" aria-label="Read">{tabs.map((tab, i) => <button key={tab.id} ref={(node) => { keys.current[i] = node; }} id={`wb-tab-${tab.id}`} type="button" role="tab" aria-selected={i === at} aria-controls="wb-read" tabIndex={i === at ? 0 : -1} onClick={() => onPick(i)} onKeyDown={(event) => { const to = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key]; if (to === undefined) return; event.preventDefault(); event.stopPropagation(); onPick(to); keys.current[to]?.focus(); }}><tab.icon size={20} />{tab.label}</button>)}</div>;
}
/** Your own numbers. What can't be read stays as you typed it, and says so. */
function Own({ names, example, onChange }: { names: readonly string[]; example: Example; onChange: (args: readonly unknown[]) => void }) {
  const [texts, setTexts] = useState(() => example.args.map(shownValue)), id = useId(), bad = texts.map((text) => readValue(text) === undefined);
  return <div className="wb-own">{names.map((name, i) => <div key={i}><label htmlFor={`${id}${i}`}>{name}</label><input id={`${id}${i}`} value={texts[i]} spellCheck={false} autoComplete="off" autoCapitalize="off" aria-invalid={bad[i]} aria-describedby={bad[i] ? `${id}bad` : undefined} onChange={(event) => { const next = texts.map((text, at) => (at === i ? event.target.value : text)); setTexts(next); const values = next.map(readValue); if (values.every((value) => value !== undefined)) onChange(values.map((value) => value!.value)); }} /></div>)}
    {bad.includes(true) && <p id={`${id}bad`}>Write a list like <code>[3, 1, 4]</code>, a number, or a word in quotes.</p>}</div>;
}
