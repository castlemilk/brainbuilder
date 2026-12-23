import { useId, type CSSProperties, type ReactNode } from "react";
import { casings, foundation, machineStateText, parts, type CasingId, type MachineState, type PartId } from "@brainbuilder/design-system";
import { ActionLink, Button } from "../components";
import "./machines.css";

const images = import.meta.glob<string>("../../../../../packages/design-system/assets/parts/*.webp", { eager: true, query: "?url", import: "default" });
const imageFor = Object.fromEntries(Object.entries(images).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1, -5), url]));

/** Picture of a part. Decorative unless it stands alone. */
export function PartImage({ part, size = 120, alt = false }: { part: PartId; size?: number; alt?: boolean }) {
  return <img className="bb-part-image" src={imageFor[part]} alt={alt ? parts[part].alt : ""} width={size} height={size} loading="lazy" decoding="async" />;
}

/** State in a shape, a colour and a word, so none of them has to carry it alone. */
export function Lamp({ state, children }: { state: MachineState; children?: ReactNode }) {
  return <span className="bb-lamp" data-state={state}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    {state === "boxed" && <rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="2.500" />}
    {state === "building" && <><circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" strokeWidth="2.500" /><path d="M12 6.500a5.500 5.500 0 0 1 0 11z" fill="var(--bb-bench-go)" /></>}
    {state === "running" && <circle cx="12" cy="12" r="8.500" fill="var(--bb-bench-flow)" stroke="currentColor" strokeWidth="2.500" />}
    {state === "drifting" && <><circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" strokeWidth="2.500" /><path d="M12 12l5-4.500" stroke="var(--bb-bench-go)" strokeWidth="3.500" strokeLinecap="round" /></>}
  </svg>{children ?? machineStateText[state].label}</span>;
}

/** Lesson position as marbles in a tube. It says where you are and never what you know. */
export function StepTube({ steps, current, label = "Step" }: { steps: number; current: number; label?: string }) {
  return <div className="bb-tube" role="progressbar" aria-label={label} aria-valuemin={1} aria-valuemax={steps} aria-valuenow={current + 1} aria-valuetext={`${label} ${current + 1} of ${steps}`}>
    {Array.from({ length: steps }, (_, i) => <i key={i} data-place={i < current ? "done" : i === current ? "now" : "ahead"} />)}
  </div>;
}

/** A dial over a real range input: drag, tap, arrow keys and screen readers all work. */
export function Dial({ label, value, onChange, min = 0, max = 10, step = 1, format = String, disabled = false, tone = "go" }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; format?: (value: number) => string; disabled?: boolean; tone?: "go" | "flow" }) {
  const id = useId();
  const turn = -132 + ((value - min) / (max - min)) * 264;
  return <div className="bb-dial" data-tone={tone} data-disabled={disabled || undefined}>
    <div className="bb-dial-face">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        {Array.from({ length: 11 }, (_, i) => <path key={i} d="M60 7v9" stroke="currentColor" strokeWidth="4" strokeLinecap="round" transform={`rotate(${-132 + i * 26.4} 60 60)`} />)}
        <g className="bb-dial-knob" style={{ transform: `rotate(${turn}deg)` }}><circle className="bb-dial-edge" cx="60" cy="60" r="38" /><circle className="bb-dial-top" cx="60" cy="60" r="32" /><path d="M60 32v17" stroke="#101538" strokeWidth="6.500" strokeLinecap="round" /></g>
      </svg>
      <input id={id} type="range" min={min} max={max} step={step} value={value} disabled={disabled} aria-valuetext={format(value)} onChange={(event) => onChange(Number(event.target.value))} />
    </div>
    <label htmlFor={id}>{label}</label><output htmlFor={id}>{format(value)}</output>
  </div>;
}

/** The learner's own colour for a machine. */
export function CasingPicker({ value, onChange, legend = "Casing colour" }: { value: CasingId; onChange: (casing: CasingId) => void; legend?: string }) {
  const name = useId();
  return <fieldset className="bb-casings"><legend>{legend}</legend><div>{casings.map((casing) => <label key={casing.id} style={{ "--casing": foundation.casing[casing.id] } as CSSProperties}>
    <input type="radio" name={name} checked={value === casing.id} onChange={() => onChange(casing.id)} /><span aria-hidden="true" />{casing.label}
  </label>)}</div></fieldset>;
}

/** One place on the shelf. */
export function ShelfTile({ part, title, state, casing = "chalk", note, href, onNavigate }: { part: PartId; title: string; state: MachineState; casing?: CasingId; note?: string; href?: string; onNavigate?: (href: string) => void }) {
  const body = <><span className="bb-shelf-stand" style={{ "--casing": foundation.casing[casing] } as CSSProperties}><PartImage part={part} size={150} /></span><span className="bb-shelf-words"><strong>{title}</strong><Lamp state={state} />{note && <small>{note}</small>}</span></>;
  return href ? <a className="bb-shelf-tile" data-state={state} href={href} onClick={(event) => { if (onNavigate && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) { event.preventDefault(); onNavigate(href); } }}>{body}</a> : <div className="bb-shelf-tile" data-state={state}>{body}</div>;
}

/** The one thing to do next. There is only ever one of these on a screen. */
export function BenchCard({ part, picture, title, children, action, steps, current }: { part?: PartId; /** In place of a part, for a course. */ picture?: ReactNode; title: string; children: ReactNode; action: { label: string; href?: string; onAction?: () => void; onNavigate?: (href: string) => void }; steps?: number; current?: number }) {
  return <section className="bb-bench-card">
    <div className="bb-bench-words"><h2>{title}</h2><p>{children}</p>{steps !== undefined && current !== undefined && <StepTube steps={steps} current={current} />}
      {action.href ? <ActionLink href={action.href} onNavigate={action.onNavigate} onClick={action.onAction}>{action.label}</ActionLink> : <Button onClick={action.onAction}>{action.label}</Button>}</div>
    {part ? <PartImage part={part} size={360} /> : picture}
  </section>;
}

/** A one-minute part, still in its box. */
export function PartBox({ part, title, minutes, onOpen, href, onNavigate }: { part: PartId; title: string; minutes: number; onOpen?: () => void; href?: string; onNavigate?: (href: string) => void }) {
  const words = <><PartImage part={part} size={96} /><span><strong>{title}</strong><small>{minutes === 1 ? "1 minute" : `${minutes} minutes`}</small></span></>;
  return href ? <a className="bb-part-box" href={href} onClick={(event) => { if (onNavigate && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) { event.preventDefault(); onNavigate(href); } }}>{words}</a> : <button type="button" className="bb-part-box" onClick={onOpen}>{words}</button>;
}
