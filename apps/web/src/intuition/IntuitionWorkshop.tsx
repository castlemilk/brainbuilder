import { useEffect, useRef, useState } from "react";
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
import { ArrowRight, Check } from "../design/icons/glyphs";
import "./intuition.css";

const levelNames = { guided: "Warm up", apply: "Try it", transfer: "New case" };
export const intuitionStorageKey = (topic: IntuitionTopic) => `brainbuilder.intuition.v1:${topic.id}:${topic.revision}`;

function readState(topic: IntuitionTopic): IntuitionState {
  let saved: unknown;
  try { saved = JSON.parse(localStorage.getItem(intuitionStorageKey(topic)) ?? "null"); } catch { saved = null; }
  return restoreIntuitionState(topic, saved);
}

/** Three small boards to solve by tapping. They keep their own record, apart from the lesson's questions and the code. */
export function IntuitionLesson({ lessonId }: { lessonId: string }) {
  const topic = intuitionForLesson(lessonId);
  return topic ? <IntuitionWorkshop key={`${topic.id}:${topic.revision}`} topic={topic} /> : null;
}

export function IntuitionWorkshop({ topic }: { topic: IntuitionTopic }) {
  const [state, setState] = useState(() => readState(topic)), [stored, setStored] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null), previous = useRef(state.currentPuzzle);
  const at = state.currentPuzzle, board = topic.puzzles[at], summary = intuitionSummary(topic, state);
  const name = (id: string) => board.board.tiles.find((tile) => tile.id === id)?.label ?? id;
  const wrong = state.feedback === board.misconception, helped = state.hintsUsed[at] || state.revealed[at];
  useEffect(() => {
    try { localStorage.setItem(intuitionStorageKey(topic), JSON.stringify(state)); setStored(true); } catch { setStored(false); }
  }, [topic, state]);
  useEffect(() => {
    if (previous.current !== at) heading.current?.focus();
    previous.current = at;
  }, [at]);
  // Every tap works on the latest state, so quick taps and repeated checks can't trip over each other.
  const act = (action: IntuitionAction) => setState((latest) => actOnIntuition(topic, latest, action));

  return <section className="in-boards" aria-label="Three boards to solve"><h2>Three boards to solve</h2>
    <div className="ck-task in-board">
      <div className="in-rounds" role="group" aria-label="Boards">{topic.puzzles.map((puzzle, index) => <button key={puzzle.id} type="button" aria-pressed={at === index} disabled={!topic.puzzles.slice(0, index).every((_, i) => state.solved[i])} onClick={() => act({ type: "select-puzzle", index })}>{index + 1}. {levelNames[puzzle.level]}{state.solved[index] && <Check size={18} strokeWidth={3} aria-label="Done" />}</button>)}</div>
      <h3 ref={heading} tabIndex={-1}>{board.title}</h3>
      <p>{board.prompt}</p>
      <div className="in-table">
        <p>{board.board.caption}</p>
        <div className="in-tiles" role="group" aria-label={board.selection === "single" ? "Pick one" : "Pick as many as you need"}>{board.board.tiles.map((tile) => <button key={tile.id} type="button" aria-pressed={state.selected.includes(tile.id)} disabled={state.roundSolved} onClick={() => act({ type: "toggle", id: tile.id })}><strong>{tile.label}</strong>{tile.detail && <small>{tile.detail}</small>}</button>)}</div>
        {board.board.edges && board.board.edges.length > 0 && <ul className="in-links" aria-label="What’s joined to what">{board.board.edges.map((edge, i) => <li key={i}>{name(edge.from)} to {name(edge.to)}{edge.label ? `, ${edge.label}` : ""}</li>)}</ul>}
        {board.metrics && <p className="in-total">{board.metrics.label}: <b>{intuitionSelectionAmount(topic, state)}</b></p>}
      </div>
      <p className="in-said" role="status" data-result={state.roundSolved ? "right" : wrong ? "wrong" : undefined}>{state.roundSolved ? board.success : wrong ? board.misconception : state.revealed[at] ? "Those are the ones. Check it to finish." : board.selection === "single" ? "Pick one." : "Pick as many as you need. Tap one again to put it back."}</p>
      {(state.revealed[at] || state.roundSolved) && <p className="in-how">{board.explanation}</p>}
      <div className="ck-keys">
        {!state.roundSolved && <Button disabled={!state.selected.length} onClick={() => act({ type: "check" })}>Check it</Button>}
        {state.solved[at] && at < topic.puzzles.length - 1 && <Button onClick={() => act({ type: "next" })}>Next board<ArrowRight size={20} aria-hidden="true" /></Button>}
        <button type="button" className="ck-link-key" onClick={() => act({ type: "reset" })}>Start this one again</button>
        {!state.roundSolved && !state.hintsUsed[at] && <button type="button" className="ck-link-key" onClick={() => act({ type: "hint" })}>Give me a hint</button>}
        {!state.roundSolved && !state.revealed[at] && <button type="button" className="ck-link-key" onClick={() => act({ type: "reveal" })}>Show me</button>}
      </div>
      {state.hintsUsed[at] && !state.roundSolved && <p className="in-hint"><strong>Hint</strong> {board.hint}</p>}
      {(state.roundSolved || state.attempts[at] > 0) && <p className="in-record">{state.roundSolved ? (helped ? "Done, with some help." : state.firstAttemptCorrect[at] ? "Right first time." : `Done, in ${state.attempts[at]} goes.`) : `${state.attempts[at]} ${state.attempts[at] === 1 ? "go" : "goes"} so far.`}</p>}
      {summary.complete && <div className="in-finished"><h3>All three done</h3><p>{topic.takeaway}</p></div>}
      {!stored && <p className="in-record">This device won’t keep where you’ve got to, so leave this page open until you’re done.</p>}
    </div>
  </section>;
}
