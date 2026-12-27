import { pieces, startOf, type Block, type Choice, type Knobs } from "@brainbuilder/courseware/kit";
import { optionOrder } from "@brainbuilder/learning-model";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, X } from "../icons/glyphs";
import { lazy, Suspense, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "../components";
import { PartImage, StepTube } from "../workshop/Machines";
import { followLink } from "../../lib/navigation";
import { useCourse } from "./context";
import { FigureView } from "./Figures";
import { CoursePicture } from "./Picture";
import { Rich } from "./Rich";

/** It brings every answer in six languages with it, so it only comes when a lesson has one. */
const ProgramView = lazy(() => import("../../interviews/ProgramView"));
type Of<K extends Block["kind"]> = Extract<Block, { kind: K }>;
export const words = (text: string) => pieces(text).map((piece) => piece.text).join("");

/** Every lesson is made of these and nothing else, so a new course needs writing rather than designing. */
export function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case "say": return <div className="ck-say">{block.text.map((text, i) => <p key={i}><Rich>{text}</Rich></p>)}</div>;
    case "walk": return <Walk block={block} />;
    case "figure": return <figure className="ck-shown"><FigureView figure={block.figure} /><figcaption><Rich>{block.caption}</Rich></figcaption></figure>;
    case "depth": return <Depth block={block} />;
    case "trap": return <Trap block={block} />;
    case "check": return <CheckBlock block={block} />;
    case "guess": return <Guess block={block} />;
    case "order": return <Order block={block} />;
    case "sort": return <Sort block={block} />;
    case "model": return <Model block={block} />;
    case "worked": return <Worked block={block} />;
    case "drive": return <Drive block={block} />;
    case "aside": return <aside className="ck-aside" data-tone={block.tone}>{block.picture && <CoursePicture picture={block.picture} size={120} />}<div><h3>{block.title}</h3><p><Rich>{block.text}</Rich></p></div></aside>;
    case "program": return <Suspense fallback={<p role="status">Getting the code…</p>}><ProgramView block={block} /></Suspense>;
    case "machine": return <MachineLink block={block} />;
    case "explain": return <Explain block={block} />;
  }
}

/** The explainer: one drawing that changes, and one thing said about each change. */
export function Walk({ block }: { block: Of<"walk"> }) {
  const [at, setAt] = useState(0), [all, setAll] = useState(false);
  const last = at === block.steps.length - 1;
  return <section className="ck-walk" aria-label={block.title}>
    <FigureView figure={block.figure} frame={at} />
    <div className="ck-walk-words bb-on-surface">
      <div className="ck-walk-head"><h3>{block.title}</h3><StepTube steps={block.steps.length} current={at} /></div>
      {all ? <ol className="ck-walk-all">{block.steps.map((one, i) => <li key={i} data-now={i === at || undefined}><button type="button" onClick={() => setAt(i)} aria-current={i === at ? "step" : undefined}>{one.title ?? `Step ${i + 1}`}</button><p><Rich>{one.text}</Rich></p></li>)}</ol>
        : <Steady texts={block.steps} now={at} />}
      <div className="ck-keys">
        <Button variant="secondary" disabled={at === 0} onClick={() => setAt(at - 1)} aria-label="Back a step"><ArrowLeft size={20} aria-hidden="true" /></Button>
        {last ? <Button variant="secondary" onClick={() => setAt(0)}>Watch it again</Button> : <Button onClick={() => setAt(at + 1)}>Next step<ArrowRight size={20} aria-hidden="true" /></Button>}
        <button type="button" className="ck-link-key" aria-pressed={all} onClick={() => setAll(!all)}>{all ? "One step at a time" : "Show all the steps"}</button>
      </div>
    </div>
  </section>;
}

/** Holds the height of the longest text, so nothing below it moves when the words change. */
function Steady({ texts, now }: { texts: readonly { title?: string; text: string }[]; now: number }) {
  return <div className="ck-steady">{texts.map((one, i) => <div key={i} aria-hidden="true" className="ck-steady-gauge">{one.title && <h4>{one.title}</h4>}<p>{words(one.text)}</p></div>)}<div aria-live="polite">{texts[now].title && <h4 key={`h${now}`}>{texts[now].title}</h4>}<p key={now}><Rich>{texts[now].text}</Rich></p></div></div>;
}

