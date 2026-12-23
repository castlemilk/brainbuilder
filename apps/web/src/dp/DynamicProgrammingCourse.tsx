import { ActionLink, AnswerGroup, Button, LessonPosition } from "../design/components";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight } from "../design/icons/glyphs";
import {
  advanceDPChallenge,
  dpWorkshopComplete,
  dpWorkshopSummary,
  dynamicProgrammingLessons,
  dynamicProgrammingSources,
  dynamicProgrammingStages,
  revealDPSolution,
  selectDPChallenge,
  submitDPChallenge,
  useDPHint,
  type DPBoard,
  type DPLesson,
} from "@brainbuilder/courseware";
import { codingProblems } from "@brainbuilder/learning-model";
import { readDPWorkshop, saveDPWorkshop, type SavedDPWorkshop } from "./dp-storage";
import { IntuitionLesson } from "../intuition/IntuitionWorkshop";
import { RouteLink } from "../components/RouteLink";
import type { Navigate } from "../lib/navigation";
import "../paths/course-adoption.css";
import "./dp.css";

const coursePath = "/courses/dynamic-programming";
const lessonPath = (id: string) => `${coursePath}/lessons/${id}`;
const levelNames = { guided: "Guided decision", apply: "Apply the idea", transfer: "Transfer to a new case" };

export function DynamicProgrammingCourse({
  lessonId,
  onNavigate,
}: {
  lessonId?: string;
  onNavigate: Navigate;
}) {
  const lesson = dynamicProgrammingLessons.find((item) => item.id === lessonId);

  if (lessonId && !lesson)
    return (
      <section className="dp-course">
        <h1>Workshop not found</h1>
        <p>Choose a workshop from the dynamic programming path.</p>
        <ActionLink href={coursePath} onNavigate={onNavigate} variant="secondary">
          Open the DP path
        </ActionLink>
      </section>
    );
  if (lesson) return <DPWorkshop key={lesson.id} lesson={lesson} onNavigate={onNavigate} />;

  return <DPOutline onNavigate={onNavigate} />;
}

