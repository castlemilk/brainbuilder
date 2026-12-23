import { useId, useLayoutEffect, useReducer, useRef } from "react";
import { Check, X } from "../design/icons/glyphs";
import { actOnIslandLinks, createIslandLinks, islandLinksView } from "@brainbuilder/learning-model";
import { useReducedMotion } from "../adaptive/games/motion";
import { GameFrame } from "./GameFrame";
import "./island-links.css";

function Pine({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse cx="4" rx="10" ry="3" fill="#527650" opacity=".48" />
    <path d="M0 0V-12" stroke="#76513b" strokeWidth="4" />
    <path d="M0-42 -9-25H-5L-13-13H-8L-14-5Q0 0 14-5L8-13H13L5-25H9Z" fill="#40764c" />
    <path d="M0-42 9-25H5L13-13H8L14-5 0-3Z" fill="#194e3d" />
    <path d="M0-42-9-25-3-29ZM-5-25-13-13-5-17ZM-8-13-14-5-6-8Z" fill="#89a94f" />
    <path d="M-5-25Q0-23 6-25M-9-13Q0-10 9-13" stroke="#1b5038" fill="none" strokeWidth="2" />
  </g>;
}

function Cottage({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-14 0 13 3 30-1 4-6Z" fill="#576a38" opacity=".55" />
    <path d="M-15 0V-17L-4-29 8-17V0Z" fill="#fff1ca" />
    <path d="M8-17H23V-3L8 0Z" fill="#d7ad79" />
    <path d="M10-23V-36H15V-23Z" fill="#f6d596" />
    <path d="M-18-14-4-32H13L27-16 7-14-4-27-16-13Z" fill="#b5442e" />
    <path d="M-18-14-4-32 8-15" fill="none" stroke="#ef7748" strokeWidth="4" />
    <path d="M-1-28H16M3-23H20M7-18H24" stroke="#f78c56" />
    <circle cx="-4" cy="-18" r="2" fill="#493426" />
    <path d="M-8 0V-12H-1V0M12-12H19V-6H12Z" fill="#35564a" />
  </g>;
}

function Lighthouse() {
  return <g transform="translate(-9 -3)">
    <path d="M-12 0-7-43H7L12 0Q0 6-12 0" fill="#fffae3" />
    <path d="M-11-10Q0-6 11-10L10-21Q0-17-10-21ZM-8-32Q0-29 8-32V-42H-8Z" fill="#dc543c" />
    <path d="M1-42H7L12 0 3 2Z" fill="#733f2c" opacity=".22" />
    <path d="M-10-42H10M-3 1V-8" stroke="#244643" strokeWidth="5" />
    <path d="M-3-25V-30M-3-14V-18" stroke="#533930" strokeWidth="3" />
    <path d="M-6-44V-55H6V-44Z" fill="#ffd785" stroke="#284941" strokeWidth="3" />
    <path d="M0-44V-55M-9-42V-49H9V-42" stroke="#4a3727" fill="none" />
    <path d="M-10-55 0-64 10-55Z" fill="#c3432a" />
  </g>;
}

const shores = [
  "M-62 8Q-62-10-41-12T-16-21Q1-29 20-20T48-12Q67-9 64 10T39 27Q27 40-4 35T-40 28Q-60 25-62 8Z",
  "M-63 7Q-67-11-43-11Q-20-30 4-22T29-19Q55-21 61-1T51 20Q38 36 18 32Q-5 42-23 30Q-58 33-63 7Z",
];

function Island({ id, x, y }: { id: string; x: number; y: number }) {
  const shore = shores[id.charCodeAt(0) % 2];
  return <div className="island-land" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">
    <svg viewBox="-82 -74 164 148">
      <path d={shore} transform="translate(0 6) scale(1.23)" fill="#b8eee1" fillOpacity=".64" stroke="#faffec" strokeWidth="2" />
      <path d={shore} transform="translate(1 12) scale(1.04)" fill="#247677" opacity=".55" />
      <path d={shore} transform="translate(0 8)" fill="#aa7952" />
      <path d={shore} fill="#f8dca3" />
      <path d={shore} transform="translate(0 -3) scale(.89 .79)" fill="#7d9949" />
      <path d={shore} transform="translate(-6 -7) scale(.73 .63)" fill="#acbf62" />
      <path d="M-45 23Q-12 20-17 8T8-1" fill="none" stroke="#f9df9b" strokeWidth="5" />
      <Pine x={-34} y={5} size={id === "D" ? 1.35 : .85} />
      <Pine x={25} y={-6} size={id === "C" ? 1.35 : 1} />
      {id === "A" ? <Lighthouse /> : id === "D" || id === "F"
        ? <Pine x={-7} y={-6} size={1.45} /> : <Cottage x={-9} y={0} />}
      <path d="M-54 21l5-7 7 8M27 26l6-7 8 5M36 26l6-4 5 4M-42 24l4-4 3 4" fill="#807052" />
      <path d="M-54 21l5-7 2 4M27 26l6-7 1 4M36 26l6-4v3" fill="#b9a880" />
      <path d="M-52 6l-2-4m3 5 3-5m67 9 1-4m1 4 3-3m16 8 3-2" stroke="#607739" strokeWidth="2" />
      {id === "B" || id === "F" ? <Cottage x={22} y={12} /> : <Pine x={38} y={10} size={.77} />}
      <path d="M-62 42h22m56 6h28m5-8h12" fill="none" stroke="#fffdf3" strokeWidth="3" strokeLinecap="round" opacity=".75" />
    </svg>
    <span>{id}</span>
  </div>;
}

function Sailboat() {
  return <svg viewBox="0 0 80 80" className="island-boat" aria-hidden="true">
    <ellipse cx="40" cy="66" rx="32" ry="5" fill="#337c71" opacity=".5" />
    <path d="M41 55V5" stroke="#573c2d" strokeWidth="3" />
    <path d="M44 11Q62 33 67 48H44Z" fill="#fbefd3" />
    <path d="M44 30H57L61 36H44Z" fill="#418782" />
    <path d="M37 7Q17 26 12 50L37 44Z" fill="#fff9df" />
    <path d="M6 54H73L58 66H17Z" fill="#88502c" />
    <path d="M6 54H73" stroke="#fed98e" strokeWidth="4" />
    <path d="M7 67H21M49 71H67" stroke="#fffdf0" strokeWidth="2" />
  </svg>;
}

function Sea() {
  const ripple = useId();
  return <svg width="100%" height="100%" className="island-water" aria-hidden="true">
    <defs>
      <pattern id={ripple} width="156" height="100" patternUnits="userSpaceOnUse">
        <path d="M5 20q5 4 10 0 5 4 10 0m76 58q5 4 10 0 5 4 10 0" stroke="#f3ffe9" opacity=".45" fill="none" strokeWidth="1.5" />
        <path d="M67 43h13m4 0h3M123 7h20M8 73h9m12 6h12" stroke="#247677" strokeWidth="2" opacity=".18" strokeLinecap="round" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={`url(#${ripple})`} />
  </svg>;
}

export function IslandLinks() {
  const [state, dispatch] = useReducer(actOnIslandLinks, 0, createIslandLinks);
  const { islands, bridges, ...frame } = islandLinksView(state);
  const reduced = useReducedMotion();
  const map = useRef<HTMLDivElement>(null);
  const keyboard = useRef(false);
  useLayoutEffect(() => {
    if (keyboard.current && state.outcome === "good") {
      map.current?.querySelector<HTMLButtonElement>("button:enabled")?.focus({ preventScroll: true });
    }
    keyboard.current = false;
  }, [state]);
  return <GameFrame game="islands" {...frame} onHint={() => dispatch({ type: "hint" })}
    onReset={() => dispatch({ type: "reset" })} onNext={() => dispatch({ type: "next" })}>
    <div className="island-map" ref={map} role="group" aria-label="Bridge prices" data-round={state.round} data-reduced={reduced}>
      <Sea />
      {state.round === 0 && <Sailboat />}
      <svg className="island-water" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {bridges.map(({ id, from, to, built }) => {
          const a = islands.find(i => i.id === from)!;
          const b = islands.find(i => i.id === to)!;
          const line = { x1: a.x, y1: a.y, x2: b.x, y2: b.y, vectorEffect: "non-scaling-stroke" };
          return built
            ? <g key={id} className="island-deck" style={{ transformOrigin: `${a.x}% ${a.y}%` }}>
                <line {...line} stroke="#664527" strokeWidth="12" />
                <line {...line} stroke="#ffd499" strokeWidth="8" />
                <line {...line} stroke="#ae663a" strokeWidth="8" strokeDasharray="1.4 6" />
              </g>
            : <line key={id} {...line} className="island-plan" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />;
        })}
      </svg>
      {islands.map(island => <Island key={island.id} {...island} />)}
      {bridges.map(({ id, x, y, built, cost, label }) => {
        const rejected = state.outcome === "error" && state.selected === id;
        const inactive = built || state.outcome === "won";
        return <button key={id} type="button" className="island-price" aria-label={label}
          style={{ left: `${x}%`, top: `${y}%` }} disabled={inactive}
          data-built={built} data-error={rejected} onClick={event => {
            keyboard.current = event.detail === 0;
            dispatch({ type: "build", id });
          }}>
          <span>{cost}
            {built && <Check aria-hidden="true" size={16} strokeWidth={3} />}
            {rejected && <X aria-hidden="true" size={16} strokeWidth={3} />}
          </span>
        </button>;
      })}
    </div>
  </GameFrame>;
}
