import { describe, expect, it } from "vitest";
import { storyCarouselPages } from "./story-carousel";
import { parseStoryboard, type Storyboard } from "./storyboard";

const canonicalAnswer = "Keep the target inside the remaining range.";

function fixture(): Storyboard {
  return parseStoryboard({
    version: 1,
    id: "range-walkthrough",
    revision: 1,
    title: "Keep the target in range",
    entry: "setup",
    scenes: [
      {
        id: "setup",
        kind: "explain",
        title: "Inspect the range",
        durationMs: 1600,
        beats: [
          {
            atMs: 0,
            caption: "Start with a sorted range containing the target.",
            visual: { kind: "statement", items: ["Sorted range"], emphasis: 0 },
          },
          {
            atMs: 800,
            caption: "Compare the middle value before changing the range.",
            visual: {
              kind: "steps",
              items: ["Inspect the range", "Compare the middle"],
              emphasis: 1,
            },
          },
        ],
        next: "predict",
      },
      {
        id: "predict",
        kind: "checkpoint",
        title: "Choose the next range",
        prompt: "Which range should remain?",
        options: [
          {
            id: "keep",
            label: "Keep the half that can contain the target",
            feedback: "That choice preserves the target as a candidate.",
            correct: true,
            next: "finish",
          },
          {
            id: "discard",
            label: "Discard the half containing the target",
            feedback: "That would remove the answer. Revisit the comparison.",
            correct: false,
            next: "repair",
          },
        ],
      },
      {
        id: "repair",
        kind: "explain",
        title: "Repair the choice",
        durationMs: 1000,
        beats: [
          {
            atMs: 0,
            caption: "Discard only candidates ruled out by the comparison.",
            visual: {
              kind: "statement",
              items: ["Preserve the target"],
              emphasis: 0,
            },
          },
        ],
        next: "finish",
      },
      {
        id: "finish",
        kind: "explain",
        title: "The conclusion",
        durationMs: 1000,
        beats: [
          {
            atMs: 0,
            caption: `Conclusion:\n  Keep   the target inside the remaining range.\nUse sorted order to justify each cut.`,
            visual: {
              kind: "statement",
              items: [canonicalAnswer],
              emphasis: 0,
            },
          },
        ],
        next: null,
      },
    ],
  });
}

const pageIds = (result: ReturnType<typeof storyCarouselPages>) =>
  result.pages.map((page) => page.id);

function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object") {
    for (const nested of Object.values(value)) deepFreeze(nested);
    Object.freeze(value);
  }
  return value;
}

