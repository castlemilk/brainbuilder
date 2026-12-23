import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import {
  advanceDPChallenge,
  dpWorkshopComplete,
  dpWorkshopSummary,
  dynamicProgrammingSources,
  dynamicProgrammingStages,
  plainDPLessons as lessons,
  plainStages,
  plainWorkshops,
  revealDPSolution,
  selectDPChallenge,
  submitDPChallenge,
  useDPHint,
  type CodeTraceBlock,
  type DPBoard,
  type DPLesson,
} from "@brainbuilder/courseware";
import { codingProblems } from "@brainbuilder/learning-model";
import { RouteLink } from "../components/RouteLink";
import { ActionLink, AnswerGroup, Button } from "../design/components";
import { Rich } from "../design/course";
import { ArrowLeft, ArrowRight, Check, Code2, X } from "../design/icons/glyphs";
import { PartImage, StepTube } from "../design/workshop/Machines";
import { IntuitionLesson } from "../intuition/IntuitionWorkshop";
import type { Navigate } from "../lib/navigation";
import { CodeListing } from "../paths/CodeListing";
import { readDPWorkshop, saveDPWorkshop, type SavedDPWorkshop } from "./dp-storage";
import "../courses/courses.css";
import "../paths/course-map.css";
import "../paths/course-adoption.css";
import "./dp.css";

const coursePath = "/courses/dynamic-programming";
const lessonPath = (id: string) => `${coursePath}/lessons/${id}`;
const levelNames = { guided: "Decide", apply: "Work it out", transfer: "New case" };

export function DynamicProgrammingCourse({ lessonId, onNavigate }: { lessonId?: string; onNavigate: Navigate }) {
  const lesson = lessons.find((item) => item.id === lessonId);
  if (lessonId && !lesson)
    return <main id="main-content" className="ck-lesson"><div className="ck-title"><div><h1>That workshop isn’t here</h1><p>It may have moved. The others are all on one page.</p></div></div><div className="ck-on"><ActionLink href={coursePath} onNavigate={onNavigate}>See all the workshops</ActionLink></div></main>;
  return lesson ? <DPWorkshop key={lesson.id} lesson={lesson} onNavigate={onNavigate} /> : <DPOutline onNavigate={onNavigate} />;
}

