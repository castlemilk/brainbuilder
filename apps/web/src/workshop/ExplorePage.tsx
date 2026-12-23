import { codingProblems, explorationWorlds, microLessons, topicGames } from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import { courseStanding, kitCourses, type PictureId } from "@brainbuilder/courseware/kit";
import type { PartId } from "@brainbuilder/design-system";
import { type Glyph, ArrowRight, Bookmark, Chart, ListChecks, RotateCcw, Search, Trophy } from "../design/icons/glyphs";
import { useMemo } from "react";
import { RouteLink } from "../components/RouteLink";
import { useCourses } from "../courses/store";
import { ActionLink } from "../design/components";
import { CoursePicture } from "../design/course";
import { PartImage } from "../design/workshop/Machines";
import type { Navigate } from "../lib/navigation";
import { courseLessons } from "../paths/enrollment";
import "./workshop.css";

type Place = { to: string; title: string; detail: string; icon?: Glyph; part?: PartId; picture?: PictureId };
/** Everything that isn't on the line, in one place, by what you'd do there. */
export function ExplorePage({ onNavigate }: { onNavigate: Navigate }) {
  const course = useMemo(() => buildAlgorithmsDataStructuresCourse(), []);
  const progress = useCourses();
  const groups: { title: string; places: Place[] }[] = [
    { title: "A few minutes", places: [
      { to: "/feed", title: "For you", detail: "Short things to read, watch and work out, picked for you.", part: "queue" },
      { to: "/learn", title: "Short lessons", detail: `${microLessons.length} ideas in science, history, design and software. Two minutes each.`, part: "dial" },
      { to: "/learn/scroll", title: "Scrolling lessons", detail: "Read down the page and the picture keeps up.", part: "loop" },
    ] },
    { title: "Courses", places: [...kitCourses.map((one) => { const { done, started, finished } = courseStanding(progress, one), minutes = one.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
      return { to: `/courses/${one.id}`, title: one.title, detail: finished ? "Finished. Go back whenever you like." : started ? `${done} of ${one.lessons.length} lessons done` : `${one.lessons.length} lessons, about ${minutes} minutes. ${one.promise}`, picture: one.picture }; }), { to: "/browse", title: "Every course", detail: "Search the lot, or pick a subject and look around.", part: "drawers" as const }] },
    { title: "Go deep", places: [
      { to: `/courses/${course.id}`, title: course.title, detail: `${courseLessons(course).length} lessons, from first loops to hard graphs.`, part: "tree" },
      { to: "/courses/dynamic-programming", title: "Dynamic programming", detail: "The peg board, taken all the way.", part: "table" },
      { to: "/algorithms", title: "Algorithm explorer", detail: "Watch different ways of doing a job, step by step or side by side.", part: "scale" },
      { to: "/practice", title: "Coding practice", detail: `${codingProblems.length} problems you solve in the browser, with tests.`, part: "drawers" },
    ] },
    { title: "If you feel like playing", places: [
      { to: "/play", title: "Games and worlds", detail: `${topicGames.length} short games, ${explorationWorlds.length} worlds to wander round, and labs to poke at.`, part: "network" },
    ] },
  ];
  const yours: Place[] = [
    { to: "/progress", title: "Progress", icon: Chart, detail: "What you’ve finished, and what’s waiting" },
    { to: "/library", title: "Saved", icon: Bookmark, detail: "Things you kept for later" },
    { to: "/reviews", title: "Reviews", icon: RotateCcw, detail: "Ideas that are ready to come back" },
    { to: "/study-plans", title: "Study plan", icon: ListChecks, detail: "What to do next, and why" },
    { to: "/achievements", title: "Milestones", icon: Trophy, detail: "How far you’ve come" },
  ];
  return <div className="bb-explore">
    <header className="bb-bench-head"><h1>Explore</h1><ActionLink variant="secondary" href="/browse" onNavigate={onNavigate}><Search size={20} />Search everything</ActionLink></header>
    {groups.map((group) => <section key={group.title}><h2>{group.title}</h2><ul>{group.places.map((place) => <li key={place.to}><RouteLink to={place.to} onNavigate={onNavigate}>{place.picture ? <CoursePicture picture={place.picture} size={128} /> : <PartImage part={place.part!} size={128} />}<span><strong>{place.title}</strong><small>{place.detail}</small></span></RouteLink></li>)}</ul></section>)}
    <section><h2>Yours</h2><ul className="bb-explore-yours">{yours.map((place) => <li key={place.to}><RouteLink to={place.to} onNavigate={onNavigate}>{place.icon && <place.icon size={26} />}<span><strong>{place.title}</strong><small>{place.detail}</small></span><ArrowRight size={18} aria-hidden="true" /></RouteLink></li>)}</ul></section>
  </div>;
}