// Only the outline needs every workshop's evidence. Read it when returning
// from a lesson, never while typing an answer or stepping through a trace.
function DPOutline({ onNavigate }: { onNavigate: Navigate }) {
  const [progress] = useState(() =>
    dynamicProgrammingLessons.map((lesson, index) => {
      const { workshop } = readDPWorkshop(lesson);
      return {
        lesson,
        index,
        done: dpWorkshopComplete(lesson, workshop),
        summary: dpWorkshopSummary(lesson, workshop),
      };
    }),
  );
  const completed = progress.filter((item) => item.done);
  const next = progress.find((item) => !item.done)?.lesson;
  return (
    <section className="dp-course" aria-label="Dynamic programming course">
      <header className="dp-course-header">
        <div className="bb-dp-course-intro">
          <div>
            <h1>Dynamic programming</h1>
            <p className="dp-introduction">
              Turn a large problem into small, reusable answers. Start with what a state means, then build
              toward knapsack, sequence alignment, and recovering the chosen solution.
            </p>
            <p>
              Each workshop has a worked table you control and three challenges: a guided decision, an
              application of the idea, and a fresh case. Read any workshop; challenge levels unlock after you
              pass the previous one.
            </p>
          </div>
          <img
            className="bb-dp-intro-art"
            src="/design-assets/reference-v1/connected-study.png"
            alt=""
            width="1774"
            height="887"
          />
        </div>
        <div className="dp-course-progress">
          <strong>
            {completed.length} of {dynamicProgrammingLessons.length} workshops complete
          </strong>
          <div
            role="progressbar"
            aria-label="Dynamic programming workshop progress"
            aria-valuemin={0}
            aria-valuemax={dynamicProgrammingLessons.length}
            aria-valuenow={completed.length}
          >
            <span style={{ width: `${(completed.length / dynamicProgrammingLessons.length) * 100}%` }} />
          </div>
        </div>
        {next ? (
          <ActionLink href={lessonPath(next.id)} onNavigate={onNavigate}>
            {completed.length ? "Continue" : "Start"}: {next.title}
            <ArrowRight size={17} aria-hidden="true" />
          </ActionLink>
        ) : (
          <p className="dp-complete">
            All workshops complete. Revisit a table or test the techniques in your editor.
          </p>
        )}
        <p className="dp-progress-note">
          Progress stays on this device. Help is welcome and recorded separately from a correct first attempt.
          Coding exercises are solved when your submitted code passes their tests.
        </p>
      </header>
      <nav className="dp-stage-navigation" aria-label="DP learning stages">
        {dynamicProgrammingStages.map((stage) => (
          <a key={stage.id} href={`#dp-stage-${stage.id}`}>
            Stage {stage.id}: {stage.title}
          </a>
        ))}
      </nav>
      <div className="dp-stage-list">
        {dynamicProgrammingStages.map((stage) => (
          <section key={stage.id} id={`dp-stage-${stage.id}`} className="dp-stage">
            <div className="dp-stage-heading">
              <span aria-hidden="true">{stage.id}</span>
              <div>
                <h2>{stage.title}</h2>
                <p>{stage.summary}</p>
              </div>
            </div>
            <ol className="dp-lesson-list">
              {progress
                .filter((item) => item.lesson.stage === stage.id)
                .map(({ lesson: item, index, done, summary }) => {
                  return (
                    <li key={item.id}>
                      <RouteLink
                        to={lessonPath(item.id)}
                        onNavigate={onNavigate}
                        className="dp-lesson-link"
                        aria-current={next?.id === item.id ? "step" : undefined}
                      >
                        <span
                          className="dp-lesson-marker"
                          data-complete={done}
                          aria-label={done ? "Complete" : "Open"}
                        >
                          {done ? <Check size={17} aria-hidden="true" /> : index + 1}
                        </span>
                        <span>
                          <strong>{item.title}</strong>
                          <span>{item.summary}</span>
                          <small>
                            {summary.completed}/{summary.total} challenges passed
                            {summary.assisted ? ` · ${summary.assisted} with help` : ""}
                          </small>
                        </span>
                        <ChevronRight size={18} aria-hidden="true" />
                      </RouteLink>
                    </li>
                  );
                })}
            </ol>
          </section>
        ))}
      </div>
    </section>
  );
}

