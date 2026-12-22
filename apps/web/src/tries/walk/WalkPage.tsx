import { useEffect, useRef, useState } from "react";
import { Button } from "../../design/components";
import { Bench } from "../Bench";
import type { Who } from "../run/rules";
import { chime } from "../sound";
import { minutes, neighbours, outings, picks, quickest, stall, verdict, type Fruit, type Stone, type StopId } from "./rules";
import { makeTown, type Town } from "./scene";

const needed = 3, stoneNames: Record<Stone, string> = { start: "the first stone", tall: "the middle stone", mossy: "the back stone", round: "the stone by the path", flat: "the far stone", home: "home" };
const fruitName = (fruit: Fruit) => `${fruit.big ? "Big" : "Small"} ${fruit.ripe ? "yellow" : "red"} one`;
type Scene = { say: string; more: string };
const walkingTo: Record<StopId, Scene> = {
  stall: { say: "", more: "" }, puddle: { say: "Keep going along the road", more: "Tap where you want Pip to go." }, stones: { say: "Home’s across the stones", more: "Follow the road round to the first one." },
};
/** Out with Pip: one short trip a day. Pip gets stuck on something, and you're the one who knows. */
export function WalkPage({ who }: { who: Who }) {
  const trip = outings[who], town = useRef<Town | null>(null), top = useRef<HTMLDivElement>(null), bottom = useRef<HTMLDivElement>(null);
  const [leg, setLeg] = useState(0), [mode, setMode] = useState<"walking" | StopId | "home">("walking"), [busy, setBusy] = useState(false), [ready, setReady] = useState(false);
  const [shown, setShown] = useState<Fruit[]>([]), [judged, setJudged] = useState<ReturnType<typeof verdict>>(), [lifted, setLifted] = useState<number[]>([]), [at, setAt] = useState<Stone>("start"), [spent, setSpent] = useState(0), [first, setFirst] = useState<number>();
  const stop = trip.stops[leg], best = quickest("start", "home"), arrived = mode === "stones" && at === "home";
  const during = async (work: () => Promise<unknown>) => { setBusy(true); try { await work(); } finally { setBusy(false); } };
  function begin(made: Town) { town.current = made; made.setOut(who === "next", trip.stops.includes("puddle")); setReady(true); }
  useEffect(() => { if (!ready || mode !== "walking") return; town.current!.aim(stop, () => { setMode(stop); void during(async () => { await town.current!.face(stop); if (stop === "stones") { setAt("start"); setSpent(0); town.current!.show(neighbours("start")); } }); }); }, [ready, mode, stop]);
  const onward = () => { setMode("walking"); setLeg(leg + 1); };
  function show(fruit: Fruit) { if (busy || judged) return; const next = shown.includes(fruit) ? shown.filter((one) => one !== fruit) : shown.length < 3 ? [...shown, fruit] : shown; setShown(next); town.current?.mark(next); }
  const pick = () => during(async () => { const made = town.current!, took = picks(shown), result = verdict(shown); await made.choose(took); setJudged(result); if (result.right) { chime(); made.setOut(true); await made.pip.jump(stageOf(), 2); } else await made.pip.shrug(stageOf()); });
  const stageOf = () => (window as unknown as { __bench: Parameters<Town["pip"]["jump"]>[0] }).__bench;
  function lift(i: number) { if (busy || lifted.includes(i) || lifted.length >= needed) return; const next = [...lifted, i]; setLifted(next); void during(async () => { await town.current!.lift(i, next.length, needed); if (next.length === needed) { chime(); await town.current!.pip.jump(stageOf(), 1); } }); }
  function step(to: Stone) {
    if (busy || arrived || !neighbours(at).includes(to)) return;
    const total = spent + minutes(at, to)!; setSpent(total);
    void during(async () => { await town.current!.hop(to, at); setAt(to); town.current!.show(to === "home" ? [] : neighbours(to)); if (to === "home") { if (total === best) chime(); setFirst((old) => Math.min(old ?? total, total)); } });
  }
  const again = () => during(async () => { await town.current!.backToStart(); setAt("start"); setSpent(0); town.current!.show(neighbours("start")); });
  const finish = () => { setMode("home"); void during(() => town.current!.arriveHome(trip.trips)); };
  const tap = (action: { ground?: boolean; fruit?: number; slab?: number; stone?: Stone }, point: { x: number; z: number }) => {
    if (mode === "walking" && !busy) town.current?.walkTo(point.x, point.z);
    if (mode === "stall" && action.fruit !== undefined) show(stall[action.fruit]);
    if (mode === "puddle" && action.slab !== undefined) lift(action.slab);
    if (mode === "stones" && action.stone) step(action.stone);
  };
  const said: Scene = mode === "home" ? { say: "Home again", more: trip.end }
    : mode === "walking" ? leg === 0 ? { say: trip.title, more: trip.text } : walkingTo[stop]
      : mode === "stall" ? judged ? { say: judged.right ? "Pip’s got it" : "Not quite what you meant", more: judged.text } : { say: "Show Pip three to copy", more: shown.length ? `${shown.length} of 3. Pip looks for what they have in common.` : "The yellow ones are ripe. Pip doesn’t know that yet." }
        : mode === "puddle" ? lifted.length >= needed ? { say: "Down it goes", more: "Rain can’t get through paving. Open some ground up and it soaks away by itself." } : { say: "Pip can’t swim", more: lifted.length ? "Look, it’s going down. Lift another." : "The rain’s stuck on top of the paving. Tap a slab to lift it." }
          : arrived ? spent === best ? { say: `${spent} minutes. Nothing beats it`, more: "Lots of short steps can beat one big one. Maps on your phone work it out in much the same way." } : { say: `Home in ${spent} minutes`, more: `There’s a way that takes ${best}.` } : { say: "Find Pip the quickest way home", more: spent ? `${spent} minutes so far.` : "The numbers are minutes. Tap a red stone to step on it." };
  return <div className="try try--town" data-busy={busy || undefined}>
    <Bench make={makeTown} top={top} bottom={bottom} onReady={begin} onTap={(action, hit) => tap(action as Parameters<typeof tap>[0], hit.point)} />
    <div className="try-top" ref={top}><h1>{said.say}</h1><p role="status">{said.more}</p></div>
    {mode === "stall" && !judged && <div className="try-hidden" role="group" aria-label="Peaches">{stall.map((fruit) => <button key={fruit.id} type="button" aria-pressed={shown.includes(fruit)} onClick={() => show(fruit)}>{fruitName(fruit)}</button>)}</div>}
    {mode === "puddle" && lifted.length < needed && <div className="try-hidden" role="group" aria-label="Paving">{Array.from({ length: 6 }, (_, i) => <button key={i} type="button" disabled={lifted.includes(i)} onClick={() => lift(i)}>Lift slab {i + 1}</button>)}</div>}
    {mode === "stones" && !arrived && <div className="try-hidden" role="group" aria-label="Stones">{neighbours(at).map((to) => <button key={to} type="button" onClick={() => step(to)}>To {stoneNames[to]}, {minutes(at, to)} minutes</button>)}</div>}
    <div className="try-bottom" ref={bottom}><div className="try-keys">
      {mode === "walking" && <Button variant="secondary" onClick={() => town.current?.walkToGoal()}>Take Pip there</Button>}
      {mode === "stall" && (judged ? judged.right ? <Button disabled={busy} onClick={onward}>Off we go</Button> : <Button disabled={busy} onClick={() => { setShown([]); setJudged(undefined); town.current?.refill(); }}>Show it again</Button> : <Button disabled={busy || shown.length < 3} onClick={() => void pick()}>Now you try, Pip</Button>)}
      {mode === "puddle" && lifted.length >= needed && <Button disabled={busy} onClick={() => void during(() => town.current!.cross()).then(onward)}>Walk across</Button>}
      {mode === "stones" && arrived && <><Button disabled={busy} onClick={finish}>In we go</Button>{spent > best && <Button variant="secondary" disabled={busy} onClick={() => void again()}>Try for {best}</Button>}</>}
      {mode === "home" && first !== undefined && <p className="try-note">A new trip tomorrow.</p>}
    </div></div>
  </div>;
}
