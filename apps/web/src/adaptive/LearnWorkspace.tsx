import { ArrowRight, BookOpen, ChevronDown, Gamepad2, Lightbulb, Link2, Clock3, Layers } from "../design/icons/glyphs";
import {
  gameLabel,
  labDetails,
  labForLesson,
  studyPlan,
  reviewStatus,
  type PlanMinutes,
  type AdaptiveState,
  type MicroLesson,
} from "@brainbuilder/learning-model";
import { useRecordTime } from "../records/RecordPage";
import { RouteLink } from "../components/RouteLink";
import type { Navigate } from "../lib/navigation";
import { LearningArtwork } from "../components/LearningArtwork";
import { DurationPicker, SubjectPicker } from "./LearningPrimitives";
import type { ReactNode, RefObject } from "react";

export const workspaceTabs = [
  { id: "learn", label: "Session", icon: Clock3, title: "Next steps" },
  { id: "games", label: "Concept games", icon: Gamepad2, title: "Concept games" },
  { id: "material", label: "My material", icon: Layers, title: "My material" },
] as const;

type Tab = (typeof workspaceTabs)[number]["id"];
type Props = {
  view: Tab;
  onView: (view: Tab) => void;
  onNavigate: Navigate;
  heading: RefObject<HTMLHeadingElement | null>;
  state: AdaptiveState;
  lessons: MicroLesson[];
  subject: string;
  minutes: PlanMinutes;
  onSubject: (value: string) => void;
  onMinutes: (value: PlanMinutes) => void;
  onStart: (selection: MicroLesson | MicroLesson[]) => void;
  children: ReactNode;
};

function WorkspaceTabs({ view, onView }: Pick<Props, "view" | "onView">) {
  return (
    <div className="micro-tabs" role="tablist" aria-label="Learning workspace">
      {workspaceTabs.map((tab, index) => (
        <button
          key={tab.id}
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={view === tab.id}
          aria-controls="micro-panel"
          tabIndex={view === tab.id ? 0 : -1}
          onKeyDown={(event) => {
            const count = workspaceTabs.length;
            const destinations: Record<string, number> = {
              ArrowRight: (index + 1) % count,
              ArrowLeft: (index + count - 1) % count,
              Home: 0,
              End: count - 1,
            };
            const target = workspaceTabs[destinations[event.key]];
            if (!target) return;
            event.preventDefault();
            onView(target.id);
            document.getElementById(`tab-${target.id}`)?.focus();
          }}
          onClick={() => onView(tab.id)}
        >
          <tab.icon size={20} />
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function SessionPlanner({
  lessons,
  subject,
  state,
  minutes,
  onSubject,
  onMinutes,
  onStart,
}: Pick<Props, "lessons" | "subject" | "state" | "minutes" | "onSubject" | "onMinutes" | "onStart">) {
  const now = useRecordTime();
  const { recommendations, queue } = studyPlan(state, lessons, { view: "plan", subject, minutes }, now);
  const planned = queue.length;
  function idea({ lesson }: (typeof recommendations)[number], index: number) {
    const progress = state.concepts[lesson.id];
    return (
      <button key={lesson.id} className="micro-lesson-row" onClick={() => onStart(lesson)}>
        {index < planned && <span className="micro-ordinal">{index + 1}.</span>}
        <span className="micro-lesson-copy">
          <strong>{lesson.title}</strong>
          {subject === "All subjects" && <small>{lesson.subject}</small>}
          {progress && <small>{reviewStatus(progress, now)}</small>}
        </span>
        <ArrowRight size={19} aria-hidden="true" />
      </button>
    );
  }
  return (
    <div className="micro-planner">
      <section className="micro-plan" aria-label="Plan a session">
        <LearningArtwork art="discovery-atlas" priority />
        <SubjectPicker value={subject} lessons={lessons} onChange={onSubject} />
        <div className="micro-duration-field">
          <span>Session length</span>
          <DurationPicker value={minutes} onChange={onMinutes} />
        </div>
        <button
          disabled={!planned}
          className="micro-button primary"
          onClick={() => onStart(queue.map(({ lesson }) => lesson))}
        >
          Begin session <ArrowRight size={18} aria-hidden="true" />
        </button>
      </section>
      <section className="micro-lesson-list" aria-labelledby="micro-plan-count">
        <h2 id="micro-plan-count" aria-live="polite">
          {planned === 1 ? "Your next idea" : `Your next ${planned} ideas`}
        </h2>
        {queue.map(idea)}
        {recommendations.length > planned && (
          <details className="micro-more-ideas">
            <summary>
              More ideas <ChevronDown size={18} aria-hidden="true" />
            </summary>
            {recommendations.slice(planned).map((item, i) => idea(item, i + planned))}
          </details>
        )}
      </section>
    </div>
  );
}

function ConceptGames({
  lessons,
  subject,
  state,
  onSubject,
  onStart,
}: Pick<Props, "lessons" | "subject" | "state" | "onSubject" | "onStart">) {
  return (
    <div className="micro-game-catalog">
      <SubjectPicker value={subject} lessons={lessons} onChange={onSubject} />
      {studyPlan(state, lessons, { view: "plan", subject }).recommendations.map(({ lesson }) => (
        <details key={lesson.id}>
          <summary>
            <span className="micro-lesson-copy">
              <strong>{lesson.title}</strong>
              {subject === "All subjects" && <small>{lesson.subject}</small>}
            </span>
            <ChevronDown size={19} aria-hidden="true" />
          </summary>
          <p className="micro-description">{lesson.takeaway}</p>
          {lesson.games.map((game) => {
            const lab = labForLesson(lesson.id, game.kind);
            const Icon = game.kind === "match" ? Link2 : game.kind === "choice" ? Lightbulb : Gamepad2;
            return (
              <button
                className="micro-game-entry"
                key={game.kind}
                onClick={() => onStart({ ...lesson, games: [game] })}
              >
                <Icon size={18} aria-hidden="true" />
                {lab ? labDetails[lab].title : gameLabel(game)}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            );
          })}
        </details>
      ))}
    </div>
  );
}

export function LearnWorkspace(props: Props) {
  const { heading, view, onNavigate, onView, children } = props;
  return (
    <>
      <header className="micro-workspace-heading">
        <h1 className="micro-title" tabIndex={-1} ref={heading}>
          {workspaceTabs.find((tab) => tab.id === view)?.title}
        </h1>
        <RouteLink className="micro-button quiet" to="/feed" onNavigate={onNavigate}>
          <BookOpen size={18} aria-hidden="true" /> Learning feed <ArrowRight size={16} aria-hidden="true" />
        </RouteLink>
      </header>
      <WorkspaceTabs view={view} onView={onView} />
      <div id="micro-panel" role="tabpanel" aria-labelledby={`tab-${view}`}>
        {view === "material" ? (
          children
        ) : view === "learn" ? (
          <SessionPlanner {...props} />
        ) : (
          <ConceptGames {...props} />
        )}
      </div>
    </>
  );
}