const depths = ["Short", "Longer", "All of it"] as const;
/** One question, answered at the depth the reader feels like today. */
export function Depth({ block }: { block: Of<"depth"> }) {
  const [level, setLevel] = useState(0);
  const name = useId();
  return <section className="ck-depth"><h3>{block.question}</h3>
    <fieldset className="ck-switch"><legend className="sr-only">How much detail?</legend>{depths.map((label, i) => <label key={label}><input type="radio" name={name} checked={level === i} onChange={() => setLevel(i)} /><span>{label}</span></label>)}</fieldset>
    <Steady texts={block.levels.map((text) => ({ text }))} now={level} />
  </section>;
}

export function Trap({ block }: { block: Of<"trap"> }) {
  return <section className="ck-trap" aria-label="Easy to get wrong"><div><h3>It’s easy to think</h3><p><Rich>{block.think}</Rich></p></div><div><h3>What really happens</h3><p><Rich>{block.really}</Rich></p></div><p><Rich>{block.why}</Rich></p></section>;
}

/** Choices you can go back and try again. The first answer is the one that's remembered. */
export function Choices({ ask, choices, onFirst, onRight, onTry, solved: start = false, legend = true }: { ask: string; choices: readonly Choice[]; onTry?: (choice: number) => void; solved?: boolean; onFirst?: (right: boolean) => void; onRight?: () => void; legend?: boolean }) {
  const [tried, setTried] = useState<number[]>(() => (start ? [choices.findIndex((choice) => choice.right)] : []));
  const order = useMemo(() => optionOrder(choices.map((choice) => words(choice.text)), ask), [choices, ask]);
  const latest = tried.at(-1), solved = latest !== undefined && !!choices[latest].right;
  return <fieldset className="ck-choices" data-solved={solved || undefined}>
    <legend className={legend ? undefined : "sr-only"}><Rich>{ask}</Rich></legend>
    <div>{order.map((i) => { const mark = tried.includes(i) ? (choices[i].right ? "right" : "wrong") : undefined;
      return <button key={i} type="button" aria-pressed={latest === i} disabled={solved || tried.includes(i)} data-mark={mark} onClick={() => { setTried([...tried, i]); onTry?.(i); if (!tried.length) onFirst?.(!!choices[i].right); if (choices[i].right) onRight?.(); }}><span><Rich flat>{choices[i].text}</Rich></span>{mark === "right" && <><Check size={22} aria-hidden="true" /><span className="sr-only">Right</span></>}{mark === "wrong" && <><X size={22} aria-hidden="true" /><span className="sr-only">Not this one</span></>}</button>; })}</div>
    <p className="ck-why" role="status">{latest !== undefined && <><strong>{solved ? "Yes." : "Not that one."}</strong> <Rich>{choices[latest].why}</Rich>{!solved && " Have another go."}</>}</p>
  </fieldset>;
}
export function CheckBlock({ block }: { block: Of<"check"> }) {
  const { onAnswer } = useCourse();
  return <section className="ck-task"><Choices ask={block.ask} choices={block.choices} onFirst={(right) => onAnswer?.(block.id, right)} /></section>;
}

/** A chunky slider over a real range input. */
export function Slider({ label, value, min, max, step, show = (n) => n.toLocaleString(), disabled, onChange, tone = "go" }: { label: string; value: number; min: number; max: number; step: number; show?: (value: number) => string; disabled?: boolean; onChange: (value: number) => void; tone?: "go" | "flow" }) {
  const id = useId();
  return <div className="ck-slider" data-tone={tone} style={{ "--at": (value - min) / (max - min) } as CSSProperties}><div><label htmlFor={id}>{label}</label><output htmlFor={id}>{show(value)}</output></div><input id={id} type="range" min={min} max={max} step={step} value={value} disabled={disabled} aria-valuetext={show(value)} onChange={(event) => onChange(Number(event.target.value))} /></div>;
}

