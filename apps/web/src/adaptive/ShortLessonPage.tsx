import { place } from "../lib/place";
import { answer, finishLesson, lessonKey, openSection, pieces, sayBack, shortCourse, shortLesson, shortLessons, type Block, type ShortLesson } from "@brainbuilder/courseware/kit";
import { labForLesson, recordMicroLesson, reviewSessionReturn, type Confidence } from "@brainbuilder/learning-model";
import { useEffect, useMemo, useRef, useState } from "react";
import { browseLessonReturn } from "../browse/location";
import { changeCourses, useCourses } from "../courses/store";
import { ActionLink } from "../design/components";
import { Blocks, Choices, CoursePicture, CourseProvider, LessonPlayer, Rich, termMap } from "../design/course";
import { ArrowRight, Bookmark, Pause, Volume2 } from "../design/icons/glyphs";
import { feedLessonReturn } from "../discovery/lesson-origin";
import { TopicGame } from "../games/TopicGame";
import type { Navigate } from "../lib/navigation";
import { onDate } from "../records/HistoryViews";
import { StateNotice } from "../states/ScreenState";
import { getCustomLessons, getProgress, getSavedLessons, setSavedLessons, useLearningStore } from "./store";
import { restOfSession } from "./short-session";
import "../courses/courses.css";
import "./short-lesson.css";

const feelings: { id: Confidence; title: string; detail: string }[] = [
  { id: "again", title: "Not yet", detail: "Ask me again in ten minutes" },
  { id: "okay", title: "Nearly", detail: "Ask me again soon" },
  { id: "confident", title: "Got it", detail: "Leave it longer each time" },
];
const day = 86_400_000;
export function backOn(dueAt: number, now = Date.now()) {
  const midnight = new Date(now); midnight.setHours(24, 0, 0, 0);
  return dueAt - now < day / 24 ? "in about ten minutes" : dueAt < midnight.getTime() ? "later today" : dueAt < midnight.getTime() + day ? "tomorrow" : `on ${onDate(dueAt, now)}`;
}
/** Everything a lesson says, for having it read out. The questions stay on the page. */
export const readAloud = (lesson: ShortLesson) => [lesson.title, ...lesson.sections.flatMap((section) => section.blocks).flatMap((block: Block) => (block.kind === "say" ? block.text : block.kind === "walk" ? block.steps.map((step) => step.text) : block.kind === "trap" ? [`It’s easy to think: ${block.think}`, `What really happens: ${block.really}`, block.why] : block.kind === "check" || block.kind === "guess" ? [block.ask, `The answer: ${block.kind === "guess" ? "" : `${block.choices.find((choice) => choice.right)!.text}. `}${block.kind === "guess" ? block.why : block.choices.find((choice) => choice.right)!.why}`] : [])), `One thing to keep: ${lesson.keeps[0].idea}`].map((text) => pieces(text).map((piece) => piece.text).join("")).join(" ");

const returnTo = (search: string): { href: string; label: string } => {
  const review = reviewSessionReturn(search), feed = feedLessonReturn(search);
  if (review) return { href: review, label: "Back to review queue" };
  if (new URLSearchParams(search).get("from") === "browse") return { href: browseLessonReturn(search), label: "Back to Explore" };
  return feed ? { href: feed, label: feed === "/feed" ? "Back to For you" : "Back to feed" } : { href: "/learn", label: "Back to short lessons" };
};