// Only the outline needs every workshop's evidence. Read it when returning
// from a lesson, never while typing an answer or stepping through a trace.
function DPOutline({ onNavigate }: { onNavigate: Navigate }) {
  const [progress] = useState(() =>
    lessons.map((lesson, index) => {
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
  const count = lessons.length;
  useEffect(() => { document.title = "Dynamic programming — Brainbuilder"; }, []);
  return <section className="ck-course" aria-label="Dynamic programming course">
    <header className="ck-hero"><div><h1>Dynamic programming</h1><p>Answer the small questions once, write them down, and let the big one fall out. Sixteen workshops, each with a table to watch and three things to try.</p>
      {next ? <ActionLink href={lessonPath(next.id)} onNavigate={onNavigate}>{completed.length ? "Carry on" : "Start"}: {next.title}<ArrowRight size={20} aria-hidden="true" /></ActionLink> : <ActionLink href="/practice" onNavigate={onNavigate}>All done. Try some problems<ArrowRight size={20} aria-hidden="true" /></ActionLink>}
      <p className="ck-hero-next" role="progressbar" aria-label="Dynamic programming workshop progress" aria-valuemin={0} aria-valuemax={count} aria-valuenow={completed.length}>{completed.length} of {count} workshops complete</p>
    </div><PartImage part="table" size={340} /></header>
    <section className="cm-chapters" aria-labelledby="dp-way"><h2 id="dp-way">The way through</h2>
      {dynamicProgrammingStages.map((stage) => { const items = progress.filter((item) => item.lesson.stage === stage.id), done = items.filter((item) => item.done).length, here = items.some((item) => item.lesson === next);
        return <details key={stage.id} id={`dp-stage-${stage.id}`} className="cm-chapter" open={here || !next} data-state={done === items.length ? "done" : here ? "here" : undefined}>
          <summary><b className="dp-stage" aria-hidden="true">{stage.id}</b><span className="cm-words"><strong>{plainStages[stage.id].title}</strong><span>{plainStages[stage.id].promise}</span></span>
            <span className="cm-count"><span className="cm-marbles" aria-hidden="true">{items.map((item) => <i key={item.lesson.id} data-done={item.done || undefined} data-next={item.lesson === next || undefined} />)}</span><small>{done ? `${done} of ${items.length} done` : `${items.length} workshops`}</small></span></summary>
          <ol>{items.map(({ lesson, done: finished, summary }) => <li key={lesson.id} data-done={finished || undefined} data-next={lesson === next || undefined}><RouteLink to={lessonPath(lesson.id)} onNavigate={onNavigate} aria-current={lesson === next ? "step" : undefined}><i aria-hidden="true">{finished && <Check size={16} strokeWidth={4} />}</i><span><strong>{lesson.title}</strong><span>{lesson.summary}</span><small>{finished ? "Done" : summary.completed ? `${summary.completed} of ${summary.total} done` : "3 to try"}{summary.assisted ? `, ${summary.assisted} with help` : ""}</small></span></RouteLink></li>)}</ol>
        </details>; })}
    </section>
    <p className="dp-note">Read them in any order. Inside a workshop, each thing to try opens when you’ve done the one before. Hints are there to be used, and where you’ve got to is kept on this device.</p>
  </section>;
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
  return <div className="dp-board">
    <div ref={scroller} className="dp-board-scroll" tabIndex={0} role="region" aria-label={`${board.caption}; scroll horizontally if needed`}>
      <table className="dp-table"><caption><span>{board.caption}</span></caption>
        <thead><tr><th scope="col"><span className="sr-only">Row</span></th>{board.columnLabels.map((label, column) => <th scope="col" key={column}>{label}</th>)}</tr></thead>
        <tbody>{board.cells.map((row, i) => <tr key={i}><th scope="row">{board.rowLabels[i]}</th>{row.map((value, j) => { const active = contains(board.activeCells, i, j), used = !active && contains(board.dependencyCells, i, j);
          return <td key={j} className={active ? "dp-cell-active" : undefined} data-mark={active ? "now" : used ? "keep" : undefined} data-empty={value === null || undefined}><b key={String(value)}>{value === null ? "?" : value}</b>{active ? <small>Now</small> : used ? <small>Used</small> : null}</td>; })}</tr>)}</tbody>
      </table>
    </div>
  </div>;
}

/** The program as a listing, in the shape the course's code blocks already have. */
const listing = (lesson: DPLesson): CodeTraceBlock[] => (["javascript", "python"] as const).map((language) => ({ id: `${lesson.id}-${language}`, type: "code-trace", title: lesson.title, language, code: lesson[language] }) as unknown as CodeTraceBlock);

function DPWorkshop({ lesson, onNavigate }: { lesson: DPLesson; onNavigate: Navigate }) {
  const [saved, setSaved] = useState<SavedDPWorkshop>(() => readDPWorkshop(lesson));
  const [storageAvailable, setStorageAvailable] = useState(true);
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
  const lessonIndex = lessons.indexOf(lesson);
  const nextLesson = lessons[lessonIndex + 1];
  const prerequisites = lesson.prerequisites
    .map((id) => lessons.find((item) => item.id === id))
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

  const said = plainWorkshops[lesson.id], stage = lessons.filter((item) => item.stage === lesson.stage), last = traceIndex === lesson.trace.length - 1;
  const step = (to: number) => setSaved((previous) => ({ ...previous, traceIndex: Math.max(0, Math.min(lesson.trace.length - 1, to)) }));
  const [blocks] = useState(() => listing(lesson));
  useEffect(() => { document.title = `${lesson.title} — Brainbuilder`; }, [said]);

  return <main id="main-content" className="ck-lesson dp-workshop" tabIndex={-1} aria-label={`${lesson.title} workshop`}>
    <header className="ck-top bb-on-surface">
      <RouteLink closes to={coursePath} onNavigate={onNavigate} className="ck-top-key" aria-label="Back to dynamic programming"><X size={24} aria-hidden="true" /></RouteLink>
      <StepTube steps={stage.length} current={stage.indexOf(lesson)} label={`${plainStages[lesson.stage].title}, workshop`} /><span />
    </header>
    <div className="ck-title"><div><h1>{lesson.title}</h1><p>{lesson.summary}</p></div><PartImage part="table" size={210} /></div>
    {prerequisites.length > 0 && <nav className="dp-before" aria-label="It helps to have done"><span>It helps to have done</span>{prerequisites.map((item) => <RouteLink key={item.id} to={lessonPath(item.id)} onNavigate={onNavigate}>{item.title}</RouteLink>)}</nav>}

    <section className="ck-section" aria-labelledby="dp-watch"><h2 id="dp-watch">Watch it fill in</h2>
      <div className="ck-walk">
        <div className="ck-figure" data-on="bench" data-kind="grid"><DPTable board={trace.board} /></div>
        <div className="ck-walk-words bb-on-surface">
          <div className="ck-walk-head"><h3>Step {traceIndex + 1} of {lesson.trace.length}</h3><StepTube steps={lesson.trace.length} current={traceIndex} /></div>
          <div className="ck-steady">{lesson.trace.map((one, i) => <div key={i} aria-hidden="true" className="ck-steady-gauge"><h4>{one.title}</h4><p>{one.explanation}</p></div>)}<div aria-live="polite"><h4 key={`h${traceIndex}`}>{trace.title}</h4><p key={traceIndex}>{trace.explanation}</p></div></div>
          <div className="ck-keys">
            <Button variant="secondary" disabled={traceIndex === 0} onClick={() => step(traceIndex - 1)} aria-label="Back a step"><ArrowLeft size={20} aria-hidden="true" /></Button>
            {last ? <Button variant="secondary" onClick={() => step(0)}>Watch it again</Button> : <Button onClick={() => step(traceIndex + 1)}>Next step<ArrowRight size={20} aria-hidden="true" /></Button>}
          </div>
        </div>
      </div>
    </section>

    <section className="ck-section" aria-label="How it works"><h2>How it works</h2>
      <dl className="dp-rules ck-read">
        <div><dt>What a box holds</dt><dd><Rich>{said.box}</Rich></dd></div>
        <div><dt>What you know already</dt><dd><Rich>{said.start}</Rich></dd></div>
        <div><dt>How to fill the next</dt><dd><Rich>{said.fill}</Rich></dd></div>
        <div><dt>Which goes first</dt><dd><Rich>{said.order}</Rich></dd></div>
      </dl>
      <div className="ck-say"><h3>Why it works</h3><p><Rich>{said.why}</Rich></p></div>
      <details className="ck-fold ck-read"><summary>The exact version</summary><dl className="dp-exact">
        <div><dt>When it fits</dt><dd>{lesson.recognition}</dd></div>
        <div><dt>State</dt><dd>{lesson.stateMeaning}</dd></div>
        <div><dt>Base cases</dt><dd>{lesson.baseCases}</dd></div>
        <div><dt>Recurrence</dt><dd>{lesson.recurrence}</dd></div>
        <div><dt>Order</dt><dd>{lesson.evaluationOrder}</dd></div>
        <div><dt>Proof</dt><dd>{lesson.why}</dd></div>
        <div><dt>Always true</dt><dd>{lesson.invariant}</dd></div>
      </dl></details>
    </section>

    <IntuitionLesson lessonId={lesson.id} />

    <section className="ck-section" aria-label="Your turn"><h2>Your turn</h2>
      <div className="ck-task dp-task">
        <div className="dp-levels" role="group" aria-label="Challenge levels">{lesson.challenges.map((challenge, index) => { const passed = workshop.evidence[challenge.id].passed;
          return <button key={challenge.id} type="button" aria-pressed={index === workshop.currentChallenge} disabled={index > 0 && !lesson.challenges.slice(0, index).every((item) => workshop.evidence[item.id].passed)} onClick={() => setSaved((previous) => ({ ...previous, workshop: selectDPChallenge(lesson, previous.workshop, index) }))}>{index + 1}. {levelNames[challenge.level]}{passed && <Check size={18} strokeWidth={3} aria-label="Done" />}</button>; })}</div>
        <form aria-label={current.title} onSubmit={checkAnswer}>
          <h3 ref={challengeHeading} tabIndex={-1}>{current.title}</h3>
          <p><Rich>{current.prompt}</Rich></p>
          {current.context.length > 0 && <ul className="dp-given">{current.context.map((fact, index) => <li key={index}><Rich>{fact}</Rich></li>)}</ul>}
          {current.board && <div className="ck-figure" data-on="bench" data-kind="grid"><DPTable board={current.board} /></div>}
          {current.kind === "choice" ? <AnswerGroup label="Your answer" hideLabel options={current.options.map((option) => ({ value: option.id, label: option.label }))} value={answers.choice ?? ""} disabled={evidence.passed} onChange={(value) => setAnswer("choice", value)} />
            : <div className="dp-fields">{current.fields.map((field) => <label key={field.id}><span>{field.label}</span><input type="text" inputMode="numeric" autoComplete="off" value={answers[field.id] ?? ""} disabled={evidence.passed} onChange={(event) => setAnswer(field.id, event.target.value)} /></label>)}</div>}
          {showFeedback && <p role="status" className="dp-said" data-result={evidence.passed ? "correct" : "incorrect"}><Rich>{evidence.feedback}</Rich></p>}
          <div className="ck-keys">
            {!evidence.passed && <Button type="submit" disabled={!allFilled}>Check answer</Button>}
            {!evidence.passed && evidence.hintsUsed < current.hints.length && <button type="button" className="ck-link-key" onClick={() => setSaved((previous) => ({ ...previous, workshop: useDPHint(lesson, previous.workshop) }))}>Show hint {evidence.hintsUsed + 1}</button>}
            {!evidence.passed && !evidence.revealed && <button type="button" className="ck-link-key" onClick={() => setSaved((previous) => ({ ...previous, workshop: revealDPSolution(lesson, previous.workshop) }))}>Show explanation</button>}
            <span className="dp-tries">{evidence.attempts} {evidence.attempts === 1 ? "attempt" : "attempts"}</span>
          </div>
        </form>
        {evidence.hintsUsed > 0 && <ol className="dp-hints" aria-label="Hints">{current.hints.slice(0, evidence.hintsUsed).map((hint, index) => <li key={index}>{hint}</li>)}</ol>}
        {(evidence.revealed || evidence.passed) && <section className="dp-worked" aria-label="Challenge explanation"><h4>How it goes</h4>{current.solution.map((paragraph, index) => <p key={index}><Rich>{paragraph}</Rich></p>)}</section>}
        {(evidence.passed || evidence.hintsUsed > 0 || evidence.revealed) && <p className="dp-tries">{evidence.passed ? evidence.hintsUsed || evidence.revealed ? "Passed with help. Come back in a few days and see if it sticks." : evidence.firstAttemptCorrect ? "Right first time, without help." : "Passed after another attempt, without help." : "It’s still open. Send your answer when you’re ready."}</p>}
        {workshop.currentChallenge < lesson.challenges.length - 1 && <div className="ck-keys"><Button variant={evidence.passed ? "primary" : "secondary"} disabled={!evidence.passed} onClick={() => setSaved((previous) => ({ ...previous, workshop: advanceDPChallenge(lesson, previous.workshop) }))}>Next challenge<ArrowRight size={20} aria-hidden="true" /></Button></div>}
        {complete && <div className="dp-finished" role="status"><h3>Workshop complete</h3><p>{summary.firstAttemptCorrect} of {summary.total} right first time without help{summary.assisted ? `, and ${summary.assisted} with help` : ""}.</p>
          {nextLesson ? <ActionLink href={lessonPath(nextLesson.id)} onNavigate={onNavigate}>Next: {nextLesson.title}<ArrowRight size={20} aria-hidden="true" /></ActionLink> : <ActionLink href={coursePath} onNavigate={onNavigate} variant="secondary">See all the workshops</ActionLink>}</div>}
      </div>
    </section>

    <section className="ck-section" aria-label="In code"><h2>In code</h2>
      <CodeListing blocks={blocks} />
      <div className="ck-say"><h3>Easy to get wrong</h3><ul className="dp-traps">{lesson.pitfalls.map((trap) => <li key={trap}><Rich>{trap}</Rich></li>)}</ul></div>
      <details className="ck-fold ck-read"><summary>What it costs</summary><dl className="dp-exact"><div><dt>Time</dt><dd>{lesson.complexity.time}</dd></div><div><dt>Space</dt><dd>{lesson.complexity.space}</dd></div></dl></details>
    </section>

    {practice.length > 0 && <section className="ck-section" aria-label="Code this DP technique"><h2>Write it yourself</h2><div className="ck-read cl-doors">{practice.map((problem) => <RouteLink key={problem.id} to={`/practice/${problem.id}`} onNavigate={onNavigate}><Code2 size={24} aria-hidden="true" /><strong>{problem.title}</strong><span>In any of six languages, and the drawing moves with your code.</span></RouteLink>)}</div></section>}

    <section className="ck-section" aria-label="Where this comes from"><details className="ck-fold ck-read"><summary>Where this comes from</summary><ul className="dp-sources">{sources.map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a><p>{source.section}</p></li>)}</ul></details>
      {!storageAvailable && <p className="ck-read" role="status">This device won’t keep where you’ve got to, so leave this page open until you’re done.</p>}
    </section>
  </main>;
}
