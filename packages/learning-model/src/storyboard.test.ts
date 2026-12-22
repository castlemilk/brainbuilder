import { describe, expect, it } from "vitest";
import {
  createStoryState,
  directStory,
  parseLearningMaterial,
  parseStoryboard,
  storyBeat,
  storyScene,
  storyboardForLesson,
  microLessons,
  microStreamCourses,
  streamInventory,
  streamPage,
} from "./index";
import example from "../../../apps/web/public/examples/sorted-search-lesson.json";
const story = parseLearningMaterial(JSON.stringify(example))[0].presentation!
  .story!;
describe("directed stories", () => {
  it("keeps authored presentation through import and reads immutable beat snapshots", () => {
    const parsed = parseStoryboard(story);
    let s = createStoryState(parsed);
    expect(storyBeat(parsed, s)?.visual.emphasis).toBe(2);
    s = directStory(parsed, s, { type: "next" });
    expect(s.elapsedMs).toBe(6000);
    expect(storyBeat(parsed, s)?.caption).toContain("larger");
    expect(s.playing).toBe(false);
  });
  it.each(["keep-right", "keep-left"])(
    "follows the selected %s branch, and rejects duplicate continuation",
    (answer) => {
      let s = createStoryState(story);
      s = directStory(story, s, { type: "next" });
      s = directStory(story, s, { type: "next" });
      expect(storyScene(story, s).kind).toBe("checkpoint");
      expect(directStory(story, s, { type: "next" })).toBe(s);
      expect(directStory(story, s, { type: "continue", visit: s.visit })).toBe(
        s,
      );
      s = directStory(story, s, { type: "answer", id: answer, visit: s.visit });
      const visit = s.visit;
      s = directStory(story, s, { type: "continue", visit });
      expect(s.sceneId).toBe(answer === "keep-right" ? "finish" : "reframe");
      expect(directStory(story, s, { type: "continue", visit })).toBe(s);
      for (let i = 0; i < 10 && !s.complete; i++)
        s = directStory(story, s, { type: "next" });
      expect(s.complete).toBe(true);
      expect(directStory(story, s, { type: "play" })).toBe(s);
    },
  );
  it("pauses at checkpoints and freezes when paused; stale clocks cannot advance a new scene", () => {
    let s = directStory(story, createStoryState(story), { type: "play" });
    const firstVisit = s.visit;
    for (let i = 0; i < 12; i++)
      s = directStory(story, s, {
        type: "tick",
        deltaMs: 1000,
        visit: s.visit,
      });
    expect(s.sceneId).toBe("choose-half");
    expect(s.playing).toBe(false);
    expect(
      directStory(story, s, { type: "tick", deltaMs: 1000, visit: firstVisit }),
    ).toBe(s);
    s = directStory(story, s, { type: "previous" });
    s = directStory(story, s, { type: "play" });
    s = directStory(story, s, { type: "pause" });
    expect(
      directStory(story, s, { type: "tick", deltaMs: 1000, visit: s.visit }),
    ).toBe(s);
  });
  it("returns along the selected path and permits an alternative branch", () => {
    let s = createStoryState(story);
    s = directStory(story, s, { type: "next" });
    s = directStory(story, s, { type: "next" });
    s = directStory(story, s, {
      type: "answer",
      id: "keep-left",
      visit: s.visit,
    });
    s = directStory(story, s, { type: "continue", visit: s.visit });
    s = directStory(story, s, { type: "previous" });
    expect(s.sceneId).toBe("choose-half");
    expect(s.answer).toBeNull();
    s = directStory(story, s, {
      type: "answer",
      id: "keep-right",
      visit: s.visit,
    });
    s = directStory(story, s, { type: "continue", visit: s.visit });
    expect(s.sceneId).toBe("finish");
    expect(s.history).not.toContain("reframe");
  });
  it("rejects missing links, cycles, unreachable scenes, invalid snapshots and timings atomically", () => {
    for (const mutate of [
      (s: any) => (s.scenes[0].next = "missing"),
      (s: any) => (s.scenes[0].next = "compare"),
      (s: any) => s.scenes.push({ ...s.scenes[0], id: "stranded", next: null }),
      (s: any) => (s.scenes[0].beats[0].atMs = 1),
      (s: any) => (s.scenes[0].beats[1].atMs = 60000),
      (s: any) => (s.scenes[0].beats[0].visual.emphasis = 900),
      (s: any) => s.scenes[1].options.forEach((o: any) => (o.correct = false)),
    ]) {
      const bad = structuredClone(example);
      mutate(bad.lessons[0].presentation.story);
      expect(() => parseLearningMaterial(JSON.stringify(bad))).toThrow(
        /Storyboard/,
      );
    }
  });
  it("validates generated stories for every starter lesson", () => {
    for (const lesson of microLessons)
      expect(parseStoryboard(storyboardForLesson(lesson))).toBeTruthy();
  });
});
describe("continuous discovery and bounded courses", () => {
  const courses = microStreamCourses(microLessons);
  it("mixes all available formats without duplicating an item within a discovery round", () => {
    const pool = streamInventory(courses);
    expect(new Set(pool.map((i) => i.format))).toEqual(
      new Set(["read", "slides", "story", "challenge"]),
    );
    expect(
      new Set(pool.map((i) => `${i.course.id}:${i.lesson.id}:${i.format}`))
        .size,
    ).toBe(pool.length);
  });
  it("continues discovery with explicit review rounds and stable unique keys", () => {
    const total = streamInventory(courses).length;
    const page = streamPage(courses, total - 1, 3);
    expect(page.map((p) => p.round)).toEqual([1, 2, 2]);
    expect(new Set(page.map((p) => p.key)).size).toBe(3);
  });
  it("preserves course order and stops at its boundary until review is requested", () => {
    const id = courses[0].id;
    const pool = streamInventory(courses, id);
    expect(pool[0].lesson.id).toBe("binary-search-window");
    expect(streamPage(courses, pool.length, 6, id)).toEqual([]);
    expect(streamPage(courses, pool.length, 6, id, true)[0].round).toBe(2);
    expect(streamPage(courses, 0, 6, "missing")).toEqual([]);
  });
});

