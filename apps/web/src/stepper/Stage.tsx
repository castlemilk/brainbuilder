import type { Picture } from "@brainbuilder/courseware/runner";
import { useLayoutEffect, useRef } from "react";
import { FigureView } from "../design/course";
import "./stepper.css";

/** The bench, showing where everything is at one step of a run. It never gets shorter during a run, so nothing under it moves. */
export function Stage({ picture, run, quiet, children }: { picture: Picture; /** Changes when it's a different run. */ run?: unknown; /** Leave out the loose numbers. */ quiet?: boolean; children?: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null), kept = useRef({ run, height: 0, width: 0 });
  useLayoutEffect(() => {
    const inner = box.current?.firstElementChild as HTMLElement | null;
    if (!box.current || !inner) return;
    const width = box.current.clientWidth, height = inner.offsetHeight;
    if (kept.current.run !== run || kept.current.width !== width) kept.current = { run, height: 0, width };
    kept.current.height = Math.max(kept.current.height, height);
    box.current.style.setProperty("--kept", `${kept.current.height}px`);
  });
  return <div className="st-stage" ref={box}><div>
    {picture.pieces.map((piece) => <FigureView key={piece.name} figure={piece.figure} bare />)}
    {!picture.pieces.length && children}
    {!quiet && picture.small.length > 0 && <dl className="st-small" aria-label="Numbers and words it’s keeping">{picture.small.map((one) => <div key={one.name} data-fresh={one.fresh || undefined}><dt>{one.name}</dt><dd key={one.text}>{one.text === "" ? "empty" : one.text}</dd></div>)}</dl>}
  </div></div>;
}
