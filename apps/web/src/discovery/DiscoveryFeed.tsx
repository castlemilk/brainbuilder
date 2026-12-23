import type { Course } from "@brainbuilder/courseware";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import { longCourseStream, microStreamCourses } from "@brainbuilder/learning-model";
import { useEffect, useMemo, useReducer, useRef } from "react";
import { useLearningStore } from "../adaptive/store";
import { ForYouPage } from "../feed/ForYouPage";
import { InterestPicker, useFeedProfile } from "./ForYouPreferences";
import "./discovery.css";

/** For you, and the page where you say what you're into. */
export function DiscoveryFeed({ course, onNavigate }: { onNavigate: (path: string) => void; course?: Course }) {
  const { lessons } = useLearningStore();
  const feed = useFeedProfile();
  const { profile, save, notice } = feed;
  const [, refresh] = useReducer((revision: number) => revision + 1, 0);
  const picking = new URLSearchParams(window.location.search).get("interests") === "1", picked = useRef(false);
  if (picking) picked.current = true;
  function show(interests: boolean) {
    window.history.replaceState(window.history.state, "", interests ? "/feed?interests=1" : "/feed");
    refresh();
  }
  const courses = useMemo(() => [...microStreamCourses(lessons), ...longCourseStream(course ?? buildAlgorithmsDataStructuresCourse(), "Software engineering")], [lessons, course]);
  const title = picking ? "What you’re into" : "For you";
  useEffect(() => { document.title = `${title} · Brainbuilder`; }, [title]);
  if (!picking) return <ForYouPage feed={feed} course={course} onNavigate={onNavigate} onInterests={() => show(true)} back={picked.current} />;
  return <div className="discovery micro-learning">
    <h1 className="sr-only">{title}</h1>
    {notice && <p role="status" className="feed-save-notice">{notice}</p>}
    <InterestPicker courses={courses} profile={profile} onSave={(edit) => { save(edit); show(false); }} onCancel={() => show(false)} />
  </div>;
}
