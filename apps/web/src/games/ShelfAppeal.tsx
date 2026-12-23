import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { Check, Circle, Grid2X2, Grip, Leaf, Minus, Mountain, Rotate3D, Sun, Waves } from "../design/icons/glyphs";
import { createShelf, shelfColours, shelfOptions, shelfTurn, type ShelfCan, type ShelfState } from "@brainbuilder/learning-model";
import { useReducedMotion } from "../adaptive/games/motion";
import { Button } from "../design/components";
import { GameFrame } from "./GameFrame";
import "./shelf.css";

// This flat print is also the texture wrapped around each can in the 3D view.
function Label({ can, mono }: { can: ShelfCan; mono: boolean }) {
  const paper = mono ? "#faf9f4" : "#ffedc8";
  const ink = mono ? "#46484a" : shelfColours[can.colour];
  const gold = mono ? paper : "#ffc24d";
  return <svg xmlns="http://www.w3.org/2000/svg" width="1152" height="672" viewBox="0 0 360 210" aria-hidden="true">
    <rect width="360" height="210" fill={ink} />
    <g fill={paper} transform="translate(180 74)">
      {can.mark === "sun" && <>
        {Array.from({ length: 16 }, (_, i) => <path key={i} d="M-3-38H3L2-25H-2Z" transform={`rotate(${i * 22.5})`} />)}
        <circle r="20" fill={gold} />
      </>}
      {can.mark === "peak" && <>
        <path d="M-48 28 -5-34 12-5 22-20 52 28Z" />
        <path d="M-22-4 -5-28 10-2 -2-9 -8-3 -13-8Z" fill={ink} />
        <path d="M-5-26 2 16 14-3Z" opacity=".7" fill={gold} />
      </>}
      {can.mark === "leaf" && <>
        <path d="M-28 23Q-46-21 7-27Q28-29 37-38Q46 1 14 25Q-6 37-23 28Z" />
        <path d="M-36 37Q-14 10 23-21M-16 15V-8M-8 7L16 5" stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round" />
      </>}
      {can.mark === "wave" && [-17, 0, 17].map(y =>
        <path key={y} d="M-47 0C-14-35 8 35 47 0" fill="none" stroke={y === -17 ? gold : paper} strokeWidth="10" transform={`translate(0 ${y})`} />)}
    </g>
    <text x="180" y="149" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="38" letterSpacing="-1.5" fill={paper}>{can.name}</text>
    {can.pattern === "stripe" && <path d="M0 171H360M0 184H360" fill="none" stroke={paper} strokeWidth="7" />}
    {can.pattern === "checks" && Array.from({ length: 30 }, (_, i) => <rect key={i} x={i * 12} y={i % 2 ? 178 : 166} width="12" height="12" fill={paper} />)}
    {can.pattern === "dots" && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={i * 9} cy={i % 2 ? 185 : 171} r="4.5" fill={paper} />)}
  </svg>;
}

function Shelf({ state, identify }: { state: ShelfState; identify: (index: number) => void }) {
  const { cans, monochrome, round, recognition } = state;
  const prints = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof import("./shelf-scene").createShelfScene> | null>(null);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [turned, setTurned] = useState(false);

  useEffect(() => {
    const element = canvas.current!;
    if (typeof WebGL2RenderingContext === "undefined") return;
    let cancelled = false;
    function release() {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
      element.removeEventListener("webglcontextlost", unavailable);
    }
    function unavailable() {
      release();
      setReady(false);
    }
    element.addEventListener("webglcontextlost", unavailable);
    import("./shelf-scene").then(({ createShelfScene }) => {
      if (!cancelled) {
        scene.current = createShelfScene(element, () => setReady(true), unavailable);
        scene.current.print(prints.current!, true);
      }
    }).catch(unavailable);
    return release;
  }, []);

  useLayoutEffect(() => { scene.current?.print(prints.current!, reduced); }, [cans, reduced]);
  useEffect(() => { setTurned(false); }, [cans]);
  useEffect(() => { scene.current?.turn(turned, reduced); }, [turned, reduced, ready]);

  return <div className="can-shelf">
    <div className="can-display" data-ready={ready}>
      <div className="can-prints" ref={prints}>
        {cans.map(can => <div key={can.name} className="can-wrap">
          <div className="can-label"><Label can={recognition ? { ...can, name: "" } : can} mono={monochrome} /></div>
        </div>)}
      </div>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
    {recognition ? <div className="can-picks">
      {cans.map((can, i) => <button key={i} type="button" onClick={() => identify(i)}
        aria-label={`Can ${i + 1}, ${can.colour}, ${can.mark}, ${can.pattern}`}>
        Can {i + 1}
      </button>)}
    </div> : <div className="can-captions">
      {cans.map((can, i) => <span key={can.name} aria-label={`${can.name}${i === 1 ? ", yours" : ""}, ${monochrome ? "grey" : can.colour}, ${can.mark}, ${can.pattern} base`} role="img">
        {i === 1 && <strong>Yours · </strong>}{round === 0 ? can.colour : round === 1 ? can.mark : can.pattern}
      </span>)}
    </div>}
    {ready && !recognition && <button type="button" className="can-turn" aria-pressed={turned} aria-label="Turn cans" title={turned ? "Show the front" : "See the cans from the side"} onClick={() => setTurned(!turned)}>
      <Rotate3D size={21} aria-hidden="true" /><span>{turned ? "Show the front" : "Turn cans"}</span>
    </button>}
  </div>;
}

const symbols = { sun: Sun, peak: Mountain, wave: Waves, leaf: Leaf, stripe: Minus, dots: Grip, plain: Circle, checks: Grid2X2 };

function Options<T extends keyof typeof shelfColours | keyof typeof symbols>({ label, values, selected, choose }: {
  label: string; values: readonly T[]; selected: T; choose: (v: T) => void;
}) {
  return <div className="shelf-options" role="group" aria-label={label}>
    {values.map(value => {
      const active = value === selected;
      const Icon = symbols[value as keyof typeof symbols];
      return <button key={value} type="button" aria-pressed={active} onClick={() => choose(value)}>
        {Icon ? <Icon size={20} aria-hidden="true" /> : <i style={{ background: shelfColours[value as keyof typeof shelfColours] }} />}
        {value[0].toUpperCase() + value.slice(1)}
        {active && <Check size={16} aria-hidden="true" />}
      </button>;
    })}
  </div>;
}

export function ShelfAppeal() {
  const [state, send] = useReducer(shelfTurn, 0, createShelf);
  const mine = state.cans[1];
  return <GameFrame game="shelf" {...state}
    onHint={() => send({ type: "hint" })} onReset={() => send({ type: "reset" })} onNext={() => send({ type: "next" })}>
    <div className="shelf-studio">
      <Shelf state={state} identify={index => send({ type: "identify", index })} />
      {!state.recognition && state.outcome !== "won" && <div className="shelf-controls">
        {state.controls.includes("colour") && <Options label="Colour" selected={mine.colour} values={shelfOptions.colour} choose={value => send({ type: "colour", value })} />}
        {state.controls.includes("mark") && <Options label="Symbol" selected={mine.mark} values={shelfOptions.mark} choose={value => send({ type: "mark", value })} />}
        {state.controls.includes("pattern") && <Options label="Pattern" selected={mine.pattern} values={shelfOptions.pattern} choose={value => send({ type: "pattern", value })} />}
        <Button onClick={() => send({ type: "check" })}>Test design</Button>
      </div>}
    </div>
  </GameFrame>;
}
