import { benchPlan, chapters, dayOf, machine as findMachine, machineName, machines, machineState, nameMind, type LearnerProfile, type MachineId, type Workshop } from "@brainbuilder/learning-model";
import { hooks, keepAnswered } from "@brainbuilder/courseware/kit";
import { foundation } from "@brainbuilder/design-system";
import { Settings, UserRound, Hammer } from "../design/icons/glyphs";
import { useState, type ReactNode } from "react";
import { loadValue, saveValue, useLearningStore } from "../adaptive/store";
import { RouteLink } from "../components/RouteLink";
import { changeCourses, getCourses } from "../courses/store";
import { ActionLink, Button, TextField } from "../design/components";
import { BlockView, Choices, CoursePicture, CourseProvider, termMap } from "../design/course";
import { Apprentice } from "../design/workshop/Apprentice";
import { BenchCard, Lamp, PartBox, PartImage } from "../design/workshop/Machines";
import type { Navigate } from "../lib/navigation";
import { countDone, useHistory } from "../records/history";
import { HistoryPicture, soFar, UnderwayList } from "../records/HistoryViews";
import { useRecordTime } from "../records/RecordPage";
import { StateNotice } from "../states/ScreenState";
import { warmUp } from "../feed/sources";
import { FeedStrip } from "../feed/FeedStrip";
import { useVisit } from "../feed/visit";
import { changeWorkshop, countToday, useWorkshop } from "./store";
import "./workshop.css";

const list = new Intl.ListFormat("en", { type: "conjunction" });
/** The bench meets people where they are: somebody new, somebody back the next day, and somebody who's been gone a while. */
export function BenchPage({ session, onNavigate }: { session: LearnerProfile | null; onNavigate: Navigate }) {
  const workshop = useWorkshop();
  const now = useRecordTime();
  const plan = benchPlan(workshop, now);
  const { storageNotice } = useLearningStore();
  const visit = useVisit();
  const next = plan.next;
  // Whatever they touched last is what they're most likely to want, a lesson or a machine.
  const history = useHistory(now), [on, ...others] = history.underway, learnt = history.done.filter((one) => one.kind !== "machine");
  const course = on?.kind === "course" ? on : undefined, box = on && !course ? machines.find((one) => `machine:${one.id}` === on.id) : next, record = box && workshop.machines[box.id];
  const you = <nav aria-label="You"><RouteLink to="/profile" onNavigate={onNavigate} aria-label="Open profile"><UserRound size={22} aria-hidden="true" /></RouteLink><RouteLink to="/settings" onNavigate={onNavigate} aria-label="Open settings"><Settings size={22} aria-hidden="true" /></RouteLink></nav>;
  const notice = storageNotice && <StateNotice error role="status">{storageNotice}</StateNotice>;
  if (visit === "new") return <div className="bb-bench"><FirstVisit notice={notice} you={you} onNavigate={onNavigate} /></div>;
  // One drifting machine is plenty to come back to. The rest can wait, and it says so.
  const drifting = plan.drifting.slice(0, visit === "away" ? 1 : 2), waiting = plan.drifting.length - drifting.length;
  return <div className="bb-bench">
    <header className="bb-bench-head">
      <div><h1>{visit === "away" ? "Good to see you again" : session?.name ? `${session.name}’s bench` : "Your bench"}</h1>
        {visit === "away" && <p>Nothing’s been lost. {plan.built.length ? `${plan.built.length === 1 ? "Your machine is" : `All ${plan.built.length} machines are`} right where you left ${plan.built.length === 1 ? "it" : "them"}.` : "Everything’s right where you left it."}</p>}</div>
      {you}
    </header>
    {notice}
    {visit !== "today" && <WarmUp workshop={workshop} now={now} gentle={visit === "away"} />}
    <div className="bb-bench-main">
      {course ? <BenchCard picture={<HistoryPicture picture={course.picture} size={360} />} title={course.title} steps={course.total <= 12 ? course.total : undefined} current={course.total <= 12 ? course.done : undefined}
          action={{ label: course.resuming ? "Carry on" : "Next one", href: course.href, onNavigate }}>{course.resuming ? "You’re part way through" : "Next is"} “{course.next}”. {soFar(course)}.</BenchCard>
        : box ? <BenchCard part={box.part} title={box.title} steps={on && record ? box.beats.length + 1 : undefined} current={on && record ? Math.min(record.beat, box.beats.length) : undefined}
          action={{ label: on ? "Carry on" : "Open the box", href: `/build/${box.id}`, onNavigate }}>{box.promise}</BenchCard>
        : <BenchCard part="gears" title="The line’s finished" action={{ label: "Run your machines", href: "/shelf", onNavigate }}>Twelve machines, all built by you. Keep them in tune, or take one further in the courses.</BenchCard>}
      <Mind workshop={workshop} abilities={plan.abilities} learnt={learnt.length ? countDone(learnt) : undefined} />
    </div>
    {history.done.length > 0 && <p className="hi-lately"><span>Last finished: <strong>{history.done[0].title}</strong></span><RouteLink to="/progress" onNavigate={onNavigate}>See everything you’ve finished</RouteLink></p>}
    {others.length > 0 && <section className="bb-bench-minute" aria-labelledby="others-heading"><h2 id="others-heading">Also part way through</h2><UnderwayList items={others.slice(0, 3)} onNavigate={onNavigate} /></section>}
    <FeedStrip onNavigate={onNavigate} />
    {drifting.length > 0 && <section className="bb-bench-minute" aria-labelledby="minute-heading">
      <h2 id="minute-heading">Something’s drifting</h2>
      <div>{drifting.map((one) => <PartBox key={one.id} part={one.part} title={`Retune ${machineName(workshop, one.id)}`} minutes={1} href={`/shelf/${one.id}/retune`} onNavigate={onNavigate} />)}</div>
      {waiting > 0 && <p>{waiting === 1 ? "One more has drifted too. It can wait." : `${waiting} more have drifted too. They can wait.`}</p>}
    </section>}
    <Line workshop={workshop} now={now} next={next?.id} onNavigate={onNavigate} />
  </div>;
}

