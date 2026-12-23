import { PlayHub, LabPicker } from "../practice/PlayHub";
import { explorationWorlds, type LearningHome, type Playground } from "@brainbuilder/learning-model";
import { ExplorationWorld } from "../worlds";
import { useState, type ComponentType } from "react";
import { type Navigate } from "../lib/navigation";
import { ArrowLeft } from "../design/icons/glyphs";
import { RouteLink } from "./RouteLink";

type LabProps = { playground: Playground };

const labViews: Record<Playground["interaction"], ComponentType<LabProps>> = {
  "swap-bars": SortingGame,
  "trace-tree": TreeTraceGame,
  "fill-table": FillTableGame,
  "dp-memo": DPMemoGame,
  "dijkstra-frontier": DijkstraFrontierGame,
  "collapse-tree": CollapseTreeGame,
  "pick-state": PickStateGame,
  "build-recurrence": RecurrenceBuilderGame,
  "greedy-interval": GreedyIntervalGame,
  "union-find": UnionFindGame,
  "topo-peel": TopoPeelGame,
};

function LabHeading({ playground }: LabProps) {
  return (
    <header className="lab-heading">
      <h2>{playground.title}</h2>
      <p>{playground.description}</p>
    </header>
  );
}

export function PlayPage({ home, labId, worldId, onNavigate }: { home: LearningHome; labId?: string; worldId?: string; onNavigate: Navigate }) {
  const world = explorationWorlds.find((item) => item.id === worldId);

  if (world) {
    return <ExplorationWorld key={world.id} worldId={world.id} onBack={() => onNavigate("/play")} />;
  }

  const unavailableWorld = worldId !== undefined;
  const showHub = unavailableWorld || labId === undefined;
  const labs = home.playgrounds.filter(item => Object.hasOwn(labViews, item.interaction));
  const playground = showHub ? undefined : labs.find(item => item.id === labId);
  const Game = playground && labViews[playground.interaction];
  return (
    <section className="play-page">
      {showHub ? (
        <PlayHub onNavigate={onNavigate} unavailableWorld={unavailableWorld} />
      ) : (
        <RouteLink className="practice-back" to="/play" onNavigate={onNavigate}>
          <ArrowLeft size={18} aria-hidden="true" />Back to Games
        </RouteLink>
      )}
      <LabPicker labs={labs} selectedId={playground?.id} onNavigate={onNavigate} pageHeading={!showHub} />
      {playground && Game && <Game key={playground.id} playground={playground} />}
    </section>
  );
}

