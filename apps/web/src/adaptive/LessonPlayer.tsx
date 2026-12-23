import { Pause, Play, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX } from "../design/icons/glyphs";
import { useEffect, useMemo, useRef, useState } from "react";
import { buildBinarySearchTrace, type FeedBite, type LearningMode } from "@brainbuilder/learning-model";
import "./lesson-player.css";

const values = [4, 8, 12, 16, 20, 24, 28];
const nodes = [
  { value: 16, x: 210, y: 32, parent: null },
  { value: 8, x: 110, y: 104, parent: 16 },
  { value: 24, x: 310, y: 104, parent: 16 },
  { value: 4, x: 55, y: 178, parent: 8 },
  { value: 12, x: 160, y: 178, parent: 8 },
  { value: 20, x: 265, y: 178, parent: 24 },
  { value: 28, x: 370, y: 178, parent: 24 },
];
function treeFrames(target: number) {
  const path = [16];
  if (target !== 16) {
    path.push(target < 16 ? 8 : 24);
    if (path[path.length - 1] !== target) path.push(target);
  }
  return [
    {
      active: [] as number[],
      note: `Find ${target} in this binary search tree. Follow one path from the root. Height counts the longest root-to-leaf path in edges.`,
    },
    ...path.map((value, i) => ({
      active: path.slice(0, i + 1),
      note:
        value === target
          ? `Found ${target} after visiting ${i + 1} ${i === 0 ? "node" : "nodes"}. This tree has height 2, so any root-to-leaf search visits at most 3 nodes.`
          : `Visit ${value}. ${target} is ${target < value ? "smaller: follow the left branch" : "larger: follow the right branch"}.`,
    })),
  ];
}
type PlayerProps = { bite: FeedBite; mode?: LearningMode; notes?: readonly string[] };

export function LessonPlayer({ bite, mode = "visual", notes }: PlayerProps) {
  // Unmount the previous player to stop any pending narration on a mode change.
  return <Playback key={`${bite.id}:${mode}:${notes?.length ?? 0}`} bite={bite} mode={mode} notes={notes} />;
}

