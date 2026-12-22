import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { microLessons, microStreamCourses, parseLearningMaterial, parsePresentation, streamInventory } from "./index";
import runtimePack from "./content/early-child-development.json";

const run = new URL("../../../content-studio/runs/early-child-development-v1/", import.meta.url);
const read = (file: string) => JSON.parse(readFileSync(new URL(file, run), "utf8"));

describe("early child development course delivery", () => {
  it("ships the reviewed pack unchanged to the shared web and mobile catalogue", () => {
    const pack = read("pack.json");
    expect(runtimePack).toEqual(pack);
    const imported = parseLearningMaterial(JSON.stringify(pack));
    const builtIn = microLessons.filter(l => l.course?.id === "early-child-development");
    expect(builtIn).toEqual(imported);
    expect(imported).toHaveLength(6);
    expect(imported.flatMap(l => l.games)).toHaveLength(18);
    expect(new Set(microLessons.map(l => l.id)).size).toBe(microLessons.length);
  });

  it("preserves course order, complete answers and the two authored branching stories", () => {
    const course = microStreamCourses(microLessons).find(c => c.id === "course:early-child-development")!;
    expect(course.lessons.map(l => l.course!.position)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(course.lessons.filter(l => l.presentation?.story).map(l => l.id)).toEqual([
      "ecd-return-a-childs-cue", "ecd-support-big-feelings",
    ]);
    for (const lesson of course.lessons) {
      const answer = lesson.explainer!.answer;
      expect(lesson.slides.filter(s => s.body === answer)).toHaveLength(1);
      expect(lesson.slides.at(-1)!.body).toBe(answer);
      expect(lesson.art).toBe("child-development");
    }
    const entries = streamInventory([course], course.id);
    expect(new Set(entries.map(e => e.lesson.id)).size).toBe(6);
    expect(entries.filter(e => e.format === "story").some(e => e.lesson.presentation?.story?.id === "ecd-fallen-tower-story")).toBe(true);
  });

  it("accepts every non-skipped authored format through the real presentation parser", () => {
    let drafts = 0, skipped = 0;
    for (const file of readdirSync(new URL("drafts/", run))) {
      const draft = read(`drafts/${file}`);
      if (draft.status === "skipped") { skipped++; continue; }
      const { title: _, ...explainer } = draft.content;
      const presentation = { explainer, ...(draft.slides ? { slides: draft.slides } : {}), ...(draft.story ? { story: draft.story } : {}) };
      expect(parsePresentation(presentation)).toEqual(presentation);
      if (draft.media) expect(readFileSync(new URL(draft.media.path, run), "utf8")).toContain("<svg");
      drafts++;
    }
    expect({ drafts, skipped }).toEqual({ drafts: 34, skipped: 2 });
  });
});
