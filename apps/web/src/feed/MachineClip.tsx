import { machine as findMachine, type MachineId } from "@brainbuilder/learning-model";
import { RotateCcw } from "../design/icons/glyphs";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useReducedMotion } from "../bench/PartBench";
import { Button } from "../design/components";
import { PartImage } from "../design/workshop/Machines";
import { stateAt, type AnyBeat } from "../workshop/lesson";
import { MachineStage } from "../workshop/MachineStage";
import "../workshop/workshop.css";

/** A machine from the bench, running for real. It's only on the go while it's the screen showing, and it can be turned round. */
export function MachineClip({ id, beat, text, after, title, now }: { id: MachineId; beat: number; text: string; after: string; title: ReactNode; now: boolean }) {
  const machine = findMachine(id)!, watch = (machine.beats as readonly AnyBeat[])[beat] as Extract<AnyBeat, { kind: "watch" }>, ready = useMemo(() => stateAt(machine, beat), [machine, beat]), reduced = useReducedMotion();
  const [here, setHere] = useState(false), [run, setRun] = useState({ state: ready, done: 0, scene: 0 }), [resting, setResting] = useState(false), over = run.done === watch.run.length;
  // Swiping straight past shouldn't start anything.
  useEffect(() => { if (!now) { setHere(false); setRun((old) => ({ state: ready, done: 0, scene: old.scene + 1 })); setResting(false); return; } const timer = setTimeout(() => setHere(true), 280); return () => clearTimeout(timer); }, [now, ready]);
  const go = () => { setResting(false); setRun((old) => ({ ...old, state: machine.act(old.state, watch.run[old.done]), done: old.done + 1 })); };
  useEffect(() => { if (!here || !resting || over || (reduced && run.done === 0)) return; const timer = setTimeout(go, run.done ? 500 : 1500 + text.length * 38); return () => clearTimeout(timer); }, [here, resting, over, run.done, reduced]);
  return <><div className="clip-machine">{here ? <MachineStage id={id} state={run.state} scene={run.scene} onSettled={() => setResting(true)} /> : <PartImage part={machine.part} size={300} />}</div>
    <div className="clip-words">{title}<div className="clip-turn" key={String(over && resting)} aria-live="polite"><p>{over && resting ? after : text}</p></div>
      {over ? <button type="button" className="clip-key" disabled={!resting} onClick={() => { setResting(false); setRun((old) => ({ state: ready, done: 0, scene: old.scene + 1 })); }}><RotateCcw size={20} strokeWidth={2.6} aria-hidden="true" />Watch it again</button>
        : <Button variant="secondary" disabled={!resting || run.done > 0} onClick={go}>{watch.label}</Button>}</div></>;
}
