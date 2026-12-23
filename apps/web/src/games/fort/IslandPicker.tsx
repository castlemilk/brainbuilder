import { useState } from "react";
import { ArrowRight, Check, CircleX, X } from "../../design/icons/glyphs";
import { fortFactors, fortMaps, validFortValue, type Battle, type FortMap } from "@brainbuilder/learning-model";

function Chart({ island }: { island: FortMap }) {
  const points = island.path.map(({ x, z }) => x + "," + z).join(" ");
  return <svg viewBox="-12 -7.5 24 15" aria-hidden="true">
    <path d="M-11-1Q-10-6-6-6L6-6Q11-6 11-2V2Q10 6 6 6L-7 6Q-11 6-11 2Z" fill="#439a7b" stroke="#74decb" strokeWidth=".6"/>
    <path d="M-10.65-1Q-10-5.9-6-5.9L6-5.9Q10.75-6 10.75-2V1Q10 5.5 6 5.5L-7 5.5Q-10.65 5.5-10.65 2Z" fill="#a7c969"/>
    <polyline points={points} fill="none" stroke="#b6884a" strokeWidth="1.5"/>
    <polyline points={points} fill="none" stroke="#ffe1a2" strokeWidth="1.1"/>
    <circle cx="-9" cy="2" r="1.12" fill="#7a45c9" stroke="#e3b4ff" strokeWidth=".3"/>
    {island.sites.map((p,i) => <circle key={i} cx={p.x} cy={p.z} r=".68" fill="#173745" stroke="#ffecc0" strokeWidth=".3"/>)}
    <path d="M6.7-.85v-2.6h.55v.7h.5v-.7h.5v.7h.55v-.7h.55v2.6Z" fill="#fff1c3" stroke="#8d5635" strokeWidth=".21" />
  </svg>;
}

type Props = { battle: Battle; onClose: () => void; onStart: (map: number, values?: number[]) => void };
export function IslandPicker({ battle, onClose, onStart }: Props) {
  const [map, setMap] = useState(fortMaps.indexOf(battle.map));
  const [custom, setCustom] = useState(battle.custom);
  const [text, edit] = useState(battle.custom ? battle.waves[0].values.join(", ") : "14, 21, 25, 28, 35, 49");
  const values = text.trim().split(/[\s,]+/).filter(Boolean).map(n => /^\d+$/.test(n) ? Number(n) : NaN);
  const invalid = values.find(n => !validFortValue(n));
  const problem = !values.length ? "Add at least one slime."
    : values.length > 12 ? "A wave can have up to 12 slimes."
    : invalid !== undefined ? (Number.isNaN(invalid) || invalid < 2 || invalid > 99
      ? "Use whole numbers from 2 to 99." : `No tower can hit ${invalid}. Try a multiple of 2, 3, 5 or 7.`) : "";
  const inProgress = battle.wave > 0 || battle.phase !== "build" || battle.gold !== 120 || battle.towers !== battle.checkpoint.towers;

  return <section className="ff-picker">
    <header>
      <h2 tabIndex={-1}>Choose an island</h2>
      <button aria-label="Close islands" onClick={onClose}><X size={20}/></button>
    </header>
    <div className="ff-islands" role="group" aria-label="Island routes">
      {fortMaps.map((item, i) => <button key={item.id} aria-pressed={i === map} onClick={() => setMap(i)}>
        <Chart island={item} />
        <span>{item.name}</span>
        {i === map && <i><Check size={14} strokeWidth={3}/></i>}
      </button>)}
    </div>
    <div className="ff-modes" role="group" aria-label="Game mode">
      <button aria-pressed={!custom} onClick={() => setCustom(false)}>Campaign</button>
      <button aria-pressed={custom} onClick={() => setCustom(true)}>Wave builder</button>
    </div>
    {custom ? <>
      <label htmlFor="ff-numbers">Slime numbers <span>{values.length} / 12</span></label>
      <input type="text" id="ff-numbers" value={text} maxLength={80} autoComplete="off"
        placeholder="6, 9, 12, 15" aria-invalid={!!problem} aria-describedby="ff-builder-note"
        onChange={e => edit(e.currentTarget.value)} />
      <p id="ff-builder-note" aria-live="polite" className={problem ? "ff-problem" : undefined}>
        {problem && <CircleX size={16} />}{problem || "Use commas or spaces. Each tower can hit these slimes."}
      </p>
      {!problem && <div className="ff-matches">{fortFactors.map(f =>
        <div key={f}><b>{f}</b> {values.filter(n => !(n % f)).join(", ") || "None"}</div>
      )}</div>}
    </> : <p>Five waves, five lives. Build on the bends and stop the king before he reaches the fort.</p>}
    {inProgress && <p className="ff-warning">Starting here replaces the current run.</p>}
    <footer>
      <button onClick={onClose}>Cancel</button>
      <button className="ff-go" disabled={custom && !!problem} onClick={() => onStart(map, custom ? values : undefined)}>
        {custom ? "Use wave" : "Play island"} <ArrowRight />
      </button>
    </footer>
  </section>;
}
