import { useEffect, useId, useRef, useState } from "react";
import {
  actOnIntuition,
  intuitionForLesson,
  intuitionSelectionAmount,
  intuitionSummary,
  restoreIntuitionState,
  type IntuitionAction,
  type IntuitionState,
  type IntuitionTopic,
} from "@brainbuilder/courseware";
import { Button } from "../design/components";
import "./intuition.css";

const levelNames = { guided: "Guided", apply: "Apply", transfer: "New case" };
export const intuitionStorageKey = (topic: IntuitionTopic) =>
  `brainbuilder.intuition.v1:${topic.id}:${topic.revision}`;

function readState(topic: IntuitionTopic): IntuitionState {
  let saved: unknown;
  try {
    saved = JSON.parse(localStorage.getItem(intuitionStorageKey(topic)) ?? "null");
  } catch {
    saved = null;
  }
  return restoreIntuitionState(topic, saved);
}

/** Optional practice has its own evidence. Course checkpoints and coding results stay separate. */
export function IntuitionLesson({ lessonId, brief }: { lessonId: string; /** The lesson has explained it already, so only the boards are left. */ brief?: boolean }) {
  const topic = intuitionForLesson(lessonId);
  return topic ? <IntuitionWorkshop key={`${topic.id}:${topic.revision}`} topic={topic} brief={brief} /> : null;
}

