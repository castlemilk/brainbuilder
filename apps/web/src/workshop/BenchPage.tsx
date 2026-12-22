import { artworkForLesson, benchPlan, chapters, machine as findMachine, machineName, machineState, studyPlan, type LearnerProfile, type MachineId, type Workshop } from "@brainbuilder/learning-model";
import { foundation } from "@brainbuilder/design-system";
import { Settings, UserRound } from "lucide-react";
import { useState } from "react";
import { useLearningStore } from "../adaptive/store";
import { LearningArtwork } from "../components/LearningArtwork";
import { RouteLink } from "../components/RouteLink";
import { Button, TextField } from "../design/components";
import { Apprentice } from "../design/workshop/Apprentice";
import { BenchCard, Lamp, PartBox, PartImage } from "../design/workshop/Machines";
import type { Navigate } from "../lib/navigation";
import { useRecordTime } from "../records/RecordPage";
import { StateNotice } from "../states/ScreenState";
import { changeWorkshop, useWorkshop } from "./store";
import { nameMind } from "@brainbuilder/learning-model";
import "./workshop.css";

const list = new Intl.ListFormat("en", { type: "conjunction" });
export function BenchPage({ session, onNavigate }: { session: LearnerProfile | null; onNavigate: Navigate }) {
  const workshop = useWorkshop();
  const now = useRecordTime();
  const plan = benchPlan(workshop, now);
  const { state: progress, lessons, storageNotice } = useLearningStore();
  // Never more than two things to pick from.
  const quick = studyPlan(progress, lessons, { view: "plan" }, now).recommendations.slice(0, Math.max(1, 2 - plan.drifting.length));
  const first = plan.built.length === 0;
  const next = plan.next;
  const record = next && workshop.machines[next.id];
  return <div className="bb-bench">
    <header className="bb-bench-head">
      <h1>{first ? "There’s an empty head on the bench" : session?.name ? `${session.name}’s bench` : "Your bench"}</h1>
      <nav aria-label="You"><RouteLink to="/profile" onNavigate={onNavigate} aria-label="Open profile"><UserRound size={22} aria-hidden="true" /></RouteLink><RouteLink to="/settings" onNavigate={onNavigate} aria-label="Open settings"><Settings size={22} aria-hidden="true" /></RouteLink></nav>
    </header>
    {storageNotice && <StateNotice error role="status">{storageNotice}</StateNotice>}
    <div className="bb-bench-main">
      {next ? <BenchCard part={next.part} title={next.title} steps={plan.resuming && record ? next.beats.length + 1 : undefined} current={plan.resuming && record ? Math.min(record.beat, next.beats.length) : undefined}
        action={{ label: plan.resuming ? "Carry on" : first ? "Open the first box" : "Open the box", href: `/build/${next.id}`, onNavigate }}>{first ? "Build its mind one machine at a time. The first one learns to pick a ripe peach, and it takes about six minutes." : next.promise}</BenchCard>
        : <BenchCard part="gears" title="The line’s finished" action={{ label: "Run your machines", href: "/shelf", onNavigate }}>Twelve machines, all built by you. Keep them in tune, or take one further in the courses.</BenchCard>}
      <Mind workshop={workshop} abilities={plan.abilities} />
    </div>
    <section className="bb-bench-minute" aria-labelledby="minute-heading">
      <h2 id="minute-heading">{plan.drifting.length ? "Something’s drifting" : "Got a minute?"}</h2>
      <div>
        {plan.drifting.slice(0, 2).map((one) => <PartBox key={one.id} part={one.part} title={`Retune ${machineName(workshop, one.id)}`} minutes={1} href={`/shelf/${one.id}/retune`} onNavigate={onNavigate} />)}
        {quick.map((quick) => <a key={quick.lesson.id} className="bb-part-box bb-quick" href={`/learn?lesson=${encodeURIComponent(quick.lesson.id)}&start=1`} onClick={(event) => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) { event.preventDefault(); onNavigate(`/learn?lesson=${encodeURIComponent(quick.lesson.id)}&start=1`); } }}>
          <LearningArtwork art={artworkForLesson(quick.lesson)} className="bb-quick-art" /><span><strong>{quick.lesson.title}</strong><small>{quick.kind === "due" ? "Ready to go over again" : `${quick.lesson.subject}, 2 minutes`}</small></span></a>)}
      </div>
    </section>
    <Line workshop={workshop} now={now} next={next?.id} onNavigate={onNavigate} />
  </div>;
}

function Mind({ workshop, abilities }: { workshop: Workshop; abilities: string[] }) {
  const [draft, setDraft] = useState("");
  const latest = [...chapters.flatMap((chapter) => chapter.machines)].reverse().find((id) => workshop.machines[id]?.builtAt);
  const casing = latest ? foundation.casing[workshop.machines[latest]!.casing] : undefined;
  const can = abilities.map((ability) => ability.replace(/^It can /, ""));
  return <section className="bb-mind" aria-label="Your apprentice">
    <Apprentice size={148} casing={casing} mood={can.length ? "curious" : "resting"} look={[-0.6, 0.2]} decorative />
    <div>
      <h2>{workshop.mind || "Your apprentice"}</h2>
      <p>{can.length ? `Can ${list.format(can)}.` : "Can’t do a thing yet."}</p>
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
