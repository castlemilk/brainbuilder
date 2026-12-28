import { costs, costsNear, daysUntil, openRound, optionsFor, pattern, patternOfProblem, roundDone, talks, unseen, type Choice, type Cost, type How, type PatternId, type Talk } from "@brainbuilder/courseware/kit";
import { languages } from "@brainbuilder/courseware/runner";
import type { CodingProblem } from "@brainbuilder/learning-model";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActionLink, Button } from "../design/components";
import { Choices, Rich } from "../design/course";
import { ArrowRight, Check, Clock3, Key, Lightbulb, Task } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { AnswerTab, TaskTab } from "../practice/ProblemTabs";
import { saveDraft } from "../practice/storage";
import { countToday } from "../workshop/store";
import { Workbench } from "../workbench/Workbench";
import { problemWork, shownValue } from "../workbench/work";
import { HereCheck } from "./HereCheck";
import ProgramView from "./ProgramView";
import { Sheet } from "./Sheet";
import { changeInterviews, getInterviews, interviewsHref } from "./store";

const stages = 5, minutesSince = (then: number) => Math.max(0, Math.floor((Date.now() - then) / 60_000));
const saidMinutes = (count: number) => (count === 1 ? "1 minute" : `${count} minutes`);
const worse = (a: How, b: How): How => (a === "looked" || b === "looked" ? "looked" : a === "nudged" || b === "nudged" ? "nudged" : "alone");

/** It counts up and never down. It's there to be noticed afterwards. */
export function Clock({ from }: { from: number }) {
  const [minutes, setMinutes] = useState(() => minutesSince(from));
  useEffect(() => { const timer = window.setInterval(() => setMinutes(minutesSince(from)), 5000); return () => window.clearInterval(timer); }, [from]);
  return <p className="iv-clock"><Clock3 size={19} aria-hidden="true" /><span className="sr-only">So far: </span>{minutes} min</p>;
}
function approaches(fits: PatternId, talk: Talk): Choice[] {
  const like = unseen.find((one) => one.fits === fits)!;
  return optionsFor(like).map((id) => id === fits ? { text: `**${pattern(id).name}.** ${pattern(id).does}.`, right: true, why: talk.clue } : { text: `**${pattern(id).name}.** ${pattern(id).does}.`, why: "It isn’t what’s slow about the slow way. What does that do again and again?" });
}
const costChoices = (right: Cost, why: string, wrong: string, among?: readonly Cost[]): Choice[] => costsNear(right, among && costs.filter((cost) => cost === right || among.includes(cost))).map((cost) => (cost === right ? { text: cost, right: true, why } : { text: cost, why: wrong }));
const times: readonly Cost[] = ["O(log n)", "O(n)", "O(n log n)", "O(n²)"], rooms: readonly Cost[] = ["O(1)", "O(log n)", "O(n)", "O(n²)"];

/** A whole question the way it goes in the room: ask, plan, write, then say what it costs. */
export function RoundPage({ problem, onNavigate }: { problem: CodingProblem; onNavigate: Navigate }) {
  const talk = talks[problem.id], fits = patternOfProblem(problem.id)!.id;
  // One that was left in the middle carries on. A new one starts from an empty page, whatever was written last time.
  const [begun] = useState(() => { const { open } = getInterviews(); if (open?.problem === problem.id) return open; const start = problemWork(problem).start; for (const language of languages) saveDraft(`round.${problem.id}`, language, start[language]); return { problem: problem.id, stage: 0, startedAt: Date.now(), how: "alone" as How }; });
  // Part of a whole interview: nobody offers four ways to choose from there, and it goes back when it’s done.
  const [mock] = useState(() => getInterviews().openMock?.problem === problem.id);
  const [stage, setStage] = useState(Math.min(begun.stage, stages - 2)), [how, setHow] = useState<How>(begun.how), [finished, setFinished] = useState<{ minutes: number; due: number }>();
  const page = useRef<HTMLElement>(null), moved = useRef(false);
  useEffect(() => { document.title = `Practice round: ${problem.title} — Brainbuilder`; }, [problem]);
  useEffect(() => { if (!finished) changeInterviews((state) => openRound(state, { problem: problem.id, stage, startedAt: begun.startedAt, how })); }, [stage, how, finished, begun, problem.id]);
  useEffect(() => { if (!moved.current) return; page.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true }); window.scrollTo?.({ top: 0 }); }, [stage]);
  const go = (next: number) => { moved.current = true; setStage(next); }, helped = (more: How) => setHow((now) => worse(now, more));
  function finish() { const minutes = minutesSince(begun.startedAt), now = Date.now(); changeInterviews((state) => roundDone(state, problem.id, how, minutes, now)); countToday(); if (mock) { changeInterviews((state) => (state.openMock ? { ...state, openMock: { ...state.openMock, stage: 3 } } : state)); onNavigate("/interviews/mock"); return; } setFinished({ minutes, due: getInterviews().rounds[problem.id].due }); go(4); }
  if (stage === 2) return <Write problem={problem} talk={talk} startedAt={begun.startedAt} how={how} onHelped={helped} onDone={() => go(3)} onNavigate={onNavigate} />;
  return <Sheet ref={page} back={{ href: mock ? "/interviews/mock" : interviewsHref, label: "Leave the round. Your place is kept." }} steps={stages} current={stage} label="Part" aside={finished ? undefined : <Clock from={begun.startedAt} />} onNavigate={onNavigate}>
    {stage === 0 && <Ask problem={problem} talk={talk} onNext={() => go(1)} />}
    {stage === 1 && <Plan bare={mock} talk={talk} fits={fits} onSlip={() => helped("nudged")} onNext={() => go(2)} />}
    {stage === 3 && <Say talk={talk} onNext={finish} />}
    {stage === 4 && finished && <End problem={problem} how={how} minutes={finished.minutes} days={daysUntil(finished.due, Date.now())} fits={fits} onNavigate={onNavigate} />}
  </Sheet>;
}

