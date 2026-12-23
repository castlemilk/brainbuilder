import { ArrowLeft, ArrowRight, X, Hammer } from "../design/icons/glyphs";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { chapterOf, finishMachine, machine as findMachine, machineName, nameMind, reachBeat, type AnyMachine, type CasingName } from "@brainbuilder/learning-model";
import { ActionLink, Button, TextField } from "../design/components";
import { Apprentice } from "../design/workshop/Apprentice";
import { CasingPicker, StepTube } from "../design/workshop/Machines";
import { foundation } from "@brainbuilder/design-system";
import { RouteLink } from "../components/RouteLink";
import { MissingPage } from "../components/RouteContent";
import type { Navigate } from "../lib/navigation";
import { MachineStage } from "./MachineStage";
import { Ask, Controls, Readouts } from "./Panel";
import { allowed, stateAt, type AnyBeat } from "./lesson";
import { changeWorkshop, countToday, getWorkshop, useWorkshop } from "./store";
import "./workshop.css";

export function BuildPage({ machineId, onNavigate }: { machineId: string; onNavigate: Navigate }) {
  const found = findMachine(machineId);
  if (!found) return <main id="main-content"><MissingPage kind="page" onNavigate={onNavigate} /></main>;
  return <Lesson key={found.id} machine={found} onNavigate={onNavigate} />;
}

