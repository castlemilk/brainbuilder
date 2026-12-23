import { entriesFor } from "@brainbuilder/courseware/explorer";
import { explainer } from "@brainbuilder/courseware/kit";
import { BookOpen, Code2, MonitorPlay, Telescope } from "../design/icons/glyphs";
import { useState } from "react";
import { RouteLink } from "../components/RouteLink";
import { VideoWalkthrough } from "../practice/VideoWalkthrough";
import { videosForLesson } from "../practice/videos";
import type { Navigate } from "../lib/navigation";
import { ExplainerSheet } from "../stepper/Explainer";
import { Sheet } from "../stepper/Sheet";
import "../practice/practice.css";

/** The other ways into a topic: the short version, the explorer, the code and a film. Only the ones it has. */
export function LessonDoors({ lesson, onNavigate }: { lesson: string; onNavigate: Navigate }) {
  const entries = entriesFor(lesson), short = explainer(lesson), video = videosForLesson(lesson)[0], [open, setOpen] = useState<"short" | "video">();
  if (!short) return null;
  return <section className="ck-read cl-doors" aria-label="Other ways in">
    <button type="button" onClick={() => setOpen("short")}><BookOpen size={24} aria-hidden="true" /><strong>The short version</strong><span>For when you’ve forgotten how it goes.</span></button>
    {entries.length > 0 && <RouteLink to={`/algorithms/${entries.at(-1)!.id}`} onNavigate={onNavigate}><Telescope size={24} aria-hidden="true" /><strong>Watch it work</strong><span>Put in your own numbers, or run it beside another way.</span></RouteLink>}
    {entries.length > 0 && <RouteLink to={`/workspace?from=${entries.at(-1)!.id}`} onNavigate={onNavigate}><Code2 size={24} aria-hidden="true" /><strong>Change the code</strong><span>The drawing moves with whatever you write.</span></RouteLink>}
    {video && <button type="button" onClick={() => setOpen("video")}><MonitorPlay size={24} aria-hidden="true" /><strong>Watch the film</strong><span>A problem solved from start to finish.</span></button>}
    <ExplainerSheet explainer={short} open={open === "short"} onClose={() => setOpen(undefined)} onNavigate={onNavigate} />
    {video && <Sheet title="Watch it done" open={open === "video"} onClose={() => setOpen(undefined)}><VideoWalkthrough video={video} active={open === "video"} /></Sheet>}
  </section>;
}
