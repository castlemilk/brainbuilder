import { nextRound, patternOfProblem } from "@brainbuilder/courseware/kit";
import { findCodingProblem } from "@brainbuilder/learning-model";
import { useEffect, type ReactNode } from "react";
import { MissingPage } from "../components/RouteContent";
import { getCourses } from "../courses/store";
import type { Navigate } from "../lib/navigation";
import { useWholeProblem } from "../workbench/whole";
import { AboutYouPage } from "./AboutYouPage";
import { FriendNotes, FriendPage } from "./FriendPage";
import { LinesPage } from "./LinesPage";
import { MockPage } from "./MockPage";
import { PlanPage } from "./PlanPage";
import { RecapPage } from "./RecapPage";
import { RoundPage } from "./RoundPage";
import { SpotPage } from "./SpotPage";
import { TestPage, TestProblemPage } from "./TestPage";
import { getInterviews, learnedIn } from "./store";

/** Practice that takes the whole screen. */
export default function InterviewPages({ page, problemId, onNavigate }: { page: "spot" | "round" | "lines" | "plan" | "test" | "mock" | "friend" | "about-you" | "recap"; problemId?: string; onNavigate: Navigate }) {
  const asked = problemId && (page === "test" || patternOfProblem(problemId)) ? findCodingProblem(problemId) : undefined;
  // One place for each round, so going back finds the same one.
  const { open } = getInterviews(), picked = page === "round" && !problemId ? (open && patternOfProblem(open.problem) ? open.problem : nextRound(getInterviews(), learnedIn(getCourses()), Date.now())) : undefined;
  useEffect(() => { if (picked) onNavigate(`/interviews/round/${picked}`); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (page === "spot") return <SpotPage onNavigate={onNavigate} />;
  if (page === "about-you") return <AboutYouPage onNavigate={onNavigate} />;
  if (page === "recap") return <RecapPage onNavigate={onNavigate} />;
  if (page === "mock") return <MockPage onNavigate={onNavigate} />;
  if (page === "test" && !problemId) return <TestPage onNavigate={onNavigate} />;
  if (page === "friend" && !problemId) return <FriendPage onNavigate={onNavigate} />;
  if (picked) return <main id="main-content" className="ck-lesson" role="status" />;
  if (!asked) return <main id="main-content"><MissingPage kind="page" onNavigate={onNavigate} /></main>;
  const Page = page === "round" ? RoundPage : page === "lines" ? LinesPage : page === "test" ? TestProblemPage : page === "friend" ? FriendNotes : PlanPage;
  return <Whole key={asked.id} id={asked.id}><Page problem={asked} onNavigate={onNavigate} /></Whole>;
}
function Whole({ id, children }: { id: string; children: ReactNode }) { useWholeProblem(id); return children; }
