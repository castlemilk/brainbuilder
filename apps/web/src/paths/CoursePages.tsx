import { useMemo } from "react";
import { TopicGame } from "../games/TopicGame";
import { algorithmLesson, algorithmsId, algorithmWords, answer, finishLesson, lessonKey, linkTerms, meetWord, openSection, sayBack, termsIn, wordsIn } from "@brainbuilder/courseware/kit";
import type { PartId } from "@brainbuilder/design-system";
import { ActionLink, Button } from "../design/components";
import { Blocks, BlockView, Choices, CoursePicture, CourseProvider, LessonPlayer, Rich, termMap, type PlayerSection } from "../design/course";
import { PartImage } from "../design/workshop/Machines";
import { changeCourses, useCourses } from "../courses/store";
import "../courses/courses.css";
import { IntuitionLesson } from "../intuition/IntuitionWorkshop";
import { machine as findMachine } from "@brainbuilder/learning-model";
import { getWorkshop } from "../workshop/store";
import { problemsForLesson } from "./problems";
import { CodeListing } from "./CodeListing";
import { LessonDoors } from "./LessonDoors";
import { lessonsInOrder } from "./CourseMap";
import { ChevronRight, ArrowLeft, Chart, Check } from "../design/icons/glyphs";
import {
  findLesson,
  getLessonLearningGuide,
  getTechniqueLesson,
  type CodeTraceBlock,
  type Course,
  type CourseCheckResult,
  type AudioBlock,
  type CourseBlock,
  type CourseLesson,
  type QuizBlock,
  type TextBlock,
} from "@brainbuilder/courseware";
import { StateNotice } from "../states/ScreenState";
import { RouteLink } from "../components/RouteLink";
import { type Navigate } from "../lib/navigation";
import { type CourseEnrollment } from "./enrollment";
import { CourseBlockView } from "./CourseBlocks";
import "./paths.css";
import "./lesson-interiors.css";
import "./course-adoption.css";

export { CoursePage } from "./CourseMap";

