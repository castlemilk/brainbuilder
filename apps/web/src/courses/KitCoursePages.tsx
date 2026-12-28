import { algorithmLesson, algorithmsId, codingInterviews, groundwork, nextStep, termsIn, wordsIn, answer, courseStanding, finishLesson, kitCourse, lessonKey, meetWord, openSection, sayBack, type KitCourse, type KitLesson } from "@brainbuilder/courseware/kit";
import { gamesFor, machine as findMachine } from "@brainbuilder/learning-model";
import { ArrowRight, Check } from "../design/icons/glyphs";
import { useEffect, useMemo, useState } from "react";
import { MissingPage } from "../components/RouteContent";
import { RouteLink } from "../components/RouteLink";
import { ActionLink } from "../design/components";
import { Blocks, CoursePicture, CourseProvider, LessonPlayer, Rich, termMap, WordList } from "../design/course";
import { TopicGame } from "../games/TopicGame";
import type { Navigate } from "../lib/navigation";
import { countToday, getWorkshop } from "../workshop/store";
import { saying } from "../interviews/InterviewCourse";
import { getInterviews, hrefOf, lessonDone, opening } from "../interviews/store";
import { changeCourses, useCourses } from "./store";
import "./courses.css";

const minutes = (count: number) => (count === 1 ? "1 minute" : `${count} minutes`);
const stateWords = { ahead: "", open: "Half read", done: "Done" } as const;
const metIn = (words: readonly string[], course: string) => new Set(words.flatMap((word) => (word.startsWith(`${course}/`) ? [word.slice(course.length + 1)] : [])));

/** The first word in a lesson that has a card behind it. */
const firstTerm = (lesson: KitLesson) => lesson.sections.flatMap((section) => section.blocks.flatMap((block) => wordsIn(block).flatMap(termsIn)))[0];

/** A course at a glance: what you'll be able to do, and the way there. */
export function KitCoursePage({ course, onNavigate }: { course: KitCourse; onNavigate: Navigate }) {
  const courses = useCourses();
  const standing = courseStanding(courses, course);
  const met = metIn(courses.words, course.id);
  const surroundings = useMemo(() => ({ terms: termMap(course.terms) }), [course]);
  const to = (lesson: KitLesson) => `/courses/${course.id}/lessons/${lesson.id}`;
  useEffect(() => { document.title = `${course.title} — Brainbuilder`; }, [course]);
  return <CourseProvider value={surroundings}><div className="ck-course">
    <header className="ck-hero"><div><h1>{course.title}</h1><p>{course.promise}</p>
      {standing.next ? <><ActionLink href={to(standing.next)} onNavigate={onNavigate}>{standing.resuming ? "Carry on" : standing.started ? "Next lesson" : "Start the first lesson"}<ArrowRight size={20} aria-hidden="true" /></ActionLink><p className="ck-hero-next">{standing.started ? `${standing.next.title}. ${minutes(standing.minutesLeft)} left in the course.` : `${course.lessons.length} lessons, about ${minutes(standing.minutesLeft)} in all.`}</p></>
        : <ActionLink href="/feed" onNavigate={onNavigate}>All done. See what’s next<ArrowRight size={20} aria-hidden="true" /></ActionLink>}
    </div><CoursePicture picture={course.picture} size={380} eager /></header>
    <section className="ck-opening"><p><Rich>{course.opening}</Rich></p><div><h2>By the end you can</h2><ul>{course.can.map((can) => <li key={can}><Check size={20} strokeWidth={3} aria-hidden="true" />{can}</li>)}</ul></div></section>
    <section className="ck-map" aria-labelledby="ck-map"><h2 id="ck-map">The way there</h2>
      <ol>{course.lessons.map((lesson, i) => <li key={lesson.id} data-state={standing.states[i]} data-next={lesson === standing.next || undefined}><RouteLink to={to(lesson)} onNavigate={onNavigate} aria-current={lesson === standing.next ? "step" : undefined}>
        {lesson.picture && <CoursePicture picture={lesson.picture} size={130} />}<span><strong>{lesson.title}</strong><span>{lesson.promise[0].toUpperCase() + lesson.promise.slice(1)}.</span><small>{stateWords[standing.states[i]] || minutes(lesson.minutes)}{gamesFor(`kit:${course.id}/${lesson.id}`).length > 0 && ". Has a game"}</small></span></RouteLink></li>)}</ol></section>
    <details className="ck-fold"><summary>Words in this course{met.size > 0 && ` (you’ve met ${met.size} of ${course.terms.length})`}</summary><WordList terms={course.terms} met={met} /></details>
    <details className="ck-fold"><summary>Where it comes from</summary><ul className="ck-sources">{course.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a><span>{source.by}. {source.for}.</span></li>)}</ul></details>
  </div></CourseProvider>;
}

export function KitLessonPage({ courseId, lessonId, onNavigate }: { courseId: string; lessonId: string; onNavigate: Navigate }) {
  const course = kitCourse(courseId), lesson = course?.lessons.find((one) => one.id === lessonId);
  if (!course || !lesson) return <main id="main-content"><MissingPage kind="course" onNavigate={onNavigate} /></main>;
  return <Lesson key={lesson.id} course={course} lesson={lesson} onNavigate={onNavigate} />;
}

