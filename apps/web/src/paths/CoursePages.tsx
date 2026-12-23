import { useMemo } from "react";
import { TopicGame } from "../games/TopicGame";
import { algorithmWords, lessonKey, linkTerms, meetWord, openSection, sayBack } from "@brainbuilder/courseware/kit";
import type { PartId } from "@brainbuilder/design-system";
import { ActionLink, Button } from "../design/components";
import { BlockView, Choices, CoursePicture, CourseProvider, LessonPlayer, termMap, type PlayerSection } from "../design/course";
import { PartImage } from "../design/workshop/Machines";
import { changeCourses, useCourses } from "../courses/store";
import "../courses/courses.css";
import { IntuitionLesson } from "../intuition/IntuitionWorkshop";
import { codingProblems } from "@brainbuilder/learning-model";
import { ArrowRight, Check, ChevronDown, ChevronRight } from "lucide-react";
import {
  findLesson,
  getLessonLearningGuide,
  getTechniqueLesson,
  intuitionTopics,
  techniqueProblemIds,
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
import { type CourseEnrollment, courseLessons } from "./enrollment";
import { CourseBlockView } from "./CourseBlocks";
import "./paths.css";
import "./lesson-interiors.css";
import "./course-adoption.css";

export function CoursePage({
  course,
  enrollment,
  onNavigate,
  onEnroll,
}: {
  course: Course;
  enrollment: CourseEnrollment | undefined;
  onNavigate: Navigate;
  onEnroll: (courseId: string) => void;
}) {
  const lessons = courseLessons(course);
  const completedCount = lessons.filter((item) => enrollment?.completedLessons[item.id]).length;
  const firstOpenLesson = lessons.find((item) => !enrollment?.completedLessons[item.id]);
  const current = firstOpenLesson ?? lessons[0];

  return (
    <section className="course-view">
      <header className="course-hero">
        <div className="course-hero-copy">
          <h1>{course.title}</h1>
          <div className="course-meta">
            <span>{course.units.length} units</span>
            <span>{lessons.length} micro lessons</span>
          </div>
        </div>
        <img
          src="/design-assets/reference-v1/connected-study.png"
          width="1774"
          height="887"
          alt=""
          className="course-hero-art"
        />
        <div className="course-state" aria-live="polite">
          <div>
            {enrollment && (
              <p>
                {firstOpenLesson ? "Enrolled" : "Course complete"} ·{" "}
                <span>
                  {completedCount}/{lessons.length} lessons complete
                </span>
              </p>
            )}
            {firstOpenLesson && (
              <>
                <strong>{firstOpenLesson.title}</strong>
                <p>About {firstOpenLesson.estimatedMinutes} min</p>
              </>
            )}
          </div>
          {!enrollment ? (
            <Button onClick={() => onEnroll(course.id)}>
              Enroll in course <ArrowRight size={18} aria-hidden="true" />
            </Button>
          ) : firstOpenLesson ? (
            <ActionLink href={`/courses/${course.id}/lessons/${firstOpenLesson.id}`} onNavigate={onNavigate}>
              {completedCount ? "Continue learning" : "Start first lesson"}
              <ArrowRight size={18} aria-hidden="true" />
            </ActionLink>
          ) : (
            <ActionLink href="/progress" onNavigate={onNavigate}>
              View completion <ArrowRight size={18} aria-hidden="true" />
            </ActionLink>
          )}
        </div>
      </header>
      <div className="course-layout">
        <section className="course-outline" aria-label="Course units">
          <header>
            <h2>Course outline</h2>
            <a className="course-skip" href="#course-resources">
              Resources
            </a>
          </header>
          {course.units.map((unit, unitIndex) => (
            <details
              key={unit.id}
              id={`course-unit-${unit.id}`}
              className="course-unit"
              open={unit.lessons.includes(current)}
            >
              <summary>
                <span className="course-unit-index" aria-hidden="true">
                  {unitIndex + 1}
                </span>
                <span>{unit.title}</span>
                <small>
                  {unit.lessons.length} {unit.lessons.length === 1 ? "lesson" : "lessons"}
                </small>
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <p>{unit.summary}</p>
              <div className="course-lessons">
                {unit.lessons.map((lessonItem, lessonIndex) => {
                  const done = Boolean(enrollment?.completedLessons[lessonItem.id]);
                  return (
                    <RouteLink
                      key={lessonItem.id}
                      to={`/courses/${course.id}/lessons/${lessonItem.id}`}
                      onNavigate={onNavigate}
                      className="course-lesson-link"
                      data-complete={done}
                      aria-current={lessonItem.id === firstOpenLesson?.id ? "step" : undefined}
                    >
                      <span className="course-lesson-status">
                        {done ? <Check size={14} aria-hidden="true" /> : lessonIndex + 1}
                      </span>
                      <span className="course-lesson-copy">
                        <strong>{lessonItem.title}</strong>
                        <small>
                          {lessonItem.estimatedMinutes} min
                          {done ? " · Complete" : lessonItem === firstOpenLesson ? " · Next lesson" : ""}
                        </small>
                      </span>
                      <ChevronRight size={17} aria-hidden="true" />
                    </RouteLink>
                  );
                })}
              </div>
            </details>
          ))}
        </section>
        <aside className="course-support" id="course-resources" tabIndex={-1}>
          <h2>Resources</h2>
          <details>
            <summary>
              What you’ll learn <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <ul>
              {course.outcomes.map((outcome) => (
                <li key={outcome}>{outcome}</li>
              ))}
            </ul>
          </details>
          {course.id === "algorithms-data-structures" && (
            <details>
              <summary>
                Decision games <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <div className="course-extra-links">
                {intuitionTopics.map((topic) => (
                  <RouteLink
                    key={topic.id}
                    to={`/courses/${course.id}/lessons/${topic.lessonIds[0]}`}
                    onNavigate={onNavigate}
                  >
                    {topic.title} <ChevronRight size={16} aria-hidden="true" />
                  </RouteLink>
                ))}
              </div>
            </details>
          )}
          <div className="course-extra-links">
            <RouteLink to="/practice" onNavigate={onNavigate}>
              Coding practice <ArrowRight size={18} aria-hidden="true" />
            </RouteLink>
            <RouteLink to="/courses/dynamic-programming" onNavigate={onNavigate}>
              Dynamic programming <ArrowRight size={18} aria-hidden="true" />
            </RouteLink>
          </div>
        </aside>
      </div>
    </section>
  );
}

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
  const lessons = courseLessons(course);
  const courses = useCourses();
  const key = lessonKey(course.id, lessonId), record = courses.lessons[key], said = record?.said;
  const onSay = (block: string, text: string) => { changeCourses((all) => sayBack(all, key, block, text)); };
  const met = new Set(courses.words.flatMap((word) => (word.startsWith(`${course.id}/`) ? [word.slice(course.id.length + 1)] : [])));
  const surroundings = useMemo(() => ({ terms: termMap(algorithmWords), onNavigate, onMeet: (term: string) => { changeCourses((all) => meetWord(all, course.id, term)); } }), [course.id, onNavigate]);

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
  const relatedProblemIds = new Set(techniqueProblemIds(selectedLesson.id));
  const relatedProblems = codingProblems.filter((problem) => relatedProblemIds.has(problem.id));
  const prerequisiteLessons = (selectedLesson.prerequisites ?? []).flatMap((id) => {
    const prerequisite = findLesson(course, id);
    return prerequisite ? [prerequisite] : [];
  });
  const techniqueLesson = getTechniqueLesson(selectedLesson.id);
  const guide = techniqueLesson ? undefined : getLessonLearningGuide(selectedLesson);
  const blocks = selectedLesson.blocks;
  const isModel = (block: CourseBlock) => ["diagram", "simulation", "code-trace", "lab", "project"].includes(block.kind);
  const primaryBlock = techniqueLesson ? undefined : blocks.find(isModel);
  const readings = blocks.filter((block): block is TextBlock => block.kind === "text");
  const labs = blocks.filter((block) => block !== primaryBlock && (block.kind === "lab" || block.kind === "project"));
  const scripts = blocks.filter((block): block is AudioBlock => block.kind === "audio");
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
  }

  const reading = readings.map((block, i) => ({ id: block.id, title: i === 0 ? "The idea" : block.title, content: <><BlockView block={{ kind: "say", text: block.body.map(words) }} />{i === 0 && guide && <><BlockView block={{ kind: "say", text: [words(guide.mentalModel)] }} /><BlockView block={{ kind: "aside", tone: "why", title: "Why it works", text: words(guide.why) }} /></>}</> }));
  const sections: PlayerSection[] = [
    ...(reading.length ? reading : guide ? [{ id: "idea", title: "The idea", content: <><BlockView block={{ kind: "say", text: [words(selectedLesson.summary), words(guide.mentalModel)] }} /><BlockView block={{ kind: "aside", tone: "why", title: "Why it works", text: words(guide.why) }} /></> }] : []),
    ...(primaryBlock ? [{ id: "see", title: "See it move", content: <div className="ck-host course-lesson-view">{show(primaryBlock)}</div> }] : []),
    ...(guide || further.length || scripts.length ? [{ id: "through", title: "Go through it", content: <>
      {guide && <BlockView block={{ kind: "aside", tone: "story", title: "An example, start to finish", text: words(guide.workedExample) }} />}
      {scripts.map((block) => <BlockView key={block.id} block={{ kind: "say", text: [words(block.script)] }} />)}
      {further.length > 0 && <div className="ck-host course-lesson-view">{further.map(show)}</div>}
      {guide && <BlockView block={{ kind: "aside", tone: "wild", title: "Easy to get wrong", text: words(guide.commonTrap) }} />}
      <div className="ck-host course-lesson-view"><IntuitionLesson lessonId={selectedLesson.id} /></div></> }] : []),
    ...(quizBlocks.length ? [{ id: "check", title: "Check yourself", content: <div className="ck-read ck-stackup">{quizBlocks.map((quiz) => <section key={quiz.id} id={quiz.id} className="ck-task"><Choices ask={quiz.question} solved={results[quiz.id]?.correct} choices={quiz.options.map((option) => (option.id === quiz.correctOptionId ? { text: option.label, right: true, why: quiz.feedback } : { text: option.label, why: quiz.optionFeedback?.[option.id] ?? quiz.incorrectFeedback }))} onTry={(i) => onAnswer(quiz.id, quiz.options[i].id)} /></section>)}</div> }] : []),
    { id: "yours", title: "Make it yours", content: <>
      {guide && <CourseProvider value={{ terms: termMap(algorithmWords), said, onSay }}><BlockView block={{ kind: "explain", id: "say", ask: guide.explainBack, ours: words(guide.mentalModel) }} /></CourseProvider>}
      {labs.length > 0 && <div className="ck-host course-lesson-view">{labs.map(show)}</div>}
      {guide && <BlockView block={{ kind: "aside", tone: "why", title: "Try this next", text: words(guide.practicePrompt) }} />}
      {relatedProblems.length > 0 && <section className="ck-read ck-list" aria-label="Practice these techniques"><h3>Problems that use it</h3><ul>{relatedProblems.map((problem) => <li key={problem.id}><RouteLink to={`/practice/${problem.id}`} onNavigate={onNavigate}><span>{problem.title}<small>{problem.category}, {problem.difficulty.toLowerCase()}</small></span><ChevronRight size={20} aria-hidden="true" /></RouteLink></li>)}</ul></section>}
      {!!selectedLesson.sources?.length && <details key={lessonId} className="ck-fold ck-read"><summary>Lesson sources</summary><ul className="ck-sources">{selectedLesson.sources.map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a><span>{source.section}. {source.scope}</span></li>)}</ul></details>}
    </> },
  ];
  const place = `/courses/${course.id}`;

  return (
    <CourseProvider value={surroundings}>
      <LessonPlayer
        key={lessonId}
        title={selectedLesson.title}
        promise={selectedLesson.summary}
        picture={<PartImage part={partForLesson(selectedLesson)} size={250} />}
        back={{ href: place, label: `Back to ${course.title}. Your place is kept.` }}
        terms={algorithmWords.filter((term) => seen.has(term.id) || met.has(term.id))}
        met={met}
        onNavigate={onNavigate}
        opened={lessonComplete ? 0 : (record?.section ?? 0)}
        onOpen={(section) => changeCourses((all) => openSection(all, key, section))}
        notice={<>{notice && <StateNotice error>{notice}</StateNotice>}{prerequisiteLessons.length > 0 && <nav className="ck-before" aria-label="Before this lesson"><span>It helps to know</span>{prerequisiteLessons.map((one) => <RouteLink key={one.id} to={`${place}/lessons/${one.id}`} onNavigate={onNavigate}>{one.title}</RouteLink>)}</nav>}</>}
        sections={sections}
        ending={<><div className="ck-finish"><CoursePicture picture="apprentice-reading" size={230} /><div>
          <h2 tabIndex={-1}>{courseComplete ? "That’s the whole course" : lessonComplete ? "Lesson done" : hasPassedCheck ? "Ready to call it done?" : "One thing left"}</h2>
          <ul>{selectedLesson.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>
          <p>{lessonComplete ? `${lessons.length - remaining.length} of ${lessons.length} lessons done.` : hasPassedCheck ? "It’ll go on your course map." : "Answer the check above, then it’s done. You can leave it and move on too."}</p>
          <div className="ck-keys">
            {!lessonComplete && <Button onClick={finish} disabled={!hasPassedCheck}>Mark it done</Button>}
            {lessonComplete && !courseComplete && nextLesson && <ActionLink href={`${place}/lessons/${nextLesson.id}`} onNavigate={onNavigate}>Next: {nextLesson.title}</ActionLink>}
            {courseComplete && <ActionLink href="/progress" onNavigate={onNavigate}>See your progress</ActionLink>}
            {!courseComplete && <ActionLink variant="quiet" href={place} onNavigate={onNavigate}>Back to the course</ActionLink>}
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
