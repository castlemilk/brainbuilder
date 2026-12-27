import { practised, talks } from "@brainbuilder/courseware/kit";
import type { CodingProblem } from "@brainbuilder/learning-model";
import { useState } from "react";
import { ActionLink } from "../design/components";
import { ArrowRight, ListChecks, Task } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { TaskTab } from "../practice/ProblemTabs";
import { Workbench } from "../workbench/Workbench";
import { plannedWork } from "../workbench/work";
import { HereCheck } from "./HereCheck";
import { changeInterviews, interviewsHref } from "./store";
import "./interviews.css";

/** The plan's written in the code, a step to a comment. The code's theirs to write. */
export function PlanPage({ problem, onNavigate }: { problem: CodingProblem; onNavigate: Navigate }) {
  const plan = talks[problem.id].plan, [work] = useState(() => plannedWork(problem, plan));
  return <Workbench work={work} back={{ href: interviewsHref, label: "Back to the interview course" }} onNavigate={onNavigate} note={<p>With the plan written in</p>}
    check={({ language, code }) => <HereCheck problem={problem} language={language} code={code} onPassed={() => changeInterviews((state) => practised(state, "plan", problem.id, Date.now()))}><ActionLink href={`/interviews/round/${problem.id}`} onNavigate={onNavigate}>Now with no plan<ArrowRight size={19} aria-hidden="true" /></ActionLink></HereCheck>}
    tabs={() => [
      { id: "task", label: "Task", icon: Task, content: <TaskTab problem={problem} /> },
      { id: "plan", label: "Plan", icon: ListChecks, content: <><p>It’s in your code as comments, too. Write each step under its comment.</p><ol className="wb-steps">{plan.map((step) => <li key={step}>{step}</li>)}</ol></> },
    ]} />;
}
