import { useEffect, useMemo, useRef, useState } from "react";
import { TopicGame } from "../games/TopicGame";
import { ArrowRight, RotateCcw } from "../design/icons/glyphs";
import { benchPlan, chapterOf, codingProblems, deeper, dressMachine, machine as findMachine, machineName, machines, machineState, retuneMachine, type AnyMachine } from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse, findLesson } from "@brainbuilder/courseware";
import { RouteLink } from "../components/RouteLink";
import { MissingPage } from "../components/RouteContent";
import { ActionLink, Button, TextField } from "../design/components";
import { Apprentice } from "../design/workshop/Apprentice";
import { CasingPicker, Lamp, PartBox, ShelfTile, StepTube } from "../design/workshop/Machines";
import type { Navigate } from "../lib/navigation";
import { useHistory } from "../records/history";
import { KeepsakeTile } from "../records/HistoryViews";
import { useRecordTime } from "../records/RecordPage";
import { MachineStage } from "./MachineStage";
import { Ask, Controls, Readouts } from "./Panel";
import { allowed, type AnyBeat } from "./lesson";
import { changeWorkshop, countToday, useWorkshop } from "./store";
import "./workshop.css";

const day = 86_400_000;
const date = (time: number) => new Date(time).toLocaleDateString(undefined, { day: "numeric", month: "long" });
const away = (days: number) => (days <= 1 ? "tomorrow" : `in ${days} days`);

export function ShelfPage({ onNavigate }: { onNavigate: Navigate }) {
  const workshop = useWorkshop();
  const now = useRecordTime();
  const plan = benchPlan(workshop, now), { keepsakes } = useHistory(now);
  return <div className="bb-shelf-page">
    <header className="bb-bench-head"><h1>Your shelf</h1></header>
    {keepsakes.length > 0 && <section aria-labelledby="courses-heading"><h2 id="courses-heading">Courses and chapters</h2><ul className="bb-shelf bb-shelf-keepsakes">{keepsakes.map((one) => <li key={one.id}><KeepsakeTile item={one} now={now} onNavigate={onNavigate} /></li>)}</ul></section>}
    {plan.built.length === 0 ? <div className="bb-shelf-empty"><Apprentice mood="resting" size={150} decorative /><div><h2>{keepsakes.length ? "No machines yet" : "Nothing on it yet"}</h2><p>Every machine you finish goes here, in the colour you pick. You can run it, open it up and give it a name.{!keepsakes.length && " Finished courses get a place too."}</p><ActionLink href={`/build/${plan.next!.id}`} onNavigate={onNavigate}>{plan.resuming ? "Carry on building" : "Build the first one"}</ActionLink></div></div>
      : <>{plan.drifting.length > 0 && <section className="bb-bench-minute" aria-labelledby="drift-heading"><h2 id="drift-heading">{plan.drifting.length === 1 ? "One machine’s drifting" : `${plan.drifting.length} machines are drifting`}</h2><div>{plan.drifting.map((one) => <PartBox key={one.id} part={one.part} title={`Retune ${machineName(workshop, one.id)}`} minutes={1} href={`/shelf/${one.id}/retune`} onNavigate={onNavigate} />)}</div></section>}
        <section aria-label="Machines">{keepsakes.length > 0 && <h2>Machines</h2>}<ul className="bb-shelf">{machines.map((one) => { const state = machineState(workshop, one.id, now); const built = state === "running" || state === "drifting"; return <li key={one.id}><ShelfTile part={one.part} title={built ? machineName(workshop, one.id) : one.title} state={state} casing={workshop.machines[one.id]?.casing} note={built ? one.known : undefined} href={built ? `/shelf/${one.id}` : `/build/${one.id}`} onNavigate={onNavigate} /></li>; })}</ul></section></>}
  </div>;
}