function Lesson({ machine, onNavigate }: { machine: AnyMachine; onNavigate: Navigate }) {
  const beats = machine.beats as readonly AnyBeat[];
  const [again] = useState(() => !!getWorkshop().machines[machine.id]?.builtAt);
  const [at, setAt] = useState(() => { const record = getWorkshop().machines[machine.id]; return record?.builtAt ? 0 : Math.min(record?.beat ?? 0, beats.length); });
  const [state, setState] = useState<unknown>(() => stateAt(machine, Math.min(at, beats.length - 1)));
  const [scene, setScene] = useState(0);
  const [busy, setBusy] = useState(false);
  const [hurry, setHurry] = useState(false);
  const [settled, setSettled] = useState<unknown>(state);
  const [ran, setRan] = useState(false);
  const [solved, setSolved] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const [level, setLevel] = useState(-1);
  const [hint, setHint] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const queue = useRef<unknown[]>([]);
  const moved = useRef(false);
  const beat = beats[at];
  const finishing = at >= beats.length;

  useEffect(() => { document.title = `${machine.title} — Brainbuilder`; }, [machine]);
  useEffect(() => { changeWorkshop((workshop) => reachBeat(workshop, machine.id, at)); }, [at, machine]);
  // Each step starts at the top with its heading read out, except the very first.
  useLayoutEffect(() => { if (!moved.current) return; panel.current?.scrollTo?.({ top: 0 }); heading.current?.focus({ preventScroll: true }); }, [at]);

  function go(next: number) {
    moved.current = true;
    const following = beats[next];
    setRan(false); setSolved(false); setChosen(null); setLevel(-1); setHint(false); setBusy(false); setHurry(false);
    queue.current = [];
    if (following?.setup || next < at) {
      const fresh = next < at ? stateAt(machine, next) : following.setup!(state);
      setState(fresh); setSettled(fresh); setScene((one) => one + 1);
    }
    setAt(next);
  }
  function play(actions: readonly unknown[]) {
    const [first, ...rest] = actions;
    queue.current = [...rest];
    step(first);
  }
  function step(action: unknown) {
    const next = machine.act(state, action);
    if (next === state) return;
    setBusy(true);
    setState(next);
  }
  /** Dials and switches follow your hand. They never lock the controls while the machine catches up. */
  function adjust(action: unknown) {
    const next = machine.act(state, action);
    setState(next);
    setSettled(next);
  }
  function onSettled(shown: unknown) {
    setSettled(shown);
    if (queue.current.length) {
      const next = machine.act(shown, queue.current.shift());
      if (next !== shown) { setState(next); return; }
      queue.current = [];
    }
    setBusy(false);
    setHurry(false);
    if (beat?.kind === "play" && beat.goal(shown)) setSolved(true);
  }

  const done = !beat || (beat.kind === "watch" ? ran && !busy : beat.kind === "play" ? solved : beat.kind === "predict" ? chosen !== null && !busy : beat.kind === "open" ? level >= 0 : chosen !== null);
  const controls = beat?.kind === "play" ? machine.controls(settled).filter((control) => !beat.controls || beat.controls.includes(control.id)) : [];
  const open = beat?.kind === "open" && level >= 0 ? 1 : 0;
  const next = at + 1 < beats.length ? "Next" : "Finish it";
  const showRead = beat && beat.kind !== "open" && beat.kind !== "elsewhere";
  const casing = useWorkshop().machines[machine.id]?.casing;

  return <main id="main-content" className="bb-lesson" data-kind={finishing ? "keep" : beat.kind} tabIndex={-1}>
    <MachineStage id={machine.id} state={state} scene={scene} open={open} panel={panel} casing={casing} hurry={hurry} onSettled={onSettled}
      onTap={(action) => { if (beat?.kind === "play" && !busy && !solved && allowed(machine, settled, action, beat.controls)) step(action); }} />
    <div className="bb-lesson-top">
      <RouteLink closes className="bb-lesson-close" to={again ? `/shelf/${machine.id}` : "/"} onNavigate={onNavigate} aria-label="Leave this machine. Your place is kept."><X size={24} aria-hidden="true" /></RouteLink>
      <StepTube steps={beats.length + 1} current={Math.min(at, beats.length)} />
    </div>
    <div className="bb-lesson-panel" ref={panel}>
      {finishing ? <Keep machine={machine} again={again} onBack={() => go(beats.length - 1)} onNavigate={onNavigate} heading={heading} /> : <>
        <h1 ref={heading} tabIndex={-1}>{beat.title}</h1>
        <p className="bb-lesson-text">{beat.text}</p>
        {beat.kind === "play" && !solved && <Controls controls={controls} disabled={busy} onAct={step} onAdjust={adjust} />}
        {beat.kind === "predict" && <Ask question={beat.question} state={beat.setup ? beat.setup(state) : state} chosen={chosen} settled={!busy} onChoose={(option) => { setChosen(option); play(beat.run); }} />}
        {beat.kind === "elsewhere" && <Ask question={beat.question} state={state} chosen={chosen} onChoose={setChosen} />}
        {beat.kind === "open" && <ol className="bb-levels">{beat.levels.slice(0, level + 1).map((one, i) => <li key={one.title} data-new={i === level || undefined}><h2>{one.title}</h2><p>{one.body}</p></li>)}</ol>}
        {beat.kind !== "open" && beat.kind !== "elsewhere" && (ran || beat.kind !== "watch") && beat.kind !== "predict" && <p className="bb-lesson-says" role="status">{busy ? "Running…" : solved && beat.kind === "play" ? <><strong>{machine.say(settled)}</strong> {beat.done}</> : beat.kind === "watch" ? beat.after : machine.say(settled)}</p>}
        {hint && beat.kind === "play" && !solved && <p className="bb-lesson-hint">{beat.hint}</p>}
        <div className="bb-lesson-keys">
          {busy && <Button variant="secondary" disabled={hurry} onClick={() => setHurry(true)}>Skip ahead</Button>}
          {!busy && beat.kind === "watch" && !ran && <Button onClick={() => { setRan(true); play(beat.run); }}>{beat.label}</Button>}
          {!busy && beat.kind === "open" && level < beat.levels.length - 1 && <Button variant={level < 0 ? "primary" : "secondary"} onClick={() => setLevel(level + 1)}>{level < 0 ? "Take the lid off" : "Go deeper"}</Button>}
          {!busy && done && <Button onClick={() => go(at + 1)}>{next}<ArrowRight size={20} aria-hidden="true" /></Button>}
          {!busy && beat.kind === "play" && !solved && !hint && <Button variant="quiet" onClick={() => setHint(true)}>Give me a hint</Button>}
        </div>
        {showRead && <Readouts readouts={machine.read(settled)} />}
        {at > 0 && !busy && <button type="button" className="bb-lesson-back" onClick={() => go(at - 1)}><ArrowLeft size={18} aria-hidden="true" /><ArrowLeft size={20} />Back a step</button>}
      </>}
    </div>
  </main>;
}

