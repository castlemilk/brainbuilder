import { entries, jobs, show, tidyAll, type Job } from "@brainbuilder/courseware/explorer";
import { algorithmChapters, chapterOf } from "@brainbuilder/courseware/kit";
import { Beside } from "../design/icons/glyphs";
import { useMemo } from "react";
import { RouteLink } from "../components/RouteLink";
import { ActionLink } from "../design/components";
import { TopicIcon } from "../design/icons";
import { Rich } from "../design/course";
import type { Navigate } from "../lib/navigation";
import { Stage } from "../stepper/Stage";
import "../courses/courses.css";
import "./explorer.css";

/** A moment from the middle of the job's first way, drawn small. */
function Peek({ job }: { job: Job }) {
  const drawn = useMemo(() => { const one = job.entries.at(-1)!.acts[0], ran = show(one, "javascript", tidyAll(one.fields, job.presets[0].values)); return ran.picture(Math.floor(ran.beats.length * 0.55)); }, [job]);
  return <div className="ex-peek" aria-hidden="true"><Stage picture={drawn} quiet /></div>;
}
/** Every way to do every job, a job at a time. */
export function AlgorithmsPage({ onNavigate }: { onNavigate: Navigate }) {
  const order = algorithmChapters.map((chapter) => chapter.id), sorted = [...jobs].sort((a, b) => order.indexOf(a.chapter) - order.indexOf(b.chapter));
  return <div className="ck-course ex-index">
    <header className="ex-top"><h1>Algorithm explorer</h1><p>Pick a job and watch different ways of doing it. Put in your own numbers, take it a step at a time, or run two side by side and see who does less work.</p></header>
    {sorted.map((job) => { const [one, two] = [job.entries[0], job.entries.at(-1)!];
      return <section key={job.id} className="ex-job" aria-labelledby={`job-${job.id}`}>
        <Peek job={job} />
        <div><h2 id={`job-${job.id}`}>{job.title}</h2><p><Rich flat>{job.ask}</Rich></p>
          <ul>{job.entries.map((entry) => <li key={entry.id}><RouteLink to={`/algorithms/${entry.id}`} onNavigate={onNavigate}><TopicIcon id={entry.id} /><strong>{entry.title}</strong><span><Rich flat>{entry.idea}</Rich></span></RouteLink></li>)}</ul>
          <ActionLink variant="secondary" href={`/algorithms/${one.id}?beside=${two.id}`} onNavigate={onNavigate}><Beside size={20} />Run two side by side</ActionLink>
        </div>
      </section>; })}
    <p className="ex-more">{entries.length} to run, from rows, chains, drawers, searching and sorting. The rest of the course has its own moving drawings, inside each lesson. Every one here has a <RouteLink to={`/courses/algorithms-data-structures`} onNavigate={onNavigate}>lesson in the course</RouteLink>.</p>
  </div>;
}
export const chapterTitle = (lesson: string | undefined) => (lesson ? chapterOf(lesson)?.title : undefined);