/** Two minutes on one idea: a picture and a question, how it works, one thing to try, one thing to keep. */
export function ShortLessonPage({ queue, onNavigate }: { queue: readonly string[]; onNavigate: Navigate }) {
  const [lesson] = useState(() => shortLesson(queue[0])!), [search] = useState(() => place.search);
  const { savedLessonIds, save } = useLearningStore(), courses = useCourses();
  const key = lessonKey(shortCourse.id, lesson.id), record = courses.lessons[key];
  // Coming back to go over it is one question, with the lesson there for whoever wants it.
  const [due] = useState(() => { const before = getProgress().concepts[lesson.id]; return !!before && before.dueAt <= Date.now(); });
  const [whole, setWhole] = useState(!due), [at] = useState(() => (record && !record.doneAt ? record.section : 0));
  const [firsts, setFirsts] = useState<Record<string, boolean>>({}), [done, setDone] = useState<{ dueAt: number; saved: boolean; slipped: boolean }>(), [saveNote, setSaveNote] = useState("");
  const surroundings = useMemo(() => ({
    terms: termMap([]), first: record?.doneAt ? firsts : record?.first, said: record?.said, onNavigate,
    onAnswer: (block: string, right: boolean) => { setFirsts((all) => (block in all ? all : { ...all, [block]: right })); changeCourses((all) => answer(all, key, block, right)); },
    onSay: (block: string, text: string) => { changeCourses((all) => sayBack(all, key, block, text)); },
  }), [key, record, firsts, onNavigate]);
  const speech = useSpeech(), back = returnTo(search), rest = queue.slice(1), bookmarked = savedLessonIds.includes(lesson.id), keep = lesson.keeps[0];
  useEffect(() => { document.title = `${lesson.title} — Brainbuilder`; }, [lesson]);

  function finish(confidence: Confidence) {
    if (done) return;
    // What they said about it counts when they skipped the questions. Otherwise first answers do.
    const answers = Object.values(whole ? { ...record?.first, ...firsts } : firsts);
    const score = answers.length ? answers.filter(Boolean).length / answers.length : confidence === "again" ? 0 : 0.7;
    const next = recordMicroLesson(getProgress(), lesson.id, score, confidence);
    if (!rest.length) next.completedSessions += 1;
    changeCourses((all) => finishLesson(openSection(all, key, lesson.sections.length), key));
    setDone({ dueAt: next.concepts[lesson.id].dueAt, saved: save(next), slipped: confidence !== "again" && score < 0.7 });
  }
  function bookmark() {
    const ids = getSavedLessons(), removing = ids.includes(lesson.id);
    setSaveNote(setSavedLessons(removing ? ids.filter((id) => id !== lesson.id) : [...ids, lesson.id]) ? (removing ? "Removed from Saved." : "In Saved.") : "Kept for this visit. This browser couldn’t save it.");
  }
  const near = shortLessons.filter((one) => one.subject === lesson.subject), after = near[near.indexOf(lesson) + 1] ?? shortLessons.find((one) => one.id !== lesson.id && !getProgress().concepts[one.id]);
  const nextTitle = rest.length ? (shortLesson(rest[0])?.title ?? getCustomLessons().find((one) => one.id === rest[0])?.title) : after?.title;
  const next = rest.length ? restOfSession(rest, search) : after && restOfSession([after.id], search);

  const sections = whole
    ? lesson.sections.map((section) => ({ id: section.id, title: section.title, content: <Blocks blocks={section.blocks} /> }))
    : [{ id: "recall", title: "Still got it?", content: <section className="ck-task"><Choices ask={keep.ask} choices={keep.choices} onFirst={(right) => surroundings.onAnswer(`keep:${keep.id}`, right)} /></section> }];
  return <CourseProvider value={surroundings}><LessonPlayer key={String(whole)} title={lesson.title} promise={whole ? `By the end you can ${lesson.promise}.` : "You’ve done this one before, so it’s one quick question."} picture={<CoursePicture picture={lesson.picture} size={260} eager />}
    back={{ ...back, label: `${back.label}. Your place is kept.` }} terms={[]} met={new Set()} onNavigate={onNavigate} opened={whole ? at : 0} onOpen={(section) => { if (whole) changeCourses((all) => openSection(all, key, Math.min(section, lesson.sections.length))); }}
    notice={<div className="sl-tools">
      <button type="button" className="bb-tool-key" aria-pressed={bookmarked} onClick={bookmark}><Bookmark size={18} aria-hidden="true" fill={bookmarked ? "currentColor" : "none"} />{bookmarked ? "Saved" : "Save for later"}</button>
      {speech.able && <button type="button" className="bb-tool-key" aria-pressed={speech.on} onClick={() => speech.toggle(readAloud(lesson))}>{speech.on ? <Pause size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}{speech.on ? "Stop reading" : "Read it to me"}</button>}
      {!whole && <button type="button" className="bb-tool-key" onClick={() => setWhole(true)}>See the whole lesson</button>}
      <span role="status">{saveNote || speech.note || (rest.length ? `${rest.length} more after this` : "")}</span>
    </div>}
    sections={sections}
    ending={<><div className="ck-finish"><CoursePicture picture="apprentice-reading" size={230} /><div>
      <h2 tabIndex={-1}>One thing to keep</h2><ul><li><Rich>{keep.idea}</Rich></li></ul>
      {done ? <div className="sl-done" role="status"><p>{done.slipped ? `Done. A few of those took more than one try, so it’ll come back ${backOn(done.dueAt)} as one quick question.` : `Done. It’ll come back ${backOn(done.dueAt)} as one quick question.`}</p></div>
        : <fieldset className="sl-feel"><legend>Have you got it?</legend><div>{feelings.map((one) => <button key={one.id} type="button" onClick={() => finish(one.id)}><strong>{one.title}</strong><span>{one.detail}</span></button>)}</div></fieldset>}
      {done && !done.saved && <StateNotice error>This browser couldn’t save that. It’ll last for this visit.</StateNotice>}
      {done && <DoneKeys next={next && nextTitle ? { href: next, title: nextTitle } : undefined} back={back} lab={!!labForLesson(lesson.id, "choice")} id={lesson.id} onNavigate={onNavigate} />}
      {!!lesson.sources?.length && <details className="ck-fold"><summary>Where this comes from</summary><ul className="ck-sources">{lesson.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a><span>{source.by}. {source.for}.</span></li>)}</ul></details>}
    </div></div><TopicGame topic={`short:${lesson.id}`} onNavigate={onNavigate} /></>} /></CourseProvider>;
}

