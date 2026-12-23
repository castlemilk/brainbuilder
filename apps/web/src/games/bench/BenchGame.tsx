import { place } from "../../lib/place";
import { gameById, type GameTopic } from "@brainbuilder/learning-model";
import { ArrowRight, Volume2, VolumeX, X } from "../../design/icons/glyphs";
import { useEffect, useState, type ReactNode } from "react";
import { RouteLink } from "../../components/RouteLink";
import type { Navigate } from "../../lib/navigation";
import type { BenchGameId } from "./ids";
import { RunGame } from "./RunGame";
import { setSound, soundOn } from "./sound";
import { StonesGame } from "./StonesGame";
import { ToyGame } from "./ToyGame";
import "./bench-games.css";

export type GameProps = { onLeave: () => void; /** The way to the lesson about it. */ read: ReactNode };
const games: Record<BenchGameId, (props: GameProps) => ReactNode> = {
  coats: (props) => <ToyGame toy="coats" {...props} />, storm: (props) => <ToyGame toy="field" {...props} />, birthdays: (props) => <ToyGame toy="room" {...props} />, coins: (props) => <ToyGame toy="coins" {...props} />,
  stones: (props) => <StonesGame {...props} />, run: (props) => <RunGame {...props} />,
};
function lessonFor(topic: GameTopic) {
  const [kind, id] = [topic.slice(0, topic.indexOf(":")), topic.slice(topic.indexOf(":") + 1)];
  if (kind === "kit") { const [course, lesson] = id.split("/"); return `/courses/${course}/lessons/${lesson}`; }
  return kind === "lesson" ? `/courses/algorithms-data-structures/lessons/${id}` : kind === "short" ? `/learn?lesson=${id}&start=1` : `/build/${id}`;
}
/** A game has the whole screen, and leaving it goes back to wherever somebody found it. */
export default function BenchGame({ id, onNavigate }: { id: BenchGameId; onNavigate: Navigate }) {
  const game = gameById(id)!, [sound, turnSound] = useState(soundOn);
  useEffect(() => { document.title = `${game.title} — Brainbuilder`; }, [game]);
  const onLeave = () => { if (place.state && place.canGoBack) place.back(); else onNavigate("/play"); };
  useEffect(() => { const leave = (event: KeyboardEvent) => { if (event.key === "Escape") onLeave(); }; window.addEventListener("keydown", leave); return () => window.removeEventListener("keydown", leave); }, []);
  return <main id="main-content" className="bench-game" tabIndex={-1}>
    {games[id]({ onLeave, read: <RouteLink to={lessonFor(game.topics[0])} onNavigate={onNavigate} className="try-read">Read about it<ArrowRight size={20} aria-hidden="true" /></RouteLink> })}
    <div className="bench-game-keys"><button type="button" aria-pressed={sound} aria-label="Sound" onClick={() => { setSound(!sound); turnSound(!sound); }}>{sound ? <Volume2 size={22} aria-hidden="true" /> : <VolumeX size={22} aria-hidden="true" />}</button><button type="button" aria-label={`Leave ${game.title}`} onClick={onLeave}><X size={24} aria-hidden="true" /></button></div>
  </main>;
}
