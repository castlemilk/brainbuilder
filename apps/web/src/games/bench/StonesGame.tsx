import { useRef, useState } from "react";
import { Button } from "../../design/components";
import { Bench } from "./Bench";
import type { GameProps } from "./BenchGame";
import { chime } from "./sound";
import { minutes, neighbours, quickest, type Stone } from "./stones-rules";
import { makeTown, type Town } from "./stones-scene";

const names: Record<Stone, string> = { start: "the first stone", tall: "the middle stone", mossy: "the back stone", round: "the stone by the path", flat: "the far stone", home: "home" };
/** The quickest way home. Lots of short steps against a few long ones. */
export function StonesGame({ onLeave, read }: GameProps) {
  const town = useRef<Town | null>(null), top = useRef<HTMLDivElement>(null), bottom = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<Stone>("start"), [spent, setSpent] = useState(0), [busy, setBusy] = useState(false), best = quickest("start", "home"), arrived = at === "home";
  const during = async (work: () => Promise<unknown>) => { setBusy(true); try { await work(); } finally { setBusy(false); } };
  function step(to: Stone) {
    if (busy || arrived || !neighbours(at).includes(to)) return;
    const total = spent + minutes(at, to)!; setSpent(total);
    void during(async () => { await town.current?.hop(to, at); setAt(to); town.current?.show(to === "home" ? [] : neighbours(to)); if (to === "home" && total === best) { chime(); await town.current?.arriveHome(); } });
  }
  const again = () => during(async () => { await town.current?.backToStart(); setAt("start"); setSpent(0); town.current?.show(neighbours("start")); });
  return <div className="try try--town" data-busy={busy || undefined}>
    <Bench make={makeTown} top={top} bottom={bottom} onReady={(made) => { town.current = made; made.show(neighbours("start")); }} onTap={(action) => { const { stone } = action as { stone?: Stone }; if (stone) step(stone); }} />
    <div className="try-top" ref={top}><h1>{arrived ? spent === best ? `${spent} minutes. Nothing beats it` : `Home in ${spent} minutes` : "Find Pip the quickest way home"}</h1>
      <p role="status">{arrived ? spent === best ? "Lots of short steps can beat one big one. Maps on your phone work it out in much the same way." : `There’s a way that takes ${best}.` : spent ? `${spent} ${spent === 1 ? "minute" : "minutes"} so far.` : "The numbers are minutes. Tap a red stone to step on it."}</p></div>
    {!arrived && <div className="try-hidden" role="group" aria-label="Stones">{neighbours(at).map((to) => <button key={to} type="button" onClick={() => step(to)}>To {names[to]}, {minutes(at, to)} minutes</button>)}</div>}
    <div className="try-bottom" ref={bottom}><div className="try-keys">{arrived && !busy && <><Button onClick={onLeave}>Done</Button>{spent > best ? <Button variant="secondary" onClick={() => void again()}>Try for {best}</Button> : read}</>}</div></div>
  </div>;
}
