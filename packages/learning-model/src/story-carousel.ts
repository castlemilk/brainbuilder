import type { Storyboard, StoryScene, StoryVisual } from "./storyboard";

type Checkpoint = Extract<StoryScene, { kind: "checkpoint" }>;
export type StoryCarouselPage =
  | {
      id: string;
      kind: "explain";
      title: string;
      caption: string;
      visual: StoryVisual;
    }
  | {
      id: string;
      kind: "checkpoint";
      title: string;
      prompt: string;
      options: Checkpoint["options"];
      selected?: Checkpoint["options"][number];
    }
  | { id: string; kind: "answer"; title: string; caption: string };

/** Reader-paced snapshots. A prediction unlocks only its chosen branch. */
export function storyCarouselPages(
  story: Storyboard,
  answers: Record<string, string>,
  answer?: string,
) {
  const pages: StoryCarouselPage[] = [];
  const visited = new Set<string>();
  let id: string | null = story.entry;
  while (id !== null) {
    const scene = story.scenes.find((item) => item.id === id);
    if (!scene || visited.has(id)) return { pages, complete: false };
    visited.add(id);
    if (scene.kind === "explain") {
      pages.push(
        ...scene.beats.map((beat): StoryCarouselPage => ({
          id: `${scene.id}:${beat.atMs}`,
          kind: "explain",
          title: scene.title,
          caption: beat.caption,
          visual: beat.visual,
        })),
      );
      id = scene.next;
    } else {
      const selected = scene.options.find(
        (option) => option.id === answers[scene.id],
      );
      pages.push({
        id: scene.id,
        kind: "checkpoint",
        title: scene.title,
        prompt: scene.prompt,
        options: scene.options,
        selected,
      });
      if (!selected) return { pages, complete: false };
      id = selected.next;
    }
  }
  const normalize = (value: string) => value.trim().replace(/\s+/g, " ");
  if (
    answer?.trim() &&
    !pages.some(
      (page) =>
        page.kind !== "checkpoint" &&
        normalize(page.caption).includes(normalize(answer)),
    )
  ) {
    pages.push({
      id: "canonical-answer",
      kind: "answer",
      title: "The answer",
      caption: answer,
    });
  }
  return { pages, complete: true };
}
