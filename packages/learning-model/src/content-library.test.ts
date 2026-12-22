import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  parseLearningMaterial,
  parsePresentation,
  parseExplainer,
  microStreamCourses,
  createStoryState,
  directStory,
  storyScene,
} from "./index";

const run = new URL(
  "../../../content-studio/runs/linear-search-v1/",
  import.meta.url,
);
const read = (path: string) =>
  JSON.parse(readFileSync(new URL(path, run), "utf8"));
describe("reviewable content library output", () => {
  it("preserves the selected worked example and answer through the real import and stream adapters", () => {
    const lessons = parseLearningMaterial(JSON.stringify(read("pack.json")));
    const lesson = microStreamCourses(lessons)[0].lessons[0];
    expect(lesson.explainer?.question).toContain("[8, 4, 2, 4]");
    expect(lesson.explainer?.steps?.at(-1)?.body).toContain(
      "index 1 after two comparisons",
    );
    expect(lesson.slides.at(-1)?.body).toBe(lesson.explainer?.answer);
    expect(lesson.games).toHaveLength(3);
    expect(lesson.story).toBeDefined();
  });
  it("validates authored chunks, slides and full story paths without replacing them with generic content", () => {
    for (const file of readdirSync(new URL("drafts/", run))) {
      const draft = read(`drafts/${file}`);
      if (draft.status === "skipped") continue;
      const { title: _, ...explainer } = draft.content;
      expect(parseExplainer(explainer)).toEqual(explainer);
      if (draft.slides)
        expect(parsePresentation({ slides: draft.slides }).slides).toEqual(
          draft.slides,
        );
      if (draft.story) {
        const story = parsePresentation({ story: draft.story }).story!;
        const checkpoint = story.scenes.find((s) => s.kind === "checkpoint");
        expect(checkpoint?.kind).toBe("checkpoint");
        if (checkpoint?.kind !== "checkpoint") continue;
        for (const option of checkpoint.options) {
          let state = createStoryState(story);
          for (let i = 0; i < 60 && !state.complete; i++) {
            const scene = storyScene(story, state);
            if (scene.kind === "checkpoint") {
              state = directStory(story, state, {
                type: "answer",
                id: option.id,
                visit: state.visit,
              });
              state = directStory(story, state, {
                type: "continue",
                visit: state.visit,
              });
            } else state = directStory(story, state, { type: "next" });
          }
          expect(state.complete).toBe(true);
          expect(storyScene(story, state).id).toBe("answer");
        }
      }
    }
  });
});