describe("story carousel path derivation", () => {
  it("exposes every opening beat and stops at the unanswered checkpoint", () => {
    const story = fixture();
    const result = storyCarouselPages(story, {}, canonicalAnswer);
    expect(pageIds(result)).toEqual(["setup:0", "setup:800", "predict"]);
    expect(result.complete).toBe(false);
    expect(result.pages[1]).toMatchObject({
      kind: "explain",
      title: "Inspect the range",
      caption: "Compare the middle value before changing the range.",
      visual: { kind: "steps", emphasis: 1 },
    });
    const page = result.pages.at(-1)!;
    expect(page.kind).toBe("checkpoint");
    if (page.kind !== "checkpoint") throw new Error("Expected checkpoint");
    expect(page.selected).toBeUndefined();
    expect(page.options.map((option) => option.id)).toEqual([
      "keep",
      "discard",
    ]);
    expect(pageIds(result)).not.toContain("canonical-answer");
  });

  it("does not unlock a checkpoint for an unknown option or unrelated answer", () => {
    const result = storyCarouselPages(
      fixture(),
      { predict: "not-an-option", unrelated: "keep" },
      canonicalAnswer,
    );
    expect(result.complete).toBe(false);
    expect(pageIds(result)).toEqual(["setup:0", "setup:800", "predict"]);
    const page = result.pages.at(-1)!;
    expect(page.kind === "checkpoint" && page.selected).toBeUndefined();
  });

  it("retains wrong-answer feedback and follows remediation to the shared conclusion", () => {
    const result = storyCarouselPages(
      fixture(),
      { predict: "discard" },
      canonicalAnswer,
    );
    expect(result.complete).toBe(true);
    expect(pageIds(result)).toEqual([
      "setup:0",
      "setup:800",
      "predict",
      "repair:0",
      "finish:0",
    ]);
    const checkpoint = result.pages.find((page) => page.kind === "checkpoint")!;
    expect(
      checkpoint.kind === "checkpoint" && checkpoint.selected,
    ).toMatchObject({
      id: "discard",
      correct: false,
      feedback: "That would remove the answer. Revisit the comparison.",
      next: "repair",
    });
  });

  it("keeps page IDs and a committed decision stable when earlier pages are revisited", () => {
    const story = fixture();
    const answers = { predict: "keep" };
    const first = storyCarouselPages(story, answers, canonicalAnswer);
    const revisited = storyCarouselPages(story, answers, canonicalAnswer);
    expect(revisited).toEqual(first);
    expect(pageIds(first)).toEqual([
      "setup:0",
      "setup:800",
      "predict",
      "finish:0",
    ]);
    expect(first.complete).toBe(true);
    const changedBranch = storyCarouselPages(
      story,
      { predict: "discard" },
      canonicalAnswer,
    );
    expect(pageIds(changedBranch).slice(0, 3)).toEqual(
      pageIds(first).slice(0, 3),
    );
    expect(pageIds(changedBranch).at(-1)).toBe("finish:0");
    expect(answers).toEqual({ predict: "keep" });
  });

  it("deduplicates a complete canonical answer inside a caption using normalized whitespace", () => {
    const result = storyCarouselPages(
      fixture(),
      { predict: "keep" },
      canonicalAnswer,
    );
    expect(result.complete).toBe(true);
    expect(result.pages.filter((page) => page.kind === "answer")).toEqual([]);
    expect(result.pages.at(-1)).toMatchObject({
      kind: "explain",
      id: "finish:0",
    });
  });

  it("appends a missing answer after the selected terminal path, without consulting unvisited branches", () => {
    const story = fixture();
    const branchOnlyAnswer = "A comparison can rule out an impossible half.";
    const repair = story.scenes.find((scene) => scene.id === "repair")!;
    if (repair.kind !== "explain") throw new Error("Expected explanation");
    repair.beats[0].caption = branchOnlyAnswer;
    const result = storyCarouselPages(
      story,
      { predict: "keep" },
      branchOnlyAnswer,
    );
    expect(result.complete).toBe(true);
    expect(pageIds(result)).not.toContain("repair:0");
    expect(result.pages.at(-1)).toEqual({
      kind: "answer",
      id: "canonical-answer",
      title: "The answer",
      caption: branchOnlyAnswer,
    });
    expect(result.pages.filter((page) => page.kind === "answer")).toHaveLength(
      1,
    );
  });

  it("supports entry checkpoints and a selected option that ends the story directly", () => {
    const story = fixture();
    story.entry = "predict";
    story.scenes = story.scenes.filter((scene) => scene.id !== "setup");
    const checkpoint = story.scenes.find((scene) => scene.id === "predict")!;
    if (checkpoint.kind !== "checkpoint")
      throw new Error("Expected checkpoint");
    checkpoint.options[0].next = null;
    const valid = parseStoryboard(story);
    expect(pageIds(storyCarouselPages(valid, {}, canonicalAnswer))).toEqual([
      "predict",
    ]);
    const result = storyCarouselPages(
      valid,
      { predict: "keep" },
      canonicalAnswer,
    );
    expect(result.complete).toBe(true);
    expect(pageIds(result)).toEqual(["predict", "canonical-answer"]);
  });

  it("does not mutate a frozen storyboard or supplied answers while deriving either branch", () => {
    const story = deepFreeze(fixture());
    const answers = deepFreeze({ predict: "keep" });
    const before = JSON.stringify(story);
    expect(() =>
      storyCarouselPages(story, answers, "An additional supported conclusion."),
    ).not.toThrow();
    expect(() =>
      storyCarouselPages(story, { predict: "discard" }, canonicalAnswer),
    ).not.toThrow();
    expect(JSON.stringify(story)).toBe(before);
    expect(answers).toEqual({ predict: "keep" });
  });

  it("keeps the same teaching content when timings change, without timed advancement", () => {
    const story = fixture();
    const changed = structuredClone(story);
    for (const scene of changed.scenes) {
      if (scene.kind !== "explain") continue;
      scene.durationMs = 60000;
      scene.beats.forEach((beat, index) => {
        beat.atMs = index * 30000;
      });
    }
    const first = storyCarouselPages(
      story,
      { predict: "keep" },
      canonicalAnswer,
    );
    const second = storyCarouselPages(
      parseStoryboard(changed),
      { predict: "keep" },
      canonicalAnswer,
    );
    const withoutIds = (result: ReturnType<typeof storyCarouselPages>) =>
      result.pages.map(({ id: _, ...content }) => content);
    expect(withoutIds(second)).toEqual(withoutIds(first));
    expect(second.complete).toBe(true);
    expect(pageIds(second)).toContain("setup:30000");
  });

  it("guards a cycle in a selected route without appending a terminal answer", () => {
    const story = fixture();
    const repair = story.scenes.find((scene) => scene.id === "repair")!;
    if (repair.kind !== "explain") throw new Error("Expected explanation");
    repair.next = "repair";
    const result = storyCarouselPages(
      story,
      { predict: "discard" },
      canonicalAnswer,
    );
    expect(result.complete).toBe(false);
    expect(new Set(pageIds(result)).size).toBe(result.pages.length);
    expect(pageIds(result)).not.toContain("finish:0");
    expect(pageIds(result)).not.toContain("canonical-answer");
  });

  it("guards missing destinations and missing entry scenes without declaring completion", () => {
    const story = fixture();
    const checkpoint = story.scenes.find((scene) => scene.id === "predict")!;
    if (checkpoint.kind !== "checkpoint")
      throw new Error("Expected checkpoint");
    checkpoint.options[0].next = "missing";
    const brokenLink = storyCarouselPages(
      story,
      { predict: "keep" },
      canonicalAnswer,
    );
    expect(brokenLink.complete).toBe(false);
    expect(pageIds(brokenLink)).not.toContain("canonical-answer");
    story.entry = "missing";
    expect(storyCarouselPages(story, {}, canonicalAnswer)).toEqual({
      pages: [],
      complete: false,
    });
  });
});
