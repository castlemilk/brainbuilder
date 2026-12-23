import { Check, X } from "../design/icons/glyphs";
import { optionOrder, type Control, type Question, type Readout } from "@brainbuilder/learning-model";
import { Button } from "../design/components";
import { Dial } from "../design/workshop/Machines";

/** The same moves as the machine, as ordinary controls. */
export function Controls({ controls, onAct, onAdjust, disabled }: { controls: Control<unknown>[]; onAct: (action: unknown) => void; onAdjust: (action: unknown) => void; disabled?: boolean }) {
  const dials = controls.filter((control) => control.kind === "dial");
  const picks = controls.filter((control) => control.kind === "pick");
  const buttons = controls.filter((control) => control.kind === "button");
  // Fifteen short keys read better as a grid than as a stack.
  const small = buttons.filter((button) => button.label.length <= 2);
  const large = buttons.filter((button) => button.label.length > 2);
  return <div className="bb-machine-controls">
    {dials.length > 0 && <div className="bb-machine-dials">{dials.map((dial, i) => <Dial key={dial.id} label={dial.label} value={dial.value} min={dial.min} max={dial.max} step={dial.step} disabled={disabled} tone={i % 2 ? "flow" : "go"} onChange={(value) => onAdjust(dial.set(value))} />)}</div>}
    {picks.map((pick) => <fieldset key={pick.id} className="bb-machine-pick"><legend>{pick.label}</legend><div>{pick.options.map((option) => <button key={option.label} type="button" aria-pressed={option.chosen} disabled={disabled} onClick={() => onAdjust(option.action)}>{option.label}</button>)}</div></fieldset>)}
    {small.length > 0 && <div className="bb-machine-grid">{small.map((button) => <button key={button.label} type="button" aria-label={`Look under column ${button.label}`} disabled={disabled || button.disabled} onClick={() => onAct(button.action)}>{button.label}</button>)}</div>}
    {large.length > 0 && <div className="bb-machine-keys">{large.map((button) => <Button key={button.id + button.label} variant={button.main ? "primary" : "secondary"} disabled={disabled || button.disabled} onClick={() => onAct(button.action)}>{button.label}</Button>)}</div>}
  </div>;
}

export function Readouts({ readouts }: { readouts: Readout[] }) {
  return <div className="bb-readouts">{readouts.map((readout, i) => <div key={i} className="bb-readout"><strong>{readout.label}</strong><ul>{readout.items.map((item, j) => <li key={j} data-tone={item.tone}>{item.text}{item.tone === "good" && <span className="sr-only"> (right)</span>}{item.tone === "bad" && <span className="sr-only"> (wrong)</span>}</li>)}</ul></div>)}</div>;
}

/** One commitment, then the reason. The answer is never shown by colour alone. */
export function Ask({ question, state, chosen, settled = true, onChoose }: { question: Question<unknown>; state: unknown; chosen: number | null; settled?: boolean; onChoose: (option: number) => void }) {
  const answer = question.answer(state);
  return <fieldset className="bb-ask" data-answered={chosen !== null || undefined}>
    <legend>{question.ask}</legend>
    <div>{optionOrder(question.options, question.ask).map((option) => {
      const mark = chosen === null || !settled ? undefined : option === answer ? "right" : option === chosen ? "wrong" : undefined;
      return <button key={option} type="button" aria-pressed={chosen === option} disabled={chosen !== null} data-mark={mark} onClick={() => onChoose(option)}>
        <span>{question.options[option]}</span>{mark === "right" && <><Check size={22} aria-hidden="true" /><span className="sr-only">Right answer</span></>}{mark === "wrong" && <><X size={22} aria-hidden="true" /><span className="sr-only">Not this one</span></>}
      </button>;
    })}</div>
    <p className="bb-ask-why" role="status">{chosen !== null && settled && <><strong>{chosen === answer ? "Yes." : "Not quite."}</strong> {chosen === answer ? question.right : question.wrong}</>}</p>
  </fieldset>;
}
