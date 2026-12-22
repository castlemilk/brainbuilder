import { learningArtworkKeys, type LearningArtworkKey } from "./artwork";

/** Declarative lesson direction. Every beat is a complete snapshot, never executable code. */
export type StoryVisual = {
  kind: "statement" | "steps";
  items: string[];
  emphasis: number;
};
export type StoryBeat = { atMs: number; caption: string; visual: StoryVisual };
export type StoryScene =
  | {
      id: string;
      kind: "explain";
      title: string;
      durationMs: number;
      beats: StoryBeat[];
      next: string | null;
    }
  | {
      id: string;
      kind: "checkpoint";
      title: string;
      prompt: string;
      options: {
        id: string;
        label: string;
        feedback: string;
        correct: boolean;
        next: string | null;
      }[];
    };
export type Storyboard = {
  version: 1;
  id: string;
  revision: number;
  title: string;
  entry: string;
  scenes: StoryScene[];
};
export type LearningSlide = { title: string; body: string };
/** A complete teaching chunk: objectives are metadata, never a substitute for its answer. */
export type LearningExplainer = {
  question: string;
  explanation: string;
  steps?: LearningSlide[];
  answer: string;
};
export type LessonPresentation = {
  slides?: LearningSlide[];
  story?: Storyboard;
  explainer?: LearningExplainer;
  artwork?: LearningArtworkKey;
  feedFormat?: "read" | "slides" | "story" | "challenge";
};
const safeId = (v: unknown): v is string =>
  typeof v === "string" &&
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) &&
  v.length <= 80 &&
  !["constructor", "prototype"].includes(v);
