import { lazy, Suspense, useReducer, useRef } from "react";
import { ArrowRight, Lightbulb, RotateCcw } from "../../design/icons/glyphs";
import {
  actOnLab,
  createLab,
  labControls,
  labDetails,
  labProgress,
  labUnassisted,
  stackRounds,
  tileColors,
  waterPhases,
  type LabAction,
  type ClassicLabId,
} from "@brainbuilder/learning-model";
import { useLabFeedback } from "./useLabFeedback";
import "./games.css";
const ThreeLabScene = lazy(() =>
  import("./ThreeLabScene").catch(() => ({
    default: () => (
      <p className="lab-render-note">
        The 3D scene could not load. All game actions work with the controls
        below.
      </p>
    ),
  })),
);
export function InteractiveLab({
  id,
  number,
  total,
  onNext,
}: {
  id: ClassicLabId;
  number: number;
  total: number;
  onNext: (correct: boolean) => void;
}) {
  const [state, dispatch] = useReducer(actOnLab, id, createLab);
  const { root, title, feedback, finished } = useLabFeedback(state);
  const continued = useRef(false);
  const progress = labProgress(state);
  const detail = labDetails[id];

  function act(action: LabAction) {
    dispatch(action);
  }
  return (
    <div ref={root} className="interactive-lab">
      <h2 ref={title} tabIndex={-1}>
        {detail.title}
      </h2>
      <div className="micro-game-meta">
        <span>Hands-on lab</span>
        <span>
          Game {number} / {total}
        </span>
      </div>
      <p className="lab-instruction">{detail.instruction}</p>
      <div className="lab-scoreline">
        <span>
          {state.kind === "water"
            ? `${progress.value} / 4 changes explored`
            : `Challenge ${state.round + 1} / 3`}
        </span>
        <span>
          {state.hinted || state.mistakes
            ? "Guided practice"
            : "Independent practice"}
        </span>
      </div>
      <progress
        aria-label="Lab progress"
        max={progress.total}
        value={progress.value}
      />
      <div className="lab-table">
        <div className="lab-table-heading">
          <strong>
            {state.kind === "search"
              ? `Find ${state.target}`
              : state.kind === "stack"
                ? "Your stack"
                : waterPhases[state.phase]}
          </strong>
          <span>
            {state.kind === "search"
              ? state.high === state.low
                ? "1 candidate remains"
                : `${state.high - state.low + 1} candidates remain`
              : state.kind === "stack"
                ? "Last in · first out"
                : "A simplified model"}
          </span>
        </div>
        <Suspense
          fallback={
            <div className="lab-viewport lab-loading" aria-hidden="true">
              Preparing the scene…
            </div>
          }
        >
          <ThreeLabScene state={state} onAction={act} />
        </Suspense>
        {state.kind === "search" && (
          <div
            className="lab-candidates"
            role="group"
            aria-label="Search candidates"
          >
            {state.values.map((value, i) => (
              <button
                key={value}
                disabled={
                  i < state.low ||
                  i > state.high ||
                  state.roundSolved ||
                  state.complete
                }
                aria-label={`Inspect ${value}`}
                aria-pressed={state.inspected === i}
                onClick={() => act({ type: "inspect", index: i })}
              >
                <strong>{value}</strong>
                <small>
                  {i < state.low || i > state.high
                    ? "Ruled out"
                    : state.inspected === i
                      ? "Middle"
                      : "Inspect"}
                </small>
              </button>
            ))}
          </div>
        )}
        {state.kind === "search" && (
          <p className="lab-scroll-note">Scroll across to see all seven values.</p>
        )}
        {state.kind === "stack" && (
          <div className="lab-stacks">
            <div>
              <h3>Your stack · top first</h3>
              <div className="lab-stack-tiles">
                {state.tiles.length ? (
                  state.tiles
                    .map((tile, i) => (
                      <button
                        style={{ borderColor: tileColors[tile] }}
                        key={i}
                        disabled={state.roundSolved || state.complete}
                        onClick={() => act({ type: "pick-stack", index: i })}
                        aria-label={`Remove ${tile} at position ${i + 1}${i === state.tiles.length - 1 ? ", top" : ""}`}
                      >
                        {tile}
                        {i === state.tiles.length - 1 && <small>TOP</small>}
                      </button>
                    ))
                    .reverse()
                ) : (
                  <p>Empty stack</p>
                )}
              </div>
            </div>
            <div>
              <h3>Target · top first</h3>
              <ol className="lab-target">
                {[...stackRounds[state.round].target]
                  .reverse()
                  .map((tile, i) => (
                    <li style={{ borderColor: tileColors[tile] }} key={i}>
                      {tile}
                    </li>
                  ))}
              </ol>
            </div>
          </div>
        )}
        {state.kind === "water" && (
          <ol className="lab-water-path" aria-label="Water journey">
            {waterPhases.map((phase, i) => (
              <li
                key={phase}
                aria-current={state.phase === i ? "step" : undefined}
                data-visited={i <= state.phase}
              >
                <span>{i + 1}</span>
                {phase}
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="lab-feedback" role="status" ref={feedback}>
        {state.feedback}
      </div>
      {!state.complete ? (
        <>
          <div className="lab-controls">
            {labControls(state).map((control) => (
              <button
                className={
                  control.action.type === "check" ||
                  control.action.type === "next"
                    ? "micro-button primary"
                    : "micro-button"
                }
                key={control.label}
                disabled={control.disabled}
                onClick={() => act(control.action)}
              >
                {control.label}
              </button>
            ))}
          </div>
          <div className="lab-utilities">
            <button
              className="micro-button quiet"
              disabled={state.hinted}
              onClick={() => act({ type: "hint" })}
            >
              <Lightbulb size={17} />
              Show a hint
            </button>
            <button
              className="micro-button quiet"
              onClick={() => act({ type: "reset" })}
            >
              <RotateCcw size={17} />
              Restart this challenge
            </button>
          </div>
          <p className="lab-help">
            Hints and corrected mistakes count as guided practice. Restarting
            keeps that history.
          </p>
        </>
      ) : (
        <section className="lab-completion">
          <h3 ref={finished} tabIndex={-1}>
            {labUnassisted(state)
              ? "You put the idea to work."
              : "Practice made the connection."}
          </h3>
          <p>{detail.takeaway}</p>
          <p>
            {labUnassisted(state)
              ? "Completed without hints or corrected mistakes."
              : "This round counts as guided practice. Your next review will give you another go."}
          </p>
          <button
            className="micro-button primary"
            onClick={() => {
              if (continued.current) return;
              continued.current = true;
              onNext(labUnassisted(state));
            }}
          >
            Continue <ArrowRight size={18} />
          </button>
        </section>
      )}
    </div>
  );
}