export function IntuitionWorkshop({ topic, brief }: { topic: IntuitionTopic; brief?: boolean }) {
  const [state, setState] = useState(() => readState(topic));
  const [expanded, setExpanded] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const gameId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const previousPuzzle = useRef(state.currentPuzzle);
  const current = topic.puzzles[state.currentPuzzle];
  const summary = intuitionSummary(topic, state);
  const hintUsed = state.hintsUsed[state.currentPuzzle];
  const revealed = state.revealed[state.currentPuzzle];
  const firstTry = state.firstAttemptCorrect[state.currentPuzzle];
  const attemptCount = state.attempts[state.currentPuzzle];
  const amount = intuitionSelectionAmount(topic, state);
  const tileLabel = (id: string) => current.board.tiles.find((tile) => tile.id === id)?.label ?? id;

  useEffect(() => {
    try {
      localStorage.setItem(intuitionStorageKey(topic), JSON.stringify(state));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [topic, state]);
  useEffect(() => {
    if (expanded && previousPuzzle.current !== state.currentPuzzle) heading.current?.focus();
    previousPuzzle.current = state.currentPuzzle;
  }, [expanded, state.currentPuzzle]);

  // Every input resolves against the latest state, including rapid taps and repeated checks.
  const act = (action: IntuitionAction) => setState((previous) => actOnIntuition(topic, previous, action));

  return (
    <section className="intuition-workshop" aria-label={`${topic.title} intuition`}>
      {brief ? <header><h2>Three boards to solve</h2><p>The same idea, a bit harder each time.</p></header> : <><header>
        <p className="intuition-eyebrow">An everyday explanation · Optional practice</p>
        <h2>Build the intuition: {topic.title}</h2>
      </header>
      <div className="intuition-analogy">
        <p>{topic.eli5}</p>
        <p className="intuition-bridge">
          <strong>Connect it to the algorithm:</strong> {topic.bridge}
        </p>
        <p className="intuition-limit">
          <strong>Where the analogy stops:</strong> {topic.analogyLimit}
        </p>
      </div></>}
      <div className="intuition-play">
        <div className="intuition-progress">
          <Button
            aria-expanded={expanded}
            aria-controls={expanded ? gameId : undefined}
            onClick={() => setExpanded((previous) => !previous)}
          >
            {expanded ? "Close the game" : brief ? "Open the boards" : "Play the intuition game"}
          </Button>
          <p>
            {summary.completed} of {summary.total} boards passed
          </p>
        </div>
        {expanded && (
          <div id={gameId}>
            <p className="intuition-prompt">{topic.objective}</p>
            <div className="intuition-rounds" role="group" aria-label="Intuition game rounds">
              {topic.puzzles.map((puzzle, index) => {
                const unlocked = topic.puzzles.slice(0, index).every((_, previous) => state.solved[previous]);
                return (
                  <button
                    key={puzzle.id}
                    type="button"
                    aria-pressed={state.currentPuzzle === index}
                    disabled={!unlocked}
                    onClick={() => act({ type: "select-puzzle", index })}
                  >
                    {index + 1}. {levelNames[puzzle.level]}
                    {state.solved[index] ? " · Passed" : !unlocked ? " · Locked" : ""}
                  </button>
                );
              })}
            </div>
            <h3 ref={heading} tabIndex={-1}>
              {current.title}
            </h3>
            <p className="intuition-prompt">{current.prompt}</p>
            <figure className="intuition-board">
              <figcaption>{current.board.caption}</figcaption>
              <p className="intuition-selection-instruction">
                {current.selection === "single"
                  ? "Choose one tile."
                  : "Choose all the tiles you need. Tap a selected tile again to remove it."}
              </p>
              <div className="intuition-tiles" role="group" aria-label="Game board tiles">
                {current.board.tiles.map((tile) => {
                  const selected = state.selected.includes(tile.id);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      className="intuition-tile"
                      aria-pressed={selected}
                      disabled={state.roundSolved}
                      onClick={() => act({ type: "toggle", id: tile.id })}
                    >
                      <strong>{tile.label}</strong>
                      {tile.detail && <small>{tile.detail}</small>}
                      {typeof tile.amount === "number" && <small>Amount: {tile.amount}</small>}
                      <span className="intuition-tile-state">{selected ? "Selected" : "Available"}</span>
                    </button>
                  );
                })}
              </div>
              {current.board.edges && current.board.edges.length > 0 && (
                <div className="intuition-relationships">
                  <strong>Connections on this board</strong>
                  <ul>
                    {current.board.edges.map((edge, index) => (
                      <li key={`${edge.from}:${edge.to}:${index}`}>
                        {tileLabel(edge.from)} → {tileLabel(edge.to)}
                        {edge.label ? ` (${edge.label})` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {current.metrics && (
                <p className="intuition-metric">
                  {current.metrics.label}: {amount} selected · {current.metrics.targetLabel ?? "Target"}:{" "}
                  {current.metrics.target}
                </p>
              )}
            </figure>
            <div className="intuition-controls">
              <Button
                disabled={state.roundSolved || !state.selected.length}
                onClick={() => act({ type: "check" })}
              >
                {state.roundSolved ? "Board passed" : "Check reasoning"}
              </Button>
              <Button variant="secondary" onClick={() => act({ type: "reset" })}>
                Restart this board
              </Button>
              <span>
                {attemptCount} {attemptCount === 1 ? "attempt" : "attempts"}
              </span>
            </div>
            <p
              role="status"
              className="intuition-feedback"
              data-result={
                state.roundSolved
                  ? "correct"
                  : state.feedback === current.misconception
                    ? "incorrect"
                    : "pending"
              }
            >
              {state.feedback}
            </p>
            <div className="intuition-help">
              <p>
                Help is welcome and stays recorded. Showing the solution selects its tiles; check the board to
                finish.
              </p>
              <div className="intuition-help-controls">
                <Button
                  variant="secondary"
                  disabled={hintUsed || state.roundSolved}
                  onClick={() => act({ type: "hint" })}
                >
                  {hintUsed ? "Hint shown" : "Show hint"}
                </Button>
                <Button
                  variant="secondary"
                  disabled={revealed || state.roundSolved}
                  onClick={() => act({ type: "reveal" })}
                >
                  {revealed ? "Solution shown" : "Show solution"}
                </Button>
              </div>
              {hintUsed && (
                <p className="intuition-help-copy">
                  <strong>Hint:</strong> {current.hint}
                </p>
              )}
              {(revealed || state.roundSolved) && (
                <div className="intuition-explanation">
                  <h4>Why this selection works</h4>
                  <p>{current.explanation}</p>
                </div>
              )}
            </div>
            <p className="intuition-evidence">
              {state.roundSolved
                ? hintUsed || revealed
                  ? "Passed with help recorded."
                  : firstTry
                    ? "Correct on your first attempt, without help."
                    : "Passed after another attempt, without help."
                : hintUsed || revealed
                  ? "Help used on this board. Choose and check your reasoning when ready."
                  : "Choose your tiles, then check to pass this board."}
            </p>
            {state.currentPuzzle < topic.puzzles.length - 1 && (
              <Button
                className="intuition-next"
                disabled={!state.solved[state.currentPuzzle]}
                onClick={() => act({ type: "next" })}
              >
                Next board
              </Button>
            )}
            {summary.complete && (
              <div className="intuition-completion">
                <h3>All boards passed</h3>
                <p>
                  {summary.firstTry} of {summary.total} correct on the first attempt without help.
                  {summary.assisted ? " Help is recorded in this game." : ""}
                </p>
                <p>{topic.takeaway}</p>
                <p>
                  This practice records your decisions here. Continue into the lesson and coding exercises to
                  use the idea.
                </p>
              </div>
            )}
            <p className="intuition-storage" data-error={!storageAvailable}>
              {storageAvailable
                ? "Game progress is saved on this device. Restarting a board preserves earlier attempts and help."
                : "Device storage is unavailable. Keep this page open to retain game progress."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
