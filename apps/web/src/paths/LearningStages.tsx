import { useReducedMotion } from "../adaptive/games/motion";
import { CirclePause, CirclePlay, RotateCcw, StepBack, StepForward } from "../design/icons/glyphs";
import { useEffect, useState, type CSSProperties } from "react";
import { type CourseBlock, type DiagramBlock, type SimulationBlock } from "@brainbuilder/courseware";

type AnimatedStageBlock =
  | DiagramBlock
  | SimulationBlock
  | Extract<CourseBlock, { kind: "lab" }>
  | Extract<CourseBlock, { kind: "code-trace" }>
  | Extract<CourseBlock, { kind: "project" }>;

export type StageTone = "teal" | "ember" | "violet";
type StageVisualKind = "concept" | "list" | "bucket" | "graph" | "grid" | "bars" | "tree" | "search";

type LearningStageModel = {
  id: string;
  title: string;
  kicker: string;
  prompt: string;
  tone: StageTone;
  visual: StageVisualKind;
  steps: string[];
  feedback: string[];
  controls: string[];
  invariant: string;
};

export function AnimatedLearningStage({ block }: { block: AnimatedStageBlock }) {
  const model = stageModelForBlock(block);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const clampedStep = Math.min(step, model.steps.length - 1);
  const atStart = clampedStep === 0;
  const atEnd = clampedStep === model.steps.length - 1;

  useEffect(() => {
    if (!autoPlaying || prefersReducedMotion) {
      return;
    }
    if (atEnd) {
      setAutoPlaying(false);
      return;
    }
    const timeout = window.setTimeout(() => {
      setStep((current) => Math.min(current + 1, model.steps.length - 1));
    }, 520);
    return () => window.clearTimeout(timeout);
  }, [atEnd, autoPlaying, clampedStep, model.steps.length, prefersReducedMotion]);

  function nextStage() {
    setPlaying(true);
    setAutoPlaying(false);
    setStep((current) => Math.min(current + 1, model.steps.length - 1));
  }

  function previousStage() {
    setPlaying(true);
    setAutoPlaying(false);
    setStep((current) => Math.max(current - 1, 0));
  }

  function resetStage() {
    setPlaying(false);
    setAutoPlaying(false);
    setStep(0);
  }

  function toggleStagePlayback() {
    if (prefersReducedMotion) {
      return;
    }
    setPlaying(true);
    setAutoPlaying((current) => {
      if (current) return false;
      if (atEnd) setStep(0);
      return true;
    });
  }

  return (
    <article id={model.id} className={`scroll-mt-5 rounded-[24px] border-2 bg-paper/95 p-4 shadow-sketch ${toneBorderClass(model.tone)}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>

          <h2 className="font-display text-3xl font-bold">{model.title}</h2>
        </div>
        <span className="rounded-full border border-line bg-white/55 px-3 py-1 text-sm font-bold">Stage {clampedStep + 1} of {model.steps.length}</span>
      </div>
      <p className="mt-2 text-sm leading-6 text-muted">{model.prompt}</p>
      <StageVisual model={model} step={clampedStep} playing={playing} />
       <p aria-live="polite" className={`mt-3 rounded-2xl border px-3 py-2 text-sm font-bold ${toneFeedbackClass(model.tone)}`}>
        {model.feedback[clampedStep] ?? model.feedback[0]}
      </p>
      <div className="mt-3 grid gap-2 md:grid-cols-4">
        {model.steps.map((stageLabel, index) => (
          <button
            key={`${stageLabel}-${index}`}
            type="button"
            aria-pressed={index === clampedStep}
            onClick={() => {
              setPlaying(true);
              setAutoPlaying(false);
              setStep(index);
            }}
            className={`rounded-2xl border px-3 py-2 text-left text-sm font-bold transition ${index === clampedStep ? `${toneButtonClass(model.tone)} border-ink` : "border-line bg-white/60 text-ink hover:border-ink"}`}
          >
            <span className="block text-xs uppercase opacity-75">Stage {index + 1}</span>
            {stageLabel}
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        <button type="button" aria-pressed={autoPlaying} onClick={toggleStagePlayback} disabled={prefersReducedMotion} title={prefersReducedMotion ? "Step through the walkthrough manually when reduced motion is enabled." : undefined} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50 ${toneButtonClass(model.tone)}`}>
          {autoPlaying ? <CirclePause aria-hidden="true" size={18} /> : <CirclePlay aria-hidden="true" size={18} />}
          Play stage walkthrough
        </button>
        <button type="button" onClick={nextStage} disabled={atEnd} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold disabled:opacity-45">
          <StepForward aria-hidden="true" size={18} />
          Next stage
        </button>
        <button type="button" onClick={previousStage} disabled={atStart} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold disabled:opacity-45">
          <StepBack aria-hidden="true" size={18} />
          Previous stage
        </button>
        <button type="button" onClick={resetStage} className="rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold">
          <span className="inline-flex items-center justify-center gap-2">
            <RotateCcw aria-hidden="true" size={18} />
          Reset stage
          </span>
        </button>
      </div>
      <p className="mt-3 text-xs font-bold uppercase text-muted">Invariant: {model.invariant}</p>
    </article>
  );
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const TS_KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "if", "else", "for", "while", "do",
  "switch", "case", "break", "continue", "new", "class", "extends", "implements",
  "interface", "type", "enum", "of", "in", "typeof", "instanceof", "await", "async",
  "yield", "throw", "try", "catch", "finally", "import", "export", "from", "default",
  "this", "super", "null", "undefined", "true", "false", "void", "as", "public",
  "private", "readonly", "static", "get", "set", "number", "string", "boolean"
]);