describe("authoring edge cases", () => {
  it("keeps long valid IDs distinct and long takeaway captions intact", () => {
    const a = {
      ...microLessons[0],
      id: "a".repeat(60) + "-first",
      takeaway: "A".repeat(500),
    };
    const b = { ...a, id: "a".repeat(60) + "-second" };
    const first = storyboardForLesson(a)!;
    expect(parseStoryboard(first)).toBeTruthy();
    expect(first.id).not.toBe(storyboardForLesson(b)!.id);
    expect(
      first.scenes.at(-1)?.kind === "explain" &&
        (first.scenes.at(-1) as any).beats[0].caption,
    ).toBe(a.takeaway);
  });
  it("returns to the preceding beat before crossing scene boundaries", () => {
    let s = directStory(story, createStoryState(story), { type: "next" });
    expect(s.elapsedMs).toBe(6000);
    s = directStory(story, s, { type: "previous" });
    expect(s.sceneId).toBe("compare");
    expect(s.elapsedMs).toBe(0);
  });
  it("rejects visually identical checkpoint labels", () => {
    const bad = structuredClone(story);
    const checkpoint = bad.scenes.find((s) => s.kind === "checkpoint")!;
    if (checkpoint.kind === "checkpoint")
      checkpoint.options[1].label = " " + checkpoint.options[0].label + " ";
    expect(() => parseStoryboard(bad)).toThrow(/options/);
  });
});

describe("named course imports", () => {
  it("keeps named courses separate from subjects and follows authored positions", () => {
    const first = {
      ...microLessons[0],
      course: {
        id: "focused-search",
        title: "Focused search",
        summary: "Explain search and memory.",
        position: 2,
      },
    };
    const second = {
      ...microLessons[1],
      course: { ...first.course, position: 1 },
    };
    const pack = parseLearningMaterial(
      JSON.stringify({ lessons: [first, second] }),
    );
    const collection = microStreamCourses(pack)[0];
    expect(collection.id).toBe("course:focused-search");
    expect(collection.title).toBe("Focused search");
    expect(collection.lessons.map((l) => l.id)).toEqual([second.id, first.id]);
    expect(collection.path).toBe("/learn?course=focused-search&start=1");
  });
  it("rejects conflicting course definitions and duplicate positions before import", () => {
    const first = {
      ...microLessons[0],
      course: {
        id: "course-one",
        title: "Course one",
        summary: "A bounded outcome.",
        position: 1,
      },
    };
    for (const course of [
      { ...first.course },
      { ...first.course, title: "Different", position: 2 },
    ])
      expect(() =>
        parseLearningMaterial(
          JSON.stringify({ lessons: [first, { ...microLessons[1], course }] }),
        ),
      ).toThrow(/consistent details/);
  });
});

it("distinguishes a ready cover from paused playback and restarts visibly", () => {
  let state = createStoryState(story);
  expect(state.started).toBe(false);
  state = directStory(story, state, { type: "start" });
  expect(state.started).toBe(true);
  expect(state.elapsedMs).toBe(0);
  expect(state.playing).toBe(false);
  state = directStory(story, state, { type: "play" });
  state = directStory(story, state, { type: "pause" });
  expect(state.started).toBe(true);
  state = directStory(story, state, { type: "replay" });
  expect(state.started).toBe(true);
  expect(state.playing).toBe(true);
  const checkpoint = story.scenes.find((s) => s.kind === "checkpoint")!;
  expect(createStoryState({ ...story, entry: checkpoint.id }).started).toBe(
    true,
  );
});
it("develops a generated idea after three seconds while preserving authored timing", () => {
  const generated = storyboardForLesson(microLessons[0])!;
  let state = directStory(generated, createStoryState(generated), {
    type: "play",
  });
  const first = storyBeat(generated, state)!.visual.items;
  for (let i = 0; i < 3; i++)
    state = directStory(generated, state, {
      type: "tick",
      deltaMs: 1000,
      visit: state.visit,
    });
  expect(storyBeat(generated, state)!.visual.items).not.toEqual(first);
  expect(storyBeat(generated, state)!.caption).toBe(microLessons[0].idea);
  expect(
    storyboardForLesson({ ...microLessons[0], presentation: { story } }),
  ).toBe(story);
});
