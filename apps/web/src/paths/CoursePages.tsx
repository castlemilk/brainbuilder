import { ActionLink, Button, LessonPosition } from "../design/components";
import { IntuitionLesson } from "../intuition/IntuitionWorkshop";
import { codingProblems } from "@brainbuilder/learning-model";
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight } from "lucide-react";
import {
  findLesson,
  getLessonLearningGuide,
  getTechniqueLesson,
  intuitionTopics,
  techniqueProblemIds,
  type Course,
  type CourseCheckResult,
  type CourseLesson,
  type LessonLearningGuide,
  type QuizBlock,
} from "@brainbuilder/courseware";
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
}: {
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

  if (!selectedLesson) {
    return (
      <section className="course-view">
        <h1 className="font-display text-4xl font-bold">Course lesson unavailable</h1>
        <ActionLink href={`/courses/${course.id}`} onNavigate={onNavigate}>
          Back to course
        </ActionLink>
      </section>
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
  const primaryBlock = techniqueLesson
    ? undefined
    : selectedLesson.blocks.find((block) =>
        ["diagram", "simulation", "code-trace", "lab", "project"].includes(block.kind),
      );
  const secondaryBlocks = primaryBlock
    ? selectedLesson.blocks.filter((block) => block.id !== primaryBlock.id)
    : selectedLesson.blocks;

  function handleLabSolved(xp: number) {
    onCompleteLesson(course.id, lessonId, xp);
  }

  return (
    <section className="course-lesson-view lesson-page">
      <header className="course-lesson-header">
        <div className="course-lesson-context">
          <RouteLink className="course-back" to={`/courses/${course.id}`} onNavigate={onNavigate}>
            <ArrowLeft size={18} aria-hidden="true" /> Course outline
          </RouteLink>
          <span>About {selectedLesson.estimatedMinutes} min</span>
        </div>
        <h1>{selectedLesson.title}</h1>
        <p>{selectedLesson.summary}</p>
        <LessonPosition
          steps={lessons.map((item) => item.title)}
          current={lessonIndex}
          label="Course position"
          compact
        />
        <details key={lessonId} className="lesson-guide">
          <summary>
            Lesson guide <ChevronDown size={18} aria-hidden="true" />
          </summary>
          {prerequisiteLessons.length > 0 && (
            <nav className="course-extra-links" aria-label="Before this lesson">
              <h2>Before this lesson</h2>
              {prerequisiteLessons.map((prerequisite) => (
                <RouteLink
                  key={prerequisite.id}
                  to={`/courses/${course.id}/lessons/${prerequisite.id}`}
                  onNavigate={onNavigate}
                >
                  {prerequisite.title} <ChevronRight size={16} aria-hidden="true" />
                </RouteLink>
              ))}
            </nav>
          )}
          <h2>What you’ll learn</h2>
          <ul aria-label="Lesson outcomes">
            {selectedLesson.outcomes.map((outcome) => (
              <li key={outcome}>{outcome}</li>
            ))}
          </ul>
          <nav className="course-extra-links" aria-label="Jump to a lesson section">
            <h2>In this lesson</h2>
            {[...(primaryBlock ? [primaryBlock] : []), ...secondaryBlocks].map((block) => (
              <a key={block.id} href={`#${block.id}`}>
                {block.title}
              </a>
            ))}
          </nav>
        </details>
      </header>
      {!techniqueLesson ? (
        <div className="lesson-studio grid min-w-0 gap-4">
          {primaryBlock ? (
            <div className="lesson-example min-w-0">
              <CourseBlockView
                block={primaryBlock}
                onAnswer={onAnswer}
                onLabSolved={enrollment && hasPassedCheck ? handleLabSolved : undefined}
              />
            </div>
          ) : null}
          <div className="min-w-0">
            <LessonTeachingContent lesson={selectedLesson} />
          </div>
        </div>
      ) : null}
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
        {secondaryBlocks.map((block) => (
          <CourseBlockView
            key={block.id}
            block={block}
            result={block.kind === "quiz" ? results[block.id] : undefined}
            onAnswer={onAnswer}
            onLabSolved={enrollment && hasPassedCheck ? handleLabSolved : undefined}
          />
        ))}
      </div>
      <IntuitionLesson lessonId={selectedLesson.id} />
      <section className="lesson-action-strip">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="mt-1 font-display text-2xl font-bold">
              {lessonComplete ? "Lesson complete" : "Lesson checkpoint"}
            </h2>
            {enrollment && (
              <p>
                {lessons.length - remaining.length}/{lessons.length} lessons complete
              </p>
            )}
            {!lessonComplete && !hasPassedCheck && enrollment ? (
              <p>Pass each check to complete this lesson.</p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {!enrollment ? (
              <Button type="button" onClick={() => onEnroll(course.id)}>
                Enroll in course
              </Button>
            ) : null}
            {enrollment && !courseComplete && !lessonComplete ? (
              <Button
                type="button"
                onClick={() => onCompleteLesson(course.id, selectedLesson.id)}
                disabled={!hasPassedCheck}
              >
                Complete lesson
              </Button>
            ) : null}
            {enrollment && lessonComplete && nextLesson && !courseComplete ? (
              <ActionLink href={`/courses/${course.id}/lessons/${nextLesson.id}`} onNavigate={onNavigate}>
                Next lesson
              </ActionLink>
            ) : null}
            {courseComplete ? (
              <ActionLink href="/progress" onNavigate={onNavigate}>
                View completion
              </ActionLink>
            ) : null}
          </div>
        </div>
        {courseComplete ? <p className="mt-3 font-bold text-teal">Certificate ready</p> : null}
      </section>
      {relatedProblems.length ? (
        <section aria-label="Practice these techniques">
          <h2>Related exercises</h2>
          <div className="course-extra-links">
            {relatedProblems.map((problem) => (
              <RouteLink key={problem.id} to={`/practice/${problem.id}`} onNavigate={onNavigate}>
                <span>
                  {problem.title}
                  <span className="mt-1 block text-xs font-normal text-muted">
                    {problem.category} · {problem.difficulty}
                  </span>
                </span>
                <ChevronRight size={18} aria-hidden="true" />
              </RouteLink>
            ))}
          </div>
        </section>
      ) : null}
      {selectedLesson.sources?.length ? (
        <details key={lessonId} className="lesson-guide">
          <summary>
            Lesson sources <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <ul className="mt-3 grid gap-3">
            {selectedLesson.sources.map((source) => (
              <li key={source.id}>
                <a
                  className="inline-flex min-h-11 items-center text-sm font-bold text-teal underline underline-offset-4"
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {source.title}
                </a>
                <p className="text-sm leading-6 text-muted">
                  {source.section} · {source.scope}
                </p>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}

function LessonTeachingContent({ lesson }: { lesson: CourseLesson }) {
  const guide = getLessonLearningGuide(lesson);
  const sections = teachingSectionsForGuide(guide, lesson.id);
  return (
    <section className="lesson-flow-board" aria-label="Lesson teaching notes">
      <h2>Study notes</h2>
      {sections.map((section) => (
        <div key={section.title}>
          <h3>{section.title}</h3>
          <p>{section.body}</p>
        </div>
      ))}
      <div className="lesson-explain-back">
        <h3>Explain it back</h3>
        <p>{guide.explainBack}</p>
      </div>
    </section>
  );
}

function teachingSectionsForGuide(guide: LessonLearningGuide, lessonId: string) {
  const noticeTitle =
    lessonId === "tree-rotations"
      ? "What rotation preserves"
      : lessonId === "dp-table-fill"
        ? "Dependency rule"
        : "What to notice";

  return [
    {
      title: noticeTitle,
      body: guide.why,
    },
    {
      title: "Plain-English model",
      body: guide.mentalModel,
    },
    {
      title: "Worked example",
      body: guide.workedExample,
    },
    {
      title: "Mistake to avoid",
      body: guide.commonTrap,
    },
    {
      title: "Practice move",
      body: guide.practicePrompt,
    },
  ] as const;
}