export function ShelfMachinePage({ machineId, onNavigate }: { machineId: string; onNavigate: Navigate }) {
  const workshop = useWorkshop();
  const machine = findMachine(machineId);
  if (!machine) return <MissingPage kind="page" onNavigate={onNavigate} />;
  if (!workshop.machines[machine.id]?.builtAt) return <div className="bb-shelf-page"><header className="bb-bench-head"><h1>{machine.title}</h1></header><div className="bb-shelf-empty"><Apprentice mood="puzzled" size={150} decorative /><div><h2>This one isn’t built yet</h2><p>{machine.promise}</p><ActionLink href={`/build/${machine.id}`} onNavigate={onNavigate}>Open the box</ActionLink></div></div></div>;
  return <OnShelf key={machine.id} machine={machine} onNavigate={onNavigate} />;
}

function OnShelf({ machine, onNavigate }: { machine: AnyMachine; onNavigate: Navigate }) {
  const workshop = useWorkshop();
  const now = useRecordTime();
  const record = workshop.machines[machine.id]!;
  const state = machineState(workshop, machine.id, now);
  const [run, setRun] = useState<unknown>(() => machine.create());
  const [settled, setSettled] = useState<unknown>(run);
  const [scene, setScene] = useState(0);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(record.name ?? "");
  const lid = (machine.beats as readonly AnyBeat[]).find((beat) => beat.kind === "open") as Extract<AnyBeat, { kind: "open" }>;
  const course = useMemo(() => buildAlgorithmsDataStructuresCourse(), []);
  const { lessons, practice } = deeper[machine.id];
  const further = [
    ...lessons.map((id) => ({ href: `/courses/${course.id}/lessons/${id}`, title: findLesson(course, id)?.title, kind: "Lesson" })),
    ...practice.map((id) => ({ href: `/practice/${id}`, title: codingProblems.find((problem) => problem.id === id)?.title, kind: "Coding" })),
  ].filter((one) => one.title);
  const step = (action: unknown, adjust = false) => { const next = machine.act(run, action); if (next === run) return; setRun(next); if (adjust) setSettled(next); else setBusy(true); };
  const due = record.dueAt ? Math.ceil((record.dueAt - now) / day) : 0;
  return <div className="bb-owned">
    <header className="bb-bench-head"><h1>{machineName(workshop, machine.id)}</h1><Lamp state={state} /></header>
    <div className="bb-owned-bench">
      <div className="bb-owned-stage"><MachineStage id={machine.id} state={run} scene={scene} casing={record.casing} open={open ? 1 : 0} onTap={(action) => { if (!busy && !open && allowed(machine, settled, action)) step(action); }} onSettled={(shown) => { setSettled(shown); setBusy(false); }} />
        <div className="bb-owned-lid"><Button variant="secondary" aria-pressed={open} disabled={busy} onClick={() => setOpen(!open)}>{open ? "Close it" : "Open it up"}</Button><Button variant="secondary" disabled={busy || open} onClick={() => { const fresh = machine.create(); setRun(fresh); setSettled(fresh); setScene(scene + 1); }}><RotateCcw size={18} aria-hidden="true" />Start over</Button></div></div>
      <div className="bb-owned-panel">
        {open ? <ol className="bb-levels">{lid.levels.map((one) => <li key={one.title}><h2>{one.title}</h2><p>{one.body}</p></li>)}</ol>
          : <><p className="bb-lesson-says" role="status">{busy ? "Running…" : machine.say(settled)}</p><Controls controls={machine.controls(settled)} disabled={busy} onAct={(action) => step(action)} onAdjust={(action) => step(action, true)} /><Readouts readouts={machine.read(settled)} /></>}
      </div>
    </div>
    <TopicGame topic={`machine:${machine.id}`} onNavigate={onNavigate} />
    <div className="bb-owned-facts">
      <section><h2>{state === "drifting" ? "It’s drifting" : "In tune"}</h2><p>{state === "drifting" ? "Three quick questions put it right, and it’ll hold for longer next time." : `Holding well. It’ll want a retune ${away(due)}.`}</p><ActionLink variant={state === "drifting" ? "primary" : "secondary"} href={`/shelf/${machine.id}/retune`} onNavigate={onNavigate}>Retune it</ActionLink></section>
      <section><h2>Make it yours</h2><CasingPicker value={record.casing} onChange={(casing) => changeWorkshop((one) => dressMachine(one, machine.id, { casing }))} /><TextField label="Name" value={name} maxLength={24} placeholder={machine.title} onChange={(event) => { setName(event.target.value); changeWorkshop((one) => dressMachine(one, machine.id, { name: event.target.value })); }} /></section>
      <section><h2>Go further</h2>{further.length > 0 ? <ul className="bb-further">{further.map((one) => <li key={one.href}><RouteLink to={one.href} onNavigate={onNavigate}><span>{one.title}<small>{one.kind}</small></span><ArrowRight size={18} aria-hidden="true" /></RouteLink></li>)}</ul> : <p>This one feeds the machines after it on the line.</p>}<RouteLink className="bb-plain-link" to={`/build/${machine.id}`} onNavigate={onNavigate}>Do the build again</RouteLink></section>
      <section><h2>Its story</h2><dl><div><dt>People call it</dt><dd>{machine.known}</dd></div><div><dt>Built</dt><dd>{date(record.builtAt!)}</dd></div><div><dt>Retuned</dt><dd>{record.retunes === 0 ? "Not yet" : record.retunes === 1 ? "Once" : `${record.retunes} times`}</dd></div><div><dt>Chapter</dt><dd>{chapterOf(machine.id).title}</dd></div></dl></section>
    </div>
  </div>;
}