function SortingGame({ playground }: LabProps) {
  const [bars, setBars] = useState([42, 74, 56, 96, 34]);
  const [selected, setSelected] = useState<number[]>([]);
  const [swaps, setSwaps] = useState(0);
  const [announcement, setAnnouncement] = useState("Pick a bar to compare. Swap two out-of-order bars and watch the sequence settle.");
  const compares = swaps;

  function selectBar(index: number) {
    const next = selected.includes(index) ? selected.filter((item) => item !== index) : [...selected, index].slice(-2);
    if (next.length === 2) {
      setBars((current) => {
        const copy = [...current];
        const [first, second] = next;
        if (first === undefined || second === undefined) {
          return current;
        }
        [copy[first], copy[second]] = [copy[second], copy[first]];
        return copy;
      });
      setSwaps((value) => value + 1);
      setAnnouncement(`Swapped bar ${(next[0] ?? 0) + 1} and bar ${(next[1] ?? 0) + 1}. The taller bar keeps its place; your job is making big values sink right.`);
      setSelected([]);
      return;
    }
    setSelected(next);
    if (next.length === 1) {
      setAnnouncement(`Bar ${(next[0] ?? 0) + 1} selected — pick a partner to compare.`);
    }
  }

  return (
    <div className="lab-panel">
      <div className="lab-layout">
        <div className="lab-copy">
          <LabHeading playground={playground} />
          <div className="lab-stats">
            <div><span>Swaps</span><span>{swaps}</span></div>
            <div><span>Comparisons</span><span>{compares}</span></div>
          </div>
        </div>
        <div className="lab-stage lab-bars">
          {bars.map((height, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Select bar ${index + 1}`}
              aria-pressed={selected.includes(index)}
              onClick={() => selectBar(index)}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm font-bold lab-muted" aria-live="polite">{announcement}</p>
    </div>
  );
}

function DPMemoGame({ playground }: LabProps) {
  const cells = [
    ["F0", "0", "base"],
    ["F1", "1", "base"],
    ["F2", "1", "F0 + F1"],
    ["F3", "2", "F1 + F2"],
    ["F4", "3", "F2 + F3"],
    ["F5", "5", "F3 + F4"],
    ["F6", "8", "F4 + F5"],
    ["F7", "13", "F5 + F6"]
  ] as const;
  const [unlocked, setUnlocked] = useState(2);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("Base cases seeded. Choose the next cell whose dependencies are ready.");
  const complete = unlocked === cells.length;

  function chooseCell(index: number) {
    if (index < 2) {
      setFeedback("Those are base cases. They are already memoized.");
      return;
    }
    if (index === unlocked) {
      const next = unlocked + 1;
      setUnlocked(next);
      setFeedback(next === cells.length ? "Memo complete. Every subproblem was solved exactly once." : `${cells[index]?.[0]} unlocked from ${cells[index]?.[2]}. Pick the next ready state.`);
      return;
    }
    setMistakes((current) => current + 1);
    setFeedback(`Not yet. ${cells[index]?.[0]} depends on an earlier cell. Follow the frontier left to right.`);
  }

  return (
    <section className="lab-panel">
      <div className="lab-layout">
        <div className="lab-copy">
          <LabHeading playground={playground} />
          <div className="lab-stats">
            <div><span>Solved</span><span>{unlocked}/{cells.length}</span></div>
            <div><span>Missteps</span><span>{mistakes}</span></div>
          </div>
        </div>
        <div className="lab-stage lab-memo" aria-label={`Memo table. ${unlocked} of ${cells.length} cells solved.`}>
          {cells.map(([id, value, dependency], index) => {
            const active = index < unlocked;
            const next = index === unlocked && !complete;
            return (
              <button key={id} type="button" aria-label={`DP cell ${id}`} aria-pressed={active} onClick={() => chooseCell(index)} className="lab-choice min-h-28" data-ready={next}>
                <span className="text-xs font-black uppercase">{id}</span>
                <span className="font-display text-3xl font-bold">{active ? value : "?"}</span>
                <span className="text-xs font-semibold">{dependency}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className={`mt-3 text-sm font-bold ${complete ? "lab-success" : "lab-feedback"}`} aria-live="polite">{feedback}</p>
    </section>
  );
}

function DijkstraFrontierGame({ playground }: LabProps) {
  const nodes = [
    ["B", "2", "0 + 2"],
    ["A", "4", "0 + 4"],
    ["C", "5", "2 + 3"],
    ["D", "6", "4 + 2"]
  ] as const;
  const order = ["B", "A", "C", "D"];
  const [settled, setSettled] = useState(["S"]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("Start node S is settled. Choose the smallest tentative distance.");
  const complete = settled.length === order.length + 1;

  function chooseNode(node: string) {
    const expected = order[settled.length - 1];
    if (node !== expected) {
      setMistakes((current) => current + 1);
      setFeedback(`Not yet. ${expected} has the smallest known distance. Dijkstra settles the cheapest frontier node first.`);
      return;
    }
    const next = [...settled, node];
    setSettled(next);
    setFeedback(next.length === order.length + 1 ? "Route settled. Every shortest distance is now safe to lock." : `${node} settled. Relax its outgoing edges, then choose the next cheapest node.`);
  }

  return (
    <section className="lab-panel">
      <div className="lab-layout">
        <div className="lab-copy">
          <LabHeading playground={playground} />
          <div className="lab-stats">
            <div><span>Settled</span><span>{settled.length}/{order.length + 1}</span></div>
            <div><span>Missteps</span><span>{mistakes}</span></div>
          </div>
        </div>
        <div className="lab-stage">
          <div className="lab-frontier">
            <div className="lab-source">S<span className="block text-xs">0</span></div>
            {nodes.map(([id, distance, note]) => (
              <button key={id} type="button" aria-label={`Settle node ${id}`} aria-pressed={settled.includes(id)}
                onClick={() => chooseNode(id)} className="lab-choice min-h-24">
                <span className="font-display text-2xl font-bold">{id}</span>
                <span className="font-bold">{distance}</span>
                <span className="text-xs font-semibold">{note}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className={`mt-3 text-sm font-bold ${complete ? "lab-success" : "lab-feedback"}`} aria-live="polite">{feedback}</p>
      <p className="mt-1 text-sm font-bold lab-muted">Settled: {settled.join(" -> ")}</p>
    </section>
  );
}

function CollapseTreeGame({ playground }: LabProps) {
  const rows = [
    [{ id: "n0", value: 5 }],
    [{ id: "n1", value: 4 }, { id: "n2", value: 3 }],
    [{ id: "n3", value: 3 }, { id: "n4", value: 2 }, { id: "n5", value: 2 }, { id: "n6", value: 1 }],
    [{ id: "n7", value: 2 }, { id: "n8", value: 1 }, { id: "n9", value: 1 }, { id: "n10", value: 0 }, { id: "n11", value: 1 }, { id: "n12", value: 0 }],
    [{ id: "n13", value: 1 }, { id: "n14", value: 0 }]
  ];
  const parentOf: Record<string, string | undefined> = {
    n1: "n0", n2: "n0",
    n3: "n1", n4: "n1", n5: "n2", n6: "n2",
    n7: "n3", n8: "n3", n9: "n4", n10: "n4", n11: "n5", n12: "n5",
    n13: "n7", n14: "n7"
  };
  const childrenOf: Record<string, string[]> = {};
  for (const [child, parent] of Object.entries(parentOf)) {
    if (!parent) {
      continue;
    }
    childrenOf[parent] = [...(childrenOf[parent] ?? []), child];
  }
  const fibValues: Record<number, number> = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 3, 5: 5 };
  const allNodes = rows.flat();
  const [computed, setComputed] = useState<string[]>([]);
  const [memoOn, setMemoOn] = useState(false);
  const [memoValues, setMemoValues] = useState<number[]>([]);
  const [computations, setComputations] = useState(0);
  const [memoHits, setMemoHits] = useState(0);
  const [feedback, setFeedback] = useState("Naive mode: every call computes from scratch. Solve leaves first — a call can only return when its children have.");
  const complete = computed.includes("n0");

  function computeNode(value: number) {
    const nodesLikeMe = allNodes.filter((node) => node.value === value).map((node) => node.id);
    setComputed((current) => [...new Set([...current, ...nodesLikeMe])]);
    setMemoValues((current) => [...new Set([...current, value])]);
  }

  function chooseNode(id: string, value: number) {
    if (computed.includes(id)) {
      setFeedback(`fib(${value}) is already solved here.`);
      return;
    }
    if (memoOn && memoValues.includes(value)) {
      const twins = allNodes.filter((node) => node.value === value && !computed.includes(node.id));
      setComputed((current) => [...current, ...twins.map((node) => node.id)]);
      setMemoHits((current) => current + twins.length);
      setFeedback(`Memo hit: fib(${value}) came back for free. ${twins.length} ${twins.length === 1 ? "call" : "calls"} skipped the tree entirely.`);
      return;
    }
    const children = childrenOf[id] ?? [];
    const blocked = children.filter((child) => !computed.includes(child));
    if (blocked.length) {
      setFeedback(`Not yet. fib(${value}) must wait for its own children — recursion computes depth-first.`);
      return;
    }
    setComputations((current) => current + 1);
    if (memoOn) {
      computeNode(value);
      setFeedback(`Computed fib(${value}) = ${fibValues[value]} once and stored it. Every other fib(${value}) in the tree is now free.`);
    } else {
      setComputed((current) => [...current, id]);
      setFeedback(`Computed fib(${value}) = ${fibValues[value]} the hard way. Every other fib(${value}) occurrence still owes its own full computation.`);
    }
  }

  return (
    <section className="lab-panel">
      <div className="lab-layout">
        <div className="lab-copy">
          <LabHeading playground={playground} />
          <div className="lab-stats">
            <div><span>Solved calls</span><span>{computed.length}/{allNodes.length}</span></div>
            <div><span>Full computations</span><span>{computations}</span></div>
            <div><span>Memo hits</span><span>{memoHits}</span></div>
          </div>
          <button
            type="button"
            aria-pressed={memoOn}
            onClick={() => {
              setMemoOn((current) => !current);
              setFeedback(memoOn ? "Memo off — back to naive calls." : "Memo on. The first solve of any value stores it; repeats become free lookups.");
            }}
            className="lab-choice"
          >
            {memoOn ? "Memo unlocked" : "Unlock the memo"}
          </button>
        </div>
        <div className="lab-stage">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex flex-wrap justify-center gap-2" aria-label={`Recursion depth ${rowIndex}`}>
              {row.map((node) => {
                const done = computed.includes(node.id);
                const isMemo = memoValues.includes(node.value);
                const children = childrenOf[node.id] ?? [];
                const ready = memoOn && isMemo || children.every((child) => computed.includes(child));
                return (
                  <button key={node.id} type="button" aria-label={`Call fib(${node.value})`} aria-pressed={done} onClick={() => chooseNode(node.id, node.value)} className="lab-choice min-h-16 w-16" data-ready={ready}>
                    <span className="text-xs font-black">fib({node.value})</span>
                    <span className="font-display text-xl font-bold">{done ? fibValues[node.value] : "?"}</span>
                  </button>
                );
              })}
            </div>
          ))}
          <p className="text-center text-sm font-bold lab-muted">Naive fib(5) makes 15 calls for 6 distinct questions.</p>
        </div>
      </div>
      <p className={`mt-3 text-sm font-bold ${complete ? "lab-success" : "lab-feedback"}`} aria-live="polite">{complete ? `Root solved. ${computations} full computation${computations === 1 ? "" : "s"} + ${memoHits} memo hit${memoHits === 1 ? "" : "s"}${computations + memoHits < 15 ? " — the memo just paid for itself." : ""}` : feedback}</p>
    </section>
  );
}

function PickStateGame({ playground }: LabProps) {
  const rounds = [
    {
      scenario: "Pack items into a bag of capacity W, maximizing value. What state identifies one subproblem?",
      options: [
        { id: "items-capacity", label: "(items considered so far, remaining capacity)", correct: true, note: "Right. Two dimensions capture both decisions: which items remain eligible and how much room is left." },
        { id: "capacity-only", label: "(remaining capacity)", correct: false, note: "Two prefixes with the same remaining capacity can hold different achievable values — state (2, cap=3) and state (4, cap=3) differ." },
        { id: "value-only", label: "(value accumulated so far)", correct: false, note: "Same value, different remaining capacity: 6 units of value in a nearly-full bag and in an empty bag leave very different futures." }
      ]
    },
    {
      scenario: "Longest common subsequence of two strings A and B. What state identifies one subproblem?",
      options: [
        { id: "two-prefixes", label: "(prefix length i of A, prefix length j of B)", correct: true, note: "Right. Both walk positions matter: the answer for (i, j) reads diagonal, up, and left neighbors." },
        { id: "one-prefix", label: "(prefix length i of A only)", correct: false, note: "LCS(A[:3], B[:2]) and LCS(A[:3], B[:9]) share i but have different answers — B's position must be in the key." },
        { id: "matched-count", label: "(characters matched so far)", correct: false, note: "The count forgets where the matches ended; future matches depend on positions, not on the running total." }
      ]
    },
    {
      scenario: "Longest strictly increasing run ending anywhere in an array. What state identifies one subproblem?",
      options: [
        { id: "ending-index", label: "(index i, meaning: best run that ends at i)", correct: true, note: "Right. The run's endpoint pins down which earlier endpoints can extend it — position is the whole state." },
        { id: "length-so-far", label: "(run length so far)", correct: false, note: "A length-3 run ending at 50 and one ending at 9 extend differently — the same length, different futures." },
        { id: "array-sum", label: "(sum of the run so far)", correct: false, note: "Sums say nothing about which values may follow; a bigger sum can block more extensions than a smaller one." }
      ]
    }
  ];
  const [round, setRound] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("Read the scenario, then pick the key that fully identifies the subproblem.");
  const complete = round >= rounds.length;
  const current = rounds[Math.min(round, rounds.length - 1)];

  function chooseOption(optionId: string) {
    const option = current.options.find((item) => item.id === optionId);
    if (!option) {
      return;
    }
    if (option.correct) {
      const next = round + 1;
      setRound(next);
      setFeedback(next >= rounds.length ? "State named three times. Naming the state is half of every DP you will write." : option.note);
    } else {
      setMistakes((value) => value + 1);
      setFeedback(`Counterexample: ${option.note}`);
    }
  }

  return (
    <section className="lab-panel">
      <div className="lab-layout">
        <div className="lab-copy">
          <LabHeading playground={playground} />
          <div className="lab-stats">
            <div><span>Round</span><span>{Math.min(round + 1, rounds.length)}/{rounds.length}</span></div>
            <div><span>Missteps</span><span>{mistakes}</span></div>
          </div>
        </div>
        <div className="lab-stage">
          {complete ? (
            <p className="text-center text-lg font-bold lab-success">All three states named. The memo key is the subproblem.</p>
          ) : (
            <>
              <p className="text-base font-bold">{current.scenario}</p>
              <div className="grid gap-2" aria-label={`State choice round ${round + 1}`}>
                {current.options.map((option) => (
                  <button key={option.id} type="button" onClick={() => chooseOption(option.id)} className="lab-choice text-left">
                    {option.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <p className={`mt-3 text-sm font-bold ${complete ? "lab-success" : "lab-feedback"}`} aria-live="polite">{feedback}</p>
    </section>
  );
}

function RecurrenceBuilderGame({ playground }: LabProps) {
  const slots = [
    {
      id: "combine",
      label: "Combine skip and take with",
      choices: [
        { id: "max", label: "max( ... )" },
        { id: "min", label: "min( ... )" }
      ],
      correct: "max",
      why: "Knapsack maximizes value, so every cell keeps the better of skipping and taking."
    },
    {
      id: "skip",
      label: "Skip term (ignore item i)",
      choices: [
        { id: "up", label: "dp[i-1][w]" },
        { id: "left", label: "dp[i][w-1]" }
      ],
      correct: "up",
      why: "Skipping item i leaves the same capacity with one fewer item — the row above, same column."
    },
    {
      id: "take",
      label: "Take term reads",
      choices: [
        { id: "up-shift", label: "dp[i-1][w - wt]" },
        { id: "same-row", label: "dp[i][w - wt]" }
      ],
      correct: "up-shift",
      why: "Taking consumes wt of capacity and removes item i from consideration — the row above, w - wt over."
    },
    {
      id: "add",
      label: "Taking adds",
      choices: [
        { id: "val", label: "+ val" },
        { id: "mul-val", label: "* val" },
        { id: "wt", label: "+ wt" }
      ],
      correct: "val",
      why: "The loot is the item's value; weight is the price paid in capacity, not a reward."
    }
  ];
  const referenceRow = [0, 0, 3, 4, 4, 7, 7];
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [ran, setRan] = useState(false);
  const [feedback, setFeedback] = useState("Assemble the 0/1 knapsack recurrence, then run it on two items at capacity 6.");
  const dp1 = [0, 0, 3, 3, 3, 3, 3];
  const wt = 3;
  const val = 4;
  const allPicked = slots.every((slot) => picks[slot.id]);
  const computedRow: number[] = [];
  for (let w = 0; w < 7; w += 1) {
    const skip = picks.skip === "left" ? (w > 0 ? computedRow[w - 1] : 0) : dp1[w];
    const takeBase = w - wt >= 0 ? (picks.take === "same-row" ? computedRow[w - wt] : dp1[w - wt]) : 0;
    const takeRaw = picks.add === "mul-val" ? takeBase * val : picks.add === "wt" ? takeBase + wt : takeBase + val;
    const take = wt <= w ? takeRaw : -Infinity;
    computedRow.push(picks.combine === "min" ? Math.min(skip, take === -Infinity ? Infinity : take) : Math.max(skip, take));
  }
  const correct = allPicked && slots.every((slot) => picks[slot.id] === slot.correct);

  function runRecurrence() {
    setRan(true);
    if (correct) {
      setFeedback("Every cell matches. dp[2][6] = 7 — the second item is taken once, while the first row supplies the remaining value.");
    } else {
      const wrongSlots = slots.filter((slot) => picks[slot.id] !== slot.correct);
      setFeedback(`Mismatches below. Suspicious slot: "${wrongSlots[0]?.label}" — ${wrongSlots[0] ? slots.find((slot) => slot.id === wrongSlots[0].id)?.why : ""}`);
    }
  }

  return (
    <section className="lab-panel">
      <div className="lab-layout">
        <div className="lab-copy">
          <LabHeading playground={playground} />
          <div className="lab-stats">
            <div>Items: (wt 2, val 3), (wt 3, val 4) · capacity 6</div>
          </div>
        </div>
        <div className="lab-stage">
          {slots.map((slot) => (
            <div key={slot.id} className="grid gap-2">
              <p className="text-sm font-bold">{slot.label}</p>
              <div className="flex flex-wrap gap-2" aria-label={slot.label}>
                {slot.choices.map((choice) => {
                  const picked = picks[slot.id] === choice.id;
                  const showWrong = ran && picked && choice.id !== slot.correct;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      aria-pressed={picked}
                      onClick={() => {
                        setRan(false);
                        setPicks((current) => ({ ...current, [slot.id]: choice.id }));
                      }}
                      className="lab-choice font-mono" data-state={showWrong ? "error" : undefined}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={runRecurrence} disabled={!allPicked} className="practice-primary">
              Run recurrence
            </button>
            <span className="font-mono text-xs font-bold lab-muted">dp[2][w] for w = 0..6</span>
            <div className="lab-row" aria-label="Computed table row">
              {computedRow.map((cell, index) => {
                const mismatch = ran && cell !== referenceRow[index];
                return (
                  <span key={index} data-state={mismatch ? "error" : ran ? "done" : undefined}>
                    {ran && allPicked ? cell : "?"}
                  </span>
                );
              })}
            </div>
          </div>
          {correct && ran ? <p className="text-sm font-bold lab-success">dp[2] = [0, 0, 3, 4, 4, 7, 7] — matches the reference row.</p> : null}
        </div>
      </div>
      <p className={`mt-3 text-sm font-bold ${correct && ran ? "lab-success" : "lab-feedback"}`} aria-live="polite">{feedback}</p>
    </section>
  );
}

function GreedyIntervalGame({ playground }: LabProps) {
  const intervals = [
    { id: "A", label: "1-4", start: 1, end: 4 },
    { id: "B", label: "2-6", start: 2, end: 6 },
    { id: "C", label: "3-7", start: 3, end: 7 },
    { id: "D", label: "5-8", start: 5, end: 8 },
    { id: "E", label: "8-10", start: 8, end: 10 }
  ];
  const expectedOrder = ["A", "D", "E"];
  const [picked, setPicked] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("All meetings are free. Commit the one that finishes earliest.");
  const complete = picked.length === expectedOrder.length;
  const lastEnd = picked.length ? intervals.find((interval) => interval.id === picked[picked.length - 1])?.end ?? 0 : 0;

  function chooseInterval(id: string) {
    const interval = intervals.find((item) => item.id === id);
    if (!interval) {
      return;
    }
    if (picked.includes(id)) {
      setFeedback(`${id} is already committed. Choose among the remaining meetings.`);
      return;
    }
    if (interval.start < lastEnd) {
      setMistakes((current) => current + 1);
      setFeedback(`Not yet. ${id} starts at ${interval.start}, before the committed meeting ends at ${lastEnd}. It overlaps.`);
      return;
    }
    const expected = expectedOrder[picked.length];
    if (id !== expected) {
      setMistakes((current) => current + 1);
      setFeedback(`${id} fits, but the earliest-finish greedy commits to ${expected} first — finishing earlier never costs room.`);
      return;
    }
    const next = [...picked, id];
    setPicked(next);
    setFeedback(next.length === expectedOrder.length ? "Schedule locked: A, D, E. The exchange proof guarantees nothing beats it." : `${id} committed through time ${interval.end}. Choose the earliest finish among compatible meetings.`);
  }

  return (
    <section className="lab-panel">
      <div className="lab-layout">
        <div className="lab-copy">
          <LabHeading playground={playground} />
          <div className="lab-stats">
            <div><span>Committed</span><span>{picked.length}/{expectedOrder.length}</span></div>
            <div><span>Boundary</span><span>{picked.length ? `time ${lastEnd}` : "time 0"}</span></div>
            <div><span>Missteps</span><span>{mistakes}</span></div>
          </div>
        </div>
        <div className="lab-stage">
          <div className="flex flex-wrap gap-2" aria-label={`Interval schedule. ${picked.length} of ${expectedOrder.length} meetings committed.`}>
            {intervals.map((interval) => {
              const active = picked.includes(interval.id);
              const overlapping = !active && interval.start < lastEnd;
              return (
                <button key={interval.id} type="button" aria-label={`Commit interval ${interval.id}`} aria-pressed={active} onClick={() => chooseInterval(interval.id)} className="lab-choice min-h-24 w-20" data-ready={!overlapping}>
                  <span className="font-display text-2xl font-bold">{interval.id}</span>
                  <span className="text-sm font-bold">{interval.label}</span>
                  <span className="text-xs font-semibold">{overlapping ? "overlaps" : "fits"}</span>
                </button>
              );
            })}
          </div>
          <p className="text-sm font-bold lab-muted">Committed: {picked.length ? picked.join(" -> ") : "none"}</p>
        </div>
      </div>
      <p className={`mt-3 text-sm font-bold ${complete ? "lab-success" : "lab-feedback"}`} aria-live="polite">{feedback}</p>
    </section>
  );
}

function UnionFindGame({ playground }: LabProps) {
  const members = ["A", "B", "C", "D", "E"];
  const edges = [
    { id: "AB", label: "A + B", from: "A", to: "B", note: "Root B attaches to root A. Components drop to four." },
    { id: "BC", label: "B + C", from: "B", to: "C", note: "find(B) walks to A's root while C is still its own root — a legal union across clusters." },
    { id: "CD", label: "C + D", from: "C", to: "D", note: "Root D attaches to C's cluster. Only E stands alone now." },
    { id: "AD", label: "A + D", from: "A", to: "D", note: "find(A) and find(D) return the same root — this edge would form a cycle and cannot merge anything." }
  ];
  const [parent, setParent] = useState<Record<string, string>>({ A: "A", B: "B", C: "C", D: "D", E: "E" });
  const [processed, setProcessed] = useState<string[]>([]);
  const [redundant, setRedundant] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("Five singletons. Process each edge: union the roots, or flag the redundant one.");
  const complete = processed.length === edges.length;

  function find(node: string, table: Record<string, string>): string {
    let current = node;
    while (table[current] !== current) {
      current = table[current] ?? current;
    }
    return current;
  }

  function processEdge(id: string) {
    if (processed.includes(id)) {
      setFeedback("That edge is already processed. Choose another.");
      return;
    }
    const edge = edges.find((item) => item.id === id);
    if (!edge) {
      return;
    }
    const rootFrom = find(edge.from, parent);
    const rootTo = find(edge.to, parent);
    const nextProcessed = [...processed, id];
    setProcessed(nextProcessed);
    if (rootFrom === rootTo) {
      setRedundant((current) => [...current, id]);
      setFeedback(edge.note);
    } else {
      const nextParent: Record<string, string> = { ...parent, [rootTo]: rootFrom };
      setParent(nextParent);
      setFeedback(complete || nextProcessed.length === edges.length ? "All edges processed. A, B, C, D share one root, and E remains its own component." : edge.note);
    }
  }

  const components = new Set(members.map((member) => find(member, parent))).size;

  return (
    <section className="lab-panel">
      <div className="lab-layout">
        <div className="lab-copy">
          <LabHeading playground={playground} />
          <div className="lab-stats">
            <div><span>Edges processed</span><span>{processed.length}/{edges.length}</span></div>
            <div><span>Components</span><span>{components}</span></div>
            <div><span>Roots</span><span>{members.map((member) => find(member, parent)).join(" ")}</span></div>
          </div>
        </div>
        <div className="lab-stage">
          <div className="lab-edges" aria-label={`Union-find board. ${components} components remain.`}>
            {edges.map((edge) => {
              const done = processed.includes(edge.id);
              const wasRedundant = redundant.includes(edge.id);
              return (
                <button key={edge.id} type="button" aria-label={`Process edge ${edge.label}`} aria-pressed={done} onClick={() => processEdge(edge.id)} className="lab-choice min-h-20" data-state={done && wasRedundant ? "error" : undefined}>
                  <span className="block font-display text-xl font-bold">{edge.label}</span>
                  <span className="block text-xs font-semibold">{done ? (wasRedundant ? "cycle flagged" : "unioned") : "tap to union"}</span>
                </button>
              );
            })}
          </div>
          <p className="text-sm font-bold lab-muted">Singleton E has no edge, so it always stays its own component.</p>
        </div>
      </div>
      <p className={`mt-3 text-sm font-bold ${complete ? "lab-success" : "lab-feedback"}`} aria-live="polite">{feedback}</p>
    </section>
  );
}

function TopoPeelGame({ playground }: LabProps) {
  const nodes = ["A", "B", "C", "D", "E"];
  const prerequisiteEdges: Record<string, string[]> = { A: [], B: ["A"], C: ["A", "B"], D: ["C"], E: ["D"] };
  const [peeled, setPeeled] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("Read the in-degrees. Only a node with zero unpaid prerequisites can peel.");
  const complete = peeled.length === nodes.length;

  function indegreeOf(node: string) {
    return prerequisiteEdges[node]?.filter((prerequisite) => !peeled.includes(prerequisite)).length ?? 0;
  }

  function peelNode(node: string) {
    if (peeled.includes(node)) {
      setFeedback(`${node} already peeled. Follow the unlocked frontier.`);
      return;
    }
    const remaining = indegreeOf(node);
    if (remaining > 0) {
      setMistakes((current) => current + 1);
      setFeedback(`Not yet. ${node} still has ${remaining} unmet ${remaining === 1 ? "prerequisite" : "prerequisites"}. Peel a zero in-degree node.`);
      return;
    }
    const next = [...peeled, node];
    setPeeled(next);
    setFeedback(next.length === nodes.length ? "Order complete: A, B, C, D, E. Every edge points forward." : `${node} peeled. Its dependents just lost one unpaid prerequisite.`);
  }

  return (
    <section className="lab-panel">
      <div className="lab-layout">
        <div className="lab-copy">
          <LabHeading playground={playground} />
          <div className="lab-stats">
            <div><span>Peeled</span><span>{peeled.length}/{nodes.length}</span></div>
            <div><span>Missteps</span><span>{mistakes}</span></div>
          </div>
        </div>
        <div className="lab-stage">
          <div className="flex flex-wrap justify-center gap-2" aria-label={`Dependency graph. ${peeled.length} of ${nodes.length} nodes peeled.`}>
            {nodes.map((node) => {
              const done = peeled.includes(node);
              const remaining = indegreeOf(node);
              return (
                <button key={node} type="button" aria-label={`Peel node ${node}`} aria-pressed={done} onClick={() => peelNode(node)} className="lab-choice min-h-24 w-20" data-ready={remaining === 0}>
                  <span className="font-display text-2xl font-bold">{node}</span>
                  <span className="text-xs font-bold">in {remaining}</span>
                  <span className="text-xs font-semibold">{done ? "peeled" : remaining === 0 ? "ready" : "waiting"}</span>
                </button>
              );
            })}
          </div>
          <p className="text-sm font-bold lab-muted">Edges: A→B, A→C, B→C, C→D, D→E</p>
          <p className="text-sm font-bold lab-muted">Peeled: {peeled.length ? peeled.join(" -> ") : "none"}</p>
        </div>
      </div>
      <p className={`mt-3 text-sm font-bold ${complete ? "lab-success" : "lab-feedback"}`} aria-live="polite">{feedback}</p>
    </section>
  );
}

const traceNodes = [
  { label: "8", parent: null, x: 50, depth: 0 },
  { label: "4", parent: "8", x: 20, depth: 1 },
  { label: "12", parent: "8", x: 75, depth: 1 },
  { label: "10", parent: "12", x: 50, depth: 2 },
  { label: "14", parent: "12", x: 100, depth: 2 },
];
const treeHeight = Math.max(...traceNodes.map(node => node.depth));

function TreeTraceGame({ playground }: LabProps) {
  const [path, setPath] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const solved = path.length === treeHeight + 1 && path.every((label, index) =>
    traceNodes.find(node => node.label === label)?.parent === (path[index - 1] ?? null),
  );

  function toggleNode(label: string) {
    setChecked(false);
    setPath(current => current.includes(label)
      ? current.filter(item => item !== label)
      : [...current, label].slice(-(treeHeight + 1)));
  }

  return (
    <div className="lab-panel">
      <LabHeading playground={playground} />
      <div className="lab-stage mt-4">
        <p className="text-center">Trace a longest path from the root to a leaf. Count the edges you cross.</p>
        <div className="lab-tree">
          <svg viewBox={`0 0 100 ${treeHeight}`} preserveAspectRatio="none" aria-hidden="true">
            {traceNodes.map(node => {
              const parent = traceNodes.find(candidate => candidate.label === node.parent);
              if (!parent) return null;
              const selected = path[node.depth] === node.label && path[parent.depth] === parent.label;
              return <line key={node.label} x1={parent.x} y1={parent.depth} x2={node.x} y2={node.depth}
                vectorEffect="non-scaling-stroke" data-selected={selected} />;
            })}
          </svg>
          {traceNodes.map(node => (
            <button key={node.label} type="button" className="lab-choice lab-node"
              style={{ left: `${node.x}%`, top: `${100 * node.depth / treeHeight}%` }}
              aria-pressed={path.includes(node.label)} onClick={() => toggleNode(node.label)}>
              {node.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setChecked(true)} className="practice-primary" aria-label="Check traced tree path">
          Check path
        </button>
        <span className="text-sm font-bold lab-muted" aria-live="polite">Selected: {path.length ? path.join(" → ") : "none"}</span>
      </div>
      {checked && (
        <p className={solved ? "mt-2 lab-success" : "mt-2 lab-feedback"} aria-live="polite">
          {solved
            ? `This tree has height ${treeHeight}. You crossed ${treeHeight} edges and visited ${path.length} nodes.`
            : "Start at 8 and follow the branch through 12 to either leaf."}
        </p>
      )}
    </div>
  );
}

function FillTableGame({ playground }: LabProps) {
  const [filled, setFilled] = useState(0);
  const cards = ["Cue", "Example", "Practice", "Teach-back"];
  const complete = filled >= cards.length;

  return (
    <div className="lab-panel">
      <LabHeading playground={playground} />
      <div className="lab-stage lab-cards mt-4">
        {cards.map((card, index) => {
          const active = index < filled;
          return (
            <div key={card} data-active={active}>
              <p className="text-sm font-bold uppercase lab-success">Card {index + 1}</p>
              <h3 className="mt-1 text-xl font-bold">{card}</h3>
              <p className="mt-2 text-sm font-bold lab-muted">{active ? `${card} ready` : "Waiting for your next move"}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setFilled((value) => Math.min(cards.length, value + 1))} disabled={complete} className="practice-primary" aria-label="Fill next practice card">
          {complete ? "Practice loop complete" : "Fill next practice card"}
        </button>
        <button type="button" onClick={() => setFilled(0)} className="practice-secondary">
          Reset loop
        </button>
        <span className="text-sm font-bold lab-muted">{filled}/{cards.length} cards</span>
      </div>
      {filled > 0 ? <p className="mt-2 text-sm font-bold lab-success">Tie the idea to a concrete next action.</p> : null}
    </div>
  );
}