function Lesson({ course, lesson, onNavigate }: { course: KitCourse; lesson: KitLesson; onNavigate: Navigate }) {
  const courses = useCourses();
  const key = lessonKey(course.id, lesson.id), record = courses.lessons[key];
  const met = useMemo(() => metIn(courses.words, course.id), [courses.words, course.id]);
  const surroundings = useMemo(() => ({
    terms: termMap(course.terms), first: record?.first, said: record?.said, onNavigate,
    onMeet: (term: string) => { changeCourses((all) => meetWord(all, course.id, term)); },
    onAnswer: (block: string, right: boolean) => { changeCourses((all) => answer(all, key, block, right)); },
    onSay: (block: string, text: string) => { changeCourses((all) => sayBack(all, key, block, text)); },
    machine: (id: string) => { const one = findMachine(id); return one && { title: one.title, part: one.part, built: !!getWorkshop().machines[one.id]?.builtAt }; },
  }), [course, key, record, onNavigate]);
  useEffect(() => { document.title = `${lesson.title} — ${course.title}`; }, [course, lesson]);
  function open(section: number) {
    changeCourses((all) => (section >= lesson.sections.length ? finishLesson(openSection(all, key, section), key) : openSection(all, key, section)));
    if (section >= lesson.sections.length && !record?.doneAt) countToday();
  }
  useEffect(() => { changeCourses((all) => openSection(all, key, 0)); }, [key]);
  // Said once, in the first lesson anybody opens. It stays put while they try it, or the card would go with it.
  const [firstEver] = useState(() => courses.words.length === 0 && Object.keys(courses.lessons).every((one) => one === key) && !record?.doneAt);
  // A lesson can have no such words in it, and then there's nothing to try.
  const tryWord = surroundings.terms.get(firstTerm(lesson));
  // In the interview course a lesson leads to writing something, and not straight to the next lesson.
  const step = course === codingInterviews ? nextStep(getInterviews(), (id) => id === lesson.id || lessonDone(courses, id), opening, Date.now()) : undefined;
  // The basics are in an order of their own, and some of them are in the algorithms course.
  const at = course === codingInterviews ? groundwork.findIndex((one) => one.course === "here" && one.lesson === lesson.id) : -1, basics = at >= 0 ? groundwork[at + 1] : undefined;
  const following = course.lessons[course.lessons.indexOf(lesson) + 1], next = basics ? { to: `/courses/${basics.course === "here" ? course.id : algorithmsId}/lessons/${basics.lesson}`, title: (basics.course === "here" ? course.lessons.find((one) => one.id === basics.lesson) : algorithmLesson(basics.lesson))!.title, line: "" } : step ? { to: hrefOf(step), title: saying(step).key, line: step.do === "lesson" ? "" : saying(step).line } : following && { to: `/courses/${course.id}/lessons/${following.id}`, title: following.title, line: "" };
  return <CourseProvider value={surroundings}><LessonPlayer title={lesson.title} promise={`By the end you can ${lesson.promise}.`} picture={lesson.picture && <CoursePicture picture={lesson.picture} size={260} eager />}
    back={{ href: `/courses/${course.id}`, label: `Back to ${course.title}. Your place is kept.` }} notice={firstEver && tryWord && <p className="ck-first">Underlined words open a small card. Try <Rich>{`[[${tryWord.id}|${tryWord.word}]]`}</Rich>.</p>} opened={record?.doneAt ? 0 : (record?.section ?? 0)} onOpen={open} terms={course.terms} met={met} onNavigate={onNavigate}
    sections={lesson.sections.map((section) => ({ id: section.id, title: section.title, content: <Blocks blocks={section.blocks} /> }))}
    ending={<><div className="ck-finish"><CoursePicture picture="apprentice-reading" size={230} /><div><h2 tabIndex={-1}>{lesson.keeps.length === 1 ? "One thing to keep" : `${["", "", "Two", "Three", "Four"][lesson.keeps.length]} things to keep`}</h2>
      <ul>{lesson.keeps.map((keep) => <li key={keep.id}><Rich>{keep.idea}</Rich></li>)}</ul><p>{lesson.keeps.length === 1 ? "It’ll" : "They’ll"} turn up again in a day or two as a quick question, so you don’t have to write anything down.</p>
      <div className="ck-keys">{next?.line && <p className="ck-finish-next">{next.line}</p>}{next ? <ActionLink href={next.to} onNavigate={onNavigate}>Next: {next.title}<ArrowRight size={20} aria-hidden="true" /></ActionLink> : <ActionLink href={`/courses/${course.id}`} onNavigate={onNavigate}>That’s the whole course</ActionLink>}<ActionLink variant="quiet" href="/" onNavigate={onNavigate}>Stop here for today</ActionLink></div></div></div><TopicGame topic={`kit:${course.id}/${lesson.id}`} onNavigate={onNavigate} /></>} /></CourseProvider>;
}
