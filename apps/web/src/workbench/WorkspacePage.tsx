import { jobs } from "@brainbuilder/courseware/explorer";
import { algorithmsKit, explainer } from "@brainbuilder/courseware/kit";
import { RouteLink } from "../components/RouteLink";
import { TopicIcon } from "../design/icons";
import { Grid2X2, Info } from "../design/icons/glyphs";
import { BlockView, CourseProvider, Rich, termMap } from "../design/course";
import type { Navigate } from "../lib/navigation";
import { Workbench } from "./Workbench";
import { workFrom } from "./work";
import "../practice/practice.css";

const words = termMap(algorithmsKit.terms);
/** Somewhere to mess about. Start from any algorithm in the explorer, or from nothing. */
export function WorkspacePage({ from, act, onNavigate }: { from?: string; act?: string; onNavigate: Navigate }) {
  const { entry, work } = workFrom(from, act), short = explainer(entry?.lesson);
  const starts = <><p>Start from any of these. What you change is kept, and Reset puts it back.</p>{jobs.map((job) => <section key={job.id}><h3>{job.title}</h3><ul className="wb-links">{job.entries.flatMap((one) => one.acts.map((which) => <li key={one.id + which.id}><RouteLink to={`/workspace?from=${one.id}&do=${which.id}`} onNavigate={onNavigate} aria-current={work.id === `bench.${one.id}.${which.id}` ? "page" : undefined} className="wb-start"><TopicIcon id={one.id} size={40} /><strong>{one.acts.length > 1 ? `${one.title}: ${which.title.toLowerCase()}` : one.title}</strong></RouteLink></li>))}</ul></section>)}</>;
  const about = entry && <CourseProvider value={{ terms: words, onNavigate }}><h2>{entry.title}</h2><p><Rich>{entry.idea}</Rich></p>
    <h3>Things to try</h3><ul className="wb-list"><li>Break it on purpose. Change a <code>&lt;</code> to a <code>&lt;=</code> and watch what goes wrong.</li><li>Give it something awkward: nothing at all, one thing, or lots the same.</li><li>Press a line number to jump to the next time that line runs.</li></ul>
    {short?.show && <><h3>How it goes</h3><BlockView block={short.show} /></>}
    <h3>More about it</h3><ul className="wb-links"><li><RouteLink to={`/algorithms/${entry.id}`} onNavigate={onNavigate}><strong>Watch it in the explorer</strong></RouteLink></li>{short && <li><RouteLink to={short.href} onNavigate={onNavigate}><strong>The lesson: {short.title}</strong></RouteLink></li>}</ul></CourseProvider>;
  return <Workbench key={work.id} work={work} back={entry ? { href: `/algorithms/${entry.id}`, label: `Back to ${entry.title}` } : { href: "/practice", label: "Back to practice" }} onNavigate={onNavigate} note={<p>Yours to change. Nothing’s marked here.</p>}
    tabs={() => [...(about ? [{ id: "about", label: "About it", icon: Info, content: about }] : [{ id: "about", label: "About it", icon: Info, content: <><h2>Write anything</h2><p>Whatever’s in <code>{work.call.javascript}</code> gets run, and drawn as it goes. Lists turn into rows, lists of lists into boards, and things that point at each other into chains and trees.</p></> }]), { id: "starts", label: "Start from", icon: Grid2X2, content: starts }]} />;
}
