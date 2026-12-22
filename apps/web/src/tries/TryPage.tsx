import { Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { RunPage } from "./run/RunPage";
import type { Who } from "./run/rules";
import { setSound } from "./sound";
import { ToysPage } from "./toys/ToysPage";
import { WalkPage } from "./walk/WalkPage";
import "./tries.css";
import "./bar.css";

const versions = [["walk", "Out with Pip"], ["toys", "Toy bench"], ["run", "Today’s run"]] as const;
const visits = [["new", "New here"], ["next", "The next day"], ["month", "After a month"]] as const;
type Version = (typeof versions)[number][0];
function first(): [Version, Who] { const [a, b] = location.hash.slice(1).split("-"); return [versions.find(([id]) => id === a)?.[0] ?? "walk", visits.find(([id]) => id === b)?.[0] ?? "new"]; }
/** Three ways For you could play, side by side for a choice. Not part of the app. */
export function TryPage() {
  const [[version, who], setBoth] = useState(first), [round, setRound] = useState(0), [sound, setSoundState] = useState(false);
  const show = (a: Version, b: Who) => { setBoth([a, b]); setRound(round + 1); try { history.replaceState(null, "", `#${a}-${b}`); } catch { /* the page still works */ } };
  const Page = { toys: ToysPage, run: RunPage, walk: WalkPage }[version];
  return <div className="tries">
    <header className="tries-bar">
      <div role="group" aria-label="Version">{versions.map(([id, name], i) => <button key={id} type="button" aria-pressed={version === id} onClick={() => show(id, who)}><b>{i + 1}</b>{name}</button>)}</div>
      <label>Try it as<select value={who} onChange={(event) => show(version, event.target.value as Who)}>{visits.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <button type="button" className="tries-sound" aria-pressed={sound} onClick={() => { setSound(!sound); setSoundState(!sound); }}>{sound ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}<span>{sound ? "Sound on" : "Sound off"}</span></button>
    </header>
    <main key={`${version}/${who}/${round}`}><Page who={who} /></main>
  </div>;
}
