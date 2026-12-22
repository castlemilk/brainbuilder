import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react-native";
import {
  type Storyboard,
  longCourseStream,
} from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import { NativeStory, NativeStream } from "./NativeDiscovery";
it("shows a complete linear-search explanation and reaches the story answer through its prediction", async () => {
  const course = longCourseStream(buildAlgorithmsDataStructuresCourse()).find(
    (c) => c.lessons.some((l) => l.id === "linear-search"),
  )!;
  const lesson = course.lessons.find((l) => l.id === "linear-search")!;
  await render(
    <NativeStream
      courses={[{ ...course, lessons: [lesson] }]}
      selected={course.id}
      onCourse={jest.fn()}
      onLesson={jest.fn()}
    />,
  );
  for (const index of [0, 1, 2])
    expect(
      within(screen.getByTestId(`stream-card-${index}`)).getAllByText(
        "When is linear search the right tool?",
      ).length,
    ).toBeGreaterThan(0);
  const read = within(screen.getByTestId("stream-card-0"));
  const next = () => read.getByRole("button", { name: "Next step" });
  await fireEvent.press(next());
  expect(read.getByText("Check index 1 · value 3")).toBeTruthy();
  await fireEvent.press(next());
  expect(read.getByText(/Return index 2 after three comparisons/)).toBeTruthy();
  expect(next()).toBeDisabled();
  await fireEvent.press(read.getByRole("button", { name: "Reveal answer" }));
  expect(read.getByText(lesson.explainer!.answer)).toBeTruthy();
  expect(screen.getAllByRole("button", { name: "Hide answer" })).toHaveLength(
    1,
  );
  expect(
    screen.queryByText("Explain when linear search is the right tool"),
  ).toBeNull();
  await fireEvent.press(
    screen.getAllByRole("button", { name: "Hide answer" })[0],
  );
  expect(read.queryByText(lesson.explainer!.answer)).toBeNull();
  expect(screen.queryByRole("button", { name: "Hide answer" })).toBeNull();
  expect(screen.queryByText(/0[123] · (Question|Explore|Answer)/)).toBeNull();
  const deck = within(screen.getByTestId("stream-card-1"));
  expect(deck.queryByRole("button", { name: "Reveal answer" })).toBeNull();
  expect(deck.getAllByText(lesson.explainer!.answer)).toHaveLength(1);
  for (let i = 1; i < lesson.slides.length; i++)
    await fireEvent.press(deck.getByRole("button", { name: "Next slide" }));
  expect(deck.getByRole("button", { name: "Next slide" })).toBeDisabled();
  const story = within(screen.getByTestId("stream-card-2"));
  expect(story.queryByRole("button", { name: "Reveal answer" })).toBeNull();
  const checkpoint = lesson.story!.scenes.find(
    (scene) => scene.kind === "checkpoint",
  )!;
  for (let i = 0; i < 24 && !story.queryByText(checkpoint.prompt); i++)
    await fireEvent.press(story.getByRole("button", { name: "Next" }));
  expect(story.getByText(checkpoint.prompt)).toBeTruthy();
  expect(story.getByRole("button", { name: "Next" })).toBeDisabled();
  const correct = checkpoint.options.find((option) => option.correct)!;
  await fireEvent.press(story.getByRole("button", { name: correct.label }));
  expect(story.getByText(correct.feedback)).toBeTruthy();
  for (
    let i = 0;
    i < 24 && !story.queryByRole("button", { name: "Start again" });
    i++
  )
    await fireEvent.press(story.getByRole("button", { name: "Next" }));
  expect(story.getByRole("button", { name: "Start again" })).toBeTruthy();
  expect(story.getAllByText(lesson.explainer!.answer)).toHaveLength(1);
  expect(
    story.queryByRole("button", { name: /Play|Read the script/ }),
  ).toBeNull();
});

const openingCaption = "Find 6 in the unsorted array [9, 3, 6, 1].";
const secondCaption = "9 and 3 do not match. The next value is 6 at index 2.";
const prediction = "What should happen when the scan first matches 6?";
const correctChoice = "Return index 2 immediately";
const wrongChoice = "Inspect the final value before returning";
const wrongFeedback =
  "The loop returns at the first match, so checking the final value would add unnecessary work.";
const remediationCaption =
  "The return ends the search as soon as 6 matches. The final value 1 is not inspected.";
const canonicalAnswer =
  "Linear search returns the first matching index. This scan returns index 2 after three comparisons, without sorting the array.";