/** Commit to a number first. Being surprised is what makes it stick. */
export function Guess({ block }: { block: Of<"guess"> }) {
  const { onAnswer } = useCourse();
  const [value, setValue] = useState(block.start), [locked, setLocked] = useState(false);
  const spread = block.max - block.min, off = Math.abs(value - block.answer), near = off <= block.near;
  const place = (n: number) => ({ left: `${((n - block.min) / spread) * 100}%` });
  return <section className="ck-task ck-guess"><h3><Rich>{block.ask}</Rich></h3>
    {locked ? <div className="ck-guess-shown"><div aria-hidden="true"><i data-who="you" style={place(value)}><b>You</b></i><i data-who="answer" style={place(block.answer)}><b>Answer</b></i></div>
        <p role="status"><strong className="ck-big">{block.answer.toLocaleString()} {block.unit}</strong><span>{off === 0 ? "Spot on." : near ? `You said ${value.toLocaleString()}. Very close.` : `You said ${value.toLocaleString()}.`} <Rich>{block.why}</Rich></span></p></div>
      : <><Slider label="Your guess" value={value} min={block.min} max={block.max} step={block.step} show={(n) => `${n.toLocaleString()} ${block.unit}`} onChange={setValue} /><div className="ck-keys"><Button onClick={() => { setLocked(true); onAnswer?.(block.id, near); }}>Lock it in</Button></div></>}
  </section>;
}

export function Order({ block }: { block: Of<"order"> }) {
  const { onAnswer } = useCourse();
  const start = useMemo(() => { const order = optionOrder(block.items.map((item) => `_${item}`), block.id + block.ask); return order.every((at, i) => at === i) ? [...order.slice(1), order[0]] : order; }, [block]);
  const [order, setOrder] = useState(start), [result, setResult] = useState<"right" | "wrong">(), [said, setSaid] = useState("");
  const list = useRef<HTMLOListElement>(null), first = useRef(true);
  function move(from: number, to: number) {
    const next = [...order]; const [item] = next.splice(from, 1); next.splice(to, 0, item);
    setOrder(next); setResult(undefined); setSaid(`${block.items[item]} is now number ${to + 1}.`);
    requestAnimationFrame(() => { const keys = list.current?.children[to]?.querySelectorAll("button"); const wanted = keys?.[to < from ? 0 : 1]; (wanted?.disabled ? keys?.[to < from ? 1 : 0] : wanted)?.focus(); });
  }
  const solved = result === "right";
  return <section className="ck-task ck-order"><h3><Rich>{block.ask}</Rich></h3>
    <ol ref={list}>{order.map((item, i) => <li key={item} data-mark={result && (item === i ? "right" : "wrong")}><span>{block.items[item]}</span>{!solved && <span><button type="button" disabled={i === 0} aria-label={`Move “${block.items[item]}” up`} onClick={() => move(i, i - 1)}><ArrowUp size={20} aria-hidden="true" /></button><button type="button" disabled={i === order.length - 1} aria-label={`Move “${block.items[item]}” down`} onClick={() => move(i, i + 1)}><ArrowDown size={20} aria-hidden="true" /></button></span>}{solved && <Check size={22} aria-hidden="true" />}</li>)}</ol>
    <p className="sr-only" aria-live="polite">{said}</p>
    {!solved && <div className="ck-keys"><Button onClick={() => { const right = order.every((item, at) => item === at); if (first.current) { first.current = false; onAnswer?.(block.id, right); } setResult(right ? "right" : "wrong"); }}>Check the order</Button></div>}
    <p className="ck-why" role="status">{solved ? <><strong>Yes.</strong> <Rich>{block.why}</Rich></> : result && <><strong>Not yet.</strong> {order.filter((item, i) => item === i).length} of {order.length} in the right place.</>}</p>
  </section>;
}

