import { useReducer, useRef } from "react";
import { ArrowRight, Eye, Lightbulb, RotateCcw } from "../../design/icons/glyphs";
import {
  actOnProbabilityLab,
  createProbabilityLab,
  probabilityLabDetails,
  probabilityLabProgress,
  probabilityLabUnassisted,
  probabilityPredictionOptions,
  probabilityRounds,
  probabilityTotal,
  type ProbabilityColor,
  type ProbabilityLabAction,
} from "@brainbuilder/learning-model";
import { useLabFeedback } from "./useLabFeedback";
import "./games.css";

function CounterGroup({
  color,
  count,
}: {
  color: ProbabilityColor;
  count: number;
}) {
  const label = color === "teal" ? "Teal" : "Coral";
  return (
    <div
      className={`probability-counter-group is-${color}`}
      role="group"
      aria-label={`${label} counters: ${count}`}
    >
      <strong>{label} counters</strong>
      <div className="probability-counter-strip">
        {count ? (
          Array.from({ length: count }, (_, index) => (
            <span
              aria-hidden="true"
              className="probability-counter"
              key={index}
            >
              {color === "teal" ? "T" : "C"}
            </span>
          ))
        ) : (
          <span className="probability-counter-empty">None yet</span>
        )}
      </div>
      <span className="probability-count">{count}</span>
    </div>
  );
}

function CounterAdjuster({
  color,
  count,
  disabled,
  onAction,
}: {
  color: ProbabilityColor;
  count: number;
  disabled: boolean;
  onAction: (action: ProbabilityLabAction) => void;
}) {
  const label = color === "teal" ? "teal" : "coral";
  return (
    <div className="probability-adjuster" role="group" aria-label={`${label} counter controls`}>
      <CounterGroup color={color} count={count} />
      <div className="probability-adjuster-buttons">
        <button
          className="micro-button quiet"
          disabled={disabled || count === 0}
          aria-label={`Remove ${label} counter`}
          onClick={() => onAction({ type: "adjust", color, delta: -1 })}
        >
          −
        </button>
        <button
          className="micro-button quiet"
          disabled={disabled || count === 8}
          aria-label={`Add ${label} counter`}
          onClick={() => onAction({ type: "adjust", color, delta: 1 })}
        >
          +
        </button>
      </div>
    </div>
  );
}

