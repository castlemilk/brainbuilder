import { useReducedMotion } from "../adaptive/games/motion";
import { CirclePause, CirclePlay, RotateCcw, StepBack, StepForward } from "../design/icons/glyphs";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { type SimulationBlock } from "@brainbuilder/courseware";
import { AnimatedLearningStage, type StageTone, toneBorderClass, toneFeedbackClass, toneButtonClass } from "./LearningStages";

export function SimulationBlockView({ block }: { block: SimulationBlock }) {
  if (block.id === "tree-rotation-3d") {
    return <ThreeTreeRotation block={block} />;
  }
  if (block.id === "greedy-intervals-rail") {
    return <IntervalRailStage block={block} />;
  }
  if (block.id === "backtrack-decision-tree") {
    return <BacktrackTreeStage block={block} />;
  }
  if (block.id === "union-find-merge") {
    return <UnionFindMergeStage block={block} />;
  }
  if (block.id === "topo-peel-layers") {
    return <TopoPeelStage block={block} />;
  }
  if (block.id === "coin-change-stage") {
    return <CoinChangeStage block={block} />;
  }
  if (block.id === "edit-distance-stage") {
    return <EditDistanceStage block={block} />;
  }

  return <AnimatedLearningStage block={block} />;
}

type AdvancedStageSpec = {
  id: string;
  kicker: string;
  tone: StageTone;
  steps: string[];
  feedback: string[];
  invariant: string;
  renderVisual: (step: number) => ReactNode;
  visualLabel: string;
};

function AdvancedTeachingStage({ block, spec }: { block: SimulationBlock; spec: AdvancedStageSpec }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const clampedStep = Math.min(step, spec.steps.length - 1);
  const atStart = clampedStep === 0;
  const atEnd = clampedStep === spec.steps.length - 1;

  useEffect(() => {
    if (!autoPlaying || prefersReducedMotion) {
      return;
    }
    if (atEnd) {
      setAutoPlaying(false);
      return;
    }
    const timeout = window.setTimeout(() => {
      setStep((current) => Math.min(current + 1, spec.steps.length - 1));
    }, 620);
    return () => window.clearTimeout(timeout);
  }, [atEnd, autoPlaying, clampedStep, prefersReducedMotion, spec.steps.length]);

  function nextStage() {
    setPlaying(true);
    setAutoPlaying(false);
    setStep((current) => Math.min(current + 1, spec.steps.length - 1));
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
    <article id={block.id} className={`scroll-mt-5 rounded-[24px] border-2 bg-paper/95 p-4 shadow-sketch ${toneBorderClass(spec.tone)}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>

          <h2 className="font-display text-3xl font-bold">{block.title}</h2>
        </div>
        <span className="rounded-full border border-line bg-white/55 px-3 py-1 text-sm font-bold">Stage {clampedStep + 1} of {spec.steps.length}</span>
      </div>
      <p className="mt-2 text-sm leading-6 text-muted">{block.successCriteria}</p>
      <svg
        role="img"
        aria-label={spec.visualLabel}
        data-animated-stage={block.id}
        data-stage-step={clampedStep}
        data-playing={playing || autoPlaying}
        data-invariant={spec.invariant}
        viewBox="0 0 420 240"
        className="animated-stage-visual lesson-visual mt-4 min-h-[230px] w-full rounded-[20px] border-2 border-ink"
      >
        {spec.renderVisual(clampedStep)}
        <text x="210" y="224" textAnchor="middle" fontSize="14" fontWeight="800" fill="oklch(var(--ink))">
          {spec.steps[clampedStep]}
        </text>
      </svg>
      <p aria-live="polite" className={`mt-3 rounded-2xl border px-3 py-2 text-sm font-bold ${toneFeedbackClass(spec.tone)}`}>
        {spec.feedback[clampedStep] ?? spec.feedback[0]}
      </p>
      <div className="mt-3 grid gap-2 md:grid-cols-4">
        {spec.steps.map((stageLabel, index) => (
          <button
            key={`${stageLabel}-${index}`}
            type="button"
            aria-pressed={index === clampedStep}
            onClick={() => {
              setPlaying(true);
              setAutoPlaying(false);
              setStep(index);
            }}
            className={`rounded-2xl border px-3 py-2 text-left text-sm font-bold transition ${index === clampedStep ? `${toneButtonClass(spec.tone)} border-ink` : "border-line bg-white/60 text-ink hover:border-ink"}`}
          >
            <span className="block text-xs uppercase opacity-75">Stage {index + 1}</span>
            {stageLabel}
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        <button type="button" aria-pressed={autoPlaying} onClick={toggleStagePlayback} disabled={prefersReducedMotion} title={prefersReducedMotion ? "Step through the walkthrough manually when reduced motion is enabled." : undefined} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50 ${toneButtonClass(spec.tone)}`}>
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
        <button type="button" onClick={resetStage} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold">
          <RotateCcw aria-hidden="true" size={18} />
          Reset stage
        </button>
      </div>
      <p className="mt-3 text-xs font-bold uppercase text-muted">Invariant: {spec.invariant}</p>
    </article>
  );
}

