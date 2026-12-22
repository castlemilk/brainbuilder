import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../../design/components";
import { StepTube } from "../../design/workshop/Machines";
import { Bench } from "../Bench";
import type { Who } from "../run/rules";
import { chime } from "../sound";
import { birthday, coins, dateOf, fewest, fewestCoins, found, newField, newRail, nextDay, rain, rainNeeded, read, ticket } from "./rules";
import { makeToys, type ToyId, type Toys } from "./scene";

const today: Record<Who, { toys: ToyId[]; opening: string }> = {
  new: { toys: ["coats", "field", "room"], opening: "" },
  next: { toys: ["field", "coats", "coins"], opening: "" },
  month: { toys: ["coins", "room", "coats"], opening: "" },
};
const names: Record<ToyId, { idea: string; more: string }> = {
  coats: { idea: "Halving finds one in a million in twenty looks", more: "Put it in order" }, field: { idea: "A flood depends on what fell before it", more: "When the ground says no" },
  room: { idea: "Twenty-three people is plenty for a shared birthday", more: "Know where it is" }, coins: { idea: "The biggest coin first isn’t always the best start", more: "The peg board" },
};
type Told = { title: string; text: ReactNode; keys: ReactNode; hidden?: ReactNode; done: boolean; /** Nobody's touched it yet. */ fresh: boolean };
type Play = { toys: Toys; who: Who; busy: boolean; hold: (work: Promise<unknown> | undefined) => void };

function useCoats({ toys }: Play, tap: { at: number; n: number } | undefined): Told & { start: () => void } {
  const count = toys.coatCount, [rail, setRail] = useState(() => newRail(count)), [best, setBest] = useState<number>(), done = found(rail), looks = rail.reads.length, last = rail.reads.at(-1);
  const start = () => { setRail(newRail(count)); toys.toys.coats.show(0, count - 1); };
  function look(at: number) { if (done) return; const next = read(rail, at); if (next === rail) return; setRail(next); const seen = next.reads.at(-1)!; toys.toys.coats.show(next.low, next.high, at, seen.number, found(next)); if (found(next)) { chime(); setBest(Math.min(best ?? 99, next.reads.length)); } }
  useEffect(() => { if (tap) look(tap.at); }, [tap?.n]);
  const could = fewest(count);
  return {
    start, done: best !== undefined, fresh: !looks && best === undefined,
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
    start, done: won, fresh: !field.rained,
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
    start, done: rooms.length > 0, fresh: !people.length,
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
    start: () => go(0), done: solved > 0, fresh: !list.length && !round,
    title: level ? list.length === best ? `${best === 2 ? "Two" : "Three"} coins, spot on` : `Level, with ${list.length}` : `Make ${goal} with the fewest coins`,
    text: level ? list.length === best ? goal === 6 ? "Two threes. Start with the 4 and you need three coins. Biggest first isn’t always best." : "Again, taking the 4 twice would have cost you an extra coin." : "It balances. It can be done with fewer, though." : sum > goal ? `That’s ${sum}, which is too much. Take one back.` : sum ? `${sum} so far.` : "Drop coins on the empty side until it’s level.",
    keys: level && list.length === best ? round === 0 ? <Button variant="secondary" onClick={() => go(1)}>Now make 10</Button> : null : <>{!level && coins.map((coin) => <button key={coin} type="button" className="toy-coin" data-coin={coin} disabled={busy || sum > goal || list.length > 6} aria-label={`Add a ${coin}`} onClick={() => put([...list, coin])}>{coin}</button>)}<Button variant="secondary" disabled={busy || !list.length} onClick={() => put(level ? [] : list.slice(0, -1))}>{level ? "Start again" : "Take one back"}</Button></>,
  };
}
function Table({ toys, who, tap, onLeave, at, ids, over, onAgain, slots }: { toys: Toys; who: Who; tap: { action: { coat?: number; rain?: boolean }; n: number } | undefined; onLeave: () => void; at: number; ids: ToyId[]; over: boolean; onAgain: () => void; slots: { top: React.RefObject<HTMLDivElement | null>; bottom: React.RefObject<HTMLDivElement | null> } }) {
  const [busy, setBusy] = useState(false), id = ids[at];
  const hold = (work: Promise<unknown> | undefined) => { setBusy(true); void Promise.resolve(work).finally(() => setBusy(false)); };
  const play = { toys, who, busy, hold };
  const all = { coats: useCoats(play, id === "coats" && tap?.action.coat !== undefined ? { at: tap.action.coat, n: tap.n } : undefined), field: useField(play, id === "field" && tap?.action.rain ? tap.n : 0), room: useRoom(play), coins: useCoins(play) }, now = all[id];
  useEffect(() => { void toys.bring(id); now.start(); }, [id, toys]);
  const lead = at === 0 && who !== "new" ? who === "next" ? "New since yesterday" : "Something easy to come back to" : id === "coats" && who === "next" ? "You read about this one yesterday" : id === "coats" && who === "month" ? "You knew this one. Still got it?" : undefined;
  return <>
    <div className="try-top" ref={slots.top}><StepTube steps={ids.length} current={over ? ids.length : at} label="Toy" />
      <h1>{over ? "That’s today’s toys" : now.title}</h1><p role="status">{over ? "Three more tomorrow." : lead && now.fresh && !now.done ? `${lead}. ` : ""}{!over && now.text}</p></div>
    {!over && now.hidden && <div className="try-hidden">{now.hidden}</div>}
    <div className="try-bottom" ref={slots.bottom}>{over ? <><ul className="toy-ideas">{ids.map((one) => <li key={one}>{names[one].idea}<small>More in “{names[one].more}”</small></li>)}</ul><div className="try-keys"><Button onClick={onAgain}>Play them again</Button></div></>
      : <div className="try-keys">{now.done && !busy && <Button onClick={onLeave}>{at + 1 === ids.length ? "Finish" : "Next toy"}</Button>}{now.keys}{!now.done && <button type="button" className="toy-skip" onClick={onLeave}>Skip</button>}</div>}</div>
  </>;
}
/** The toy bench: three toys a day. The toy is the question, and playing with it is the answer. */
export function ToysPage({ who }: { who: Who }) {
  const ids = today[who].toys, [toys, setToys] = useState<Toys>(), [at, setAt] = useState(0), [over, setOver] = useState(false), [tap, setTap] = useState<{ action: { coat?: number; rain?: boolean }; n: number }>(), top = useRef<HTMLDivElement>(null), bottom = useRef<HTMLDivElement>(null);
  return <div className="try">
    <Bench make={makeToys} top={top} bottom={bottom} onReady={setToys} onTap={(action) => setTap((old) => ({ action: action as { coat?: number }, n: (old?.n ?? 0) + 1 }))} />
    {toys ? <Table toys={toys} who={who} tap={tap} at={at} ids={ids} over={over} slots={{ top, bottom }} onLeave={() => (at + 1 === ids.length ? setOver(true) : setAt(at + 1))} onAgain={() => { setOver(false); setAt(0); }} /> : <><div className="try-top" ref={top}><h1>Getting the toys out</h1></div><div className="try-bottom" ref={bottom} /></>}
  </div>;
}
