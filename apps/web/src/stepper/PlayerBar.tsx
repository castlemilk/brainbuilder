import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "../design/icons/glyphs";
import { useId, type CSSProperties, type KeyboardEvent } from "react";
import { Button } from "../design/components";
import { speeds, type Player } from "./usePlayer";
import "./stepper.css";

/** Play it, or take it a step at a time. */
export function PlayerBar({ player, label = "Steps" }: { player: Player; label?: string }) {
  const { at, last, playing, speed, setSpeed, go, toggle } = player, id = useId(), over = at >= last && last > 0;
  return <div className="st-bar" role="group" aria-label={label}>
    <div className="st-keys">
      <Button variant="secondary" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Back a step"><ArrowLeft size={20} aria-hidden="true" /></Button>
      <Button className="st-play" onClick={toggle} disabled={last === 0}>{playing ? <><Pause size={20} aria-hidden="true" />Pause</> : over ? <><RotateCcw size={19} aria-hidden="true" />Again</> : <><Play size={20} fill="currentColor" aria-hidden="true" />Play</>}</Button>
      <Button variant="secondary" onClick={() => go(at + 1)} disabled={at >= last} aria-label="Next step"><ArrowRight size={20} aria-hidden="true" /></Button>
    </div>
    <div className="st-scrub" style={{ "--at": last ? at / last : 0 } as CSSProperties}><label className="sr-only" htmlFor={id}>Step</label><input id={id} type="range" min={0} max={last} step={1} value={at} disabled={last === 0} aria-valuetext={`Step ${at + 1} of ${last + 1}`} onChange={(event) => go(Number(event.target.value))} /><output htmlFor={id}>{at + 1} of {last + 1}</output></div>
    <fieldset className="st-speed"><legend className="sr-only">Speed</legend>{speeds.map((one) => <label key={one.id}><input type="radio" name={`${id}-speed`} checked={speed === one.id} onChange={() => setSpeed(one.id)} /><span>{one.label}</span></label>)}</fieldset>
  </div>;
}
/** Left and right take a step, and space plays, when nothing that needs those keys has the focus. */
export function stepKeys(player: Player) {
  return (event: KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (event.altKey || event.ctrlKey || event.metaKey || target.closest("input, textarea, select, button, a, [contenteditable], .cm-editor, .ck-code")) return;
    if (event.key === "ArrowRight") { event.preventDefault(); player.go(player.at + 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); player.go(player.at - 1); }
    if (event.key === " ") { event.preventDefault(); player.toggle(); }
  };
}