const text = (v: unknown, max = 1500): v is string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= max;
const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
function requireValue(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Storyboard: ${message}`);
}
export function parseStoryboard(input: unknown): Storyboard {
  requireValue(
    object(input) &&
      input.version === 1 &&
      safeId(input.id) &&
      Number.isInteger(input.revision) &&
      Number(input.revision) > 0 &&
      text(input.title, 120) &&
      safeId(input.entry),
    "use version 1, a safe ID, positive revision, title and entry scene.",
  );
  requireValue(
    Array.isArray(input.scenes) &&
      input.scenes.length > 0 &&
      input.scenes.length <= 24,
    "include 1–24 scenes.",
  );
  const ids = new Set<string>();
  const next = (v: unknown): string | null => {
    requireValue(
      v === null || safeId(v),
      "every scene link must be an ID or null.",
    );
    return v;
  };
  const scenes: StoryScene[] = input.scenes.map((s: unknown) => {
    requireValue(
      object(s) && safeId(s.id) && !ids.has(s.id) && text(s.title, 120),
      "scene IDs must be unique and scenes need titles.",
    );
    ids.add(s.id);
    if (s.kind === "explain") {
      requireValue(
        Number.isInteger(s.durationMs) &&
          Number(s.durationMs) >= 1000 &&
          Number(s.durationMs) <= 60000 &&
          Array.isArray(s.beats) &&
          s.beats.length >= 1 &&
          s.beats.length <= 12,
        "explanations need 1–12 beats and a duration of 1–60 seconds.",
      );
      let previous = -1;
      const beats: StoryBeat[] = s.beats.map((b: unknown, i: number) => {
        requireValue(
          object(b) &&
            Number.isInteger(b.atMs) &&
            Number(b.atMs) > previous &&
            (i !== 0 || b.atMs === 0) &&
            Number(b.atMs) < Number(s.durationMs) &&
            text(b.caption),
          "beats start at zero and increase within the scene duration; captions are required.",
        );
        previous = Number(b.atMs);
        const v = b.visual;
        requireValue(
          object(v) &&
            (v.kind === "statement" || v.kind === "steps") &&
            Array.isArray(v.items) &&
            v.items.length >= 1 &&
            v.items.length <= 7 &&
            v.items.every((item) => text(item, 300)) &&
            Number.isInteger(v.emphasis) &&
            Number(v.emphasis) >= 0 &&
            Number(v.emphasis) < v.items.length,
          "visuals need 1–7 labeled items and a valid emphasis index.",
        );
        return {
          atMs: Number(b.atMs),
          caption: b.caption,
          visual: {
            kind: v.kind,
            items: v.items as string[],
            emphasis: Number(v.emphasis),
          },
        };
      });
      return {
        id: s.id,
        kind: "explain",
        title: s.title,
        durationMs: Number(s.durationMs),
        beats,
        next: next(s.next),
      };
    }
    requireValue(
      s.kind === "checkpoint" &&
        text(s.prompt, 500) &&
        Array.isArray(s.options) &&
        s.options.length >= 2 &&
        s.options.length <= 5,
      "checkpoints need a prompt and 2–5 options.",
    );
    const optionIds = new Set<string>();
    const optionLabels = new Set<string>();
    const options = s.options.map((o: unknown) => {
      requireValue(
        object(o) &&
          safeId(o.id) &&
          !optionIds.has(o.id) &&
          text(o.label, 300) &&
          !optionLabels.has(o.label.trim()) &&
          text(o.feedback) &&
          typeof o.correct === "boolean",
        "options need unique IDs, labels, feedback and a correctness value.",
      );
      optionIds.add(o.id);
      optionLabels.add(o.label.trim());
      return {
        id: o.id,
        label: o.label,
        feedback: o.feedback,
        correct: o.correct,
        next: next(o.next),
      };
    });
    requireValue(
      options.some((o) => o.correct),
      "checkpoints need at least one correct option.",
    );
    return {
      id: s.id,
      kind: "checkpoint",
      title: s.title,
      prompt: s.prompt,
      options,
    };
  });
  const byId = new Map(scenes.map((s) => [s.id, s]));
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const lengths = new Map<string, number>();
  function visit(id: string): number {
    requireValue(byId.has(id), `link ${id} does not name a scene.`);
    requireValue(
      !visiting.has(id),
      "scene links cannot form a cycle; use Replay for repetition.",
    );
    if (lengths.has(id)) return lengths.get(id)!;
    visiting.add(id);
    const s = byId.get(id)!;
    const links =
      s.kind === "explain" ? [s.next] : s.options.map((o) => o.next);
    const length =
      (s.kind === "explain" ? s.durationMs : 0) +
      Math.max(0, ...links.map((link) => (link === null ? 0 : visit(link))));
    requireValue(
      length <= 600000,
      "a path cannot exceed ten minutes of timed scenes.",
    );
    visiting.delete(id);
    visited.add(id);
    lengths.set(id, length);
    return length;
  }
  visit(input.entry);
  requireValue(
    visited.size === scenes.length,
    "all scenes must be reachable from the entry.",
  );
  return {
    version: 1,
    id: input.id,
    revision: Number(input.revision),
    title: input.title,
    entry: input.entry,
    scenes,
  };
}
export function parsePresentation(value: unknown): LessonPresentation {
  requireValue(object(value), "presentation must be an object.");
  requireValue(
    Object.keys(value).every(
      (k) => ["slides", "story", "explainer", "artwork", "feedFormat"].includes(k),
    ) && Object.keys(value).length > 0,
    "presentation supports slides, story, explainer, bundled artwork and feedFormat.",
  );
  const result: LessonPresentation = {};
  if (value.slides !== undefined) {
    requireValue(
      Array.isArray(value.slides) &&
        value.slides.length >= 2 &&
        value.slides.length <= 8,
      "include 2–8 reading slides.",
    );
    result.slides = value.slides.map((s) => {
      requireValue(
        object(s) && text(s.title, 120) && text(s.body, 1500),
        "slides need a title and body.",
      );
      return { title: s.title, body: s.body };
    });
  }
  if (value.story !== undefined) result.story = parseStoryboard(value.story);
  if (value.explainer !== undefined)
    result.explainer = parseExplainer(value.explainer);
  if (value.artwork !== undefined) {
    requireValue(
      typeof value.artwork === "string" && learningArtworkKeys.includes(value.artwork as LearningArtworkKey),
      "artwork must name a bundled asset.",
    );
    result.artwork = value.artwork as LearningArtworkKey;
  }
  if (value.feedFormat !== undefined) {
    requireValue(
      typeof value.feedFormat === "string" && ["read", "slides", "story", "challenge"].includes(value.feedFormat),
      "feedFormat must be read, slides, story or challenge.",
    );
    requireValue(value.feedFormat !== "story" || !!result.story, "a story feed format needs an authored story.");
    requireValue(value.feedFormat !== "slides" || !!result.slides || !!result.explainer, "a slides feed format needs slides or an explainer.");
    result.feedFormat = value.feedFormat as LessonPresentation["feedFormat"];
  }
  return result;
}
export function parseExplainer(value: unknown): LearningExplainer {
  requireValue(
    object(value) &&
      Object.keys(value).every((k) =>
        ["question", "explanation", "steps", "answer"].includes(k),
      ) &&
      text(value.question, 300) &&
      text(value.explanation) &&
      text(value.answer),
    "an explainer needs a question, explanation and substantive answer.",
  );
  const result: LearningExplainer = {
    question: value.question,
    explanation: value.explanation,
    answer: value.answer,
  };
  if (value.steps !== undefined) {
    requireValue(
      Array.isArray(value.steps) &&
        value.steps.length >= 2 &&
        value.steps.length <= 8,
      "include 2–8 worked steps.",
    );
    result.steps = value.steps.map((step) => {
      requireValue(
        object(step) && text(step.title, 120) && text(step.body),
        "worked steps need a title and body.",
      );
      return { title: step.title, body: step.body };
    });
  }
  return result;
}
export type StoryState = {
  started: boolean;
  sceneId: string;
  elapsedMs: number;
  playing: boolean;
  answer: string | null;
  history: string[];
  complete: boolean;
  visit: number;
};
export type StoryAction =
  | { type: "start" | "play" | "pause" | "next" | "previous" | "replay" }
  | { type: "tick"; deltaMs: number; visit: number }
  | { type: "answer"; id: string; visit: number }
  | { type: "continue"; visit: number };
export function createStoryState(story: Storyboard): StoryState {
  return {
    started:
      story.scenes.find((s) => s.id === story.entry)?.kind === "checkpoint",
    sceneId: story.entry,
    elapsedMs: 0,
    playing: false,
    answer: null,
    history: [],
    complete: false,
    visit: 0,
  };
}
export function storyScene(story: Storyboard, state: StoryState) {
  return story.scenes.find((s) => s.id === state.sceneId)!;
}
export function storyBeat(story: Storyboard, state: StoryState) {
  const scene = storyScene(story, state);
  return scene.kind === "explain"
    ? (scene.beats.filter((b) => b.atMs <= state.elapsedMs).at(-1) ??
        scene.beats[0])
    : undefined;
}
export function directStory(
  story: Storyboard,
  state: StoryState,
  action: StoryAction,
): StoryState {
  if (action.type === "replay")
    return {
      ...createStoryState(story),
      started: true,
      playing:
        story.scenes.find((s) => s.id === story.entry)?.kind === "explain",
      visit: state.visit + 1,
    };
  if (action.type === "start")
    return state.started ? state : { ...state, started: true };
  if (action.type === "pause")
    return state.playing ? { ...state, playing: false } : state;
  if ("visit" in action && action.visit !== state.visit) return state;
  const scene = storyScene(story, state);
  const go = (id: string | null, playing = false): StoryState =>
    id === null
      ? {
          ...state,
          started: true,
          playing: false,
          complete: true,
          visit: state.visit + 1,
        }
      : {
          started: true,
          sceneId: id,
          elapsedMs: 0,
          playing:
            playing &&
            story.scenes.find((s) => s.id === id)?.kind === "explain",
          answer: null,
          history: [...state.history, scene.id],
          complete: false,
          visit: state.visit + 1,
        };
  if (action.type === "previous") {
    if (scene.kind === "explain" && state.elapsedMs > 0) {
      const current = scene.beats
        .filter((b) => b.atMs <= state.elapsedMs)
        .at(-1)!;
      const previous = scene.beats.filter((b) => b.atMs < current.atMs).at(-1);
      return {
        ...state,
        elapsedMs: previous?.atMs ?? 0,
        playing: false,
        complete: false,
        visit: state.visit + 1,
      };
    }
    const id = state.history.at(-1);
    return id
      ? { ...go(id), history: state.history.slice(0, -1) }
      : { ...createStoryState(story), visit: state.visit + 1 };
  }
  if (state.complete) return state;
  if (action.type === "play" && scene.kind === "explain")
    return { ...state, started: true, playing: true };
  if (
    action.type === "answer" &&
    scene.kind === "checkpoint" &&
    state.answer === null &&
    scene.options.some((o) => o.id === action.id)
  )
    return { ...state, answer: action.id, playing: false };
  if (
    action.type === "continue" &&
    scene.kind === "checkpoint" &&
    state.answer !== null
  )
    return go(scene.options.find((o) => o.id === state.answer)!.next);
  if (action.type === "next" && scene.kind === "explain") {
    const beat = scene.beats.find((b) => b.atMs > state.elapsedMs);
    return beat
      ? { ...state, started: true, elapsedMs: beat.atMs, playing: false }
      : go(scene.next);
  }
  if (
    action.type === "tick" &&
    state.playing &&
    scene.kind === "explain" &&
    Number.isFinite(action.deltaMs) &&
    action.deltaMs > 0
  ) {
    const elapsedMs = state.elapsedMs + Math.min(action.deltaMs, 1000);
    return elapsedMs >= scene.durationMs
      ? go(scene.next, true)
      : { ...state, elapsedMs };
  }
  return state;
}