export function ProbabilityLab({
  number,
  total,
  onNext,
}: {
  number: number;
  total: number;
  onNext: (correct: boolean) => void;
}) {
  const [state, dispatch] = useReducer(
    actOnProbabilityLab,
    undefined,
    createProbabilityLab,
  );
  const { root, title, feedback, finished } = useLabFeedback(state);
  const continued = useRef(false);
  const progress = probabilityLabProgress(state);
  const round = probabilityRounds[state.round];
  const currentTotal = probabilityTotal(state);


  function act(action: ProbabilityLabAction) {
    dispatch(action);
  }

  const controlsDisabled = state.roundSolved || state.complete;
  return (
    <div ref={root} className="interactive-lab probability-lab">
      <h2 ref={title} tabIndex={-1}>
        {probabilityLabDetails.title}
      </h2>
      <div className="micro-game-meta">
        <span>Hands-on lab</span>
        <span>
          Game {number} / {total}
        </span>
      </div>
      <p className="lab-instruction">{probabilityLabDetails.instruction}</p>
      <div className="lab-scoreline">
        <span>
          Challenge {state.round + 1} / {progress.total}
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
      <div className="lab-table probability-table">
        <div className="lab-table-heading">
          <strong>{round.instruction}</strong>
          <span>Counts are limited to 0–8</span>
        </div>
        {state.round < 2 ? (
          <>
            <div className="probability-build-board">
              <CounterAdjuster
                color="teal"
                count={state.teal}
                disabled={controlsDisabled}
                onAction={act}
              />
              <CounterAdjuster
                color="coral"
                count={state.coral}
                disabled={controlsDisabled}
                onAction={act}
              />
            </div>
            <div className="probability-equation" aria-live="polite">
              <strong>
                {currentTotal
                  ? `P(teal) = ${state.teal} / ${currentTotal}`
                  : "Add counters to define a probability."}
              </strong>
              <span>
                Teal favorable outcomes ÷ {currentTotal || "total"} equally
                likely counters
              </span>
            </div>
          </>
        ) : (
          <div className="probability-prediction-board">
            <div className="probability-before-after">
              <div>
                <strong>Before removal</strong>
                <span>3 teal counters + 1 coral counter</span>
                <div className="probability-mini-counters" role="group" aria-label="Before removal: 3 teal counters and 1 coral counter">
                  <span className="probability-counter is-teal" aria-hidden="true">T</span>
                  <span className="probability-counter is-teal" aria-hidden="true">T</span>
                  <span className="probability-counter is-teal" aria-hidden="true">T</span>
                  <span className="probability-counter is-coral" aria-hidden="true">C</span>
                </div>
              </div>
              <div>
                <strong>Remove</strong>
                <span>1 teal counter</span>
                <div className="probability-removal" aria-hidden="true">− T</div>
              </div>
              <div>
                <strong>After removal</strong>
                <span>2 teal counters + 1 coral counter</span>
                <div className="probability-mini-counters" role="group" aria-label="After removal: 2 teal counters and 1 coral counter">
                  <span className="probability-counter is-teal" aria-hidden="true">T</span>
                  <span className="probability-counter is-teal" aria-hidden="true">T</span>
                  <span className="probability-counter is-coral" aria-hidden="true">C</span>
                </div>
              </div>
            </div>
            <fieldset className="probability-options">
              <legend>Choose the new probability of teal</legend>
              <div>
                {probabilityPredictionOptions.map((option) => (
                  <button
                    className="probability-option"
                    key={option.value}
                    aria-label={option.label}
                    aria-pressed={state.prediction === option.value}
                    disabled={controlsDisabled}
                    onClick={() => act({ type: "choose", prediction: option.value })}
                  >
                    <strong>{option.value}</strong>
                    <span>{option.label.split(" · ")[1]}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        )}
      </div>
      <div className="lab-feedback" role="status" ref={feedback}>
        {state.feedback}
      </div>
      {!state.complete ? (
        <>
          <div className="lab-controls">
            {state.roundSolved ? (
              <button
                className="micro-button primary"
                onClick={() => act({ type: "next" })}
              >
                Next challenge <ArrowRight size={18} />
              </button>
            ) : (
              <button
                className="micro-button primary"
                onClick={() => act({ type: "check" })}
              >
                {state.round < 2 ? "Check this bag" : "Check prediction"}
              </button>
            )}
          </div>
          <div className="lab-utilities">
            <button
              className="micro-button quiet"
              disabled={state.hintVisible}
              onClick={() => act({ type: "hint" })}
            >
              <Lightbulb size={17} />
              Show a hint
            </button>
            <button
              className="micro-button quiet"
              disabled={state.solutionVisible}
              onClick={() => act({ type: "reveal" })}
            >
              <Eye size={17} />
              Reveal solution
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
            Hints, reveals, and corrected mistakes count as guided practice.
            Restarting keeps that history.
          </p>
        </>
      ) : (
        <section className="lab-completion">
          <h3 ref={finished} tabIndex={-1}>
            {probabilityLabUnassisted(state)
              ? "You put the idea to work."
              : "Practice made the connection."}
          </h3>
          <p>{probabilityLabDetails.takeaway}</p>
          <p>
            {probabilityLabUnassisted(state)
              ? "Completed without hints, reveals, or corrected mistakes."
              : "This round counts as guided practice. Your next review will give you another go."}
          </p>
          <button
            className="micro-button primary"
            onClick={() => {
              if (continued.current) return;
              continued.current = true;
              onNext(probabilityLabUnassisted(state));
            }}
          >
            Continue <ArrowRight size={18} />
          </button>
        </section>
      )}
    </div>
  );
}
