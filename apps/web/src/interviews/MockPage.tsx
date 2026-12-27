import { aboutYou, askThem, drawMock, marks, storiesReady, stories, weakest, type Marked, type MockRecord, type OpenMock } from "@brainbuilder/courseware/kit";
import { findCodingProblem } from "@brainbuilder/learning-model";
import { useEffect, useRef, useState } from "react";
import { ActionLink, Button } from "../design/components";
import { ArrowRight, Check, Clock3 } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { countToday } from "../workshop/store";
import { SayIt } from "./AboutYouPage";
import { allMarked, Marks } from "./Marks";
import { Clock } from "./RoundPage";
import { Sheet } from "./Sheet";
import { changeInterviews, getInterviews, interviewsHref, useInterviews } from "./store";

/** A whole interview: a question about you, a problem with nobody helping, your questions for them, then how it went. */
export function MockPage({ onNavigate }: { onNavigate: Navigate }) {
  const state = useInterviews(), open = state.openMock && aboutYou.some((one) => one.id === state.openMock!.about) && findCodingProblem(state.openMock.problem) ? state.openMock : undefined, [ended, setEnded] = useState<MockRecord>();
  const stage = ended ? 4 : open ? open.stage : 0, page = useRef<HTMLElement>(null), first = useRef(stage);
  useEffect(() => { document.title = "A whole interview — Brainbuilder"; }, []);
  useEffect(() => { if (first.current === stage) return; first.current = -1; page.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true }); window.scrollTo?.({ top: 0 }); }, [stage]);
  const change = (next: Partial<OpenMock>) => changeInterviews((kept) => (kept.openMock ? { ...kept, openMock: { ...kept.openMock, ...next } } : kept));
  function begin() { const now = getInterviews(), past = now.mocks ?? []; const drawn = drawMock(past, new Set(Object.keys(now.rounds)), past.length + 1); setEnded(undefined); changeInterviews(({ open: _, ...kept }) => ({ ...kept, openMock: { ...drawn, startedAt: Date.now(), stage: 1 } })); }
  function told(id: string) { changeInterviews((kept) => ({ ...kept, told: { ...kept.told, [id]: Date.now() } })); change({ stage: 2 }); onNavigate(`/interviews/round/${open!.problem}`); }
  function finish(given: Marked) {
    const record: MockRecord = { at: Date.now(), about: open!.about, problem: open!.problem, minutes: Math.floor((Date.now() - open!.startedAt) / 60_000), marks: given };
    changeInterviews(({ openMock: _, ...kept }) => ({ ...kept, mocks: [...(kept.mocks ?? []), record] })); countToday(); setEnded(record);
  }
  return <Sheet ref={page} back={{ href: interviewsHref, label: "Leave the interview. Your place is kept." }} steps={5} current={stage} label="Part" aside={open && !ended ? <Clock from={open.startedAt} /> : undefined} onNavigate={onNavigate}>
    {ended ? <Ended record={ended} before={(state.mocks ?? []).slice(0, -1).at(-1)} onAgain={begin} onNavigate={onNavigate} />
      : !open ? <div className="iv-ask"><div><h1 tabIndex={-1}>A whole interview, start to finish</h1><p>It takes about 45 minutes. Find somewhere you can talk out loud, because that’s half of it.</p></div>
          <ol className="iv-parts"><li><strong>A question about you</strong><span>Two minutes, with a story.</span></li><li><strong>A problem</strong><span>You won’t be told what kind it is. Ask, plan, write it and explain it.</span></li><li><strong>Your questions for them</strong><span>Have two ready.</span></li><li><strong>How it went</strong><span>You mark yourself on the four things they would.</span></li></ol>
          <div className="ck-keys"><Button onClick={begin}>Start<ArrowRight size={20} aria-hidden="true" /></Button></div></div>
      : stage === 1 ? <SayIt key={open.about} one={aboutYou.find((one) => one.id === open.about)!} kept={state.stories} next="On to the problem" onDone={() => told(open.about)} />
      : stage === 2 ? <div className="iv-ask"><div><h1 tabIndex={-1}>Now the problem</h1><p>It’s waiting where you left it. When you finish, you’ll come back here.</p></div><div className="ck-keys"><ActionLink href={`/interviews/round/${open.problem}`} onNavigate={onNavigate}>Carry on with it<ArrowRight size={20} aria-hidden="true" /></ActionLink><Button variant="secondary" onClick={() => change({ stage: 3 })}>I’ve run out of time</Button></div></div>
      : <AskAndMark onDone={finish} />}
  </Sheet>;
}
function AskAndMark({ onDone }: { onDone: (given: Marked) => void }) {
  const [asked, setAsked] = useState(false), [given, setGiven] = useState<Partial<Marked>>({});
  if (!asked) return <div className="iv-ask"><div><h1 tabIndex={-1}>“Have you got any questions for us?”</h1><p>Ask two out loud. If you haven’t got any of your own, borrow one of these.</p></div>
    <section className="ck-task"><ul className="iv-borrow">{askThem.map((one) => <li key={one}>{one}</li>)}</ul></section>
    <div className="ck-keys"><Button onClick={() => { setAsked(true); window.scrollTo?.({ top: 0 }); }}>I’ve asked two<ArrowRight size={20} aria-hidden="true" /></Button></div></div>;
  return <div className="iv-ask"><div><h1 tabIndex={-1}>How did it go?</h1><p>These are what they’d mark. Be as fair as you’d be to a friend.</p></div>
    <section className="ck-task"><Marks given={given} onMark={(id, mark) => setGiven((now) => ({ ...now, [id]: mark }))} /></section>
    <div className="ck-keys"><Button disabled={!allMarked(given)} onClick={() => { if (allMarked(given)) onDone(given); }}>See what to work on<ArrowRight size={20} aria-hidden="true" /></Button></div></div>;
}
function Ended({ record, before, onAgain, onNavigate }: { record: MockRecord; before?: MockRecord; onAgain: () => void; onNavigate: Navigate }) {
  const low = weakest(record.marks), good = marks.every((one) => record.marks[one.id] >= 3), better = before ? marks.filter((one) => record.marks[one.id] > before.marks[one.id]) : [], ready = storiesReady(getInterviews().stories).length;
  return <section className="iv-end"><h1 tabIndex={-1}>{good ? "That would’ve gone well." : "That’s a whole one done."}</h1>
    <ul><li><Clock3 size={20} aria-hidden="true" /><span>It took {record.minutes === 1 ? "1 minute" : `${record.minutes} minutes`}.{record.minutes > 60 ? " A real one stops at 45 or 60." : ""}</span></li>
      {better.length > 0 && <li><Check size={20} strokeWidth={3} aria-hidden="true" /><span>Better than last time at: {better.map((one) => one.name.replace("?", "").replace(/^Did (you|they) |^Does |^Could /, "").toLowerCase()).join(", ")}.</span></li>}
      <li><ArrowRight size={20} aria-hidden="true" /><span><strong>{good ? "Next: " : "Work on this first: "}</strong>{low.does}</span></li>
      {ready < stories.length && <li><ArrowRight size={20} aria-hidden="true" /><span>You’ve got {ready} of {stories.length} stories written down. The rest are worth ten minutes.</span></li>}</ul>
    <div className="ck-keys"><ActionLink href={low.href} onNavigate={onNavigate}>Do that now<ArrowRight size={20} aria-hidden="true" /></ActionLink><Button variant="secondary" onClick={onAgain}>Another interview</Button></div></section>;
}