/** One thing at a time, dropped into the bin you pick. It shows where it belonged, and why. */
export function Sort({ block }: { block: Of<"sort"> }) {
  const { onAnswer } = useCourse();
  const [picks, setPicks] = useState<number[]>([]), [waiting, setWaiting] = useState(false);
  const at = waiting ? picks.length - 1 : picks.length, item = block.items[at];
  const right = picks.filter((pick, i) => pick === block.items[i].bin).length;
  const placed = picks.length - (waiting ? 1 : 0), over = !item;
  const next = useRef<HTMLButtonElement>(null);
  function drop(bin: number) { const all = [...picks, bin]; setPicks(all); setWaiting(true); if (all.length === block.items.length) onAnswer?.(block.id, all.every((pick, i) => pick === block.items[i].bin)); requestAnimationFrame(() => next.current?.focus({ preventScroll: true })); }
  return <section className="ck-task ck-sort"><h3><Rich>{block.ask}</Rich></h3>
    {!over ? <><p className="ck-sort-item" key={at}><small>{at + 1} of {block.items.length}</small><Rich flat>{item.text}</Rich></p>
      <div className="ck-sort-bins" role="group" aria-label={words(item.text)}>{block.bins.map((bin, i) => <button key={bin} type="button" disabled={waiting} aria-pressed={waiting && picks[at] === i} data-mark={!waiting ? undefined : i === item.bin ? "right" : picks[at] === i ? "wrong" : undefined} onClick={() => drop(i)}>{bin}{waiting && i === item.bin && <Check size={20} aria-hidden="true" />}{waiting && picks[at] === i && i !== item.bin && <X size={20} aria-hidden="true" />}</button>)}</div>
      <p className="ck-why" role="status">{waiting && <><strong>{picks[at] === item.bin ? "Yes." : `It’s “${block.bins[item.bin]}”.`}</strong> <Rich>{item.why}</Rich></>}</p>
      {waiting && <div className="ck-keys"><Button ref={next} onClick={() => setWaiting(false)}>{at + 1 < block.items.length ? "Next one" : "See them all"}</Button></div>}</>
      : <p className="ck-why" role="status"><strong>{right === block.items.length ? "All of them, first time." : `${right} of ${block.items.length} first time.`}</strong> {right < block.items.length && "They’re all in the right place now, so have a look through."}</p>}
    {placed > 0 && <div className="ck-sort-kept">{block.bins.map((bin, i) => <section key={bin}><h4>{bin}</h4><ul>{block.items.slice(0, placed).filter((one) => one.bin === i).map((one) => <li key={one.text}><Rich flat>{one.text}</Rich></li>)}</ul></section>)}</div>}
  </section>;
}

/** Turn a knob and watch. The drawing and the sentence are both worked out from the knobs, so they always agree. */
export function Model({ block }: { block: Of<"model"> }) {
  const [knobs, setKnobs] = useState<Knobs>(() => startOf(block)), [met, setMet] = useState(false);
  const figure = useMemo(() => block.figure(knobs), [block, knobs]);
  function turn(id: string, value: number) { const next = { ...knobs, [id]: value }; setKnobs(next); if (block.goal?.met(next)) setMet(true); }
  return <section className="ck-model" aria-label={block.title}>
    <FigureView figure={figure} />
    <div className="ck-model-words"><h3>{block.title}</h3><p><Rich>{block.text}</Rich></p>
      <div className="ck-knobs">{block.knobs.map((knob, i) => <Slider key={knob.id} label={knob.label} value={knobs[knob.id]} min={knob.min} max={knob.max} step={knob.step} show={knob.show} tone={i % 2 ? "flow" : "go"} onChange={(value) => turn(knob.id, value)} />)}</div>
      <p className="ck-says" aria-live="polite">{block.says(knobs)}</p>
      {block.goal && <p className="ck-goal" data-met={met || undefined} role="status">{met ? <Check size={22} strokeWidth={3} aria-hidden="true" /> : <i aria-hidden="true" />}<span>{met ? <><strong>Got it.</strong> <Rich>{block.goal.done}</Rich></> : <><strong>Try this.</strong> <Rich>{block.goal.text}</Rich></>}</span></p>}
    </div>
  </section>;
}

/** An example done together. It starts with us and ends with you. */
export function Worked({ block }: { block: Of<"worked"> }) {
  const { onAnswer } = useCourse();
  const [at, setAt] = useState(0), [solved, setSolved] = useState<number[]>([]);
  const first = useRef<boolean[]>([]);
  const asked = block.steps.filter((step) => step.yours).length;
  const step = block.steps[at], open = !step.yours || solved.includes(at);
  return <section className="ck-worked"><h3>{block.title}</h3><p className="ck-worked-problem"><Rich>{block.problem}</Rich></p>
    <ol>{block.steps.slice(0, at + 1).map((one, i) => <li key={i} data-yours={one.yours ? true : undefined}><p><Rich>{one.say}</Rich></p>{one.yours && <Choices ask={one.yours.ask} choices={one.yours.choices} onFirst={(right) => { first.current.push(right); if (first.current.length === asked) onAnswer?.(block.id, first.current.every(Boolean)); }} onRight={() => setSolved((all) => [...all, i])} />}</li>)}</ol>
    {at < block.steps.length - 1 && open && <div className="ck-keys"><Button onClick={() => setAt(at + 1)}>{block.steps[at + 1].yours ? "Your turn" : "Next step"}<ArrowRight size={20} aria-hidden="true" /></Button></div>}
  </section>;
}

