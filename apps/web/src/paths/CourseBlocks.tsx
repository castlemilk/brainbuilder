import { ActionLink, Button } from "../design/components";
import { CourseCheck } from "../design/CourseCheck";
import { codingProblemForLab, codingProblems } from "@brainbuilder/learning-model";
import { ChevronRight } from "../design/icons/glyphs";
import { useState } from "react";
import { type CourseBlock, type CourseCheckResult } from "@brainbuilder/courseware";
import { AnimatedLearningStage, CodeTraceStage, ProjectStage } from "./LearningStages";
import { SimulationBlockView } from "./Simulations";
import { DiagramBlockView } from "./Diagrams";

export function CourseBlockView({
  block,
  result,
  onAnswer,
  onLabSolved,
}: {
  block: CourseBlock;
  result?: CourseCheckResult;
  onAnswer: (quizId: string, optionId: string) => void;
  onLabSolved?: (xp: number) => void;
}) {
  if (block.kind === "text") {
    return (
      <article id={block.id} className="course-material">
        <h2 className="mt-1 font-display text-xl font-bold tracking-tight">{block.title}</h2>
        {block.body.map((paragraph) => (
          <p key={paragraph} className="mt-2 text-pretty text-sm leading-6 text-muted">
            {paragraph}
          </p>
        ))}
      </article>
    );
  }
  if (block.kind === "audio") {
    return (
      <article id={block.id} className="course-material">
        <h2 className="mt-1 font-display text-xl font-bold tracking-tight">{block.title}</h2>
        <p className="mt-2 text-xs font-bold text-muted">{block.durationSeconds}s brief</p>
        <p className="mt-3 text-pretty text-sm leading-6 text-muted">{block.script}</p>
      </article>
    );
  }
  if (block.kind === "diagram") {
    return <DiagramBlockView block={block} />;
  }
  if (block.kind === "simulation") {
    return <SimulationBlockView block={block} />;
  }
  if (block.kind === "code-trace") {
    return <CodeTraceStage block={block} />;
  }
  if (block.kind === "quiz") {
    return <CourseCheck key={block.id} block={block} result={result} onAnswer={onAnswer} />;
  }
  if (block.kind === "lab") {
    return <LabBlockView block={block} onSolved={onLabSolved} />;
  }
  if (block.kind === "project") {
    return <ProjectStage block={block} />;
  }
  return (
    <article id={block.id} className="course-material">
      <h2 className="mt-1 font-display text-xl font-bold tracking-tight">{block.title}</h2>
      <p className="mt-2 text-pretty text-sm leading-6 text-muted">{block.prompt}</p>
    </article>
  );
}

function LabBlockView({
  block,
  onSolved,
}: {
  block: Extract<CourseBlock, { kind: "lab" }>;
  onSolved?: (xp: number) => void;
}) {
  if (
    block.renderer.component === "coding-lab" &&
    block.starterCode &&
    block.testCases &&
    block.testCases.length > 0
  ) {
    return <CodingLabView block={block} onSolved={onSolved} />;
  }
  return <AnimatedLearningStage block={block} />;
}

function CodingLabView({
  block,
  onSolved: _onSolved,
}: {
  block: Extract<CourseBlock, { kind: "lab" }>;
  onSolved?: (xp: number) => void;
}) {
  const [revealedHints, setRevealedHints] = useState(0);
  const hints = block.hints ?? [];
  const functionName = block.starterCode?.match(/function\s+([A-Za-z_$][\w$]*)\s*\(/)?.[1];
  const problem =
    codingProblemForLab(block.id) ??
    codingProblems.find((item) => item.functionName === functionName) ??
    codingProblems.find((item) => item.lessonIds.some((id) => block.id.startsWith(id)));
  return (
    <article id={block.id} className="course-material">
      <h2 className="font-display text-2xl">{block.title}</h2>
      <p className="mt-3 text-sm leading-7 text-muted">{block.task}</p>
      {hints.length > 0 && (
        <div className="mt-4">
          <Button
            variant="secondary"
            disabled={revealedHints === hints.length}
            onClick={() => setRevealedHints((count) => Math.min(count + 1, hints.length))}
          >
            Reveal hint {Math.min(revealedHints + 1, hints.length)}/{hints.length}
          </Button>
          <ol aria-live="polite" className="mt-3 grid gap-2 text-sm leading-7">
            {hints.slice(0, revealedHints).map((hint, index) => (
              <li key={hint}>
                Hint {index + 1}: {hint}
              </li>
            ))}
          </ol>
        </div>
      )}
      <p className="mt-3 text-sm leading-7 text-muted">
        Open the coding workspace to write your solution in any of six languages, explore worked explanations,
        and run the tests.
      </p>
      <ActionLink href={problem ? `/practice/${problem.id}` : "/practice"} className="mt-4">
        {problem ? `Practice: ${problem.title}` : "Open coding practice"}
        <ChevronRight aria-hidden="true" size={16} />
      </ActionLink>
    </article>
  );
}
