import { useReducedMotion } from "../adaptive/games/motion";
import { CirclePause, CirclePlay, RotateCcw, StepBack, StepForward } from "../design/icons/glyphs";
import { useEffect, useId, useMemo, useState, type CSSProperties } from "react";
import { type DiagramBlock } from "@brainbuilder/courseware";
import { buildBinarySearchTrace } from "@brainbuilder/learning-model";
import { AnimatedLearningStage } from "./LearningStages";

export function DiagramBlockView({ block }: { block: DiagramBlock }) {
  if (block.renderer.component === "structure-diagram") {
    return <StructureDiagram block={block} />;
  }
  if (block.id === "binary-search-window") {
    return <D3BinarySearchWindow block={block} />;
  }
  if (block.id === "dp-grid-fill") {
    return <DPGridVisual block={block} />;
  }

  return <AnimatedLearningStage block={block} />;
}

function StructureDiagram({ block }: { block: DiagramBlock }) {
  const markerId = `structure-arrow-${useId().replace(/:/g, "")}`;
  type Node = { id: string; label: string; x: number; y: number };
  type Edge = { from: string; to: string; label?: string };
  const nodes = (Array.isArray(block.data.nodes) ? block.data.nodes : []).filter((value): value is Node => (
    Boolean(value) && typeof value === "object" && typeof value.id === "string" && typeof value.label === "string"
    && typeof value.x === "number" && Number.isFinite(value.x) && typeof value.y === "number" && Number.isFinite(value.y)
  ));
  const nodeById = new Map(nodes.map(node => [node.id, node]));
  const edges = (Array.isArray(block.data.edges) ? block.data.edges : []).filter((value): value is Edge => (
    Boolean(value) && typeof value === "object" && typeof value.from === "string" && typeof value.to === "string"
    && nodeById.has(value.from) && nodeById.has(value.to)
  ));
  const alt = typeof block.data.alt === "string" ? block.data.alt : block.renderer.fallback;
  const caption = typeof block.data.caption === "string" ? block.data.caption : block.prompt;
  const nodeWidth = (label: string) => Math.max(72, Math.min(160, label.length * 8 + 20));
  return (
    <article id={block.id} className="scroll-mt-5 rounded-[24px] border border-line bg-[oklch(var(--surface-strong))]/90 p-4">

      <h2 className="mt-1 font-display text-xl font-bold tracking-tight">{block.title}</h2>
      {block.prompt !== caption ? <p className="mt-2 text-sm leading-6 text-muted">{block.prompt}</p> : null}
      <figure className="mt-4">
        <div role="region" aria-label={`Structure diagram: ${block.title}`} tabIndex={0} className="overflow-x-auto rounded-[20px] border border-line focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal">
          <svg role="img" aria-label={alt} viewBox="0 0 600 340" className="min-w-[600px] w-full bg-paper" data-structure-diagram={block.id}>
            <defs><marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 Z" fill="oklch(var(--ink))" /></marker></defs>
            {edges.map((edge, index) => {
              const from = nodeById.get(edge.from)!;
              const to = nodeById.get(edge.to)!;
              const dx = to.x - from.x;
              const dy = to.y - from.y;
              const fromBoundary = Math.max(Math.abs(dx) / (nodeWidth(from.label) / 2 + 4), Math.abs(dy) / 28);
              const toBoundary = Math.max(Math.abs(dx) / (nodeWidth(to.label) / 2 + 4), Math.abs(dy) / 28);
              const fromInset = fromBoundary > 0 ? 1 / fromBoundary : 0;
              const toInset = toBoundary > 0 ? 1 / toBoundary : 0;
              return <g key={`${edge.from}-${edge.to}-${index}`}>
                <line x1={from.x + dx * fromInset} y1={from.y + dy * fromInset} x2={to.x - dx * toInset} y2={to.y - dy * toInset} stroke="oklch(var(--ink))" strokeWidth="2" markerEnd={`url(#${markerId})`} />
                {edge.label ? <text x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 - 9} textAnchor="middle" fontSize="14" fontWeight="600" fill="oklch(var(--ink))" stroke="oklch(var(--paper))" strokeWidth="5" paintOrder="stroke">{edge.label}</text> : null}
              </g>;
            })}
            {nodes.map(node => <g key={node.id} transform={`translate(${node.x} ${node.y})`}>
              <rect x={-nodeWidth(node.label) / 2} y="-23" width={nodeWidth(node.label)} height="46" rx="12" fill="oklch(var(--paper-deep))" stroke="oklch(var(--ink))" strokeWidth="2" />
              <text textAnchor="middle" dominantBaseline="middle" fontSize="15" fontWeight="700" fill="oklch(var(--ink))">{node.label}</text>
            </g>)}
          </svg>
        </div>
        <p className="mt-2 text-xs leading-5 text-muted sm:hidden">Scroll sideways to see the full diagram.</p>
        <figcaption className="mt-3 text-sm font-bold leading-6">{caption}</figcaption>
      </figure>
      <div className="mt-4 border-t border-line pt-3 text-sm leading-6 text-muted">
        <h3 className="font-bold text-ink">Diagram in words</h3>
        <p className="mt-1">{alt}</p>
        <p className="mt-2"><span className="font-bold">Nodes: </span>{nodes.map(node => node.label).join("; ")}.</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {edges.map((edge, index) => <li key={`${edge.from}-${edge.to}-${index}`}>{nodeById.get(edge.from)!.label} → {nodeById.get(edge.to)!.label}{edge.label ? ` (${edge.label})` : ""}.</li>)}
        </ul>
      </div>
    </article>
  );
}