function IntervalRailStage({ block }: { block: SimulationBlock }) {
  const intervals = [
    { id: "A", start: 1, end: 4 },
    { id: "B", start: 2, end: 6 },
    { id: "C", start: 3, end: 7 },
    { id: "D", start: 5, end: 8 },
    { id: "E", start: 8, end: 10 }
  ];
  const spec: AdvancedStageSpec = {
    id: block.id,
    kicker: "Greedy rail",
    tone: "teal",
    invariant: "every committed interval stays compatible with the rest",
    steps: ["Sort by finish time", "Commit A (1-4)", "Skip B (2-6)", "Skip C (3-7)", "Commit D (5-8)", "Commit E (8-10)", "Three meetings locked"],
    feedback: [
      "A through E now read left to right by finish time: 4, 6, 7, 8, 10.",
      "A finishes first, so it can be exchanged into any optimal schedule. Commit it and remember time 4.",
      "B starts at 2, before A ends at 4. It overlaps the commitment, so it is skipped — nothing later is hurt.",
      "C starts at 3, still inside A. Skipping it costs nothing because D fits after A.",
      "D starts at 5, at or after A's end. Commit it and move the boundary to time 8.",
      "E starts exactly at 8, so it is compatible. Commit it and close the schedule.",
      "A, D, E is the largest compatible set. The exchange proof guarantees no schedule beats it."
    ],
    renderVisual: (step) => (
      <g>
        {intervals.map((interval, index) => {
          const committed = (index === 0 && step >= 1) || (index === 3 && step >= 4) || (index === 4 && step >= 5);
          const skipped = (index === 1 && step >= 2) || (index === 2 && step >= 3);
          const y = 42 + index * 34;
          const x1 = 60 + interval.start * 28;
          const x2 = 60 + interval.end * 28;
          return (
            <g key={interval.id}>
              <rect data-committed={committed} data-skipped={skipped} x={x1} y={y} width={Math.max(x2 - x1, 14)} height="20" rx="9" fill={committed ? "var(--lesson-teal)" : skipped ? "oklch(var(--ink) / 0.14)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="2" />
              <text x={(x1 + x2) / 2} y={y + 14} textAnchor="middle" fontSize="11" fontWeight="800" fill={committed ? "var(--bb-on-action)" : "var(--bb-ink)"}>{interval.id} {interval.start}-{interval.end}</text>
            </g>
          );
        })}
        {step >= 1 ? <line x1={60 + [0, 4, 4, 4, 8, 8, 8][step] * 28} y1="30" x2={60 + [0, 4, 4, 4, 8, 8, 8][step] * 28} y2="212" stroke="oklch(var(--ember))" strokeWidth="3" strokeDasharray="6 5" /> : null}
      </g>
    ),
    visualLabel: "Interval rail greedy walkthrough"
  };
  return <AdvancedTeachingStage block={block} spec={spec} />;
}

function BacktrackTreeStage({ block }: { block: SimulationBlock }) {
  const spec: AdvancedStageSpec = {
    id: block.id,
    kicker: "Decision walkthrough",
    tone: "violet",
    invariant: "pruned branches were already impossible, so nothing valid is lost",
    steps: ["Start at the empty pick", "Choose 1, then 2", "Overshoot: prune +3", "Unchoose back to [1]", "Choose 3: hit the target", "Record [1,3], unchoose", "Exclude branches explored"],
    feedback: [
      "The subset-sum target is 4 over candidates 1, 2, 3. The empty pick sums to 0.",
      "Include 1 (sum 1), then include 2 (sum 3). One more inclusion would test the prune.",
      "Including 3 would push the sum to 6, past the target. The branch dies before it is explored.",
      "Unchoose 2 to restore the shared picks list: the state is back to [1] with sum 1.",
      "Include 3 from [1]: the sum lands exactly on 4 — a full valid subset.",
      "Record [1,3], then unchoose 3 so the shared list is clean for the next branch.",
      "The exclude branches replay the same loop without 1, finding [3] and nothing else new. Search closes."
    ],
    renderVisual: (step) => {
      const nodes = [
        { label: "[]", x: 210, y: 40 },
        { label: "[1]", x: 120, y: 92 },
        { label: "[]", x: 316, y: 92 },
        { label: "[1,2]", x: 78, y: 144 },
        { label: "[1,3]", x: 162, y: 144 },
        { label: "[2]", x: 274, y: 144 },
        { label: "[3]", x: 352, y: 144 }
      ];
      const edges: Array<[number, number]> = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
      const activeByStep: number[][] = [[0], [0, 1, 3], [0, 1, 3], [0, 1], [0, 1, 4], [0, 1, 4], [0, 1, 2, 4, 5, 6]];
      const active = activeByStep[Math.min(step, activeByStep.length - 1)] ?? [0];
      const pruned = step >= 2 && step <= 3;
      return (
        <g>
          {edges.map(([from, to]) => (
            <line key={`${from}-${to}`} x1={nodes[from].x} y1={nodes[from].y + 14} x2={nodes[to].x} y2={nodes[to].y - 14} stroke="oklch(var(--ink) / 0.25)" strokeWidth="3" strokeLinecap="round" />
          ))}
          {nodes.map((node, index) => {
            const isActive = active.includes(index);
            const isHit = index === 4 && step >= 4;
            return (
              <g key={node.label + index} transform={`translate(${node.x} ${node.y})`} className={isActive ? "stage-node-active" : "stage-node-idle"} style={{ "--i": index } as CSSProperties}>
                <rect data-active={isActive} data-hit={isHit} x="-34" y="-16" width="68" height="32" rx="11" fill={isHit ? "var(--lesson-teal)" : isActive ? "var(--lesson-violet)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="2" />
                <text y="5" textAnchor="middle" fontSize="12" fontWeight="800" fill={isActive || isHit ? "var(--bb-on-action)" : "var(--bb-ink)"}>{node.label}</text>
              </g>
            );
          })}
          {pruned ? <text x="78" y="188" textAnchor="middle" fontSize="12" fontWeight="800" fill="oklch(var(--ember))">pruned: 3 + 3 = 6 &gt; 4</text> : null}
        </g>
      );
    },
    visualLabel: "Backtracking subset-sum decision walkthrough"
  };
  return <AdvancedTeachingStage block={block} spec={spec} />;
}

function UnionFindMergeStage({ block }: { block: SimulationBlock }) {
  const spec: AdvancedStageSpec = {
    id: block.id,
    kicker: "Union walkthrough",
    tone: "ember",
    invariant: "each union merges two roots, so the component count drops by one",
    steps: ["Five singletons", "Union A and B", "Union C and D", "Find B meets find C", "Clusters merge", "Two components remain", "Redundant edge check"],
    feedback: [
      "A, B, C, D, E each point at themselves: five components, five roots.",
      "find(A) and find(B) return different roots, so B's root attaches to A. One union, one fewer component.",
      "C and D merge the same way. Four components remain: {A,B}, {C,D}, {E}.",
      "Edge B-C asks find on both ends: B reaches root A while C reaches root C — different roots, so a union is legal.",
      "Root C now points at root A. The two clusters collapse into {A,B,C,D} and the count drops again.",
      "Two components remain: the merged quartet and lone E.",
      "Any further edge inside {A,B,C,D} would find equal roots — that redundant edge can never reduce the count."
    ],
    renderVisual: (step) => {
      const nodes = [
        { id: "A", x: 70, y: 60 },
        { id: "B", x: 150, y: 60 },
        { id: "C", x: 250, y: 60 },
        { id: "D", x: 330, y: 60 },
        { id: "E", x: 210, y: 160 }
      ];
      const linkGroups: number[][] = [[], [0, 1], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3]];
      const linked = linkGroups[Math.min(step, linkGroups.length - 1)] ?? [];
      const links: Array<[number, number]> = [[0, 1], [2, 3], [1, 2]];
      const shownLinks = links.filter((_, index) => (step >= 5 ? true : index < Math.max(step - 0, 0)));
      return (
        <g>
          {shownLinks.map(([from, to]) => (
            <line key={`${from}-${to}`} x1={nodes[from].x} y1={nodes[from].y} x2={nodes[to].x} y2={nodes[to].y} stroke="oklch(var(--ember))" strokeWidth="4" strokeLinecap="round" />
          ))}
          {nodes.map((node, index) => {
            const isRoot = index === 0 || (index === 4 && step >= 1);
            const isActive = linked.includes(index);
            return (
              <g key={node.id} transform={`translate(${node.x} ${node.y})`} className={isActive ? "stage-node-active" : "stage-node-idle"} style={{ "--i": index } as CSSProperties}>
                <circle data-root={isRoot} data-active={isActive} r="24" fill={isRoot ? "var(--lesson-ember)" : isActive ? "var(--bb-danger-surface)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="3" />
                <text y="6" textAnchor="middle" fontSize="14" fontWeight="800" fill={isRoot ? "var(--bb-on-action)" : "var(--bb-ink)"}>{node.id}</text>
              </g>
            );
          })}
          {step >= 1 ? <text x="210" y="196" textAnchor="middle" fontSize="13" fontWeight="800" fill="oklch(var(--muted))">components: {[5, 4, 3, 3, 2, 2, 2][Math.min(step, 6)]}</text> : null}
        </g>
      );
    },
    visualLabel: "Union-find component merge walkthrough"
  };
  return <AdvancedTeachingStage block={block} spec={spec} />;
}

function TopoPeelStage({ block }: { block: SimulationBlock }) {
  const spec: AdvancedStageSpec = {
    id: block.id,
    kicker: "In-degree peel",
    tone: "teal",
    invariant: "only zero in-degree nodes peel, so prerequisites always land first",
    steps: ["Read the in-degrees", "Peel A", "Peel B", "Peel C", "Peel D", "Peel E", "Order complete"],
    feedback: [
      "A starts with in-degree 0; B carries 1, C carries 2, and D and E each carry 1 unpaid prerequisite.",
      "A is the only safe output. Subtract its edges: B drops to zero while C still waits on B.",
      "B peels next and releases its edge into C. C finally drops to in-degree zero.",
      "C peels and unlocks D, its only dependent in the graph.",
      "D peels and unlocks E, the last node standing.",
      "E peels. The queue is empty and every node made it out, so no cycle exists.",
      "Order A, B, C, D, E: every edge points forward, exactly what a topological order promises."
    ],
    renderVisual: (step) => {
      const nodes = [
        { id: "A", x: 60, y: 120 },
        { id: "B", x: 150, y: 70 },
        { id: "C", x: 150, y: 170 },
        { id: "D", x: 250, y: 120 },
        { id: "E", x: 344, y: 120 }
      ];
      const edges: Array<[number, number]> = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4]];
      const peeledByStep: number[][] = [[], [0], [0, 1], [0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4]];
      const peeled = peeledByStep[Math.min(step, peeledByStep.length - 1)] ?? [];
      const indegrees = [
        [0, 1, 2, 1, 1],
        [0, 0, 1, 1, 1],
        [0, 0, 0, 1, 1],
        [0, 0, 0, 0, 1],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0]
      ][Math.min(step, 6)] ?? [0, 0, 0, 0, 0];
      return (
        <g>
          {edges.map(([from, to]) => {
            const fromPeeled = peeled.includes(from);
            return (
              <line key={`${from}-${to}`} x1={nodes[from].x + 20} y1={nodes[from].y} x2={nodes[to].x - 20} y2={nodes[to].y} stroke={fromPeeled ? "oklch(var(--teal))" : "oklch(var(--ink) / 0.25)"} strokeWidth="4" strokeLinecap="round" strokeDasharray={fromPeeled ? undefined : "7 5"} />
            );
          })}
          {nodes.map((node, index) => {
            const isPeeled = peeled.includes(index);
            const isNext = !isPeeled && indegrees[index] === 0;
            return (
              <g key={node.id} transform={`translate(${node.x} ${node.y})`} className={isPeeled || isNext ? "stage-node-active" : "stage-node-idle"} style={{ "--i": index } as CSSProperties}>
                <circle data-peeled={isPeeled} data-next={isNext} r="24" fill={isPeeled ? "var(--lesson-teal)" : isNext ? "var(--lesson-ember)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="3" />
                <text y="5" textAnchor="middle" fontSize="14" fontWeight="800" fill={isPeeled || isNext ? "var(--bb-on-action)" : "var(--bb-ink)"}>{node.id}</text>
                <text y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="oklch(var(--muted))">in {indegrees[index]}</text>
              </g>
            );
          })}
        </g>
      );
    },
    visualLabel: "Topological in-degree peel walkthrough"
  };
  return <AdvancedTeachingStage block={block} spec={spec} />;
}

