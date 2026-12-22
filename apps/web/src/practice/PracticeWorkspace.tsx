import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, Check, Play, RotateCcw, X } from "lucide-react";
import { codingProblems, codingVideoForProblem, findCodingProblem, runCodingProblem, type CodingLanguage, type CodingProblem, type CodingRunResult } from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse, dpLearningPathForProblem, getProblemTechniqueIds, getTechniqueLesson, techniqueLearningPlan } from "@brainbuilder/courseware";
import { initialLibrary, ProblemLibrary } from "./ProblemLibrary";
import { CodeEditor } from "./CodeEditor";
import { VideoWalkthrough } from "./VideoWalkthrough";
import { isSuccessfulSubmission, readDraft, readPracticeProgress, saveDraft, savePracticeProgress, type PracticeProgress } from "./storage";
import "./practice.css";

const course = buildAlgorithmsDataStructuresCourse();
const materialTabs = ["problem", "learn", "hints", "solution"] as const;
type Navigate = (path: string) => void;
const format = (value: unknown) => JSON.stringify(value) ?? "undefined";

export function PracticeWorkspace({ problemId, onNavigate }: { problemId?: string; onNavigate: Navigate }) {
  const [library, setLibrary] = useState(initialLibrary);
  const [progress, setProgress] = useState(readPracticeProgress);
  const progressRef = useRef(progress);
  function updateProgress(change: (current: PracticeProgress) => PracticeProgress) {
    const next = change(progressRef.current);
    progressRef.current = next; setProgress(next); savePracticeProgress(next);
  }
  function bookmark(id: string) { updateProgress((current) => ({ ...current, bookmarks: current.bookmarks.includes(id) ? current.bookmarks.filter((saved) => saved !== id) : [...current.bookmarks, id] })); }
  const problem = problemId ? findCodingProblem(problemId) : undefined;
  if (problemId && !problem) return <section className="practice-empty"><h1>Exercise unavailable</h1><p>This exercise is not in the current library.</p><button className="practice-secondary" onClick={() => onNavigate("/practice")}>Browse coding practice</button></section>;
  if (problem) return <Challenge key={problem.id} problem={problem} onNavigate={onNavigate}
    bookmarked={progress.bookmarks.includes(problem.id)} onBookmark={() => bookmark(problem.id)} solved={Boolean(progress.solved[problem.id])}
    onSolved={() => updateProgress((current) => ({ ...current, lastProblemId: problem.id, solved: { ...current.solved, [problem.id]: new Date().toISOString() } }))} />;
  return (
    <ProblemLibrary
      courseId={course.id}
      progress={progress}
      state={library}
      onChange={setLibrary}
      onNavigate={onNavigate}
      onBookmark={bookmark}
    />
  );
}

