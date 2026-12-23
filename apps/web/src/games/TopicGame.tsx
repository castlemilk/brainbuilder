import { gamesFor, type GameTopic } from "@brainbuilder/learning-model";
import { gameArt } from "./art";
import { Play } from "../design/icons/glyphs";
import { ActionLink } from "../design/components";
import type { Navigate } from "../lib/navigation";
import "../feed/feed.css";

/** The game that goes with a topic. Most topics haven't got one, and then there's nothing here at all. */
export function TopicGame({ topic, onNavigate }: { topic: GameTopic; onNavigate: Navigate }) {
  const [game] = gamesFor(topic);
  if (!game) return null;
  return <section className="topic-game" aria-label={`A game: ${game.title}`}><img src={gameArt(game.id)} alt="" width={960} height={600} loading="lazy" decoding="async" />
    <div><h3>{game.title}</h3><p>{game.play} About {game.minutes === 1 ? "a minute" : `${game.minutes} minutes`}, if you fancy it.</p></div>
    <ActionLink variant="secondary" href={game.href} onNavigate={onNavigate} aria-label={`Play ${game.title}`}><Play size={20} fill="currentColor" aria-hidden="true" />Play</ActionLink></section>;
}