/** Before there's anything to show, there's one thing to make and one thing to play. No forms, and nothing to pick. */
function FirstVisit({ notice, you, onNavigate }: { notice: ReactNode; you: ReactNode; onNavigate: Navigate }) {
  const [first] = machines, [taste] = hooks;
  const [played, setPlayed] = useState(false);
  return <>
    {notice}
    <section className="bb-hello">
      {you}
      <Apprentice size={260} mood="resting" decorative />
      <div><h1>There’s an empty head on the bench</h1>
        <p>You’re going to build its mind, one small machine at a time. The first one learns to pick a ripe peach.</p>
        <ActionLink href={`/build/${first.id}`} onNavigate={onNavigate}><Hammer size={20} />Build the first machine</ActionLink>
        <small>About six minutes. Nothing to sign up for.</small></div>
    </section>
    <section className="bb-taste" aria-labelledby="taste-heading">
      <h2 id="taste-heading">Or have a guess at this</h2>
      <div><CoursePicture picture={taste.picture} size={200} />
        <div><CourseProvider value={{ terms: new Map(), onNavigate, onAnswer: () => setPlayed(true) }}><BlockView block={taste.block} /></CourseProvider>
          {played && "course" in taste.more && <p className="bb-taste-more"><ActionLink variant="secondary" href={`/courses/${taste.more.course}/lessons/${taste.more.lesson}`} onNavigate={onNavigate}>{taste.more.label}</ActionLink><RouteLink to="/feed" onNavigate={onNavigate} className="bb-plain-link">Give me another like that</RouteLink></p>}</div></div>
    </section>
  </>;
}