function tokenizeTsLine(line: string): string {
  const pattern = /(\/\/.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|([^\s\w$])/g;
  let output = "";
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(line)) !== null) {
    const [, comment, string, number, ident, space, punct] = match;
    if (comment) {
      output += `<span class="tok-comment">${escapeHtml(comment)}</span>`;
    } else if (string) {
      output += `<span class="tok-string">${escapeHtml(string)}</span>`;
    } else if (number) {
      output += `<span class="tok-number">${number}</span>`;
    } else if (ident) {
      output += TS_KEYWORDS.has(ident) ? `<span class="tok-keyword">${ident}</span>` : escapeHtml(ident);
    } else if (space) {
      output += space;
    } else if (punct) {
      output += escapeHtml(punct);
    }
    if (pattern.lastIndex === match.index) {
      pattern.lastIndex++;
    }
  }
  return output;
}

export function CodeTraceStage({ block }: { block: Extract<CourseBlock, { kind: "code-trace" }> }) {
  const manualOnly = block.id.startsWith("technique-");
  const languageLabel = block.language === "javascript" ? "JavaScript" : block.language === "python" ? "Python" : block.language;
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const clampedStep = Math.min(step, block.tracePoints.length - 1);
  const atStart = clampedStep === 0;
  const atEnd = clampedStep === block.tracePoints.length - 1;

  useEffect(() => {
    if (!autoPlaying || prefersReducedMotion || manualOnly) {
      return;
    }
    if (atEnd) {
      setAutoPlaying(false);
      return;
    }
    const timeout = window.setTimeout(() => {
      setStep((current) => Math.min(current + 1, block.tracePoints.length - 1));
    }, 520);
    return () => window.clearTimeout(timeout);
  }, [atEnd, autoPlaying, block.tracePoints.length, clampedStep, prefersReducedMotion, manualOnly]);

  function nextTraceStep() {
    setPlaying(true);
    setAutoPlaying(false);
    setStep((current) => Math.min(current + 1, block.tracePoints.length - 1));
  }

  function previousTraceStep() {
    setPlaying(true);
    setAutoPlaying(false);
    setStep((current) => Math.max(current - 1, 0));
  }

  function resetTrace() {
    setPlaying(false);
    setAutoPlaying(false);
    setStep(0);
  }

  function toggleTracePlayback() {
    if (prefersReducedMotion || manualOnly) {
      setAutoPlaying(false);
      return;
    }
    setPlaying(true);
    setAutoPlaying((current) => {
      if (current) return false;
      if (atEnd) setStep(0);
      return true;
    });
  }

  return (
    <article id={block.id} className="scroll-mt-5 rounded-[24px] border-2 border-violet bg-paper/95 p-4 shadow-sketch">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>

          <h2 className="font-display text-3xl font-bold">{block.title}</h2>
        </div>
        <span className="rounded-full border border-line bg-white/70 px-3 py-1 text-sm font-bold">Trace step {clampedStep + 1} of {block.tracePoints.length}</span>
      </div>
      <div
        data-animated-stage={block.id}
        data-stage-step={clampedStep}
        data-playing={playing || autoPlaying}
        data-invariant="trace each state transition before the next line"
        className={`code-surface mt-3 min-w-0 max-w-full rounded-2xl border-2 border-ink ${manualOnly ? "overflow-x-auto" : "overflow-hidden"}`}
        tabIndex={manualOnly ? 0 : undefined}
        role={manualOnly ? "region" : undefined}
        aria-label={manualOnly ? `${languageLabel} pattern source` : undefined}
      >
        <div className="code-gutter" style={manualOnly ? { minWidth: "max-content" } : undefined}>
          {block.code.split("\n").map((line, lineIndex) => (
            <div key={lineIndex} className="gutter-line">
              <span className="gutter-no">{lineIndex + 1}</span>
              <code style={manualOnly ? { overflowX: "visible", flex: "none" } : undefined} dangerouslySetInnerHTML={{ __html: tokenizeTsLine(line) }} />
            </div>
          ))}
        </div>
      </div>
      {manualOnly ? <p className="mt-3 text-sm leading-6 text-muted">Adapt this pattern to the exercise’s function signature and return contract.</p> : null}
      {!manualOnly ? <ol className="mt-3 grid gap-2">
        {block.tracePoints.map((point, index) => (
          <li key={point} className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${index === clampedStep ? "border-violet bg-violet/10 text-violet" : "border-line bg-white/45"}`}>
            {index + 1}. {point}
          </li>
        ))}
      </ol> : null}
       <p aria-live="polite" className="mt-3 rounded-2xl border border-line bg-white/55 px-3 py-2 text-sm font-bold text-violet">
        {manualOnly ? "Worked step" : "Trace state"} {clampedStep + 1}: {block.tracePoints[clampedStep]}
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        {!manualOnly ? <button type="button" aria-pressed={autoPlaying} onClick={toggleTracePlayback} disabled={prefersReducedMotion} title={prefersReducedMotion ? "Step through the walkthrough manually when reduced motion is enabled." : undefined} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-violet px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
          {autoPlaying ? <CirclePause aria-hidden="true" size={18} /> : <CirclePlay aria-hidden="true" size={18} />}
          Play trace walkthrough
        </button> : null}
        <button type="button" aria-label={manualOnly ? `Next ${languageLabel} worked step` : undefined} onClick={nextTraceStep} disabled={atEnd} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold disabled:opacity-45">
          <StepForward aria-hidden="true" size={18} />
          Next trace step
        </button>
        <button type="button" aria-label={manualOnly ? `Previous ${languageLabel} worked step` : undefined} onClick={previousTraceStep} disabled={atStart} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold disabled:opacity-45">
          <StepBack aria-hidden="true" size={18} />
          Previous trace step
        </button>
        <button type="button" onClick={resetTrace} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold">
          <RotateCcw aria-hidden="true" size={18} />
          Reset trace
        </button>
      </div>
    </article>
  );
}

export function ProjectStage({ block }: { block: Extract<CourseBlock, { kind: "project" }> }) {
  return <AnimatedLearningStage block={block} />;
}

function StageVisual({ model, step, playing }: { model: LearningStageModel; step: number; playing: boolean }) {
  const stepLabel = model.steps[step] ?? model.steps[0];
  return (
    <svg
      role="img"
      aria-label={`${model.title} animated stage`}
      data-animated-stage={model.id}
      data-stage-step={step}
      data-playing={playing}
      data-invariant={model.invariant}
      viewBox="0 0 420 230"
      className="animated-stage-visual lesson-visual mt-4 min-h-[230px] w-full rounded-[20px] border-2 border-ink"
    >
      {model.visual === "list" ? <LinkedListStageSvg step={step} /> : null}
      {model.visual === "bucket" ? <BucketStageSvg step={step} /> : null}
      {model.visual === "graph" ? <GraphStageSvg step={step} /> : null}
      {model.visual === "grid" ? <GridStageSvg step={step} /> : null}
      {model.visual === "bars" ? <BarsStageSvg step={step} /> : null}
      {model.visual === "tree" ? <TreeStageSvg step={step} /> : null}
      {model.visual === "search" ? <SearchStageSvg step={step} /> : null}
      {model.visual === "concept" ? <ConceptStageSvg steps={model.steps} step={step} tone={model.tone} /> : null}
      <text x="210" y="212" textAnchor="middle" fontSize="15" fontWeight="800" fill="oklch(var(--ink))">
        {stepLabel}
      </text>
    </svg>
  );
}

function ConceptStageSvg({ steps, step, tone }: { steps: string[]; step: number; tone: StageTone }) {
  return (
    <g>
      <path d="M78 112 C150 52 258 52 342 112" fill="none" stroke="oklch(var(--ink) / 0.22)" strokeWidth="7" strokeLinecap="round" />
      {steps.map((label, index) => {
        const active = index <= step;
        const xPos = 70 + index * 92;
        const yPos = index % 2 === 0 ? 112 : 82;
        return (
          <g key={`${label}-${index}`} transform={`translate(${xPos} ${yPos})`} className={active ? "stage-node-active" : "stage-node-idle"} style={{ "--i": index } as CSSProperties}>
            <circle r="30" fill={active ? `var(--lesson-${tone})` : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="3" />
            <text y="5" textAnchor="middle" fontSize="11" fontWeight="800" fill={active ? "var(--bb-on-action)" : "var(--bb-ink)"}>{label.slice(0, 10)}</text>
          </g>
        );
      })}
    </g>
  );
}

function LinkedListStageSvg({ step }: { step: number }) {
  const labels = ["head", "current", "new", "next"];
  return (
    <g>
      {labels.map((label, index) => {
        const active = index <= step;
        return (
          <g key={label} transform={`translate(${58 + index * 96} 106)`} className={active ? "stage-node-active" : "stage-node-idle"}>
            <rect x="-34" y="-24" width="68" height="48" rx="14" fill={active ? "var(--lesson-teal)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="3" />
            <text y="5" textAnchor="middle" fontSize="12" fontWeight="800" fill={active ? "var(--bb-on-action)" : "var(--bb-ink)"}>{label}</text>
            {index < labels.length - 1 ? <path d="M40 0 H76" stroke="oklch(var(--ink))" strokeWidth="4" strokeLinecap="round" markerEnd="url(#stage-arrow)" /> : null}
          </g>
        );
      })}
      <StageArrowMarker />
    </g>
  );
}

function BucketStageSvg({ step }: { step: number }) {
  const buckets = [1, 4, 2, 0, 3];
  return (
    <g>
      {buckets.map((height, index) => {
        const active = index <= Math.min(step + 1, buckets.length - 1);
        return (
          <g key={index} transform={`translate(${58 + index * 74} 172)`} className={active ? "stage-node-active" : "stage-node-idle"}>
            <rect x="-24" y={-height * 24 - 22} width="48" height={height * 24 + 22} rx="11" fill={active ? "var(--lesson-ember)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="3" />
            <text y="-4" textAnchor="middle" fontSize="13" fontWeight="800" fill={active ? "var(--bb-on-action)" : "var(--bb-ink)"}>{height}</text>
            <text y="24" textAnchor="middle" fontSize="11" fontWeight="800" fill="oklch(var(--muted))">b{index}</text>
          </g>
        );
      })}
    </g>
  );
}

function GraphStageSvg({ step }: { step: number }) {
  const nodes = [
    ["A", 86, 84],
    ["B", 164, 55],
    ["C", 164, 134],
    ["D", 252, 55],
    ["E", 252, 134]
  ] as const;
  const edges = [[0, 1], [0, 2], [1, 3], [2, 4]];
  return (
    <g>
      {edges.map(([from, to]) => (
        <line key={`${from}-${to}`} x1={nodes[from][1]} y1={nodes[from][2]} x2={nodes[to][1]} y2={nodes[to][2]} stroke="oklch(var(--ink) / 0.25)" strokeWidth="5" strokeLinecap="round" />
      ))}
      {nodes.map(([label, xPos, yPos], index) => {
        const active = index <= step + 1;
        return (
          <g key={label} transform={`translate(${xPos} ${yPos})`} className={active ? "stage-node-active" : "stage-node-idle"}>
            <circle r="25" fill={active ? "var(--lesson-teal)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="3" />
            <text y="5" textAnchor="middle" fontSize="15" fontWeight="800" fill={active ? "var(--bb-on-action)" : "var(--bb-ink)"}>{label}</text>
          </g>
        );
      })}
    </g>
  );
}

function GridStageSvg({ step }: { step: number }) {
  const filled = Math.min(20, (step + 1) * 5);
  return (
    <g>
      {Array.from({ length: 20 }).map((_, index) => {
        const row = Math.floor(index / 5);
        const column = index % 5;
        const active = index < filled;
        return (
          <g key={index} className={active ? "stage-node-active" : "stage-node-idle"} style={{ "--i": index } as CSSProperties}>
            <rect x={48 + column * 62} y={34 + row * 38} width="48" height="30" rx="9" fill={active ? "var(--lesson-teal)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="2" />
            <text x={72 + column * 62} y={54 + row * 38} textAnchor="middle" fontSize="12" fontWeight="800" fill={active ? "var(--bb-on-action)" : "var(--bb-ink)"}>{index + 1}</text>
          </g>
        );
      })}
    </g>
  );
}

function BarsStageSvg({ step }: { step: number }) {
  const heights = [58, 96, 72, 122, 44, 108];
  return (
    <g>
      {heights.map((height, index) => {
        const active = index <= Math.min(step + 2, heights.length - 1);
        return (
          <rect
            key={index}
            x={58 + index * 50}
            y={172 - height}
            width="34"
            height={height}
            rx="10"
            fill={active ? "var(--lesson-violet)" : "var(--bb-surface)"}
            stroke="oklch(var(--ink))"
            strokeWidth="3"
            className={active ? "stage-node-active" : "stage-node-idle"}
          />
        );
      })}
    </g>
  );
}

function TreeStageSvg({ step }: { step: number }) {
  const nodes = [
    ["3", 210, 46],
    ["2", 132, 116],
    ["5", 288, 116],
    ["1", 90, 172],
    ["4", 246, 172]
  ] as const;
  return (
    <g>
      <path d="M210 72 L132 98 M210 72 L288 98 M132 140 L90 154 M288 140 L246 154" stroke="oklch(var(--ink) / 0.25)" strokeWidth="5" strokeLinecap="round" />
      {nodes.map(([label, xPos, yPos], index) => {
        const active = index <= step + 1;
        return (
          <g key={label} transform={`translate(${xPos} ${yPos})`} className={active ? "stage-node-active" : "stage-node-idle"}>
            <circle r="24" fill={active ? "var(--lesson-violet)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="3" />
            <text y="6" textAnchor="middle" fontSize="15" fontWeight="800" fill={active ? "var(--bb-on-action)" : "var(--bb-ink)"}>{label}</text>
          </g>
        );
      })}
    </g>
  );
}

function SearchStageSvg({ step }: { step: number }) {
  const values = [4, 8, 12, 16, 20, 24, 28];
  const lo = step === 0 ? 0 : 4;
  const hi = step < 2 ? 6 : 4;
  return (
    <g>
      {values.map((value, index) => {
        const active = index >= lo && index <= hi;
        return (
          <g key={value} transform={`translate(${58 + index * 50} 106)`} className={active ? "stage-node-active" : "stage-node-idle"}>
            <circle r="22" fill={active ? "var(--lesson-ember)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="3" />
            <text y="5" textAnchor="middle" fontSize="13" fontWeight="800" fill={active ? "var(--bb-on-action)" : "var(--bb-ink)"}>{value}</text>
          </g>
        );
      })}
      <path d={`M ${58 + lo * 50} 144 L ${58 + hi * 50} 144`} stroke="oklch(var(--teal))" strokeWidth="8" strokeLinecap="round" opacity="0.8" className="search-window-pulse" />
    </g>
  );
}

function StageArrowMarker() {
  return (
    <defs>
      <marker id="stage-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="oklch(var(--ink))" />
      </marker>
    </defs>
  );
}

function stageModelForBlock(block: AnimatedStageBlock): LearningStageModel {
  if (block.kind === "code-trace") {
    return {
      id: block.id,
      title: block.title,
      kicker: "Trace",
      prompt: "Step through the code as a sequence of named state changes.",
      tone: "violet",
      visual: "concept",
      steps: block.tracePoints,
      feedback: block.tracePoints.map((point, index) => `Trace ${index + 1}: ${point}. Keep the invariant visible before the next line runs.`),
      controls: ["step trace"],
      invariant: "state changes are named before execution continues"
    };
  }

  if (block.kind === "project") {
    return {
      id: block.id,
      title: block.title,
      kicker: "Project",
      prompt: block.brief,
      tone: "violet",
      visual: "concept",
      steps: block.deliverables,
      feedback: block.deliverables.map((item, index) => `Project stage ${index + 1}: ${item}. Ship the explanation only when this part is concrete.`),
      controls: ["advance"],
      invariant: "every deliverable must explain a learner-visible decision"
    };
  }

  const component = block.renderer.component;
  const visual = visualKindForComponent(component);
  const steps = stepsForBlock(block, visual);
  const dataFeedback = "data" in block && Array.isArray(block.data.feedback)
    ? block.data.feedback.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];
  const dataInvariant = "data" in block && typeof block.data.invariant === "string" && block.data.invariant.trim().length > 0
    ? block.data.invariant
    : undefined;

  return {
    id: block.id,
    title: block.title,
    kicker: `${block.renderer.family} ${block.kind}`,
    prompt: "prompt" in block ? block.prompt : "task" in block ? block.task : block.successCriteria,
    tone: toneForRenderer(block.renderer.family),
    visual,
    steps,
    feedback: dataFeedback.length >= steps.length ? dataFeedback : feedbackForComponent(component, steps),
    controls: "controls" in block ? block.controls : "xp" in block ? ["try", "check", "reset"] : ["advance"],
    invariant: "successCriteria" in block ? block.successCriteria : dataInvariant ?? block.renderer.fallback
  };
}

function visualKindForComponent(component: string): StageVisualKind {
  if (component.includes("linked-list")) return "list";
  if (component.includes("bucket") || component.includes("hash-collision")) return "bucket";
  if (component.includes("frontier")) return "graph";
  if (component.includes("dp-grid")) return "grid";
  if (component.includes("sorting") || component.includes("partition")) return "bars";
  if (component.includes("tree-rotation") || component.includes("heap")) return "tree";
  if (component.includes("binary-search") || component.includes("sliding-window")) return "search";
  return "concept";
}

function stepsForBlock(block: Exclude<AnimatedStageBlock, Extract<CourseBlock, { kind: "code-trace" | "project" }>>, visual: StageVisualKind) {
  if (block.kind === "diagram" && Array.isArray(block.data.nodes)) {
    return block.data.nodes.filter((node): node is string => typeof node === "string").slice(0, 4);
  }
  if (visual === "list") return ["save current", "create node", "rewire next", "restore reachability"];
  if (visual === "bucket") return ["insert key", "collision pressure", "resize buckets", "rebalance lookup"];
  if (visual === "graph") return ["enqueue start", "expand frontier", "visit neighbors", "mark seen"];
  if (visual === "grid") return ["base cases", "first row", "dependency wave", "final answer"];
  if (visual === "bars") return ["compare", "swap or partition", "grow sorted region", "verify order"];
  if (visual === "tree") return ["before shape", "promote child", "reattach subtree", "sorted order"];
  if (visual === "search") return ["full window", "compare middle", "discard impossible side", "target remains"];
  return ["input", "operation", "state", "output"];
}

function feedbackForComponent(component: string, steps: string[]) {
  if (component.includes("hash-collision")) {
    return [
      "Insert a key and predict which bucket receives it.",
      "Collision pressure is now visible: more than one key is crowding the same bucket.",
      "Resize spreads the same keys across more address space.",
      "Lookup stays reliable because the bucket contract survived the move."
    ];
  }
  if (component.includes("frontier")) {
    return [
      "Start with one node in the frontier.",
      "The frontier expands according to queue or stack discipline.",
      "Neighbors are visited only after the structure exposes them.",
      "Every node is marked once, so traversal does not loop forever."
    ];
  }
  if (component.includes("linked-list")) {
    return [
      "Hold the current pointer before touching next.",
      "Create the new node while the old next is still reachable.",
      "Point the new node at the old next.",
      "Reconnect current to the new node without dropping the chain."
    ];
  }
  if (component.includes("dp-grid")) {
    return [
      "Base cells are known before larger subproblems ask for them.",
      "The first dependency row is ready.",
      "The wave moves only into cells whose prerequisites are solved.",
      "The final cell can now reuse solved neighbors instead of recomputing."
    ];
  }
  if (component.includes("sorting")) {
    return [
      "Compare only the values that can change the ordering decision.",
      "Swap when the pair violates the desired order.",
      "The sorted region grows and the unknown region shrinks.",
      "The array is sorted because every adjacent contract survived."
    ];
  }
  if (component.includes("tree-rotation")) {
    return [
      "Start with the local subtree shape.",
      "Promote one child without changing inorder order.",
      "Reattach the middle subtree where the values still belong.",
      "Height changes, but sorted order is preserved."
    ];
  }
  if (component.includes("binary-search") || component.includes("sliding-window")) {
    return [
      "Start with the whole possible window.",
      "Compare the middle or boundary value.",
      "Discard only the side that cannot contain the answer.",
      "The target remains inside the active window."
    ];
  }
  return steps.map((label, index) => {
    if (index === 1) return "The operation changes the state while the invariant stays visible.";
    return `Stage ${index + 1}: ${label}. Predict the next state before advancing.`;
  });
}

function toneForRenderer(renderer: string): StageTone {
  if (renderer === "anime" || renderer === "d3") return "ember";
  if (renderer === "three" || renderer === "skia") return "violet";
  return "teal";
}

export function toneBorderClass(tone: StageTone) {
  return tone === "ember" ? "border-ember" : tone === "violet" ? "border-violet" : "border-teal";
}

export function toneTextClass(tone: StageTone) {
  return tone === "ember" ? "text-ember" : tone === "violet" ? "text-violet" : "text-teal";
}

export function toneButtonClass(tone: StageTone) {
  return tone === "ember" ? "bg-ember text-white" : tone === "violet" ? "bg-violet text-white" : "bg-teal text-white";
}

export function toneFeedbackClass(tone: StageTone) {
  return tone === "ember" ? "border-ember bg-ember/10 text-ember" : tone === "violet" ? "border-violet bg-violet/10 text-violet" : "border-teal bg-teal/10 text-teal";
}