export function RetunePage({ machineId, onNavigate }: { machineId: string; onNavigate: Navigate }) {
  const machine = findMachine(machineId);
  const workshop = useWorkshop();
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (at) heading.current?.focus(); }, [at]);
  if (!machine) return <MissingPage kind="page" onNavigate={onNavigate} />;
  if (!workshop.machines[machine.id]?.builtAt) return <ShelfMachinePage machineId={machineId} onNavigate={onNavigate} />;
  const questions = machine.retune;
  const title = machineName(workshop, machine.id);
  function choose(option: number) {
    setChosen(option);
    if (option === questions[at].answer(null)) setRight(right + 1);
  }
  function next() {
    if (at + 1 < questions.length) { setChosen(null); setAt(at + 1); return; }
    changeWorkshop((one) => retuneMachine(one, machine!.id, right, questions.length));
    countToday();
    setHeld(at + 1);
    setAt(at + 1);
  }
  if (held !== null) {
    const record = workshop.machines[machine.id]!;
    const days = Math.max(2, Math.round((record.dueAt! - Date.now()) / day));
    return <div className="bb-retune bb-on-surface"><Apprentice mood={right === questions.length ? "pleased" : "curious"} size={150} decorative /><h1 ref={heading} tabIndex={-1}>{right === questions.length ? "Back in tune" : `${right} of ${questions.length}. It’s close.`}</h1><p>{right === questions.length ? `${title} should hold for about ${days} days.` : "It’ll come back tomorrow for another go. Running it for a minute helps more than reading about it."}</p><div className="bb-lesson-keys"><ActionLink href="/" onNavigate={onNavigate}>Back to the bench</ActionLink><ActionLink variant="quiet" href={`/shelf/${machine.id}`} onNavigate={onNavigate}>Run {title}</ActionLink></div></div>;
  }
  return <div className="bb-retune bb-on-surface"><StepTube label="Question" steps={questions.length} current={at} /><h1 ref={heading} tabIndex={-1}>Retune {title}</h1><Ask key={at} question={questions[at]} state={null} chosen={chosen} onChoose={choose} />{chosen !== null && <div className="bb-lesson-keys"><Button onClick={next}>{at + 1 < questions.length ? "Next" : "Finish"}<ArrowRight size={20} aria-hidden="true" /></Button></div>}</div>;
}