function Challenge({ problem, onNavigate, bookmarked, onBookmark, solved, onSolved }: {
  problem: CodingProblem; onNavigate: Navigate; bookmarked: boolean; onBookmark: () => void; solved: boolean; onSolved: () => void;
}) {
  const [mobilePane, setMobilePane] = useState<"material" | "code">("material");
  const [language, setLanguage] = useState<CodingLanguage>("javascript");
  const [code, setCode] = useState(() => readDraft(problem.id, "javascript", problem.starterCode.javascript));
  const [tab, setTab] = useState<typeof materialTabs[number]>("problem");
  const [hints, setHints] = useState(0);
  const [solutionShown, setSolutionShown] = useState(false);
  const [result, setResult] = useState<CodingRunResult>();
  const [runMode, setRunMode] = useState<"sample" | "submit">();
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);
  const [persisted, setPersisted] = useState(true);
  const [resetPending, setResetPending] = useState(false);
  const request = useRef<AbortController | null>(null);
  const revision = useRef(0);
  const codeRef = useRef(code);
  codeRef.current = code;
  useEffect(() => () => request.current?.abort(), []);
  function invalidate() {
    revision.current += 1;
    request.current?.abort(); request.current = null;
    setRunning(false); setResult(undefined); setRunMode(undefined); setError("");
  }
  function changeCode(source: string) {
    if (source === codeRef.current) return;
    invalidate(); setCode(source); setPersisted(saveDraft(problem.id, language, source)); setResetPending(false);
  }
  function changeLanguage(next: CodingLanguage) {
    if (next === language) return;
    saveDraft(problem.id, language, code);
    invalidate(); setLanguage(next); setCode(readDraft(problem.id, next, problem.starterCode[next])); setResetPending(false);
  }
  async function run(mode: "sample" | "submit") {
    if (request.current) return;
    const controller = new AbortController(); request.current = controller;
    const version = revision.current;
    setRunning(true); setError(""); setResult(undefined); setRunMode(mode);
    const timeout = setTimeout(() => controller.abort("timeout"), 65_000);
    try {
      const outcome = await runCodingProblem(import.meta.env.VITE_API_URL, { problemId: problem.id, language, code: codeRef.current, mode }, { signal: controller.signal });
      if (controller.signal.aborted || revision.current !== version) return;
      setResult(outcome);
      if (isSuccessfulSubmission(mode, outcome) && outcome.total === problem.testCount) onSolved();
    } catch (failure) {
      if (revision.current !== version) return;
      if (controller.signal.aborted) setError(controller.signal.reason === "timeout" ? "The runner took too long to respond. Your code is saved; try again." : "Run cancelled. Edit your solution or run again.");
      else setError(failure instanceof TypeError ? "Could not reach the execution service. Check your connection and try again." : failure instanceof Error ? failure.message : "The run failed. Try again.");
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) { request.current = null; setRunning(false); }
    }
  }
  const learningPlan = useMemo(() => techniqueLearningPlan(problem.id), [problem.id]);
  const dpPlan = useMemo(() => dpLearningPathForProblem(problem.id), [problem.id]);
  const primaryTechniqueIds = useMemo(() => getProblemTechniqueIds(problem.id), [problem.id]);
  const index = codingProblems.findIndex((item) => item.id === problem.id);
  const next = codingProblems[index + 1];
  const video = codingVideoForProblem(problem.id, language) ?? codingVideoForProblem(problem.id);
  return <section className="practice-challenge" aria-label={`${problem.title} exercise`}>
    <header className="practice-challenge-header">
      <button className="practice-back" onClick={() => onNavigate("/practice")}><ArrowLeft size={17} aria-hidden="true" /> All exercises</button>
      <div className="practice-challenge-title"><h1>{problem.title}</h1><span className={`practice-difficulty difficulty-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>{solved && <span className="practice-completed"><Check size={16} aria-hidden="true" /> Solved</span>}<button className="practice-icon-button" onClick={onBookmark} aria-label={`${bookmarked ? "Unsave" : "Save"} exercise`} aria-pressed={bookmarked}><Bookmark size={19} fill={bookmarked ? "currentColor" : "none"} aria-hidden="true" /></button></div>
      <p>{problem.category} · {problem.testCount} tests · JavaScript & Python</p>
    </header>
    <div className="practice-mobile-panes" role="group" aria-label="Practice panels">
      <button aria-pressed={mobilePane === "material"} onClick={() => setMobilePane("material")}>Study material</button>
      <button aria-pressed={mobilePane === "code"} onClick={() => setMobilePane("code")}>Code & tests</button>
    </div>
    <div className="practice-workbench" data-mobile-pane={mobilePane}>
      <div className="practice-material">
        <div className="practice-tabs" role="tablist" aria-label="Exercise material">
          {materialTabs.map((item, at) => <button key={item} id={`practice-tab-${item}`} role="tab"
            aria-selected={tab === item} tabIndex={tab === item ? 0 : -1} aria-controls="practice-material-panel"
            onKeyDown={event => {
              const count = materialTabs.length;
              const keys: Record<string, number> = { ArrowRight: (at + 1) % count, ArrowLeft: (at + count - 1) % count, Home: 0, End: count - 1 };
              if (!Object.hasOwn(keys, event.key)) return;
              event.preventDefault();
              const target = materialTabs[keys[event.key]];
              setTab(target);
              document.getElementById(`practice-tab-${target}`)?.focus();
            }}
            onClick={() => setTab(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}
        </div>
        <div id="practice-material-panel" role="tabpanel" aria-labelledby={`practice-tab-${tab}`} className="practice-material-content" tabIndex={0}>
          {tab === "problem" && <><h2>Your task</h2><p className="practice-prompt">{problem.prompt}</p><h3>Examples</h3>{problem.examples.map((example, number) => <div className="practice-example" key={number}><strong>Example {number + 1}</strong><pre><code>Input: {format(example.input)}{"\n"}Output: {format(example.output)}</code></pre><p>{example.explanation}</p></div>)}<h3>Constraints</h3><ul>{problem.constraints.map((constraint) => <li key={constraint}>{constraint}</li>)}</ul><p className="practice-signature">Implement <code>{problem.functionName}</code>. Return a JSON-compatible value; do not print your answer.</p></>}
          {tab === "learn" && <><h2>Learn the techniques</h2><p>Start with the foundations or jump to the technique for this exercise.</p><h3>What you’ll practice</h3><ul>{problem.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul>
            {dpPlan.length > 0 && <section className="practice-dp-plan" aria-label="Dynamic programming learning sequence"><h3>Build this with dynamic programming</h3><p>Walk through states and tables, then pass three increasingly challenging decisions in each workshop before applying the ideas here.</p><ol className="practice-technique-plan">{dpPlan.map(lesson => <li key={lesson.id}><button className="practice-lesson-link" onClick={() => onNavigate(`/courses/dynamic-programming/lessons/${lesson.id}`)}><span><small>Stage {lesson.stage} · 3 challenges</small><strong>{lesson.title}</strong><span>{lesson.summary}</span></span><ArrowRight size={17} aria-hidden="true" /></button></li>)}</ol><button className="practice-secondary" onClick={() => onNavigate("/courses/dynamic-programming")}>Explore the full DP path</button></section>}
            {primaryTechniqueIds.map(id => { const technique = getTechniqueLesson(id); return technique ? <article className="practice-technique-recognition" key={id}><h3>{technique.title}</h3><p>{technique.recognition}</p></article> : null; })}
            <h3>Your learning sequence</h3><ol className="practice-technique-plan">{learningPlan.map((lesson) => <li key={lesson.id}><button className="practice-lesson-link" onClick={() => onNavigate(`/courses/${course.id}/lessons/${lesson.id}`)}><span><small>{primaryTechniqueIds.includes(lesson.id) ? "Technique for this exercise" : "Foundation"} · {lesson.estimatedMinutes} min</small><strong>{lesson.title}</strong><span>{lesson.summary}</span></span><ArrowRight size={17} aria-hidden="true" /></button></li>)}</ol>
            <p className="practice-learning-status">Lesson checks track understanding. This exercise is solved after your submitted code passes every test.</p><button className="practice-secondary" onClick={() => onNavigate(`/courses/${course.id}`)}>Browse all techniques</button></>}
          {tab === "hints" && <><h2>Hints</h2><p>Reveal one hint at a time. Try the idea in your editor before opening the next.</p><ol className="practice-walkthrough">{problem.hints.slice(0, hints).map((hint) => <li key={hint}>{hint}</li>)}</ol><button className="practice-secondary" disabled={hints === problem.hints.length} onClick={() => setHints((count) => count + 1)}>{hints === problem.hints.length ? "All hints revealed" : `Reveal hint ${hints + 1} of ${problem.hints.length}`}</button></>}
          {tab === "solution" && <><h2>The worked solution</h2><p>Compare the approach after making an attempt. Revealing a solution does not mark the exercise solved.</p>{!solutionShown ? <button className="practice-secondary" onClick={() => setSolutionShown(true)}>Reveal worked solution</button> : <>
            {video && <VideoWalkthrough key={video.src} video={video} active={mobilePane === "material"} playbackKey={`${problem.id}:${language}:${mobilePane}`} />}
            <CodeEditor key={`solution-${language}`} language={language} value={problem.solutions[language]} label={`${language} worked solution`} onChange={() => {}} readOnly /><h3>Why it works</h3><p>{problem.explanation}</p><ol className="practice-walkthrough">{problem.walkthrough.map((step) => <li key={step}>{step}</li>)}</ol><dl className="practice-complexity"><dt>Time</dt><dd>{problem.complexity.time}</dd><dt>Space</dt><dd>{problem.complexity.space}</dd></dl></>}</>}
        </div>
      </div>
      <div className="practice-editor-panel">
        <div className="practice-editor-header"><label><span>Language</span><select aria-label="Code language" value={language} onChange={(event) => changeLanguage(event.target.value as CodingLanguage)}><option value="javascript">JavaScript</option><option value="python">Python</option></select></label><span role="status">{persisted ? "Draft saved on this device" : "Storage unavailable · keep a copy"}</span></div>
        <CodeEditor key={language} language={language} value={code} label={`Code editor for ${problem.title}`} onChange={changeCode} onRun={() => { void run("sample"); }} onSubmit={() => { void run("submit"); }} />
        <div className="practice-editor-footer">
          <button className="practice-reset" onClick={() => setResetPending(true)}><RotateCcw size={16} aria-hidden="true" /> Reset</button>
          <div>{running ? <button className="practice-secondary" onClick={() => request.current?.abort()}><X size={16} aria-hidden="true" /> Cancel run</button> : <button className="practice-secondary" onClick={() => { void run("sample"); }}><Play size={16} aria-hidden="true" /> Run examples</button>}<button className="practice-primary" disabled={running} onClick={() => { void run("submit"); }}>{running ? "Running…" : "Submit solution"}</button></div>
        </div>
        {resetPending && <div className="practice-confirm" role="group" aria-label="Confirm reset"><p>Replace this {language === "python" ? "Python" : "JavaScript"} draft with the starter code?</p><button className="practice-secondary" onClick={() => setResetPending(false)}>Keep draft</button><button className="practice-secondary" onClick={() => { invalidate(); setCode(problem.starterCode[language]); setPersisted(saveDraft(problem.id, language, problem.starterCode[language])); setResetPending(false); }}>Reset draft</button></div>}
        <p className="practice-editor-help">Ctrl / ⌘ Enter runs examples. Ctrl / ⌘ Shift Enter submits all tests. Escape then Tab leaves the editor.</p>
        <div className="practice-test-panel" aria-live="polite" aria-busy={running}>
          <h2>Test results</h2>
          {running && <p className="practice-running" role="status">Starting an isolated {language === "python" ? "Python" : "JavaScript"} run. {runMode === "submit" ? "Checking examples and private edge cases…" : "Checking the example cases…"}</p>}
          {error && <p className="practice-error" role="alert">{error}</p>}
          {!result && !running && !error && <><p>Run examples while you build. Submit your solution to check all {problem.testCount} tests, including {problem.hiddenTestCount} private edge cases.</p><div className="practice-sample-labels">{problem.tests.map((test) => <span key={test.id}>{test.label}</span>)}</div></>}
          {result && <><p className={result.status === "passed" ? "practice-pass" : "practice-error"}><strong>{result.passed}/{result.total} tests passed</strong> · {Math.round(result.durationMs)} ms{runMode === "sample" && " · examples only"}</p>{result.error && <p className="practice-error">{result.error}</p>}
            {result.results.map((test) => <details className={`practice-test-case ${test.passed ? "is-passed" : "is-failed"}`} key={test.id}><summary><span>{test.label}{test.hidden ? " · private" : ""}</span><strong>{test.passed ? "Passed" : "Failed"}</strong></summary>{test.hidden ? <p>Private inputs and answers are kept on the server. Check the constraints and edge cases in the learning guide.</p> : <><pre><code>Expected: {format(test.expected)}{"\n"}Returned: {format(test.actual)}</code></pre>{test.error && <p className="practice-error">{test.error}</p>}</>}</details>)}
            {result.stdout && <details className="practice-console"><summary>Console output</summary><pre>{result.stdout}</pre></details>}
            {runMode === "submit" && isSuccessfulSubmission("submit", result) && result.total === problem.testCount && <div className="practice-success"><Check size={20} aria-hidden="true" /><p>Solution accepted. You passed every test.</p>{next && <button className="practice-secondary" onClick={() => onNavigate(`/practice/${next.id}`)}>Next exercise<ArrowRight size={16} aria-hidden="true" /></button>}</div>}
          </>}
        </div>
      </div>
    </div>
  </section>;
}
