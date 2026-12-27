import { costs, costsNear, nextUnseen, optionsFor, pattern, spotted, type Choice, type PatternId, type Unseen } from "@brainbuilder/courseware/kit";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActionLink, Button } from "../design/components";
import { Choices, Rich } from "../design/course";
import { ArrowRight } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { countToday } from "../workshop/store";
import { Sheet } from "./Sheet";
import { changeInterviews, getInterviews, interviewsHref } from "./store";

const named = (id: PatternId) => `**${pattern(id).name}.** ${pattern(id).does}.`;
function approaches(one: Unseen, fits: PatternId, why: string): Choice[] {
  return optionsFor(one, fits).map((id) => {
    if (id === fits) return { text: named(id), right: true, why };
    const tempting = fits === one.fits ? one.tempting.find(([other]) => other === id)?.[1] : undefined;
    return { text: named(id), why: tempting ?? (id === one.fits && fits !== one.fits ? "That was the way before the change. Read what’s different." : "Read it again. What does it make you do over and over?") };
  });
}
const because: Partial<Record<string, string>> = { "O(1)": "One step, however much there is.", "O(log n)": "Each look halves what’s left.", "O(n)": "One pass, with a step or two for each thing.", "O(n log w)": "Each check’s a walk, and halving takes about log w checks. Here w is how far apart the smallest and biggest answers could be.", "O(n log k)": "Each one goes through a heap that only holds k of them, and that’s about log k steps.", "O(n log n)": "Putting them in order costs that much. The walk after it is only O(n).", "O(n²)": "A walk along the list for each one you hold.", "O(V + E)": "Every place once, and every link once. V is how many places there are, and E is how many links.", "O(n × m)": "One box for each place in one list and each place in the other, and a step or two to fill each.", "O(2ⁿ)": "Two choices each time, so it doubles with every one you add. It’s all right when there are only a few.", "O(n × 2ⁿ)": "Each one’s in or out, so there are 2ⁿ, and copying one down takes up to n.", "O(n × n!)": "n choices for the first place, one fewer for the next, and so on. Copying each one down takes n." };
const costChoices = (one: Unseen): Choice[] => costsNear(one.time).map((cost) => cost === one.time ? { text: cost, right: true, why: one.time === "O(1)" && one.fits === "totals" ? "Once the totals are made, each answer is one take away. Making them is O(n), and you do that once." : because[one.time]! } : { text: cost, why: costs.indexOf(cost) < costs.indexOf(one.time) ? "That’s quicker than it can be. What do you have to look at?" : "That’s the slow way. Count what your way does for each thing." });

/** A few questions in a row with nothing to say what they're about, because that's how they come. */
export function SpotPage({ onNavigate }: { onNavigate: Navigate }) {
  const [round, setRound] = useState(0), set = useMemo(() => nextUnseen(getInterviews(), Date.now() + round), [round]);
  const [at, setAt] = useState(0), [firsts, setFirsts] = useState<boolean[]>([]), page = useRef<HTMLElement>(null), over = at >= set.length;
  useEffect(() => { document.title = "Which approach? — Brainbuilder"; }, []);
  useEffect(() => { if (at || round) { page.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true }); window.scrollTo?.({ top: 0 }); } }, [at, round]);
  function answered(one: Unseen, right: boolean) { setFirsts((all) => [...all, right]); changeInterviews((state) => spotted(state, one.id, right, Date.now())); }
  const right = firsts.filter(Boolean).length, missed = set.filter((_, i) => firsts[i] === false);
  return <Sheet ref={page} back={{ href: interviewsHref, label: "Back to the interview course" }} steps={set.length + 1} current={at} label="Question" onNavigate={onNavigate}>
    {over ? <section className="iv-end"><h1 tabIndex={-1}>{right === set.length ? "Every one, first time." : `${right} of ${set.length} first time.`}</h1>
        {missed.length > 0 ? <><p>These come back first next time.</p><ul>{missed.map((one) => <li key={one.id}><strong>{pattern(one.fits).name}</strong><Rich>{one.clue}</Rich></li>)}</ul></> : <p>They’ll come back in a couple of days, to see if it’s stuck.</p>}
        <div className="ck-keys"><Button onClick={() => { setAt(0); setFirsts([]); setRound(round + 1); }}>{set.length} more<ArrowRight size={20} aria-hidden="true" /></Button><ActionLink variant="secondary" href={interviewsHref} onNavigate={onNavigate}>That’s enough for now</ActionLink></div></section>
      : <Question key={set[at].id} one={set[at]} last={at === set.length - 1} onFirst={(good) => answered(set[at], good)} onNext={() => { if (at === set.length - 1) countToday(); setAt(at + 1); }} />}
  </Sheet>;
}
function Question({ one, last, onFirst, onNext }: { one: Unseen; last: boolean; onFirst: (right: boolean) => void; onNext: () => void }) {
  const [stage, setStage] = useState(0), whole = useRef<HTMLDivElement>(null);
  const first = useMemo(() => approaches(one, one.fits, one.clue), [one]), cost = useMemo(() => costChoices(one), [one]), twist = useMemo(() => one.twist && approaches(one, one.twist.fits, one.twist.why), [one]);
  const end = twist ? 3 : 2;
  const on = (next: number) => { setStage(next); requestAnimationFrame(() => whole.current?.lastElementChild?.scrollIntoView?.({ block: "nearest", behavior: matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth" })); };
  return <div className="iv-ask" ref={whole}>
    <h1 tabIndex={-1}>{one.ask}</h1>
    <div className="ck-task"><Choices ask="How would you go about it?" choices={first} onFirst={onFirst} onRight={() => on(1)} /></div>
    {stage >= 1 && <div className="ck-task"><Choices ask="What does it cost, if there are n of them?" choices={cost} onRight={() => on(2)} /></div>}
    {stage >= 2 && twist && <div className="ck-task iv-twist"><p className="iv-twist-ask"><strong>One thing changes.</strong> {one.twist!.ask}</p><Choices ask="Now what?" choices={twist} onRight={() => on(3)} /></div>}
    {stage >= end && <div className="ck-keys"><Button onClick={onNext}>{last ? "See how it went" : "Next question"}<ArrowRight size={20} aria-hidden="true" /></Button></div>}
  </div>;
}