export function DPTable({ board }: { board: DPBoard }) {
  const scroller = useRef<HTMLDivElement>(null);
  // Follow a wide table horizontally without moving the page or stealing
  // keyboard focus from the learner's step control.
  useLayoutEffect(() => {
    const region = scroller.current;
    const cell = region?.querySelector<HTMLTableCellElement>(".dp-cell-active");
    if (!region || !cell || region.scrollWidth <= region.clientWidth) return;
    const header = cell.parentElement?.querySelector("th")?.offsetWidth ?? 0;
    const left = cell.offsetLeft - header;
    const right = cell.offsetLeft + cell.offsetWidth;
    if (left < region.scrollLeft) region.scrollLeft = Math.max(0, left);
    else if (right > region.scrollLeft + region.clientWidth) region.scrollLeft = right - region.clientWidth;
  }, [board]);
  const contains = (cells: [number, number][] | undefined, row: number, column: number) =>
    cells?.some(([r, c]) => r === row && c === column);
  return (
    <div className="dp-board-frame">
      <div
        ref={scroller}
        className="dp-board-scroll"
        tabIndex={0}
        role="region"
        aria-label={`${board.caption}; scroll horizontally if needed`}
      >
        <table className="dp-table">
          <caption>
            <span>{board.caption}</span>
          </caption>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">Row</span>
              </th>
              {board.columnLabels.map((label, column) => (
                <th scope="col" key={column}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {board.cells.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <th scope="row">{board.rowLabels[rowIndex]}</th>
                {row.map((value, columnIndex) => {
                  const active = contains(board.activeCells, rowIndex, columnIndex);
                  const dependency = contains(board.dependencyCells, rowIndex, columnIndex);
                  return (
                    <td
                      key={columnIndex}
                      className={active ? "dp-cell-active" : dependency ? "dp-cell-dependency" : ""}
                    >
                      <span className="dp-cell-value">{value === null ? "?" : value}</span>
                      {active ? <small>Current</small> : dependency ? <small>Dependency</small> : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="dp-board-key">
        “Current” marks the calculation. “Dependency” marks an earlier answer it uses. ? means not filled yet.
      </p>
    </div>
  );
}

function DPWorkshop({ lesson, onNavigate }: { lesson: DPLesson; onNavigate: Navigate }) {
  const [saved, setSaved] = useState<SavedDPWorkshop>(() => readDPWorkshop(lesson));
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [language, setLanguage] = useState<"javascript" | "python">("javascript");
  const challengeHeading = useRef<HTMLHeadingElement>(null);
  const previousChallenge = useRef(saved.workshop.currentChallenge);
  const { workshop, traceIndex, drafts } = saved;
  const current = lesson.challenges[workshop.currentChallenge];
  const evidence = workshop.evidence[current.id];
  const answers = drafts[current.id] ?? evidence.answer;
  // Validation can fail before the scorer records an attempt. In that case
  // the checked draft, rather than the previous scored answer, owns the message.
  const [checkedDraft, setCheckedDraft] = useState<{ challenge: string; answers: Record<string, string> }>();
  const showFeedback = evidence.feedback && (checkedDraft?.challenge === current.id
    ? answers === checkedDraft.answers
    : Object.keys(answers).every(key => answers[key] === evidence.answer[key]));
  const summary = dpWorkshopSummary(lesson, workshop);
  const complete = dpWorkshopComplete(lesson, workshop);
  const trace = lesson.trace[traceIndex];
  const lessonIndex = dynamicProgrammingLessons.indexOf(lesson);
  const nextLesson = dynamicProgrammingLessons[lessonIndex + 1];
  const prerequisites = lesson.prerequisites
    .map((id) => dynamicProgrammingLessons.find((item) => item.id === id))
    .filter((item): item is DPLesson => Boolean(item));
  const practice = lesson.practiceProblemIds
    .map((id) => codingProblems.find((problem) => problem.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const sources = lesson.sourceIds
    .map((id) => dynamicProgrammingSources.find((source) => source.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  useEffect(() => {
    setStorageAvailable(saveDPWorkshop(lesson, saved));
  }, [lesson, saved]);
  useEffect(() => {
    if (previousChallenge.current !== workshop.currentChallenge) challengeHeading.current?.focus();
    previousChallenge.current = workshop.currentChallenge;
  }, [workshop.currentChallenge]);
  function setAnswer(key: string, value: string) {
    setSaved((previous) => ({
      ...previous,
      drafts: {
        ...previous.drafts,
        [current.id]: {
          ...(previous.drafts[current.id] ?? previous.workshop.evidence[current.id].answer),
          [key]: value,
        },
      },
    }));
  }
  function checkAnswer(event: FormEvent) {
    event.preventDefault();
    setCheckedDraft({ challenge: current.id, answers });
    setSaved((previous) => ({
      ...previous,
      workshop: submitDPChallenge(
        lesson,
        previous.workshop,
        previous.drafts[current.id] ?? previous.workshop.evidence[current.id].answer,
      ),
    }));
  }
  const allFilled =
    current.kind === "choice"
      ? Boolean(answers.choice)
      : current.fields.every((field) => Boolean(answers[field.id]?.trim()));

  return (
    <article className="dp-course dp-workshop" aria-label={`${lesson.title} workshop`}>
      <RouteLink to={coursePath} onNavigate={onNavigate} className="dp-back">
        <ArrowLeft size={17} aria-hidden="true" /> Dynamic programming path
      </RouteLink>
      <header className="dp-workshop-header">
        <h1>{lesson.title}</h1>
        <p className="dp-stage-label">
          Stage {lesson.stage} of {dynamicProgrammingStages.length} · Workshop {lessonIndex + 1} of{" "}
          {dynamicProgrammingLessons.length}
        </p>
        <p>{lesson.summary}</p>
        <LessonPosition
          steps={dynamicProgrammingLessons.map((item) => item.title)}
          current={lessonIndex}
          label="DP course position"
          compact
        />
        <ul className="dp-objectives">
          {lesson.objectives.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ul>
      </header>
      {prerequisites.length > 0 && (
        <section className="dp-prerequisites" aria-label="Workshop prerequisites">
          <h2>Before this workshop</h2>
          <p>These earlier ideas make the new state easier to follow.</p>
          <div>
            {prerequisites.map((item) => (
              <RouteLink key={item.id} to={lessonPath(item.id)} onNavigate={onNavigate}>
                {item.title}
                <ChevronRight size={15} aria-hidden="true" />
              </RouteLink>
            ))}
          </div>
        </section>
      )}
      <nav className="dp-workshop-navigation" aria-label="Workshop sections">
        <a href="#dp-explain">Explain</a>
        <a href="#dp-reasoning">Reasoning</a>
        <a href="#dp-challenges">Challenges</a>
        <a href="#dp-code">Code</a>
      </nav>
      <section id="dp-explain" className="dp-trace" aria-label="Worked DP trace">
        <div className="dp-section-heading">
          <div>
            <h2>Follow the table</h2>
            <p>Move through the example at your own pace.</p>
          </div>
          <span>
            Step {traceIndex + 1} of {lesson.trace.length}
          </span>
        </div>
        <h3>{trace.title}</h3>
        <p className="dp-trace-explanation" aria-live="polite">
          {trace.explanation}
        </p>
        <DPTable board={trace.board} />
        <div className="dp-trace-controls">
          <Button
            variant="secondary"
            disabled={traceIndex === 0}
            onClick={() =>
              setSaved((previous) => ({ ...previous, traceIndex: Math.max(0, previous.traceIndex - 1) }))
            }
          >
            <ChevronLeft size={18} aria-hidden="true" /> Previous step
          </Button>
          <Button
            variant="secondary"
            disabled={traceIndex === lesson.trace.length - 1}
            onClick={() =>
              setSaved((previous) => ({
                ...previous,
                traceIndex: Math.min(lesson.trace.length - 1, previous.traceIndex + 1),
              }))
            }
          >
            Next step <ChevronRight size={18} aria-hidden="true" />
          </Button>
        </div>
      </section>
      <IntuitionLesson lessonId={lesson.id} />
      <section id="dp-reasoning" className="dp-reasoning" aria-label="How this DP works">
        <h2>Build the reasoning</h2>
        <p>{lesson.recognition}</p>
        <dl>
          <div>
            <dt>State</dt>
            <dd>{lesson.stateMeaning}</dd>
          </div>
          <div>
            <dt>Base cases</dt>
            <dd>{lesson.baseCases}</dd>
          </div>
          <div>
            <dt>Recurrence</dt>
            <dd>{lesson.recurrence}</dd>
          </div>
          <div>
            <dt>Evaluation order</dt>
            <dd>{lesson.evaluationOrder}</dd>
          </div>
        </dl>
        <h3>Why it works</h3>
        <p>{lesson.why}</p>
        <p className="dp-invariant">
          <strong>Keep this true:</strong> {lesson.invariant}
        </p>
      </section>

      <section id="dp-challenges" className="dp-challenges" aria-label="Incremental DP challenges">
        <div className="dp-section-heading">
          <div>
            <h2>Your turn</h2>
            <p>
              {summary.completed} of {summary.total} challenges passed
            </p>
          </div>
        </div>
        <div className="dp-challenge-levels" role="group" aria-label="Challenge levels">
          {lesson.challenges.map((challenge, index) => {
            const unlocked =
              index === 0 ||
              lesson.challenges.slice(0, index).every((item) => workshop.evidence[item.id].passed);
            return (
              <button
                key={challenge.id}
                aria-pressed={index === workshop.currentChallenge}
                disabled={!unlocked}
                onClick={() =>
                  setSaved((previous) => ({
                    ...previous,
                    workshop: selectDPChallenge(lesson, previous.workshop, index),
                  }))
                }
              >
                {index + 1}. {levelNames[challenge.level]}
                {workshop.evidence[challenge.id].passed && <Check size={15} aria-label="Passed" />}
              </button>
            );
          })}
        </div>
        <form aria-label={current.title} onSubmit={checkAnswer}>
          <h3 ref={challengeHeading} tabIndex={-1}>
            {current.title}
          </h3>
          <p className="dp-stage-label">
            Challenge {workshop.currentChallenge + 1} · {levelNames[current.level]}
          </p>
          <p className="dp-challenge-prompt">{current.prompt}</p>
          {current.context.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
          {current.board && <DPTable board={current.board} />}
          {current.kind === "choice" ? (
            <AnswerGroup
              label="Choose your answer"
              options={current.options.map((option) => ({ value: option.id, label: option.label }))}
              value={answers.choice ?? ""}
              disabled={evidence.passed}
              onChange={(value) => setAnswer("choice", value)}
            />
          ) : (
            <div className="dp-answer-fields">
              {current.fields.map((field) => (
                <label key={field.id}>
                  <span>{field.label}</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={answers[field.id] ?? ""}
                    disabled={evidence.passed}
                    onChange={(event) => setAnswer(field.id, event.target.value)}
                  />
                </label>
              ))}
            </div>
          )}
          <div className="dp-check-controls">
            <Button type="submit" disabled={evidence.passed || !allFilled}>
              {evidence.passed ? "Challenge passed" : "Check answer"}
            </Button>
            <span>
              {evidence.attempts} {evidence.attempts === 1 ? "attempt" : "attempts"}
            </span>
          </div>
          {showFeedback && (
            <p
              role="status"
              className="bb-course-feedback"
              data-result={evidence.passed ? "correct" : "incorrect"}
            >
              {evidence.feedback}
            </p>
          )}
        </form>
        <div className="dp-help">
          <p>
            {evidence.passed
              ? "Compare your reasoning with the worked answer."
              : "Try your reasoning first. Hints and the explanation keep the challenge open until you submit a correct answer."}
          </p>
          {!evidence.passed && (
            <div>
              <Button
                variant="secondary"
                disabled={evidence.passed || evidence.hintsUsed >= current.hints.length}
                onClick={() =>
                  setSaved((previous) => ({ ...previous, workshop: useDPHint(lesson, previous.workshop) }))
                }
              >
                {evidence.hintsUsed >= current.hints.length
                  ? "All hints shown"
                  : `Show hint ${evidence.hintsUsed + 1}`}
              </Button>
              <Button
                variant="secondary"
                disabled={evidence.passed || evidence.revealed}
                onClick={() =>
                  setSaved((previous) => ({
                    ...previous,
                    workshop: revealDPSolution(lesson, previous.workshop),
                  }))
                }
              >
                {evidence.revealed ? "Explanation shown" : "Show explanation"}
              </Button>
            </div>
          )}
          {evidence.hintsUsed > 0 && (
            <ol aria-label="Challenge hints">
              {current.hints.slice(0, evidence.hintsUsed).map((hint, index) => (
                <li key={index}>{hint}</li>
              ))}
            </ol>
          )}
          {(evidence.revealed || evidence.passed) && (
            <section aria-label="Challenge explanation">
              <h4>Work through the answer</h4>
              {current.solution.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </section>
          )}
        </div>
        <p className="dp-evidence">
          {evidence.passed
            ? evidence.hintsUsed || evidence.revealed
              ? "Passed with help. Revisit the reasoning, then try a fresh case."
              : evidence.firstAttemptCorrect
                ? "Correct on your first attempt, without help."
                : "Passed after another attempt, without help."
            : evidence.hintsUsed || evidence.revealed
              ? "Help used for this challenge. Keep going and submit your answer when ready."
              : "Not passed yet. Choose an answer and check your reasoning."}
        </p>
        {workshop.currentChallenge < lesson.challenges.length - 1 && (
          <Button
            disabled={!evidence.passed}
            onClick={() =>
              setSaved((previous) => ({
                ...previous,
                workshop: advanceDPChallenge(lesson, previous.workshop),
              }))
            }
          >
            Next challenge
            <ArrowRight size={17} aria-hidden="true" />
          </Button>
        )}
        {complete && (
          <div className="dp-workshop-completion" role="status">
            <h3>Workshop complete</h3>
            <p>
              {summary.firstAttemptCorrect} of {summary.total} correct on the first attempt without help
              {summary.assisted ? `; ${summary.assisted} passed with help` : ""}. This records this workshop
              only.
            </p>
            {nextLesson ? (
              <ActionLink href={lessonPath(nextLesson.id)} onNavigate={onNavigate}>
                Next workshop: {nextLesson.title}
                <ArrowRight size={17} aria-hidden="true" />
              </ActionLink>
            ) : (
              <ActionLink href={coursePath} onNavigate={onNavigate} variant="secondary">
                Review your DP path
              </ActionLink>
            )}
          </div>
        )}
      </section>
      <section id="dp-code" className="dp-code" aria-label="DP implementation">
        <div className="dp-section-heading">
          <div>
            <h2>Connect the table to code</h2>
            <p>Compare each update with the recurrence above.</p>
          </div>
          <div className="dp-code-languages" role="group" aria-label="Implementation language">
            <button aria-pressed={language === "javascript"} onClick={() => setLanguage("javascript")}>
              JavaScript
            </button>
            <button aria-pressed={language === "python"} onClick={() => setLanguage("python")}>
              Python
            </button>
          </div>
        </div>
        <pre
          tabIndex={0}
          aria-label={`${language === "javascript" ? "JavaScript" : "Python"} implementation`}
        >
          <code>{lesson[language]}</code>
        </pre>
        <dl className="dp-complexity">
          <div>
            <dt>Time</dt>
            <dd>{lesson.complexity.time}</dd>
          </div>
          <div>
            <dt>Space</dt>
            <dd>{lesson.complexity.space}</dd>
          </div>
        </dl>
        <h3>Common traps</h3>
        <ul>
          {lesson.pitfalls.map((pitfall) => (
            <li key={pitfall}>{pitfall}</li>
          ))}
        </ul>
      </section>
      {practice.length > 0 && (
        <section className="dp-practice" aria-label="Code this DP technique">
          <h2>Take it to the editor</h2>
          <p>
            Adapt the state and return the exercise’s requested result. Workshop challenges and code
            submissions track different progress.
          </p>
          <div>
            {practice.map((problem) => (
              <ActionLink
                key={problem.id}
                href={`/practice/${problem.id}`}
                onNavigate={onNavigate}
                variant="secondary"
              >
                {problem.title}
                <ArrowRight size={16} aria-hidden="true" />
              </ActionLink>
            ))}
          </div>
        </section>
      )}
      <section className="dp-sources" aria-label="DP teaching sources">
        <h2>Explore the references</h2>
        <ul>
          {sources.map((source) => (
            <li key={source.id}>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.title}
              </a>
              <p>{source.section}</p>
            </li>
          ))}
        </ul>
      </section>
      <p className="dp-storage-status" role="status" data-error={!storageAvailable}>
        {storageAvailable
          ? "Workshop answers and your table position are saved on this device."
          : "Device storage is unavailable. Keep this page open to retain your progress."}
      </p>
    </article>
  );
}
