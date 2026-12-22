import { codingProblems, explorationWorlds, microLessons, quickGames } from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import type { PartId } from "@brainbuilder/design-system";
import { ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { RouteLink } from "../components/RouteLink";
import { ActionLink } from "../design/components";
import { PartImage } from "../design/workshop/Machines";
import type { Navigate } from "../lib/navigation";
import { courseLessons } from "../paths/enrollment";
import "./workshop.css";

type Place = { to: string; title: string; detail: string; part?: PartId };
/** Everything that isn't on the line, in one place, by what you'd do there. */
export function ExplorePage({ onNavigate }: { onNavigate: Navigate }) {
  const course = useMemo(() => buildAlgorithmsDataStructuresCourse(), []);
  const groups: { title: string; places: Place[] }[] = [
    { title: "A few minutes", places: [
      { to: "/learn", title: "Short lessons", detail: `${microLessons.length} ideas in science, history, design and software. Two minutes each.`, part: "dial" },
      { to: "/feed", title: "For you", detail: "Flick through ideas and stop when one catches you.", part: "queue" },
      { to: "/learn/scroll", title: "Scrolling lessons", detail: "Read down the page and the picture keeps up.", part: "loop" },
    ] },
    { title: "Go deep", places: [
      { to: `/courses/${course.id}`, title: course.title, detail: `${courseLessons(course).length} lessons, from first loops to hard graphs.`, part: "tree" },
      { to: "/courses/dynamic-programming", title: "Dynamic programming", detail: "The peg board, taken all the way.", part: "table" },
      { to: "/practice", title: "Coding practice", detail: `${codingProblems.length} problems you solve in the browser, with tests.`, part: "drawers" },
    ] },
    { title: "Just play", places: [
      { to: "/play", title: "Games and worlds", detail: `${quickGames.length} quick games, ${explorationWorlds.length} worlds to wander round, and labs to poke at.`, part: "network" },
    ] },
  ];
  const yours: Place[] = [
    { to: "/progress", title: "Progress", detail: "What you’ve practised and when" },
    { to: "/library", title: "Saved", detail: "Things you kept for later" },
    { to: "/reviews", title: "Reviews", detail: "Ideas that are ready to come back" },
    { to: "/study-plans", title: "Study plan", detail: "What to do next, and why" },
    { to: "/achievements", title: "Milestones", detail: "How far you’ve come" },
  ];
  return <div className="bb-explore">
    <header className="bb-bench-head"><h1>Explore</h1><ActionLink variant="secondary" href="/browse" onNavigate={onNavigate}>Search everything</ActionLink></header>
    {groups.map((group) => <section key={group.title}><h2>{group.title}</h2><ul>{group.places.map((place) => <li key={place.to}><RouteLink to={place.to} onNavigate={onNavigate}><PartImage part={place.part!} size={128} /><span><strong>{place.title}</strong><small>{place.detail}</small></span></RouteLink></li>)}</ul></section>)}
    <section><h2>Yours</h2><ul className="bb-explore-yours">{yours.map((place) => <li key={place.to}><RouteLink to={place.to} onNavigate={onNavigate}><span><strong>{place.title}</strong><small>{place.detail}</small></span><ArrowRight size={18} aria-hidden="true" /></RouteLink></li>)}</ul></section>
  </div>;
}