function carouselStory(answerInScenes = false): Storyboard {
  return {
    version: 1,
    id: "native-carousel-example",
    revision: 1,
    title: "Stop at the match",
    entry: "scan",
    scenes: [
      {
        id: "scan",
        kind: "explain",
        title: "Inspect the existing order",
        durationMs: 8000,
        beats: [
          {
            atMs: 0,
            caption: openingCaption,
            visual: { kind: "steps", items: ["9", "3", "6", "1"], emphasis: 0 },
          },
          {
            atMs: 4000,
            caption: secondCaption,
            visual: { kind: "steps", items: ["9", "3", "6", "1"], emphasis: 2 },
          },
        ],
        next: "predict",
      },
      {
        id: "predict",
        kind: "checkpoint",
        title: "Choose the next action",
        prompt: prediction,
        options: [
          {
            id: "return",
            label: correctChoice,
            correct: true,
            feedback: "The first match ends the loop and returns its index.",
            next: "finish",
          },
          {
            id: "keep-checking",
            label: wrongChoice,
            correct: false,
            feedback: wrongFeedback,
            next: "reframe",
          },
        ],
      },
      {
        id: "reframe",
        kind: "explain",
        title: "Why the scan stops",
        durationMs: 6000,
        beats: [
          {
            atMs: 0,
            caption: remediationCaption,
            visual: {
              kind: "statement",
              items: ["Return at the first match"],
              emphasis: 0,
            },
          },
        ],
        next: "finish",
      },
      {
        id: "finish",
        kind: "explain",
        title: "The result",
        durationMs: 6000,
        beats: [
          {
            atMs: 0,
            caption: answerInScenes
              ? canonicalAnswer
              : "Three comparisons found 6 at index 2.",
            visual: {
              kind: "statement",
              items: ["Index 2 · three comparisons"],
              emphasis: 0,
            },
          },
        ],
        next: null,
      },
    ],
  };
}

async function reachPrediction() {
  await fireEvent.press(screen.getByRole("button", { name: "Next" }));
  await fireEvent.press(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByText(prediction)).toBeTruthy();
}

async function swipeTo(offset: number) {
  await fireEvent(
    screen.getByTestId("story-carousel-track"),
    "momentumScrollEnd",
    {
      nativeEvent: { contentOffset: { x: offset, y: 0 } },
    },
  );
}

