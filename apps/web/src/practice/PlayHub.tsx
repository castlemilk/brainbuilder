import { ArrowRight, ChevronDown, ChevronRight } from "../design/icons/glyphs";
import { gameArt } from "../games/art";
import { isBenchGame } from "../games/bench/ids";
import { useRef } from "react";
import { codingProblems, explorationWorlds, quickGames, topicGames, type LearningHome } from "@brainbuilder/learning-model";
import { ActionLink } from "../design/components";
import type { Navigate } from "../lib/navigation";
import { PlayOption } from "./PlayOption";
import "./play.css";

export function PlayHub({ onNavigate, unavailableWorld }: { onNavigate: Navigate; unavailableWorld?: boolean }) {
  return (
    <>
      <header className="play-intro">
        <h1>Play</h1>
      </header>
      {unavailableWorld && <p role="status">That world isn’t available yet. Choose a world below to explore.</p>}
      <section className="quick-games" aria-labelledby="short-title">
        <h2 id="short-title">A minute or two</h2>
        <div className="quick-links">
          {topicGames.filter((game) => isBenchGame(game.id)).map((game) => (
            <ActionLink key={game.id} variant="quiet" href={game.href} onNavigate={onNavigate}>
              <img src={gameArt(game.id)} width="960" height="600" loading="lazy" alt="" />
              <span>
                <strong>
                  {game.title}
                  <ArrowRight size={20} aria-hidden="true" />
                </strong>
                <span>{game.play}</span>
              </span>
            </ActionLink>
          ))}
        </div>
      </section>
      <section className="quick-games" aria-labelledby="quick-title">
        <h2 id="quick-title">A bit longer</h2>
        <div className="quick-links">
          {quickGames.map((game) => (
            <ActionLink key={game.id} variant="quiet" href={`/play?game=${game.id}`} onNavigate={onNavigate}>
              <img src={`/images/art/game-${game.id}.webp`} width="480" height="320" alt="" />
              <span>
                <strong>
                  {game.title}
                  <ArrowRight size={20} aria-hidden="true" />
                </strong>
                <span>{game.concept}</span>
              </span>
            </ActionLink>
          ))}
        </div>
      </section>
      <div className="play-choices">
        <section aria-labelledby="play-worlds-title">
          <h2 id="play-worlds-title">Explore a world</h2>
          {explorationWorlds.map((world) => (
            <PlayOption
              key={world.id}
              label={`Explore ${world.title}`}
              title={world.title}
              detail={world.subject}
              art={world.artwork}
              to={`/play?world=${encodeURIComponent(world.id)}`}
              onNavigate={onNavigate}
            />
          ))}
        </section>
        <section aria-labelledby="play-skills-title">
          <h2 id="play-skills-title">Build a skill</h2>
          <PlayOption
            label="Open coding practice"
            title="Coding practice"
            detail={`${codingProblems.length} exercises, in six languages`}
            art="play-workbench"
            to="/practice"
            onNavigate={onNavigate}
          />
          <PlayOption
            label="Explore concept games"
            title="Concept games"
            detail="Predict, match and sort"
            art="chance-table"
            to="/learn?view=games"
            onNavigate={onNavigate}
          />
        </section>
      </div>
    </>
  );
}

type LabPickerProps = {
  labs: LearningHome["playgrounds"];
  selectedId?: string;
  onNavigate: Navigate;
  pageHeading?: boolean;
};

export function LabPicker({ labs, selectedId, onNavigate, pageHeading = false }: LabPickerProps) {
  const Heading = pageHeading ? "h1" : "h2";
  const selected = labs.find((item) => item.id === selectedId);
  const picker = useRef<HTMLDetailsElement>(null);

  function closePicker() {
    const details = picker.current;
    if (details?.open) {
      details.open = false;
      details.querySelector("summary")?.focus();
    }
  }

  function chooseLab(path: string) {
    closePicker();
    onNavigate(path);
  }

  return (
    <header className="play-labs">
      <Heading>Practice labs</Heading>
      {labs.length === 0 ? (
        <p role="status">No practice labs are available right now.</p>
      ) : (
        <>
          {pageHeading && !selected && (
            <p role="status">This lab is unavailable. Choose another lab to get started.</p>
          )}
          <details
            ref={picker}
            className="play-lab-picker"
            onKeyDown={(event) => {
              if (event.key === "Escape" && event.currentTarget.open) {
                event.preventDefault();
                closePicker();
              }
            }}
          >
            <summary>
              <strong>Choose a lab</strong>
              <ChevronDown size={22} aria-hidden="true" />
            </summary>
            <nav aria-label="Practice labs">
              {labs.map((item) => (
                <ActionLink
                  key={item.id}
                  href={`/play?lab=${encodeURIComponent(item.id)}`}
                  variant="quiet"
                  aria-current={item.id === selected?.id ? "page" : undefined}
                  onNavigate={chooseLab}
                >
                  <strong>{item.title}</strong>
                  <ChevronRight size={18} aria-hidden="true" />
                </ActionLink>
              ))}
            </nav>
          </details>
        </>
      )}
    </header>
  );
}