function Playback({ bite, mode, notes: customNotes }: PlayerProps & { mode: LearningMode }) {
  const audio = mode === "audio";
  const binary = bite.id === "binary-search-bite";
  const tree = bite.id === "trees-bite";
  const [target, setTarget] = useState(binary ? 24 : 20);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [audioError, setAudioError] = useState("");
  const speechAvailable =
    typeof window !== "undefined" &&
    typeof window.speechSynthesis?.speak === "function" &&
    typeof SpeechSynthesisUtterance !== "undefined";
  const search = useMemo(() => buildBinarySearchTrace(values, target), [target]);
  const treeTrace = useMemo(() => treeFrames(target), [target]);
  const notes = useMemo(() => {
    if (binary) return search.map((f) => f.note);
    if (tree) return treeTrace.map((f) => f.note);
    return customNotes?.length ? customNotes : [bite.title, bite.prompt];
  }, [binary, tree, search, treeTrace, customNotes, bite.title, bite.prompt]);
  const last = step === notes.length - 1;
  const generation = useRef(0);
  useEffect(() => {
    if (!playing) return;
    const id = ++generation.current;
    let advanced = false;
    const advance = () => {
      if (advanced || id !== generation.current) return;
      advanced = true;
      if (step === notes.length - 1) setPlaying(false);
      else setStep((s) => s + 1);
    };
    const canSpeak = speechAvailable && !muted;
    const timeout = window.setTimeout(advance, canSpeak ? Math.max(5500, notes[step].length * 95) : 2800);
    if (canSpeak) {
      const utterance = new SpeechSynthesisUtterance(notes[step]);
      utterance.rate = 0.95;
      utterance.onend = advance;
      utterance.onerror = (event) => {
        if (id !== generation.current || event.error === "canceled" || event.error === "interrupted") return;
        if (audio) setPlaying(false);
        setAudioError(
          audio
            ? "Narration couldn’t start. Read the steps below."
            : "Audio is unavailable in this browser. The visual lesson still plays.",
        );
      };
      window.speechSynthesis.speak(utterance);
    }
    return () => {
      generation.current += 1;
      window.clearTimeout(timeout);
      if (canSpeak) window.speechSynthesis.cancel();
    };
  }, [playing, step, notes, muted, speechAvailable, audio]);
  function toggle() {
    if (playing) {
      setPlaying(false);
      return;
    }
    setAudioError("");
    if (last) setStep(0);
    else if (step === 0 && !audio) setStep(1);
    setPlaying(true);
  }
  function selectTarget(value: number) {
    setPlaying(false);
    setTarget(value);
    setStep(0);
  }
  if (mode === "text" || (audio && (!speechAvailable || audioError))) {
    return (
      <section className="bite-player bite-transcript">
        <h3>Lesson transcript</h3>
        {audio && (
          <p role="status">{audioError || "Narration is unavailable in this browser. Read the steps below."}</p>
        )}
        <ol>
          {notes.map((note, index) => (
            <li key={index}>{note}</li>
          ))}
        </ol>
      </section>
    );
  }
  const playbackAction = playing ? "Pause" : last ? "Replay" : "Play";
  const frame = search[Math.min(step, search.length - 1)];
  const active = treeTrace[Math.min(step, treeTrace.length - 1)].active;
  return (
    <div
      className="bite-player"
      role="group"
      aria-label={audio ? "Audio lesson player" : "Interactive lesson player"}
      data-mode={mode}
      data-step={step}
      data-playing={playing}
    >
      {audio ? (
        <h3 className="bite-audio-heading">Listen to the lesson</h3>
      ) : (
        (binary || tree) && (
          <div className="bite-player-target">
            <strong>Find {target}</strong>
            <span>
              {binary ? (
                <>
                  Select a number to change the target.
                  <span className="bite-scroll-hint"> Scroll for more values.</span>
                </>
              ) : (
                "Select a node to trace its search path."
              )}
            </span>
          </div>
        )
      )}
      {audio ? null : binary ? (
        <div className="search-candidates" role="group" aria-label="Binary search candidates">
          {values.map((value, i) => (
            <button
              key={value}
              onClick={() => selectTarget(value)}
              aria-pressed={target === value}
              aria-label={`Search for ${value}${i < frame.low || i > frame.high ? ", discarded" : ""}`}
              data-state={
                frame.found && frame.middle === i
                  ? "found"
                  : i < frame.low || i > frame.high
                    ? "discarded"
                    : frame.middle === i
                      ? "middle"
                      : "candidate"
              }
            >
              <span>{value}</span>
              <small>
                {frame.found && frame.middle === i
                  ? "found"
                  : i < frame.low || i > frame.high
                    ? "out"
                    : frame.middle === i
                      ? "mid"
                      : i === frame.low
                        ? "low"
                        : i === frame.high
                          ? "high"
                          : " "}
              </small>
            </button>
          ))}
        </div>
      ) : tree ? (
        <svg className="bite-tree" viewBox="0 0 420 215" role="group" aria-label="Interactive binary tree search">
          {nodes
            .filter((n) => n.parent !== null)
            .map((n) => {
              const parent = nodes.find((p) => p.value === n.parent)!;
              return (
                <line
                  key={n.value}
                  x1={parent.x}
                  y1={parent.y}
                  x2={n.x}
                  y2={n.y}
                  stroke={active.includes(n.value) ? "var(--bb-action)" : "var(--bb-boundary)"}
                  strokeWidth={active.includes(n.value) ? 5 : 2}
                />
              );
            })}
          {nodes.map((n) => (
            <g
              key={n.value}
              role="button"
              tabIndex={0}
              aria-pressed={target === n.value}
              aria-label={`Trace node ${n.value}`}
              onClick={() => selectTarget(n.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  selectTarget(n.value);
                }
              }}
            >
              <circle
                cx={n.x}
                cy={n.y}
                r={23}
                fill={active.includes(n.value) ? "var(--bb-action)" : "var(--bb-surface)"}
                stroke="var(--bb-ink)"
                strokeWidth={2}
              />
              <text
                x={n.x}
                y={n.y + 6}
                textAnchor="middle"
                fontSize={18}
                fontWeight={700}
                fill={active.includes(n.value) ? "var(--bb-on-action)" : "var(--bb-ink)"}
              >
                {n.value}
              </text>
            </g>
          ))}
        </svg>
      ) : null}
      <p className="bite-player-explanation" role="status">
        {notes[step]}
      </p>
      <div className="bite-player-controls">
        <button
          className="micro-button primary"
          onClick={toggle}
          aria-label={`${playbackAction} ${audio ? "narration" : "lesson"}`}
          aria-pressed={playing}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
          {playbackAction}
          {audio && " narration"}
        </button>
        <button
          className="micro-button quiet"
          disabled={step === 0}
          aria-label="Previous lesson step"
          onClick={() => {
            setPlaying(false);
            setStep((s) => Math.max(0, s - 1));
          }}
        >
          <SkipBack size={18} />
        </button>
        <button
          className="micro-button quiet"
          disabled={last}
          aria-label="Next lesson step"
          onClick={() => {
            setPlaying(false);
            setStep((s) => Math.min(notes.length - 1, s + 1));
          }}
        >
          <SkipForward size={18} />
        </button>
        <button
          className="micro-button quiet"
          aria-label="Reset lesson"
          onClick={() => {
            setPlaying(false);
            setStep(0);
          }}
        >
          <RotateCcw size={18} />
        </button>
        {speechAvailable && !audio && (
          <button
            className="micro-button quiet"
            aria-label={muted ? "Unmute narration" : "Mute narration"}
            aria-pressed={muted}
            onClick={() => setMuted((m) => !m)}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        )}
      </div>
      <div className="bite-player-progress">
        <progress
          aria-label="Lesson playback progress"
          value={notes.length === 1 ? 1 : step}
          max={Math.max(1, notes.length - 1)}
        />
        <span>
          Step {step + 1} of {notes.length}
        </span>
      </div>
      <p className="bite-player-caption">
        {audioError ||
          (playing
            ? muted || !speechAvailable
              ? "Visual lesson playing"
              : "Lesson playing with narration"
            : last
              ? !audio && (binary || tree)
                ? "Lesson complete. Change the target or replay to explore again."
                : "Lesson complete."
              : audio
                ? "Play the narration or move through the transcript one step at a time."
                : "Play the walkthrough, or move one step at a time.")}
      </p>
    </div>
  );
}