function D3BinarySearchWindow({ block }: { block: DiagramBlock }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const values = Array.isArray(block.data.values) ? block.data.values.filter((value): value is number => typeof value === "number") : [4, 8, 12, 16, 20, 24, 28];
  const target = typeof block.data.target === "number" ? block.data.target : 20;
  const frames = buildBinarySearchTrace(values, target);
  const windows = frames.map(frame => [frame.low, frame.high]);
  const clampedStep = Math.min(step, windows.length - 1);
  const [lo, hi] = windows[clampedStep] ?? [0, values.length - 1];
  const x = useMemo(() => {
    const span = Math.max(values.length - 1, 1);
    return (index: number) => 54 + (index / span) * (366 - 54);
  }, [values.length]);
  const traceSteps = frames.map((frame, i) => ({ label: i === 0 ? "Predict" : frame.found ? "Converge" : frame.middle !== null ? "Compare" : "Discard", note: frame.note }));
  const atStart = clampedStep === 0;
  const atEnd = clampedStep === windows.length - 1;

  useEffect(() => {
    if (!autoPlaying || prefersReducedMotion) {
      return;
    }
    if (atEnd) {
      setAutoPlaying(false);
      return;
    }
    const timeout = window.setTimeout(() => {
      setStep((current) => Math.min(current + 1, windows.length - 1));
    }, 520);
    return () => window.clearTimeout(timeout);
  }, [atEnd, autoPlaying, prefersReducedMotion, windows.length, clampedStep]);

  function nextSearchStep() {
    setPlaying(true);
    setAutoPlaying(false);
    setStep((current) => Math.min(current + 1, windows.length - 1));
  }

  function previousSearchStep() {
    setPlaying(true);
    setAutoPlaying(false);
    setStep((current) => Math.max(current - 1, 0));
  }

  function resetSearch() {
    setPlaying(false);
    setAutoPlaying(false);
    setStep(0);
  }

  function toggleSearchPlayback() {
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
    <article id={block.id} className="lesson-diagram-card scroll-mt-5 rounded-[24px] border-2 border-ember bg-paper/95 p-4 shadow-sketch">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>

          <h2 className="font-display text-3xl font-bold">{block.title}</h2>
        </div>
        <span className="rounded-full border border-line bg-white/70 px-3 py-1 text-sm font-bold">Step {clampedStep + 1} of {windows.length}</span>
      </div>
      <p className="mt-2 text-sm leading-6 text-muted">{block.prompt}</p>
      <svg
        role="img"
        aria-label="D3 binary search window"
        data-animated-diagram="binary-search"
        data-playing={playing || autoPlaying}
        data-step={clampedStep}
        data-step-label={traceSteps[clampedStep]?.label}
        data-invariant="target remains inside the active sorted window"
        viewBox="0 0 420 190"
        className="animated-lesson-diagram lesson-visual mt-4 min-h-[220px] w-full rounded-[20px] border-2 border-ink"
      >
        <line x1="54" y1="94" x2="366" y2="94" stroke="oklch(var(--ink))" strokeWidth="4" strokeLinecap="round" />
        {values.map((value, index) => {
          const active = index >= lo && index <= hi;
          const found = frames[clampedStep].found && frames[clampedStep].middle === index;
          return (
            <g key={value} transform={`translate(${x(index)} 94)`} className={active ? "binary-node-active" : "binary-node-muted"}>
              <circle data-active={active} data-found={found} r="22" fill={found ? "var(--lesson-teal)" : active ? "var(--lesson-ember)" : "oklch(var(--paper-deep))"} stroke="oklch(var(--ink))" strokeWidth="3" />
              <text y="6" textAnchor="middle" fontSize="15" fontWeight="800" fill={active ? "var(--bb-on-action)" : "var(--bb-ink)"}>{value}</text>
            </g>
          );
        })}
        <path d={`M ${x(lo)} 124 L ${x(hi)} 124`} stroke="oklch(var(--teal))" strokeWidth="8" strokeLinecap="round" opacity="0.8" className="search-window-pulse" />
        <text x="210" y="155" textAnchor="middle" fontSize="16" fontWeight="800" fill="oklch(var(--ink))">
          low {lo + 1} - high {hi + 1}; target {target}
        </text>
      </svg>
      <div className="mt-3 grid gap-2 md:grid-cols-4">
        {traceSteps.map((traceStep, index) => (
          <button
            key={index}
            type="button"
            aria-pressed={index === clampedStep}
            onClick={() => {
              setPlaying(true);
              setAutoPlaying(false);
              setStep(index);
            }}
            className={`rounded-2xl border px-3 py-2 text-left text-sm font-bold transition ${index === clampedStep ? "border-ember bg-ember text-white" : "border-line bg-white/60 text-ink hover:border-ink"}`}
          >
            <span className="block text-xs uppercase opacity-75">Step {index + 1}</span>
            {traceStep.label}
          </button>
        ))}
      </div>
       <p aria-live="polite" className="mt-3 rounded-2xl border border-line bg-white/70 px-3 py-2 text-sm font-bold text-ink">{traceSteps[clampedStep]?.note}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        <button type="button" aria-pressed={autoPlaying} onClick={toggleSearchPlayback} disabled={prefersReducedMotion} title={prefersReducedMotion ? "Step through the walkthrough manually when reduced motion is enabled." : undefined} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-ember px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
          {autoPlaying ? <CirclePause aria-hidden="true" size={18} /> : <CirclePlay aria-hidden="true" size={18} />}
          Play full search walkthrough
        </button>
        <button type="button" onClick={nextSearchStep} disabled={atEnd} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold disabled:opacity-45">
          <StepForward aria-hidden="true" size={18} />
          Next search step
        </button>
        <button type="button" onClick={previousSearchStep} disabled={atStart} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold disabled:opacity-45">
          <StepBack aria-hidden="true" size={18} />
          Previous search step
        </button>
        <button type="button" onClick={resetSearch} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold">
          <RotateCcw aria-hidden="true" size={18} />
          Reset search
        </button>
      </div>
    </article>
  );
}

