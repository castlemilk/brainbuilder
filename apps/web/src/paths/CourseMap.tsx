import { algorithmChapters, algorithmLesson, algorithmsId, algorithmsKit, type Chapter } from "@brainbuilder/courseware/kit";
import { findLesson, type Course, type CourseEnrollment } from "@brainbuilder/courseware";
import { codingProblems, gamesFor } from "@brainbuilder/learning-model";
import type { PartId } from "@brainbuilder/design-system";
import { ArrowRight, Check } from "../design/icons/glyphs";
import { useEffect } from "react";
import { RouteLink } from "../components/RouteLink";
import { ActionLink } from "../design/components";
import { CoursePicture } from "../design/course";
import { Code2, FlaskConical, Target, Telescope } from "../design/icons/glyphs";
import { TopicIcon, topicIds, type TopicId } from "../design/icons";
import { PartImage } from "../design/workshop/Machines";
import type { Navigate } from "../lib/navigation";
import { problemsForChapter } from "./problems";
import "../courses/courses.css";
import "./course-map.css";

/** Every lesson in the order it's taught. Courses without chapters are taught a unit at a time. */
export const chaptersOf = (course: Course): readonly Chapter[] => (course.id === algorithmsId ? algorithmChapters : course.units.map((unit) => ({ id: unit.id, title: unit.title, promise: unit.summary, part: "gears", lessons: unit.lessons.map((lesson) => lesson.id) })));
export const lessonsInOrder = (course: Course) => chaptersOf(course).flatMap((chapter) => chapter.lessons.flatMap((id) => findLesson(course, id) ?? []));
const count = (number: number, one: string) => `${number} ${one}${number === 1 ? "" : "s"}`;

/** The whole course as one path. A chapter opens to show its lessons, and the one you're in is open already. */
export function CoursePage({ course, enrollment, onNavigate }: { course: Course; enrollment: CourseEnrollment | undefined; onNavigate: Navigate }) {
  const chapters = chaptersOf(course), lessons = lessonsInOrder(course);
  const done = (id: string) => !!enrollment?.completedLessons[id];
  const next = lessons.find((lesson) => !done(lesson.id)), finished = lessons.filter((lesson) => done(lesson.id)).length;
  const to = (id: string) => `/courses/${course.id}/lessons/${id}`;
  useEffect(() => { document.title = `${course.title} — Brainbuilder`; }, [course]);
  return <div className="ck-course">
    <header className="ck-hero"><div><h1>{course.title}</h1><p>{course.id === algorithmsId ? "Find things, sort them, and get from here to there, without doing more work than you have to." : course.outcomes[0]}</p>
      {next ? <><ActionLink href={to(next.id)} onNavigate={onNavigate}>{finished ? "Carry on" : "Start the first lesson"}<ArrowRight size={20} aria-hidden="true" /></ActionLink><p className="ck-hero-next">{finished ? `Next is ${algorithmLesson(next.id)?.title ?? next.title}. ${finished} of ${lessons.length} done.` : `${count(chapters.length, "chapter")}, ${count(lessons.length, "short lesson")}. Start anywhere you like.`}</p></>
        : <ActionLink href="/progress" onNavigate={onNavigate}>All done. See your progress<ArrowRight size={20} aria-hidden="true" /></ActionLink>}
    </div><CoursePicture picture="card-drawer" size={380} eager /></header>
    <section className="cm-chapters" aria-labelledby="cm-chapters"><h2 id="cm-chapters">The way through</h2>
      {chapters.map((chapter) => { const ready = chapter.lessons.filter(done).length, problems = problemsForChapter(chapter), here = !!next && chapter.lessons.includes(next.id);
        return <details key={chapter.id} id={`chapter-${chapter.id}`} className="cm-chapter" open={here} data-state={ready === chapter.lessons.length ? "done" : here ? "here" : undefined}>
          <summary>{topicIds.includes(chapter.id as TopicId) ? <TopicIcon id={chapter.id} size={84} /> : <PartImage part={chapter.part as PartId} size={104} />}<span className="cm-words"><strong>{chapter.title}</strong><span>{chapter.promise}</span></span>
            <span className="cm-count"><span className="cm-marbles" aria-hidden="true">{chapter.lessons.map((id) => <i key={id} data-done={done(id) || undefined} data-next={id === next?.id || undefined} />)}</span><small>{ready ? `${ready} of ${chapter.lessons.length} done` : count(chapter.lessons.length, "lesson")}</small></span></summary>
          <ol>{chapter.lessons.map((id) => { const lesson = findLesson(course, id); if (!lesson) return null; const kit = algorithmLesson(id);
            return <li key={id} data-done={done(id) || undefined} data-next={id === next?.id || undefined}><RouteLink to={to(id)} onNavigate={onNavigate} aria-current={id === next?.id ? "step" : undefined}><i aria-hidden="true">{done(id) && <Check size={16} strokeWidth={4} />}</i><span><strong>{kit?.title ?? lesson.title}</strong><span>{kit ? `${kit.promise[0].toUpperCase()}${kit.promise.slice(1)}.` : lesson.summary}</span><small>{done(id) ? "Done" : `${kit?.minutes ?? lesson.estimatedMinutes} minutes`}{gamesFor(`lesson:${id}`).length > 0 && ". Has a game"}</small></span></RouteLink></li>; })}</ol>
          {problems.length > 0 && <p className="cm-practice"><strong>Problems to try it on</strong>{problems.map((problem) => <RouteLink key={problem.id} to={`/practice/${problem.id}`} onNavigate={onNavigate}>{problem.title}</RouteLink>)}</p>}
        </details>; })}
    </section>
    <details className="ck-fold cm-can"><summary>What you’ll be able to do</summary><ul>{(course.id === algorithmsId ? algorithmsKit.can : course.outcomes).map((outcome) => <li key={outcome}>{outcome}</li>)}</ul></details>
    {course.id === algorithmsId && <section className="cm-more" aria-labelledby="cm-more"><h2 id="cm-more">Go further</h2>
      <RouteLink to="/courses/coding-interviews" onNavigate={onNavigate}><Target size={26} /><strong>Coding interviews</strong><span>Hear what an unseen question wants, write it with nobody helping, and explain it.</span></RouteLink>
      <RouteLink to="/algorithms" onNavigate={onNavigate}><Telescope size={26} /><strong>Algorithm explorer</strong><span>Put your own numbers in, and run two ways side by side.</span></RouteLink>
      <RouteLink to="/practice" onNavigate={onNavigate}><Code2 size={26} /><strong>Problems to solve</strong><span>{codingProblems.length} to write in any of six languages, and the drawing moves with your code.</span></RouteLink>
      <RouteLink to="/courses/dynamic-programming" onNavigate={onNavigate}><FlaskConical size={26} /><strong>Dynamic programming workshops</strong><span>A course of its own, for when “never work it out twice” clicks.</span></RouteLink></section>}
  </div>;
}