export function CourseLessonPage({
  course,
  lessonId,
  enrollment,
  results,
  onNavigate,
  onEnroll,
  onCompleteLesson,
  onAnswer,
  notice,
}: {
  notice?: string;
  course: Course;
  lessonId: string;
  enrollment: CourseEnrollment | undefined;
  results: Record<string, CourseCheckResult>;
  onNavigate: Navigate;
  onEnroll: (courseId: string) => void;
  onCompleteLesson: (courseId: string, lessonId: string, rewardXp?: number) => void;
  onAnswer: (quizId: string, optionId: string) => void;
}) {
  const selectedLesson = findLesson(course, lessonId);
  const lessons = lessonsInOrder(course), kit = course.id === algorithmsId ? algorithmLesson(lessonId) : undefined;
  const courses = useCourses();
  const key = lessonKey(course.id, lessonId), record = courses.lessons[key];
  const met = new Set(courses.words.flatMap((word) => (word.startsWith(`${course.id}/`) ? [word.slice(course.id.length + 1)] : [])));
  const surroundings = useMemo(() => ({
    terms: termMap(algorithmWords), first: record?.first, said: record?.said, onNavigate,
    onMeet: (term: string) => { changeCourses((all) => meetWord(all, course.id, term)); },
    onAnswer: (block: string, right: boolean) => { changeCourses((all) => answer(all, key, block, right)); },
    onSay: (block: string, text: string) => { changeCourses((all) => sayBack(all, key, block, text)); },
    machine: (id: string) => { const one = findMachine(id); return one && { title: one.title, part: one.part, built: !!getWorkshop().machines[one.id]?.builtAt }; },
  }), [course.id, key, record, onNavigate]);

  if (!selectedLesson) {
    return (
      <main id="main-content" className="course-view">
        <h1 className="font-display text-4xl font-bold">Course lesson unavailable</h1>
        <ActionLink href={`/courses/${course.id}`} onNavigate={onNavigate}>
          Back to course
        </ActionLink>
      </main>
    );
  }

  const lessonIndex = lessons.findIndex((lessonItem) => lessonItem.id === selectedLesson.id);
  const remaining = lessons.filter((lesson) => !enrollment?.completedLessons[lesson.id]);
  const nextLesson =
    lessons.find((lesson, index) => index > lessonIndex && !enrollment?.completedLessons[lesson.id]) ??
    remaining[0];
  const quizBlocks = selectedLesson.blocks.filter((block): block is QuizBlock => block.kind === "quiz");
  const hasPassedCheck = quizBlocks.every((block) => results[block.id]?.correct);
  const lessonComplete = Boolean(enrollment?.completedLessons[selectedLesson.id]);
  const courseComplete = remaining.length === 0;
  const relatedProblems = problemsForLesson(selectedLesson.id);
  const prerequisiteLessons = (selectedLesson.prerequisites ?? []).flatMap((id) => {
    const prerequisite = findLesson(course, id);
    // Only what's already been taught. Sending somebody ahead to get ready isn't much help.
    return prerequisite && lessons.indexOf(prerequisite) < lessonIndex ? [prerequisite] : [];
  });
  const techniqueLesson = getTechniqueLesson(selectedLesson.id);
  const guide = techniqueLesson ? undefined : getLessonLearningGuide(selectedLesson);
  const blocks = selectedLesson.blocks;
  const isModel = (block: CourseBlock) => ["diagram", "simulation", "code-trace", "lab", "project"].includes(block.kind);
  const primaryBlock = techniqueLesson ? undefined : blocks.find(isModel);
  const readings = blocks.filter((block): block is TextBlock => block.kind === "text");
  const labs = blocks.filter((block) => block !== primaryBlock && (block.kind === "lab" || block.kind === "project"));
  const scripts = blocks.filter((block): block is AudioBlock => block.kind === "audio");
  // A rebuilt lesson already moves, so the old stage maps stay behind. Anything you write or build comes along.
  const kept = kit ? labs.filter((block) => block.kind === "project" || (block.kind === "lab" && block.renderer.component === "coding-lab")) : labs;
  const further = blocks.filter((block) => block !== primaryBlock && block.kind !== "audio" && !readings.includes(block as TextBlock) && !quizBlocks.includes(block as QuizBlock) && !labs.includes(block));
  const seen = new Set<string>();
  const words = (text: string) => linkTerms(text, algorithmWords, seen);
  const show = (block: CourseBlock) => <CourseBlockView key={block.id} block={block} onAnswer={onAnswer} onLabSolved={enrollment && hasPassedCheck ? handleLabSolved : undefined} />;

  function handleLabSolved(xp: number) {
    onCompleteLesson(course.id, lessonId, xp);
  }
  // Finishing a lesson is reason enough to be on the course. Nobody has to join first.
  function finish() {
    if (!enrollment) onEnroll(course.id);
    onCompleteLesson(course.id, lessonId);
    changeCourses((all) => finishLesson(all, key));
  }

  // The same end for every lesson: the check that counts, then somewhere to use it.
  const checking: PlayerSection[] = quizBlocks.length ? [{ id: "check", title: "Check yourself", content: <div className="ck-read ck-stackup">{quizBlocks.map((quiz, i) => { const final = kit?.final?.[i]; return <section key={quiz.id} id={quiz.id} className="ck-task">{final ? <Choices ask={final.ask} choices={final.choices} solved={results[quiz.id]?.correct} onTry={(pick) => onAnswer(quiz.id, final.choices[pick].right ? quiz.correctOptionId : quiz.options.find((option) => option.id !== quiz.correctOptionId)!.id)} /> : <Choices ask={quiz.question} solved={results[quiz.id]?.correct} choices={quiz.options.map((option) => (option.id === quiz.correctOptionId ? { text: option.label, right: true, why: quiz.feedback } : { text: option.label, why: quiz.optionFeedback?.[option.id] ?? quiz.incorrectFeedback }))} onTry={(pick) => onAnswer(quiz.id, quiz.options[pick].id)} />}</section>; })}</div> }] : [];
  const using = <>
    {kit && <LessonDoors lesson={selectedLesson.id} onNavigate={onNavigate} />}
    {kept.length > 0 && <div className="ck-host course-lesson-view">{kept.map(show)}</div>}
    {kit && <div className="ck-host course-lesson-view"><IntuitionLesson lessonId={selectedLesson.id} brief /></div>}
    {relatedProblems.length > 0 && <section className="ck-read ck-list" aria-label="Practice these techniques"><h3>Problems that use it</h3><ul>{relatedProblems.map((problem) => <li key={problem.id}><RouteLink to={`/practice/${problem.id}`} onNavigate={onNavigate}><span>{problem.title}<small>{problem.category}, {problem.difficulty.toLowerCase()}</small></span><ChevronRight size={20} aria-hidden="true" /></RouteLink></li>)}</ul></section>}
    {!!selectedLesson.sources?.length && <details key={lessonId} className="ck-fold ck-read"><summary>Lesson sources</summary><ul className="ck-sources">{selectedLesson.sources.map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a><span>{source.section}. {source.scope}</span></li>)}</ul></details>}
  </>;
  const programs = blocks.filter((block): block is CodeTraceBlock => block.kind === "code-trace");
  const rebuilt: PlayerSection[] = kit ? [
    ...kit.sections.map((section) => ({ id: section.id, title: section.title, content: <Blocks blocks={section.blocks} /> })),
    ...(programs.length ? [{ id: "program", title: "All of it, in code", content: <CodeListing blocks={programs} /> }] : []),
    ...checking,
    { id: "yours", title: "Use it", content: using },
  ] : [];
  const reading = readings.map((block, i) => ({ id: block.id, title: i === 0 ? "The idea" : block.title, content: <><BlockView block={{ kind: "say", text: block.body.map(words) }} />{i === 0 && guide && <><BlockView block={{ kind: "say", text: [words(guide.mentalModel)] }} /><BlockView block={{ kind: "aside", tone: "why", title: "Why it works", text: words(guide.why) }} /></>}</> }));
  const sections: PlayerSection[] = kit ? rebuilt : [
    ...(reading.length ? reading : guide ? [{ id: "idea", title: "The idea", content: <><BlockView block={{ kind: "say", text: [words(selectedLesson.summary), words(guide.mentalModel)] }} /><BlockView block={{ kind: "aside", tone: "why", title: "Why it works", text: words(guide.why) }} /></> }] : []),
    ...(primaryBlock ? [{ id: "see", title: "See it move", content: <div className="ck-host course-lesson-view">{show(primaryBlock)}</div> }] : []),
    ...(guide || further.length || scripts.length ? [{ id: "through", title: "Go through it", content: <>
      {guide && <BlockView block={{ kind: "aside", tone: "story", title: "An example, start to finish", text: words(guide.workedExample) }} />}
      {scripts.map((block) => <BlockView key={block.id} block={{ kind: "say", text: [words(block.script)] }} />)}
      {further.length > 0 && <div className="ck-host course-lesson-view">{further.map(show)}</div>}
      {guide && <BlockView block={{ kind: "aside", tone: "wild", title: "Easy to get wrong", text: words(guide.commonTrap) }} />}
      <div className="ck-host course-lesson-view"><IntuitionLesson lessonId={selectedLesson.id} /></div></> }] : []),
    ...checking,
    { id: "yours", title: "Make it yours", content: <>
      {guide && <BlockView block={{ kind: "explain", id: "say", ask: guide.explainBack, ours: words(guide.mentalModel) }} />}
      {guide && <BlockView block={{ kind: "aside", tone: "why", title: "Try this next", text: words(guide.practicePrompt) }} />}
      {using}
    </> },
  ];
  const used = new Set(kit?.sections.flatMap((section) => section.blocks.flatMap((block) => wordsIn(block).flatMap(termsIn))));
  const place = `/courses/${course.id}`;

  return (
    <CourseProvider value={surroundings}>
      <LessonPlayer
        key={lessonId}
        title={kit?.title ?? selectedLesson.title}
        promise={kit ? `By the end you can ${kit.promise}.` : selectedLesson.summary}
        picture={<PartImage part={partForLesson(selectedLesson)} size={250} />}
        back={{ href: place, label: `Back to ${course.title}. Your place is kept.` }}
        terms={algorithmWords.filter((term) => seen.has(term.id) || used.has(term.id) || met.has(term.id))}
        met={met}
        onNavigate={onNavigate}
        opened={lessonComplete ? 0 : (record?.section ?? 0)}
        onOpen={(section) => changeCourses((all) => openSection(all, key, section))}
        notice={<>{notice && <StateNotice error>{notice}</StateNotice>}{prerequisiteLessons.length > 0 && <nav className="ck-before" aria-label="Before this lesson"><span>It helps to know</span>{prerequisiteLessons.map((one) => <RouteLink key={one.id} to={`${place}/lessons/${one.id}`} onNavigate={onNavigate}>{algorithmLesson(one.id)?.title ?? one.title}</RouteLink>)}</nav>}</>}
        sections={sections}
        ending={<><div className="ck-finish"><CoursePicture picture="apprentice-reading" size={230} /><div>
          <h2 tabIndex={-1}>{courseComplete ? "That’s the whole course" : lessonComplete ? "Lesson done" : hasPassedCheck ? "Ready to call it done?" : "One thing left"}</h2>
          <ul>{kit ? kit.keeps.map((keep) => <li key={keep.id}><Rich>{keep.idea}</Rich></li>) : selectedLesson.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>
          <p>{lessonComplete ? `${lessons.length - remaining.length} of ${lessons.length} lessons done.` : hasPassedCheck ? kit ? "It’ll come back as a quick question in a day or two, so you don’t have to write it down." : "It’ll go on your course map." : "Answer the check above, then it’s done. You can leave it and move on too."}</p>
          <div className="ck-keys">
            {!lessonComplete && <Button onClick={finish} disabled={!hasPassedCheck}><Check size={20} />Mark it done</Button>}
            {lessonComplete && !courseComplete && nextLesson && <ActionLink href={`${place}/lessons/${nextLesson.id}`} onNavigate={onNavigate}>Next: {algorithmLesson(nextLesson.id)?.title ?? nextLesson.title}</ActionLink>}
            {courseComplete && <ActionLink href="/progress" onNavigate={onNavigate}><Chart size={20} />See your progress</ActionLink>}
            {!courseComplete && <ActionLink variant="quiet" href={place} onNavigate={onNavigate}><ArrowLeft size={20} />Back to the course</ActionLink>}
          </div></div></div><TopicGame topic={`lesson:${selectedLesson.id}`} onNavigate={onNavigate} /></>}
      />
    </CourseProvider>
  );
}

/** A picture from the same box of parts the machines are made of. */
function partForLesson(lesson: CourseLesson): PartId {
  const about = `${lesson.id} ${lesson.title}`.toLowerCase();
  const found = ([[/hash|map|dictionar|anagram/, "drawers"], [/stack|parenthes|undo/, "stack"], [/queue|stream|cache/, "queue"], [/tree|heap|trie|recurs/, "tree"], [/graph|path|bfs|dfs|network|union|flow|island/, "network"], [/dp|dynamic|memo|knapsack|table/, "table"], [/sort|search|binary|array|window|pointer|prefix/, "columns"], [/loop|cycle|link/, "loop"], [/greedy|compare|choice/, "scale"], [/bit|branch|condition/, "switch"]] as const).find(([pattern]) => pattern.test(about));
  return found?.[1] ?? "gears";
}