function DPGridVisual({ block }: { block: DiagramBlock }) {
  const [filled, setFilled] = useState(0);
  const [wave, setWave] = useState(0);
  const total = 20;
  const atStart = filled === 0;
  const atEnd = filled === total;

  return (
    <article id={block.id} className="scroll-mt-5 rounded-[24px] border-2 border-teal bg-paper/95 p-4 shadow-sketch">

      <h2 className="font-display text-3xl font-bold">{block.title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{block.prompt}</p>
      <p className="mt-3 inline-flex rounded-full border-2 border-ink bg-white px-3 py-1 text-sm font-bold text-teal">Cells {filled} of {total}</p>
      <svg
        role="img"
        aria-label="DP grid fill"
        data-animated-diagram="dp-grid"
        data-wave={wave}
        viewBox="0 0 360 220"
        className="animated-lesson-diagram lesson-visual mt-4 min-h-[220px] w-full rounded-[20px] border-2 border-ink"
      >
        {Array.from({ length: total }).map((_, index) => {
          const row = Math.floor(index / 5);
          const column = index % 5;
          const active = index < filled;
          const inWave = wave > 0 && index < 5;
          return (
            <g key={index} className={inWave ? "dp-wave-cell" : undefined} style={{ "--i": index } as CSSProperties}>
              <rect data-filled={active} x={42 + column * 56} y={28 + row * 42} width="46" height="32" rx="8" fill={active ? "var(--lesson-teal)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="2" />
              <text x={65 + column * 56} y={49 + row * 42} textAnchor="middle" fontSize="13" fontWeight="800" fill={active ? "var(--bb-on-action)" : "var(--bb-ink)"}>{index + 1}</text>
            </g>
          );
        })}
      </svg>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => { setWave(1); setFilled((current) => Math.max(current, 5)); }} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-teal px-4 py-2 text-sm font-bold text-white">
          <CirclePlay aria-hidden="true" size={16} />
          Play fill wave
        </button>
        <button type="button" onClick={() => { setWave(0); setFilled((current) => Math.min(current + 1, total)); }} disabled={atEnd} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold disabled:opacity-45">
          <StepForward aria-hidden="true" size={16} />
          Fill next cell
        </button>
        <button type="button" onClick={() => { setWave(0); setFilled((current) => Math.max(current - 1, 0)); }} disabled={atStart} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold disabled:opacity-45">
          <StepBack aria-hidden="true" size={16} />
          Back one cell
        </button>
        <button type="button" onClick={() => { setWave(0); setFilled(0); }} disabled={atStart} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold disabled:opacity-45">
          <RotateCcw aria-hidden="true" size={16} />
          Reset grid
        </button>
      </div>
       {filled > 0 ? <p aria-live="polite" className="mt-2 text-sm font-bold text-teal">Dependencies satisfied for {filled} {filled === 1 ? "cell" : "cells"}.</p> : null}
    </article>
  );
}