function Ask({ problem, talk, onNext }: { problem: CodingProblem; talk: Talk; onNext: () => void }) {
  const [asked, setAsked] = useState<number[]>([]), one = problem.examples[0];
  return <div className="iv-ask"><h1 tabIndex={-1}>{problem.ask}</h1>
    <p className="iv-eg">Given <code>{one.input.map(shownValue).join(" and ")}</code>, the answer’s <code>{shownValue(one.output)}</code>.</p>
    <section className="ck-task"><h3>Say it back out loud, then ask</h3><p>What would you want to know before you start? Think of your own first.</p>
      <ul className="iv-asks">{talk.asks.map(([ask, told], i) => <li key={ask}><button type="button" aria-expanded={asked.includes(i)} onClick={() => setAsked((all) => (all.includes(i) ? all : [...all, i]))}><Rich flat>{ask}</Rich></button>{asked.includes(i) && <p role="status"><Rich>{told}</Rich></p>}</li>)}</ul></section>
    <div className="ck-keys"><Button onClick={onNext}>I know what it’s asking<ArrowRight size={20} aria-hidden="true" /></Button></div></div>;
}
function Plan({ bare, talk, fits, onSlip, onNext }: { bare?: boolean; talk: Talk; fits: PatternId; onSlip: () => void; onNext: () => void }) {
  const [at, setAt] = useState(0), slow = useMemo(() => costChoices(talk.slow.time, "Say that out loud first. It’s a real answer, and it shows what needs fixing.", "Count it. How much does it do for each one, and how many are there?", times), [talk]), which = useMemo(() => approaches(fits, talk), [fits, talk]);
  if (bare) return <div className="iv-ask"><div><h1 tabIndex={-1}>How would you do it?</h1><p>Say all of this out loud, as if they’re across the table.</p></div><section className="ck-task"><ol className="wb-steps"><li>The slowest way that works, and what it costs.</li><li>What it does again and again.</li><li>What would stop it doing that.</li><li>Your plan, in two or three sentences.</li></ol></section><div className="ck-keys"><Button onClick={onNext}>Write it<ArrowRight size={20} aria-hidden="true" /></Button></div></div>;
  return <div className="iv-ask"><h1 tabIndex={-1}>How would you do it?</h1>
    <section className="ck-task"><p className="iv-slow"><strong>The slow way.</strong> <Rich>{talk.slow.way}</Rich></p><Choices ask="What does that cost?" choices={slow} onRight={() => setAt(1)} /></section>
    {at >= 1 && <section className="ck-task"><Choices ask="What would do better?" choices={which} onFirst={(right) => { if (!right) onSlip(); }} onRight={() => setAt(2)} /></section>}
    {at >= 2 && <><p>Say your plan out loud in two or three sentences. Then write it.</p><div className="ck-keys"><Button onClick={onNext}>Write it<ArrowRight size={20} aria-hidden="true" /></Button></div></>}</div>;
}
function Write({ problem, talk, startedAt, how, onHelped, onDone, onNavigate }: { problem: CodingProblem; talk: Talk; startedAt: number; how: How; onHelped: (how: How) => void; onDone: () => void; onNavigate: Navigate }) {
  const [work] = useState(() => ({ ...problemWork(problem), id: `round.${problem.id}` })), [steps, setSteps] = useState(0), [shown, setShown] = useState(how === "looked");
  return <Workbench work={work} pane="code" back={{ href: interviewsHref, label: "Leave the round. Your place is kept." }} note={<Clock from={startedAt} />} onNavigate={onNavigate}
    check={({ language, code }) => <HereCheck problem={problem} language={language} code={code}><Button onClick={onDone}>Now explain it<ArrowRight size={19} aria-hidden="true" /></Button></HereCheck>}
    tabs={({ language }) => [
      { id: "task", label: "Task", icon: Task, content: <TaskTab problem={problem} /> },
      { id: "nudge", label: "Nudge", icon: Lightbulb, content: <><p>{steps ? "Go back and try that much." : "Stuck? Take the plan a step at a time. It’s like asking for a hint in the room, and people do."}</p><ol className="wb-steps">{talk.plan.slice(0, steps).map((step) => <li key={step}>{step}</li>)}</ol>{steps < talk.plan.length && <Button variant="secondary" onClick={() => { setSteps(steps + 1); onHelped("nudged"); }}>{steps ? "The next step" : "Give me the first step"}</Button>}</> },
      { id: "answer", label: "Answer", icon: Key, content: <><AnswerTab problem={problem} language={language} shown={shown} onShow={() => { setShown(true); onHelped("looked"); }} />{shown && <p>Read it, then close it and write it yourself. This one comes back tomorrow.</p>}</> },
    ]} />;
}
const points = ["I said how it works before I said any code", "I said why it’s right, or what each step rules out", "I gave the time, and a reason", "I gave the room, and said what n is"];
function Say({ talk, onNext }: { talk: Talk; onNext: () => void }) {
  const [at, setAt] = useState(0), [ours, setOurs] = useState(false), [ticked, setTicked] = useState<number[]>([]), [next, setNext] = useState(false);
  const time = useMemo(() => costChoices(talk.time, talk.size, "Count how often the inside runs, all together.", times), [talk]), room = useMemo(() => costChoices(talk.room, talk.room === "O(1)" ? "A few numbers, however much there is. The answer you hand back doesn’t count." : "What you keep could grow as big as what you’re given.", "What did you make, and can it grow?", rooms), [talk]);
  return <div className="iv-ask"><h1 tabIndex={-1}>What does yours cost?</h1>
    <section className="ck-task"><Choices ask="In time?" choices={time} onRight={() => setAt((now) => Math.max(now, 1))} /></section>
    {at >= 1 && <section className="ck-task"><Choices ask="In room, on top of what you were given?" choices={room} onRight={() => setAt((now) => Math.max(now, 2))} /></section>}
    {at >= 2 && <section className="ck-task"><h3>Now say the whole thing out loud</h3><p>Pretend somebody’s just said “walk me through it”. Take about a minute.</p>
      {!ours ? <div className="ck-keys"><Button onClick={() => setOurs(true)}>I’ve said it</Button></div> : <>
        <fieldset className="iv-ticks"><legend>Which of these did you say?</legend>{points.map((point, i) => <label key={point}><input type="checkbox" checked={ticked.includes(i)} onChange={() => setTicked((all) => (all.includes(i) ? all.filter((one) => one !== i) : [...all, i]))} /><span>{point}</span></label>)}</fieldset>
        <div className="ck-ours"><strong>Here’s how we’d put it</strong><p><Rich>{talk.say}</Rich></p></div>
        <div className="iv-next"><p><strong>They might ask:</strong> <Rich>{talk.next.ask}</Rich></p>{next ? <p role="status"><Rich>{talk.next.ours}</Rich></p> : <button type="button" className="ck-link-key" onClick={() => setNext(true)}>What would you say?</button>}</div>
        <div className="ck-keys"><Button onClick={onNext}>Finish the round<ArrowRight size={20} aria-hidden="true" /></Button></div></>}
    </section>}</div>;
}
const went: Record<How, { title: string; says: string }> = {
  alone: { title: "You did that on your own.", says: "Nobody told you what kind of question it was." },
  nudged: { title: "You got there with a nudge.", says: "That’s how plenty of real ones go. Next time, see if you can do without." },
  looked: { title: "You’ve seen how it goes.", says: "Try it again tomorrow from an empty page. That’s when it sticks." },
};
function End({ problem, how, minutes, days, fits, onNavigate }: { problem: CodingProblem; how: How; minutes: number; days: number; fits: PatternId; onNavigate: Navigate }) {
  return <section className="iv-end"><h1 tabIndex={-1}>{went[how].title}</h1><p>{went[how].says}</p>
    <ul><li><Check size={20} strokeWidth={3} aria-hidden="true" /><span><strong>{problem.title}</strong> was {pattern(fits).name.toLowerCase()}.</span></li><li><Clock3 size={20} aria-hidden="true" /><span>It took {saidMinutes(minutes)}.{minutes > 45 ? " A real one’s usually about 40." : ""}</span></li><li><ArrowRight size={20} aria-hidden="true" /><span>It’ll come back {days <= 1 ? "tomorrow" : `in ${days} days`}, with the page empty.</span></li></ul>
    <details className="iv-first"><summary>See how we wrote it</summary><ProgramView block={{ kind: "program", id: "ours", title: "In code", text: "Yours can look quite different and still be right. What would you take from this one?", problem: problem.id }} /></details>
    <div className="ck-keys"><ActionLink href={interviewsHref} onNavigate={onNavigate}>See what’s next<ArrowRight size={20} aria-hidden="true" /></ActionLink><ActionLink variant="secondary" href="/interviews/round" onNavigate={onNavigate}>Another round</ActionLink></div></section>;
}