const warmedKey = "brainbuilder.warm-up.v1";
/** One question from last time, before anything new. It's the best minute of the day for remembering, and it can be waved away. */
function WarmUp({ workshop, now, gentle }: { workshop: Workshop; now: number; gentle: boolean }) {
  const [question] = useState(() => (loadValue(warmedKey) === dayOf(now) ? undefined : warmUp(workshop, getCourses(), now)));
  const [open, setOpen] = useState(true);
  const over = () => saveValue(warmedKey, dayOf(now));
  if (!question || !open) return null;
  return <section className="bb-warm" aria-labelledby="warm-heading">
    <header><h2 id="warm-heading">{gentle ? "One to get you going" : "Still got it?"}</h2><p>From {question.from}</p><button type="button" className="ck-link-key" onClick={() => { over(); setOpen(false); }}>Not now</button></header>
    <CourseProvider value={{ terms: question.terms ? termMap(question.terms) : new Map() }}><Choices ask={question.ask} choices={question.choices} onFirst={(right) => { over(); countToday(); if (question.id.startsWith("keep:")) changeCourses((all) => keepAnswered(all, question.id.slice(5), right)); }} /></CourseProvider>
  </section>;
}

function Mind({ workshop, abilities, learnt }: { workshop: Workshop; abilities: string[]; learnt?: string }) {
  const [draft, setDraft] = useState("");
  const latest = [...chapters.flatMap((chapter) => chapter.machines)].reverse().find((id) => workshop.machines[id]?.builtAt);
  const casing = latest ? foundation.casing[workshop.machines[latest]!.casing] : undefined;
  const can = abilities.map((ability) => ability.replace(/^It can /, ""));
  return <section className="bb-mind" aria-label="Your apprentice">
    <Apprentice size={148} casing={casing} mood={can.length || learnt ? "curious" : "resting"} look={[-0.6, 0.2]} decorative />
    <div>
      <h2>{workshop.mind || "Your apprentice"}</h2>
      <p>{can.length ? `Can ${list.format(can)}.` : learnt ? `No machines in it yet, but you’ve finished ${learnt} together.` : "Can’t do a thing yet."}</p>
      {can.length > 0 && !workshop.mind && <form onSubmit={(event) => { event.preventDefault(); if (draft.trim()) changeWorkshop((one) => nameMind(one, draft)); }}><TextField label="Give it a name" value={draft} maxLength={16} onChange={(event) => setDraft(event.target.value)} /><Button type="submit" variant="secondary">Save</Button></form>}
    </div>
  </section>;
}

/** The whole line, a chapter at a time. Nothing's locked: the order is a suggestion. */
function Line({ workshop, now, next, onNavigate }: { workshop: Workshop; now: number; next?: MachineId; onNavigate: Navigate }) {
  return <section className="bb-line" aria-labelledby="line-heading">
    <h2 id="line-heading">The line</h2>
    <p>Twelve machines that add up to a mind. They build on each other, so go left to right, or open whichever box you like.</p>
    {chapters.map((chapter) => {
      const done = chapter.machines.every((id) => workshop.machines[id]?.builtAt);
      return <section key={chapter.id} className="bb-chapter" data-done={done || undefined}>
        <div><h3>{chapter.title}</h3><p>{done ? chapter.finished : chapter.story}</p></div>
        <ol>{chapter.machines.map((id) => {
          const one = findMachine(id)!;
          const state = machineState(workshop, id, now);
          const built = state === "running" || state === "drifting";
          return <li key={id} data-state={state} data-next={id === next || undefined}><RouteLink to={built ? `/shelf/${id}` : `/build/${id}`} onNavigate={onNavigate} style={{ "--casing": foundation.casing[workshop.machines[id]?.casing ?? "chalk"] } as React.CSSProperties}>
            <PartImage part={one.part} size={132} /><strong>{built ? machineName(workshop, id) : one.title}</strong><Lamp state={state}>{state === "boxed" ? (id === next ? "Up next" : `${one.minutes} minutes`) : undefined}</Lamp></RouteLink></li>;
        })}</ol>
      </section>;
    })}
  </section>;
}
