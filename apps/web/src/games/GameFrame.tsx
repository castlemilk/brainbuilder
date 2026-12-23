import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ArrowRight, CheckCircle2, CircleAlert, Lightbulb, RotateCcw } from "../design/icons/glyphs";
import { quickGames, type QuickGameId } from "@brainbuilder/learning-model";
import { Button } from "../design/components";

type Props = {
  game: QuickGameId;
  round: number;
  prompt: string;
  status: string;
  feedback: string;
  outcome: "idle" | "hint" | "good" | "error" | "won";
  onHint: () => void;
  onReset: () => void;
  onNext: () => void;
  children: ReactNode;
};

export function GameFrame({ game, round, prompt, status, feedback, outcome, onHint, onReset, onNext, children }: Props) {
  const { title, concept } = quickGames.find(item => item.id === game)!;
  const won = outcome === "won";
  const heading = useRef<HTMLHeadingElement>(null);
  const footer = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (won) footer.current?.querySelector("button")?.focus();
    else {
      const prompt = heading.current;
      prompt?.focus({ preventScroll: true });
      prompt?.scrollIntoView?.({ block: "nearest" });
    }
  }, [won, round, prompt]);
  const Icon = outcome === "won" ? CheckCircle2 : outcome === "error" ? CircleAlert : outcome === "hint" ? Lightbulb : null;
  return <>
    <header className="quick-heading">
      <div><h1>{title}</h1><p>{concept}</p></div>
      <div className="quick-round">Round {round + 1} of 3
        <div aria-hidden="true">{[0, 1, 2].map(i => <span key={i} data-active={i <= round} />)}</div>
      </div>
    </header>
    <section className="quick-task" aria-labelledby="quick-prompt">
      <div className="quick-brief">
        <h2 id="quick-prompt" ref={heading} tabIndex={-1}>{prompt}</h2>
        <span>{status}</span>
      </div>
      {children}
      <div className="quick-result" data-outcome={outcome} ref={footer}>
        <p role="status" aria-atomic="true">{Icon && <Icon size={21} aria-hidden="true" />}{feedback}</p>
        <div>
          {won ? <Button onClick={onNext}>
            {round === 2 ? "Play again" : "Next round"}
            {round === 2 ? <RotateCcw size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
          </Button> : <>
            <Button variant="quiet" onClick={onHint}><Lightbulb size={18} aria-hidden="true" />Hint</Button>
            <Button variant="quiet" onClick={onReset}><RotateCcw size={18} aria-hidden="true" />Reset</Button>
          </>}
        </div>
      </div>
    </section>
  </>;
}