describe("native story carousel", () => {
  it("shows the first page immediately and does not advance with elapsed time", async () => {
    jest.useFakeTimers();
    try {
      await render(
        <NativeStory story={carouselStory()} answer={canonicalAnswer} />,
      );
      expect(screen.getByText(openingCaption)).toBeTruthy();
      expect(screen.queryByText(secondCaption)).toBeNull();
      expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
      expect(
        screen.queryByRole("button", { name: /Play|Pause|Replay/ }),
      ).toBeNull();
      expect(screen.queryByRole("progressbar")).toBeNull();
      await act(async () => {
        jest.advanceTimersByTime(120000);
      });
      expect(screen.getByText(openingCaption)).toBeTruthy();
      expect(screen.queryByText(secondCaption)).toBeNull();
      expect(screen.queryByText(prediction)).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });

  it("supports swiping and blocks both button and swipe progression at an unanswered prediction", async () => {
    await render(
      <NativeStory story={carouselStory()} answer={canonicalAnswer} />,
    );
    await swipeTo(280);
    expect(screen.getByText(secondCaption)).toBeTruthy();
    expect(screen.queryByText(openingCaption)).toBeNull();
    await swipeTo(560);
    expect(screen.getByText(prediction)).toBeTruthy();
    expect(screen.queryByText(secondCaption)).toBeNull();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    await fireEvent.press(screen.getByRole("button", { name: "Next" }));
    await swipeTo(840);
    expect(screen.getByText(prediction)).toBeTruthy();
    expect(
      screen.queryByText(remediationCaption, { includeHiddenElements: true }),
    ).toBeNull();
    expect(
      screen.queryByText(canonicalAnswer, { includeHiddenElements: true }),
    ).toBeNull();
  });

  it("updates the accessible page when a slow drag ends without momentum", async () => {
    await render(
      <NativeStory story={carouselStory()} answer={canonicalAnswer} />,
    );
    const track = screen.getByTestId("story-carousel-track");
    await fireEvent(track, "scrollEndDrag", {
      nativeEvent: { contentOffset: { x: 280, y: 0 } },
    });
    expect(screen.getByText(secondCaption)).toBeTruthy();
    expect(screen.queryByText(openingCaption)).toBeNull();
    await fireEvent(track, "scroll", {
      nativeEvent: { contentOffset: { x: 560, y: 0 } },
    });
    expect(screen.getByText(prediction)).toBeTruthy();
    expect(screen.queryByText(secondCaption)).toBeNull();
    await fireEvent(track, "scrollEndDrag", {
      nativeEvent: { contentOffset: { x: 560, y: 0 } },
    });
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    expect(
      screen.queryByText(canonicalAnswer, { includeHiddenElements: true }),
    ).toBeNull();
  });

  it("shows wrong-answer feedback before the chosen branch and retains the selection after going back", async () => {
    await render(
      <NativeStory story={carouselStory()} answer={canonicalAnswer} />,
    );
    await reachPrediction();
    await fireEvent.press(screen.getByRole("button", { name: wrongChoice }));
    expect(screen.getByText(prediction)).toBeTruthy();
    expect(screen.getByText(wrongFeedback)).toBeTruthy();
    expect(screen.getByRole("button", { name: wrongChoice })).toBeSelected();
    expect(screen.getByRole("button", { name: wrongChoice })).toBeDisabled();
    expect(screen.getByRole("button", { name: correctChoice })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
    expect(screen.queryByText(remediationCaption)).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText(remediationCaption)).toBeTruthy();
    expect(screen.queryByText(wrongFeedback)).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByText(wrongFeedback)).toBeTruthy();
    expect(screen.getByRole("button", { name: wrongChoice })).toBeSelected();
    expect(screen.getByRole("button", { name: wrongChoice })).toBeDisabled();
    await fireEvent.press(screen.getByRole("button", { name: correctChoice }));
    expect(screen.getByRole("button", { name: wrongChoice })).toBeSelected();
    await fireEvent.press(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText(remediationCaption)).toBeTruthy();
  });

  it.each([false, true])(
    "finishes with the canonical answer once and resets predictions on Start again (authored answer: %s)",
    async (answerInScenes) => {
      await render(
        <NativeStory
          story={carouselStory(answerInScenes)}
          answer={canonicalAnswer}
        />,
      );
      await reachPrediction();
      await fireEvent.press(
        screen.getByRole("button", { name: correctChoice }),
      );
      for (
        let i = 0;
        i < 3 && !screen.queryByRole("button", { name: "Start again" });
        i++
      )
        await fireEvent.press(screen.getByRole("button", { name: "Next" }));
      expect(screen.getByRole("button", { name: "Start again" })).toBeTruthy();
      expect(screen.getByText(canonicalAnswer)).toBeTruthy();
      expect(
        screen.getAllByText(canonicalAnswer, { includeHiddenElements: true }),
      ).toHaveLength(1);
      expect(
        screen.queryByText(remediationCaption, { includeHiddenElements: true }),
      ).toBeNull();
      expect(
        screen.queryByRole("button", { name: "Reveal answer" }),
      ).toBeNull();
      await fireEvent.press(
        screen.getByRole("button", { name: "Start again" }),
      );
      expect(screen.getByText(openingCaption)).toBeTruthy();
      expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
      expect(
        screen.queryByText(canonicalAnswer, { includeHiddenElements: true }),
      ).toBeNull();
      await reachPrediction();
      expect(
        screen.getByRole("button", { name: correctChoice }),
      ).not.toBeSelected();
      expect(screen.getByRole("button", { name: correctChoice })).toBeEnabled();
      expect(screen.getByRole("button", { name: wrongChoice })).toBeEnabled();
      expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    },
  );

  it("keeps the current page through rerender and resize, then uses the new width for swipe paging", async () => {
    const story = carouselStory();
    const { rerender } = await render(
      <NativeStory story={story} answer={canonicalAnswer} />,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText(secondCaption)).toBeTruthy();
    await rerender(<NativeStory story={story} answer={canonicalAnswer} />);
    expect(screen.getByText(secondCaption)).toBeTruthy();
    // The layout event bubbles to the carousel's containing View.
    await fireEvent(
      screen.getByText("Swipe or use the arrows. Take your time."),
      "layout",
      {
        nativeEvent: { layout: { width: 560, height: 400, x: 0, y: 0 } },
      },
    );
    expect(screen.getByText(secondCaption)).toBeTruthy();
    await swipeTo(560);
    expect(screen.getByText(secondCaption)).toBeTruthy();
    expect(screen.queryByText(prediction)).toBeNull();
    await swipeTo(1120);
    expect(screen.getByText(prediction)).toBeTruthy();
  });
});