/** The method waits for you. A right move moves the drawing, and a wrong one says what it would break. */
export function Drive({ block }: { block: Of<"drive"> }) {
  const { onAnswer } = useCourse();
  const [at, setAt] = useState(0), [tried, setTried] = useState<number[]>([]), [slips, setSlips] = useState(0);
  const panel = useRef<HTMLDivElement>(null), over = at === block.turns.length, turn = block.turns[at];
  const wrong = tried.at(-1), made = at > 0 ? block.turns[at - 1].choices.find((choice) => choice.right) : undefined;
  function move(i: number) {
    if (!turn.choices[i].right) { setTried([...tried, i]); setSlips(slips + 1); return; }
    if (at === block.turns.length - 1) onAnswer?.(block.id, slips === 0);
    setTried([]); setAt(at + 1);
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("button:not(:disabled)")?.focus({ preventScroll: true }));
  }
  return <section className="ck-walk ck-drive" aria-label={block.title}>
    <FigureView figure={block.figure} frame={at} />
    <div className="ck-walk-words bb-on-surface" ref={panel}>
      <div className="ck-walk-head"><h3>{block.title}</h3><StepTube steps={block.turns.length + 1} current={at} /></div>
      <div className="ck-drive-said" role="status">{wrong !== undefined ? <p key={`${at}w${tried.length}`} data-mark="wrong"><X size={20} strokeWidth={3} aria-hidden="true" /><span><strong>Not that one.</strong> <Rich>{turn.choices[wrong].why}</Rich></span></p>
        : made ? <p key={at} data-mark="right"><Check size={20} strokeWidth={3} aria-hidden="true" /><span><Rich>{made.why}</Rich></span></p> : <p><span><Rich>{block.text}</Rich></span></p>}</div>
      {over ? <><p className="ck-drive-done"><Rich>{block.done}</Rich></p><div className="ck-keys"><Button variant="secondary" onClick={() => { setAt(0); setSlips(0); setTried([]); }}>Run it again</Button></div></>
        : <fieldset className="ck-moves"><legend><Rich>{turn.ask}</Rich></legend><div>{turn.choices.map((choice, i) => <button key={i} type="button" disabled={tried.includes(i)} data-mark={tried.includes(i) ? "wrong" : undefined} onClick={() => move(i)}><Rich flat>{choice.text}</Rich></button>)}</div></fieldset>}
    </div>
  </section>;
}

function MachineLink({ block }: { block: Of<"machine"> }) {
  const { machine, onNavigate } = useCourse();
  const one = machine?.(block.machine);
  if (!one) return null;
  const href = one.built ? `/shelf/${block.machine}` : `/build/${block.machine}`;
  return <a className="ck-machine" href={href} onClick={(event) => onNavigate && followLink(event, onNavigate)}><PartImage part={one.part} size={200} /><span><small>{one.built ? "On your shelf" : "Build it with your hands"}</small><strong>{one.title}</strong><span>{block.text}</span></span><ArrowRight size={26} aria-hidden="true" /></a>;
}

/** Saying it is the best test there is. It's kept for you, and nobody marks it. */
export function Explain({ block }: { block: Of<"explain"> }) {
  const { said, onSay } = useCourse();
  const id = useId();
  const [text, setText] = useState(said?.[block.id] ?? ""), [shown, setShown] = useState(!!said?.[block.id]);
  return <section className="ck-explain"><CoursePicture picture="apprentice-looking" size={170} /><div><label htmlFor={id}><Rich flat>{block.ask}</Rich></label>
    <textarea id={id} rows={3} value={text} maxLength={2000} placeholder="Say it your way" onChange={(event) => setText(event.target.value)} onBlur={() => { if (text.trim() !== (said?.[block.id] ?? "")) onSay?.(block.id, text.trim()); }} />
    {shown ? <div className="ck-ours" role="status"><strong>Here’s how we’d put it</strong><p><Rich>{block.ours}</Rich></p></div> : <div className="ck-keys"><Button variant="secondary" onClick={() => { onSay?.(block.id, text.trim()); setShown(true); }}>{text.trim() ? "Compare with ours" : "See how we’d put it"}</Button></div>}</div></section>;
}

export const Blocks = ({ blocks }: { blocks: readonly Block[] }): ReactNode => blocks.map((block, i) => <BlockView key={"id" in block ? block.id : `${block.kind}${i}`} block={block} />);
