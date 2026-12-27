import { useRef, useState } from "react";
import { Bookmark, BookOpen, Check, Key, Lightbulb, MonitorPlay, Task } from "../design/icons/glyphs";
import { codingVideoForProblem, findCodingProblem, type CodingProblem } from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import type { Navigate } from "../lib/navigation";
import { Workbench } from "../workbench/Workbench";
import { useWholeProblem } from "../workbench/whole";
import { problemWork } from "../workbench/work";
import { FullCheck } from "./FullCheck";
import { HereCheck } from "../interviews/HereCheck";
import "../interviews/interviews.css";
import { AnswerTab, HintsTab, LearnTab, TaskTab } from "./ProblemTabs";
import { initialLibrary, ProblemLibrary } from "./ProblemLibrary";
import { VideoWalkthrough } from "./VideoWalkthrough";
import { countToday } from "../workshop/store";
import { readPracticeProgress, savePracticeProgress, type PracticeProgress } from "./storage";
import "./practice.css";

const course = buildAlgorithmsDataStructuresCourse();
function usePractice() {
  const [progress, setProgress] = useState(readPracticeProgress), latest = useRef(progress);
  const update = (change: (current: PracticeProgress) => PracticeProgress) => { const next = change(latest.current); latest.current = next; setProgress(next); savePracticeProgress(next); };
  const bookmark = (id: string) => update((current) => ({ ...current, bookmarks: current.bookmarks.includes(id) ? current.bookmarks.filter((saved) => saved !== id) : [...current.bookmarks, id] }));
  return { progress, update, bookmark };
}
export function PracticeWorkspace({ problemId, onNavigate }: { problemId?: string; onNavigate: Navigate }) {
  const [library, setLibrary] = useState(initialLibrary), { progress, update, bookmark } = usePractice();
  const problem = problemId ? findCodingProblem(problemId) : undefined;
  if (problemId && !problem) return <section className="practice-empty"><h1>That problem isn’t here</h1><p>It might have moved. All the others are in the list.</p><button className="practice-secondary" onClick={() => onNavigate("/practice")}>See all the problems</button></section>;
  if (problem) return <Problem key={problem.id} problem={problem} onNavigate={onNavigate} bookmarked={progress.bookmarks.includes(problem.id)} onBookmark={() => bookmark(problem.id)} solved={Boolean(progress.solved[problem.id])}
    onSolved={() => { if (!progress.solved[problem.id]) countToday(); update((current) => ({ ...current, lastProblemId: problem.id, solved: { ...current.solved, [problem.id]: current.solved[problem.id] ?? new Date().toISOString() } })); }} />;
  return <ProblemLibrary courseId={course.id} progress={progress} state={library} onChange={setLibrary} onNavigate={onNavigate} onBookmark={bookmark} />;
}

function Problem({ problem, onNavigate, bookmarked, onBookmark, solved, onSolved }: { problem: CodingProblem; onNavigate: Navigate; bookmarked: boolean; onBookmark: () => void; solved: boolean; onSolved: () => void }) {
  useWholeProblem(problem.id);
  const [work] = useState(() => problemWork(problem)), [hints, setHints] = useState(0), [shown, setShown] = useState(false);
  return <Workbench work={work} back={{ href: "/practice", label: "Back to all the problems" }} onNavigate={onNavigate}
    note={<p>{problem.category}, {problem.difficulty.toLowerCase()}{solved && <span className="practice-completed"> <Check size={16} strokeWidth={3} aria-hidden="true" /> Solved</span>}</p>}
    actions={<button className="ck-top-key" type="button" onClick={onBookmark} aria-label={`${bookmarked ? "Unsave" : "Save"} exercise`} aria-pressed={bookmarked}><Bookmark size={22} fill={bookmarked ? "var(--bb-bench-flow)" : "none"} aria-hidden="true" /></button>}
    check={({ language, code }) => problem.here ? <HereCheck problem={problem} language={language} code={code} onPassed={onSolved} /> : <FullCheck problem={problem} language={language} code={code} onSolved={onSolved} onNavigate={onNavigate} />}
    tabs={({ language }) => { const video = codingVideoForProblem(problem.id, language === "python" ? "python" : "javascript") ?? codingVideoForProblem(problem.id);
      return [
        { id: "task", label: "Task", icon: Task, content: <TaskTab problem={problem} /> },
        { id: "learn", label: "Learn", icon: BookOpen, content: <LearnTab problem={problem} onNavigate={onNavigate} /> },
        { id: "hints", label: "Hints", icon: Lightbulb, content: <HintsTab problem={problem} shown={hints} onMore={() => setHints((count) => count + 1)} /> },
        ...(video ? [{ id: "watch", label: "Watch", icon: MonitorPlay, content: <VideoWalkthrough key={video.src} video={video} playbackKey={`${problem.id}:${language}`} /> }] : []),
        { id: "answer", label: "Answer", icon: Key, content: <AnswerTab problem={problem} language={language} shown={shown} onShow={() => setShown(true)} /> },
      ]; }} />;
}