/** The machine becomes theirs: a colour, a name and a place on the shelf. */
function Keep({ machine, again, onBack, onNavigate, heading }: { machine: AnyMachine; again: boolean; onBack: () => void; onNavigate: Navigate; heading: React.RefObject<HTMLHeadingElement | null> }) {
  const workshop = useWorkshop();
  const record = workshop.machines[machine.id];
  const [name, setName] = useState(record?.name ?? "");
  const [mind, setMind] = useState(workshop.mind);
  const [kept, setKept] = useState(false);
  const casing: CasingName = record?.casing ?? "chalk";
  const chapter = useMemo(() => chapterOf(machine.id), [machine]);
  const them = workshop.mind || "Your apprentice";
  const setCasing = (next: CasingName) => changeWorkshop((one) => ({ ...one, machines: { ...one.machines, [machine.id]: { ...one.machines[machine.id]!, casing: next } } }));
  function keep() {
    const last = chapter.machines.every((id) => id === machine.id || workshop.machines[id]?.builtAt);
    changeWorkshop((one) => finishMachine(mind.trim() ? nameMind(one, mind) : one, machine.id, { name, casing }));
    if (!again) countToday();
    if (last && !again) setKept(true);
    else if (again) onNavigate(`/shelf/${machine.id}`);
    else setKept(true);
  }
  const chapterDone = kept && chapter.machines.every((id) => workshop.machines[id]?.builtAt);
  useEffect(() => { if (kept) heading.current?.focus({ preventScroll: true }); }, [kept, heading]);
  if (kept) return <div className="bb-keep">
    <Apprentice mood="pleased" size={150} casing={foundation.casing[casing]} decorative />
    <h1 ref={heading} tabIndex={-1}>{chapterDone ? `${chapter.title}: finished` : machine.ability}</h1>
    <p className="bb-lesson-text">{chapterDone ? chapter.finished : `${machineName(workshop, machine.id)} is on your shelf. It’ll drift a little in a couple of days, and a quick retune fixes that.`}</p>
    <div className="bb-lesson-keys"><ActionLink href="/" onNavigate={onNavigate}><Hammer size={20} />Back to the bench</ActionLink><ActionLink variant="quiet" href={`/shelf/${machine.id}`} onNavigate={onNavigate}>See it on the shelf</ActionLink></div>
  </div>;
  return <div className="bb-keep">
    <h1 ref={heading} tabIndex={-1}>It works, and it’s yours</h1>
    <p className="bb-lesson-text">{them} just got something new: {machine.ability.replace(/^It/, "it")}. Pick a colour and call it what you like.</p>
    <CasingPicker value={casing} onChange={setCasing} />
    <TextField label="Name for this machine" value={name} onChange={(event) => setName(event.target.value)} placeholder={machine.title} maxLength={24} description={`People outside call it: ${machine.known.toLowerCase()}`} />
    {!workshop.mind && <TextField label="Name for your apprentice" value={mind} onChange={(event) => setMind(event.target.value)} placeholder="Pip" maxLength={16} />}
    <div className="bb-lesson-keys"><Button onClick={keep}>{again ? "Save it" : "Put it on the shelf"}</Button><Button variant="quiet" onClick={onBack}><ArrowLeft size={20} />Back a step</Button></div>
  </div>;
}