function DoneKeys({ next, back, lab, id, onNavigate }: { next?: { href: string; title: string }; back: { href: string; label: string }; lab: boolean; id: string; onNavigate: Navigate }) {
  const keys = useRef<HTMLDivElement>(null);
  // The button they pressed has gone, so the next one takes over.
  useEffect(() => { keys.current?.querySelector("a")?.focus({ preventScroll: true }); }, []);
  return <div className="ck-keys" ref={keys}>
    {next && <ActionLink href={next.href} onNavigate={onNavigate}>Next: {next.title}<ArrowRight size={20} aria-hidden="true" /></ActionLink>}
    <ActionLink variant="quiet" href={back.href} onNavigate={onNavigate}>{back.label}</ActionLink>
    {lab && <ActionLink variant="quiet" href={`/learn?lesson=${id}&game=choice&start=1`} onNavigate={onNavigate}>Try it with your hands</ActionLink>}
  </div>;
}

function useSpeech() {
  const able = typeof window !== "undefined" && typeof window.speechSynthesis?.speak === "function" && typeof SpeechSynthesisUtterance !== "undefined";
  const [on, setOn] = useState(false), [note, setNote] = useState("");
  useEffect(() => () => { if (able) window.speechSynthesis.cancel(); }, [able]);
  return { able, on, note, toggle(text: string) {
    if (on) { window.speechSynthesis.cancel(); setOn(false); return; }
    const said = new SpeechSynthesisUtterance(text);
    said.onend = () => setOn(false);
    said.onerror = (event) => { setOn(false); if (event.error !== "canceled" && event.error !== "interrupted") setNote("This device can’t read it out. It’s all on the page."); };
    setNote(""); setOn(true); window.speechSynthesis.speak(said);
  } };
}