function CoinChangeStage({ block }: { block: SimulationBlock }) {
  const coins = [1, 3, 4];
  const minCoins = [0, 1, 2, 1, 1, 2, 2];
  const spec: AdvancedStageSpec = {
    id: block.id,
    kicker: "Greedy to table",
    tone: "ember",
    invariant: "every amount reads only smaller amounts, so one pass answers them all",
    steps: ["Greedy grabs 4", "Greedy finishes 4+1+1", "But 3+3 = 6", "Seed minCoins[0] = 0", "Fill amounts 1 to 6", "Answer: 2 coins"],
    feedback: [
      "Amount 6 with coins [1,3,4]. Greedy's rule: take the biggest coin that fits — that is 4.",
      "The remainder is 2, and only 1s fit now: 4+1+1. Three coins, and greedy is locked in.",
      "Meanwhile 3+3 makes 6 with two coins. Greedy never reconsiders its first grab — that is the failure DP fixes.",
      "The table over amounts starts trivially: making 0 costs 0. Every other amount is unknown.",
      "Each amount asks every fitting coin: 1 + minCoins[a - coin]. The row settles to [0,1,2,1,1,2,2].",
      "minCoins[6] = 2 — the 3+3 solution the table found by considering every coin, not just the biggest."
    ],
    renderVisual: (step) => (
      <g>
        {coins.map((coin, index) => {
          const greedyPick = step <= 1 && coin === 4;
          const betterPick = step === 2 && coin === 3;
          const active = greedyPick || betterPick;
          return (
            <g key={coin} transform={`translate(${86 + index * 84} 44)`} className={active ? "stage-node-active" : "stage-node-idle"} style={{ "--i": index } as CSSProperties}>
              <circle data-active={active} r="24" fill={active ? "var(--lesson-ember)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="3" />
              <text y="6" textAnchor="middle" fontSize="15" fontWeight="800" fill={active ? "var(--bb-on-action)" : "var(--bb-ink)"}>{coin}</text>
              <text y="42" textAnchor="middle" fontSize="10" fontWeight="800" fill="oklch(var(--muted))">coin</text>
            </g>
          );
        })}
        {step >= 2 ? <text x="210" y="106" textAnchor="middle" fontSize="13" fontWeight="800" fill="oklch(var(--teal))">greedy: 3 coins vs 3+3: 2 coins</text> : step >= 1 ? <text x="210" y="106" textAnchor="middle" fontSize="13" fontWeight="800" fill="oklch(var(--ember))">greedy holds 4+1+1</text> : null}
        {minCoins.map((value, amount) => {
          const show = step >= 5 || (step >= 4 && amount <= 3);
          return (
            <g key={amount} transform={`translate(${44 + amount * 54} 176)`}>
              <rect data-filled={show} x="-22" y="-18" width="44" height="36" rx="9" fill={show ? "var(--lesson-ember)" : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="2" />
              <text y="5" textAnchor="middle" fontSize="13" fontWeight="800" fill={show ? "var(--bb-on-action)" : "var(--bb-ink)"}>{show ? value : "?"}</text>
              <text y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="oklch(var(--muted))">a={amount}</text>
            </g>
          );
        })}
        <text x="210" y="146" textAnchor="middle" fontSize="12" fontWeight="800" fill="oklch(var(--muted))">minCoins[a] = 1 + best(a − coin)</text>
      </g>
    ),
    visualLabel: "Coin change greedy failure and DP fill walkthrough"
  };
  return <AdvancedTeachingStage block={block} spec={spec} />;
}

function EditDistanceStage({ block }: { block: SimulationBlock }) {
  const top = ["k", "i", "t", "t", "e", "n"];
  const bottom = ["s", "i", "t", "t", "i", "n", "g"];
  const ops = ["replace", "match", "match", "match", "replace", "match", "insert"];
  const spec: AdvancedStageSpec = {
    id: block.id,
    kicker: "Alignment walk",
    tone: "teal",
    invariant: "matching characters lock for free; every mismatch pays exactly one edit",
    steps: ["Align both words", "i, t, t, n lock free", "k vs s — replace (1)", "e vs i — replace (2)", "Insert g (3)", "Distance: 3"],
    feedback: [
      "kitten above, sitting below. Walk both words with one pointer each and settle every column.",
      "The i, t, t, n columns agree character-for-character — each lock is free and inherits the shorter prefixes' cost.",
      "k cannot become s by locking, so pay one replace and move both pointers past the column.",
      "e versus i is the second disagreement: one more replace, both pointers advance.",
      "The bottom word still has g with nothing above it — pay one insert and only the bottom pointer moves.",
      "Two replaces plus one insert: kitten becomes sitting at distance 3, exactly what dp[6][7] reports."
    ],
    renderVisual: (step) => (
      <g>
        {top.map((letter, index) => {
          const op = ops[index];
          const settled = (op === "match" && step >= 2) || (op === "replace" && step >= 3 + (index >= 4 ? 1 : 0));
          return (
            <g key={`t-${index}`} transform={`translate(${64 + index * 50} 66)`}>
              <rect data-settled={settled} x="-17" y="-18" width="34" height="36" rx="8" fill={settled ? (op === "match" ? "var(--lesson-teal)" : "var(--lesson-ember)") : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="2" />
              <text y="6" textAnchor="middle" fontSize="14" fontWeight="800" fill={settled ? "var(--bb-on-action)" : "var(--bb-ink)"}>{letter}</text>
              <path d="M0 20 V50" stroke={settled ? (op === "match" ? "oklch(var(--teal))" : "oklch(var(--ember))") : "oklch(var(--ink) / 0.2)"} strokeWidth="3" strokeDasharray={op === "replace" && settled ? "5 4" : undefined} />
            </g>
          );
        })}
        {bottom.map((letter, index) => {
          const op = ops[index];
          const settled = (op === "match" && step >= 2) || (op === "replace" && step >= 3 + (index >= 5 ? 1 : 0)) || (op === "insert" && step >= 5);
          return (
            <g key={`b-${index}`} transform={`translate(${64 + index * 50} 128)`}>
              <rect data-settled={settled} x="-17" y="-18" width="34" height="36" rx="8" fill={settled ? (op === "match" ? "var(--lesson-teal)" : "var(--lesson-ember)") : "var(--bb-surface)"} stroke="oklch(var(--ink))" strokeWidth="2" />
              <text y="6" textAnchor="middle" fontSize="14" fontWeight="800" fill={settled ? "var(--bb-on-action)" : "var(--bb-ink)"}>{letter}</text>
            </g>
          );
        })}
        {step >= 1 ? <text x="210" y="176" textAnchor="middle" fontSize="13" fontWeight="800" fill={step >= 5 ? "oklch(var(--teal))" : "oklch(var(--muted))"}>{step >= 5 ? "distance: 3 (2 replace + 1 insert)" : step >= 3 ? "paid edits so far: " + Math.min(Math.max(step - 2, 0), 3) : "paid edits: 0"}</text> : null}
      </g>
    ),
    visualLabel: "Edit distance alignment walkthrough"
  };
  return <AdvancedTeachingStage block={block} spec={spec} />;
}

function drawTreeFallback(canvas: HTMLCanvasElement, rotationStep: number) {
  if (canvas.clientWidth === 0 && canvas.clientHeight === 0) {
    return;
  }
  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  const width = Math.max(canvas.clientWidth, 320);
  const height = Math.max(canvas.clientHeight, 260);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#f7f1e4";
  context.fillRect(0, 0, width, height);
  context.strokeStyle = "#34302b";
  context.lineWidth = 3;
  context.lineCap = "round";

  const offset = Math.max(-1, Math.min(1, rotationStep)) * 18;
  const nodes = [
    [width * 0.28, height * 0.62],
    [width * 0.5 + offset, height * 0.28],
    [width * 0.72, height * 0.62],
    [width * 0.61, height * 0.82]
  ];
  for (const [from, to] of [[0, 1], [1, 2], [2, 3]] as const) {
    context.beginPath();
    context.moveTo(nodes[from][0], nodes[from][1]);
    context.lineTo(nodes[to][0], nodes[to][1]);
    context.stroke();
  }
  for (const [x, y] of nodes) {
    context.beginPath();
    context.fillStyle = "#4d9d94";
    context.arc(x, y, 20, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  context.fillStyle = "#ffffff";
  context.font = "800 14px Onest, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  nodes.forEach(([x, y], index) => context.fillText(String(index + 1), x, y));
}

function ThreeTreeRotation({ block }: { block: SimulationBlock }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rotationStep, setRotationStep] = useState(0);
  const [threeReady, setThreeReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let renderer: import("three").WebGLRenderer | null = null;
    const canvas = canvasRef.current;
    if (!canvas || typeof window.WebGLRenderingContext === "undefined") {
      if (canvas) drawTreeFallback(canvas, rotationStep);
      setThreeReady(false);
      return;
    }

    import("three")
      .then((THREE) => {
        if (cancelled || !canvas) return;
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        const width = Math.max(canvas.clientWidth, 320);
        const height = Math.max(canvas.clientHeight, 260);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height, false);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
        camera.position.set(0, 1.2, 6);
        scene.add(new THREE.AmbientLight(0xffffff, 1.2));

        const group = new THREE.Group();
        const material = new THREE.MeshNormalMaterial();
        const nodes = [
          [-1.6, 0.2, 0],
          [0, 1.2, 0],
          [1.6, 0.2, 0],
          [0.8, -1, 0]
        ];
        for (const [xPos, yPos, zPos] of nodes) {
          const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), material);
          sphere.position.set(xPos, yPos, zPos);
          group.add(sphere);
        }
        group.rotation.z = rotationStep * 0.32;
        scene.add(group);

        renderer.render(scene, camera);
        setThreeReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          drawTreeFallback(canvas, rotationStep);
          setThreeReady(false);
        }
      });

    return () => {
      cancelled = true;
      renderer?.dispose();
    };
  }, [rotationStep]);

  return (
    <article id={block.id} className="scroll-mt-5 rounded-[24px] border-2 border-violet bg-paper/95 p-4 shadow-sketch">

      <h2 className="font-display text-3xl font-bold">{block.title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{block.successCriteria}</p>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Three tree rotation scene"
        data-renderer="three"
        data-animated-diagram="tree-rotation"
        data-rotation={rotationStep}
        className="animated-lesson-diagram course-three-scene mt-4 min-h-[280px] w-full rounded-[20px] border-2 border-ink"
      />
      <p aria-live="polite" className="mt-2 text-xs font-bold text-muted">
        {threeReady ? "Interactive 3D scene ready." : "3D is unavailable here, so a 2D rotation view is shown instead."}
      </p>
      <div className="mt-3 grid gap-2 rounded-2xl border border-line bg-white/55 p-3 text-sm font-bold md:grid-cols-3">
        <span>1. promote the right child</span>
        <span>2. slide the old root left</span>
        <span>3. keep the middle subtree ordered</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setRotationStep((current) => current + 1)} className="rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold">
          Rotate left
        </button>
        <button type="button" onClick={() => setRotationStep((current) => current - 1)} className="rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold">
          Rotate right
        </button>
        <button type="button" onClick={() => setRotationStep(0)} disabled={rotationStep === 0} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-bold disabled:opacity-45">
          <RotateCcw aria-hidden="true" size={16} />
          Reset rotation
        </button>
      </div>
      {rotationStep !== 0 ? <p className="mt-2 text-sm font-bold text-violet">Rotation applied. Inorder preserved: sorted order still reads 1, 2, 3, 4, 5.</p> : null}
    </article>
  );
}
