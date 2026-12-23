import { ArrowLeft } from "../design/icons/glyphs";
import type { QuickGameId } from "@brainbuilder/learning-model";
import { ActionLink } from "../design/components";
import { FactorFort } from "./FactorFort";
import { IslandLinks } from "./IslandLinks";
import { ParcelHunt } from "./ParcelHunt";
import { ShelfAppeal } from "./ShelfAppeal";
import "./games.css";

const boards = { shelf: ShelfAppeal, islands: IslandLinks, parcels: ParcelHunt };

export default function QuickGame({ game, onNavigate }: { game: QuickGameId; onNavigate: (path: string) => void }) {
  if (game === "fort") return <FactorFort onBack={() => onNavigate("/play")} />;
  const Board = boards[game];
  return <section className="quick-session">
    <ActionLink href="/play" onNavigate={onNavigate} variant="quiet">
      <ArrowLeft size={18} aria-hidden="true" />Back to Games
    </ActionLink>
    <Board />
  </section>;
}
