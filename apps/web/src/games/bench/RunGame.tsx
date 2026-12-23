import { useMemo, useRef, useState } from "react";
import { dayOf } from "@brainbuilder/learning-model";
import { Button } from "../../design/components";
import { PartImage, StepTube } from "../../design/workshop/Machines";
import { Bench } from "./Bench";
import { chime } from "./sound";
import { colourName, looks, noticed, pieces, todaysRuns, type PieceId } from "./run-rules";
import { getWorkshop } from "../../workshop/store";
import type { GameProps } from "./BenchGame";
import { makeRun, type Run } from "./run-scene";

type State = "building" | "running" | "wrong" | "right" | "over";
/** Today's run: three small machines to build, and the balls say whether it works. */
export function RunGame({ onLeave }: GameProps) {
  const built = useMemo(() => { const { machines } = getWorkshop(); return (Object.keys(pieces) as PieceId[]).filter((id) => machines[pieces[id].machine]?.builtAt); }, []);
  const day = useMemo(() => todaysRuns(built, dayOf(Date.now())), [built]);
  const [at, setAt] = useState(0), [order, setOrder] = useState<PieceId[]>([]), [state, setState] = useState<State>("building"), [said, setSaid] = useState(""), [goes, setGoes] = useState(0);
  const run = useRef<Run | null>(null), ticket = useRef(0), top = useRef<HTMLDivElement>(null), bottom = useRef<HTMLDivElement>(null);
  const puzzle = day.puzzles[at], full = order.length === puzzle.slots;
  const slots = (list: readonly PieceId[]) => Array.from({ length: puzzle.slots }, (_, i) => list[i]);
  function change(next: PieceId[]) { ticket.current += 1; setOrder(next); setState("building"); setSaid(""); run.current?.place(slots(next)); }
  const toggle = (id: PieceId) => { if (state === "running") return; if (order.includes(id)) change(order.filter((one) => one !== id)); else if (full) change([...order.slice(0, -1), id]); else change([...order, id]); };
  async function go(list = order, showing = false) {
    const mine = ++ticket.current, steps = list.reduce((all, id) => [...all, pieces[id].run(all.at(-1)!)], [puzzle.start]), result = steps.at(-1)!;
    setState("running"); setSaid("");
    if (showing) run.current?.place(slots(list));
    await run.current?.run(list, steps, () => mine !== ticket.current);
    if (mine !== ticket.current) return;
    const right = looks(result) === puzzle.goal.join();
    await run.current?.judge(result, right);
    if (mine !== ticket.current) return;
    if (showing) { setState("right"); setSaid(`It came out ${result.map((one) => colourName[one.colour]).join(", ")}. Same pieces, different order.`); return; }
    setGoes((n) => n + 1);
    if (right) { setState("right"); setSaid(noticed(puzzle, list).text); chime(); return; }
    setState("wrong");
    const same = [...result.map((one) => one.colour)].sort().join() === [...puzzle.goal].sort().join();
    setSaid(result.length > puzzle.goal.length ? "Too many made it to the bottom." : result.length < puzzle.goal.length ? "Some of them never made it." : same ? "Right balls, wrong order." : "Not quite the right ones.");
  }
  function onward() {
    if (at + 1 === day.puzzles.length) { setState("over"); return; }
    setAt(at + 1); setOrder([]); setState("building"); setSaid(""); setGoes(0); run.current?.load(day.puzzles[at + 1]);
  }
  const again = state === "right" && noticed(puzzle, order).swapped;
  const loan = day.puzzles.flatMap((one) => one.answer).find((id) => !built.includes(id));
  return <div className="try">
    <Bench make={makeRun} top={top} bottom={bottom} onReady={(made) => { run.current = made; made.load(puzzle); made.place(slots(order)); }}
      onTap={(action) => { const slot = (action as { slot?: number }).slot; if (slot !== undefined && state !== "running" && order[slot]) toggle(order[slot]); }} />
    <div className="try-top" ref={top}><StepTube steps={day.puzzles.length} current={state === "over" ? day.puzzles.length : at} label="Run" />
      <h1>{state === "over" ? "All three, done" : state === "right" ? "That’s it!" : day.opening[at]}</h1>
      <p role="status">{state === "over" ? "There’ll be three new ones tomorrow." : said || (state === "running" ? "Here they come." : puzzle.slots === 1 ? "Pick the piece that does it, then let go." : `Pick ${puzzle.slots} pieces, in order. The balls go through 1 first.`)}</p></div>
    <div className="try-bottom" ref={bottom}>
      {state === "over" ? <><p className="try-note">{loan ? `The ${pieces[loan].name.toLowerCase()} was on loan. Build your own on the bench and it’s yours to keep.` : "Every piece in the box was yours."}</p><div className="try-keys"><Button onClick={onLeave}>Done</Button><Button variant="secondary" onClick={() => { setAt(0); setOrder([]); setState("building"); setSaid(""); run.current?.load(day.puzzles[0]); }}>Play them again</Button></div></>
        : state === "right" ? <div className="try-keys"><Button onClick={onward}>{at + 1 === day.puzzles.length ? "Finish" : "Next run"}</Button>{again && <Button variant="secondary" onClick={() => void go(again, true)}>Swap them and see</Button>}</div>
          : <><div className="run-box" role="group" aria-label="Pieces">{puzzle.box.map((id) => { const place = order.indexOf(id), one = pieces[id]; return <button key={id} type="button" aria-pressed={place >= 0} disabled={state === "running"} onClick={() => toggle(id)}><PartImage part={one.part} size={64} /><span><strong>{one.name}</strong><small>{one.does}</small></span>{place >= 0 ? <b>{place + 1}</b> : built.length > 0 && !built.includes(id) && <i>On loan</i>}</button>; })}</div>
            <div className="try-keys"><Button disabled={!full || state === "running"} onClick={() => void go()}>{state === "wrong" ? "Try it again" : "Let go"}</Button>{goes >= 3 && state !== "running" && <Button variant="secondary" onClick={() => change([puzzle.answer[0]])}>Show me the first one</Button>}</div></>}
    </div>
  </div>;
}
