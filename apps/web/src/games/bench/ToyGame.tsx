import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Button } from "../../design/components";
import { Bench } from "./Bench";
import { chime } from "./sound";
import { birthday, coins, dateOf, fewest, fewestCoins, found, newField, newRail, nextDay, rain, rainNeeded, read, ticket } from "./toys-rules";
import type { GameProps } from "./BenchGame";
import { makeToys, type ToyId, type Toys } from "./toys-scene";

type Told = { title: string; text: ReactNode; keys: ReactNode; hidden?: ReactNode; done: boolean };
type Play = { toys: Toys; busy: boolean; hold: (work: Promise<unknown> | undefined) => void };

function useCoats({ toys }: Play, tap: { at: number; n: number } | undefined): Told & { start: () => void } {
  const count = toys.coatCount, [rail, setRail] = useState(() => newRail(count)), [best, setBest] = useState<number>(), done = found(rail), looks = rail.reads.length, last = rail.reads.at(-1);
  const start = () => { setRail(newRail(count)); toys.toys.coats.show(0, count - 1); };
  function look(at: number) { if (done) return; const next = read(rail, at); if (next === rail) return; setRail(next); const seen = next.reads.at(-1)!; toys.toys.coats.show(next.low, next.high, at, seen.number, found(next)); if (found(next)) { chime(); setBest(Math.min(best ?? 99, next.reads.length)); } }
  useEffect(() => { if (tap) look(tap.at); }, [tap?.n]);
  const could = fewest(count);
  return {
    start, done: best !== undefined,
    title: done ? `Found it in ${looks}` : `Find coat ${ticket}`,
    text: done ? looks <= could ? `You halved what was left every time. A million coats would take 20 looks.` : `There’s a way that never takes more than ${could}.` : last ? `That’s ${last.number}, so yours is further ${last.number < ticket ? "right" : "left"}. ${rail.high - rail.low + 1} ${rail.high === rail.low ? "coat" : "coats"} left.` : `${count} coats in ticket order. Tap one to read its number.`,
    keys: done && looks > could ? <Button variant="secondary" onClick={start}>Try for {could}</Button> : null,
    hidden: !done && <div role="group" aria-label="Coats, left to right">{Array.from({ length: count }, (_, i) => <button key={i} type="button" disabled={i < rail.low || i > rail.high} onClick={() => look(i)}>{i + 1}</button>)}</div>,
  };
}
function useField({ toys, busy, hold }: Play, tap: number): Told & { start: () => void } {
  const [field, setField] = useState(newField), [won, setWon] = useState(false), through = field.rained >= rainNeeded && !field.spilled;
  const start = () => { setField(newField()); toys.toys.field.reset(); };
  function pour() { if (busy || field.spilled || through) return; const next = rain(field); setField(next); hold(toys.toys.field.rain(next.water, next.spilled).then(() => { if (next.rained >= rainNeeded && !next.spilled) { setWon(true); chime(); toys.party.burst(); } })); }
  function wait() { if (busy) return; const next = nextDay(field); setField(next); hold(toys.toys.field.day(next.water)); }
  useEffect(() => { if (tap) pour(); }, [tap]);
  return {
    start, done: won,
    title: field.spilled ? "Splash" : through ? "All in, and a dry house" : field.rained ? `${rainNeeded - field.rained} ${rainNeeded - field.rained === 1 ? "cloud" : "clouds"} to go` : `Rain on it ${rainNeeded} times`,
    text: field.spilled ? "The gaps between the stones were full, so there was nowhere left for it to go." : through ? `Same rain, and no flood, because it had ${field.days} days to drain. What matters is how full the ground already is.` : field.rained ? `Day ${field.days}. The ground lets some go overnight.` : "Get it all into the ground, and keep the house dry.",
    keys: field.spilled ? <Button onClick={start}>Mop up and try again</Button> : through ? null : <><Button disabled={busy} onClick={pour}>Rain</Button><Button variant="secondary" disabled={busy || !field.rained} onClick={wait}>Wait a day</Button></>,
  };
}
function useRoom({ toys }: Play): Told & { start: () => void } {
  const [people, setPeople] = useState<number[]>([]), [match, setMatch] = useState<number>(), [rooms, setRooms] = useState<number[]>([]);
  const live = useRef({ people, over: false }), pouring = useRef<ReturnType<typeof setInterval>>(undefined), stop = () => clearInterval(pouring.current);
  useEffect(() => { window.addEventListener("pointerup", stop); return () => { stop(); window.removeEventListener("pointerup", stop); }; }, []);
  const start = () => { stop(); live.current = { people: [], over: false }; setPeople([]); setMatch(undefined); toys.toys.room.reset(); };
  function enter() {
    if (live.current.over) return stop();
    const day = birthday(), same = live.current.people.includes(day); live.current.people = [...live.current.people, day]; setPeople(live.current.people);
    if (same) { live.current.over = true; stop(); }
    void toys.toys.room.enter(day, same).then(() => { if (same) { setMatch(day); setRooms((all) => [...all, live.current.people.length]); chime(); } });
  }
  const over = match !== undefined;
  return {
    start, done: rooms.length > 0,
    title: over ? `${people.length} people. ${dateOf(match).words}!` : people.length ? `${people.length} in the room` : "Fill the room until two match",
    text: over ? rooms.length > 1 ? `Your rooms so far: ${rooms.join(", ")}. About half of all rooms get there by 23.` : "About half of all rooms get there by 23. Fill another and see." : people.length ? "Every new person could match anybody already there." : "Each ball is a person, and it lands on their birthday. Hold the key to let them stream in.",
    keys: over ? <Button variant="secondary" onClick={start}>Fill another room</Button> : <Button onPointerDown={() => { enter(); stop(); pouring.current = setInterval(enter, 150); }} onClick={(event) => { if (event.detail === 0) enter(); }}>Let someone in</Button>,
  };
}
function useCoins({ toys, busy, hold }: Play): Told & { start: () => void } {
  const rounds = [6, 10], [round, setRound] = useState(0), [list, setList] = useState<number[]>([]), [solved, setSolved] = useState(0), goal = rounds[round], sum = list.reduce((a, b) => a + b, 0), best = fewestCoins(goal), level = sum === goal;
  const put = (next: number[]) => { setList(next); hold(toys.toys.coins.set(next, goal).then(() => { if (next.reduce((a, b) => a + b, 0) === goal && next.length === best) { setSolved(round + 1); chime(); toys.party.burst(); } })); };
  const go = (n: number) => { setRound(n); setList([]); toys.toys.coins.goal(rounds[n]); };
  return {
    start: () => go(0), done: solved > 0,
    title: level ? list.length === best ? `${best === 2 ? "Two" : "Three"} coins, spot on` : `Level, with ${list.length}` : `Make ${goal} with the fewest coins`,
    text: level ? list.length === best ? goal === 6 ? "Two threes. Start with the 4 and you need three coins. Biggest first isn’t always best." : "Again, taking the 4 twice would have cost you an extra coin." : "It balances. It can be done with fewer, though." : sum > goal ? `That’s ${sum}, which is too much. Take one back.` : sum ? `${sum} so far.` : "Drop coins on the empty side until it’s level.",
    keys: level && list.length === best ? round === 0 ? <Button variant="secondary" onClick={() => go(1)}>Now make 10</Button> : null : <>{!level && coins.map((coin) => <button key={coin} type="button" className="toy-coin" data-coin={coin} disabled={busy || sum > goal || list.length > 6} aria-label={`Add a ${coin}`} onClick={() => put([...list, coin])}>{coin}</button>)}<Button variant="secondary" disabled={busy || !list.length} onClick={() => put(level ? [] : list.slice(0, -1))}>{level ? "Start again" : "Take one back"}</Button></>,
  };
}
function Table({ id, toys, tap, onLeave, read: link, slots }: GameProps & { id: ToyId; toys: Toys; tap: Tap | undefined; slots: { top: RefObject<HTMLDivElement | null>; bottom: RefObject<HTMLDivElement | null> } }) {
  const [busy, setBusy] = useState(false);
  const hold = (work: Promise<unknown> | undefined) => { setBusy(true); void Promise.resolve(work).finally(() => setBusy(false)); };
  const play = { toys, busy, hold };
  const all = { coats: useCoats(play, id === "coats" && tap?.action.coat !== undefined ? { at: tap.action.coat, n: tap.n } : undefined), field: useField(play, id === "field" && tap?.action.rain ? tap.n : 0), room: useRoom(play), coins: useCoins(play) }, now = all[id];
  useEffect(() => { void toys.bring(id); now.start(); }, [id, toys]);
  return <>
    <div className="try-top" ref={slots.top}><h1>{now.title}</h1><p role="status">{now.text}</p></div>
    {now.hidden && <div className="try-hidden">{now.hidden}</div>}
    <div className="try-bottom" ref={slots.bottom}><div className="try-keys">{now.done && !busy && <Button onClick={onLeave}>Done</Button>}{now.keys}{now.done && !busy && link}</div></div>
  </>;
}
type Tap = { action: { coat?: number; rain?: boolean }; n: number };
/** One toy on the bench. The toy is the question, and playing with it is the answer. */
export function ToyGame({ toy, ...game }: GameProps & { toy: ToyId }) {
  const [toys, setToys] = useState<Toys>(), [tap, setTap] = useState<Tap>(), top = useRef<HTMLDivElement>(null), bottom = useRef<HTMLDivElement>(null);
  return <div className="try">
    <Bench make={makeToys} top={top} bottom={bottom} onReady={setToys} onTap={(action) => setTap((old) => ({ action: action as Tap["action"], n: (old?.n ?? 0) + 1 }))} />
    {toys ? <Table id={toy} toys={toys} tap={tap} slots={{ top, bottom }} {...game} /> : <><div className="try-top" ref={top}><h1>Getting it out of the box</h1></div><div className="try-bottom" ref={bottom} /></>}
  </div>;
}
