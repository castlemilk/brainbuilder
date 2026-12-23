import { place } from "../lib/place";
import { codingProblems, explorationWorlds, topicGames, type LearnerProfile, type LearningHome } from "@brainbuilder/learning-model";
import type { Course } from "@brainbuilder/courseware";
import { entries } from "@brainbuilder/courseware/explorer";
import { courseStanding, kitCourses, shortLessons, type PictureId } from "@brainbuilder/courseware/kit";
import type { PartId } from "@brainbuilder/design-system";
import { type Glyph, ArrowRight, Bookmark, Chart, ListChecks, RotateCcw, Trophy } from "../design/icons/glyphs";
import { BrowseCatalog } from "../browse/BrowseCatalog";
import { useBrowseLocation } from "../browse/location";
import { RouteLink } from "../components/RouteLink";
import { useCourses } from "../courses/store";
import { CoursePicture } from "../design/course";
import { PartImage } from "../design/workshop/Machines";
import type { Navigate } from "../lib/navigation";
import { courseLessons } from "../paths/enrollment";
import "./workshop.css";

type Props = { home: LearningHome; course: Course; session: LearnerProfile | null; navigation?: object; onNavigate: Navigate };
/** The one place to look around. It opens on the shelves; type something, or ask for everything, and it's the whole list. */
export function ExplorePage({ home, course, session, navigation, onNavigate }: Props) {
  const { state, update } = useBrowseLocation(navigation);
  return <BrowseCatalog profile={session} home={home} course={course} state={state} onChange={update} onNavigate={onNavigate}
    shelves={place.path === "/explore" ? <Shelves course={course} onNavigate={onNavigate} /> : undefined} />;
}

type Place = { to: string; title: string; detail: string; icon?: Glyph; part?: PartId; picture?: PictureId };
function Shelves({ course, onNavigate }: { course: Course; onNavigate: Navigate }) {
  const progress = useCourses();
  const groups: { title: string; places: Place[] }[] = [
    { title: "A few minutes", places: [
      { to: "/learn", title: "Short lessons", detail: `${shortLessons.length} ideas, two minutes each, from the water cycle to a toddler’s tantrum.`, picture: "cold-glass" },
      { to: "/play", title: "Games", detail: `${topicGames.length} short games, ${explorationWorlds.length} worlds to wander round, and labs to poke at.`, part: "network" },
      { to: "/learn/scroll", title: "Scrolling lessons", detail: "Read down the page and the picture keeps up.", part: "loop" },
    ] },
    { title: "Courses", places: [
      ...kitCourses.map((one) => { const { done, started, finished } = courseStanding(progress, one), minutes = one.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
        return { to: `/courses/${one.id}`, title: one.title, detail: finished ? "Finished. Go back whenever you like." : started ? `${done} of ${one.lessons.length} lessons done` : `${one.lessons.length} lessons, about ${minutes} minutes. ${one.promise}`, picture: one.picture }; }),
      { to: `/courses/${course.id}`, title: course.title, detail: `${courseLessons(course).length} lessons, from first loops to hard graphs.`, part: "tree" },
      { to: "/courses/dynamic-programming", title: "Dynamic programming", detail: "The peg board, taken all the way.", part: "table" },
    ] },
    { title: "Work with algorithms", places: [
      { to: "/algorithms", title: "Algorithm explorer", detail: `Watch ${entries.length} of them run on your own numbers, one at a time or side by side.`, part: "scale" },
      { to: "/practice", title: "Coding practice", detail: `${codingProblems.length} problems you solve in the browser, with tests.`, part: "drawers" },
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
    {groups.map((group) => <section key={group.title}><h2>{group.title}</h2><ul>{group.places.map((place) => <li key={place.to}><RouteLink to={place.to} onNavigate={onNavigate}>{place.picture ? <CoursePicture picture={place.picture} size={128} /> : <PartImage part={place.part!} size={128} />}<span><strong>{place.title}</strong><small>{place.detail}</small></span></RouteLink></li>)}</ul></section>)}
    <section><h2>Yours</h2><ul className="bb-explore-yours">{yours.map((place) => <li key={place.to}><RouteLink to={place.to} onNavigate={onNavigate}>{place.icon && <place.icon size={26} />}<span><strong>{place.title}</strong><small>{place.detail}</small></span><ArrowRight size={18} aria-hidden="true" /></RouteLink></li>)}</ul></section>
  </div>;
}
