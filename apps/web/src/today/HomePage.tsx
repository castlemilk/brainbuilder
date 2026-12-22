import type { Course } from "@brainbuilder/courseware";
import {
  artworkForLesson,
  type LearnerProfile as LearnerSession,
  type LearningHome,
  studyPlan,
  todaySession,
} from "@brainbuilder/learning-model";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Code2,
  Compass,
  Gamepad2,
  GitBranch,
  Layers,
  List,
  Settings,
  UserRound,
} from "lucide-react";
import { useLearningStore } from "../adaptive/store";
import { LearningArtwork } from "../components/LearningArtwork";
import { RouteLink } from "../components/RouteLink";
import { ActionLink } from "../design/components";
import type { Navigate } from "../lib/navigation";
import { useRecordTime } from "../records/RecordPage";
import { StateNotice } from "../states/ScreenState";
import "./today.css";

function NextSession({ onNavigate }: { onNavigate: Navigate }) {
  const { state, lessons, unavailable, storageNotice } = useLearningStore();
  const now = useRecordTime();
  const { recommendations } = studyPlan(state, lessons, { view: "plan" }, now);
  // Only attempts on lessons that can still be opened should replace the curated first session.
  const hasHistory = recommendations.some((item) => item.attempts > 0);
  const next = hasHistory ? recommendations[0] : undefined;
  const dueCount = next?.kind === "due" ? recommendations.filter((item) => item.kind === "due").length : 0;
  const lessonId = next?.lesson.id ?? todaySession.lessonId;
  const lesson = next?.lesson ?? lessons.find((item) => item.id === lessonId);

  return (
    <section className="today-session" aria-label="Your next session">
      {lesson && <LearningArtwork art={artworkForLesson(lesson)} className="today-art" priority />}
      <div className="today-session-copy">
        <p className="today-metadata">
          {next ? next.label : todaySession.subject} ·{" "}
          {next ? next.lesson.subject : `About ${todaySession.minutes} min`}
        </p>
        <h1>{lesson?.title ?? todaySession.title}</h1>
        <p className="today-description">
          {dueCount > 0
            ? "Can you explain this idea from memory?"
            : (next?.lesson.takeaway ?? todaySession.description)}
        </p>
        {unavailable.progress && (
          <StateNotice error role="status">
            {storageNotice}
          </StateNotice>
        )}
        <div className="today-actions">
          <ActionLink href={`/learn?lesson=${encodeURIComponent(lessonId)}&start=1`} onNavigate={onNavigate}>
            {dueCount > 0 ? "Start review" : "Start this session"} <ArrowRight size={20} aria-hidden="true" />
          </ActionLink>
          <ActionLink variant="quiet" href={dueCount > 1 ? "/reviews" : "/learn"} onNavigate={onNavigate}>
            {dueCount > 1 ? `See all ${dueCount} reviews` : "Choose another idea"}
          </ActionLink>
        </div>
      </div>
    </section>
  );
}

export function HomePage({
  home,
  course,
  session,
  live = false,
  onNavigate,
}: {
  home: LearningHome;
  course: Course;
  session: LearnerSession | null;
  live?: boolean;
  onNavigate: Navigate;
}) {
  const name = session?.name ?? (live ? home.user.name : undefined);
  const links = [
    { title: course.title, to: `/courses/${course.id}`, icon: Layers },
    { title: "Dynamic programming", to: "/courses/dynamic-programming", icon: GitBranch },
    { title: "Coding practice", to: "/practice", icon: Code2 },
    { title: "Practice labs", to: "/play", icon: Gamepad2 },
    { title: "For you", to: "/feed", icon: Compass },
    { title: "Scrolling lessons", to: "/learn/scroll", icon: List },
  ];
  return (
    <div className="today">
      <header className="today-topbar">
        <p>{name ? `Welcome back, ${name}.` : "Today"}</p>
        <RouteLink className="today-settings" to="/settings" onNavigate={onNavigate} aria-label="Open settings">
          <Settings size={22} aria-hidden="true" />
        </RouteLink>
        <RouteLink className="today-profile" to="/profile" onNavigate={onNavigate} aria-label="Open profile">
          <UserRound size={23} aria-hidden="true" />
        </RouteLink>
      </header>
      <div className="today-body">
        <NextSession onNavigate={onNavigate} />
        <nav className="today-explore" aria-labelledby="today-explore-heading">
          <h2 id="today-explore-heading">Explore</h2>
          {links.map(({ title, to, icon: Icon }) => (
            <RouteLink
              key={to}
              to={to}
              onNavigate={onNavigate}
              aria-label={
                to === "/learn/scroll" ? "Open scrolling lessons" : to === "/play"
                  ? "Explore the practice labs"
                  : `Open ${title}${to.startsWith("/courses/") ? " course" : ""}`
              }
            >
              <Icon size={21} aria-hidden="true" />
              {title}
              <ChevronRight size={18} aria-hidden="true" />
            </RouteLink>
          ))}
          {home.paths.length > 0 && (
            <details>
              <summary>
                <List size={21} aria-hidden="true" />
                Learning paths
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              {home.paths.map((path) => (
                <RouteLink key={path.id} to={`/topics/${path.id}`} onNavigate={onNavigate}>
                  {path.title}
                  <ChevronRight size={18} aria-hidden="true" />
                </RouteLink>
              ))}
            </details>
          )}
        </nav>
      </div>
    </div>
  );
}
