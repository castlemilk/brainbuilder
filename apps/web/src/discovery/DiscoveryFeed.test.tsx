import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  microLessons,
  microStreamCourses,
  storyboardForLesson,
  longCourseStream,
} from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import { DiscoveryFeed, LearningStream, SlideDeck } from "./DiscoveryFeed";
import { StoryPlayer } from "./StoryPlayer";
const courses = microStreamCourses(microLessons.slice(0, 1));
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});
describe("guided carousels", () => {
  it("opens on the first page, stays reader-paced, and follows horizontal scrolling", () => {
    vi.useFakeTimers();
    const story = storyboardForLesson(microLessons[0])!;
    render(<StoryPlayer story={story} />);
    const track = screen.getByTestId("story-carousel-track");
    Object.defineProperty(track, "clientWidth", {
      value: 320,
      configurable: true,
    });
    const scrollTo = vi.fn();
    Object.defineProperty(track, "scrollTo", { value: scrollTo });
    expect(screen.queryByRole("button", { name: /Play/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    const initial = screen.getByRole("status", {
      name: "Carousel position",
    }).textContent;
    act(() => vi.advanceTimersByTime(60000));
    expect(screen.getByRole("status", { name: "Carousel position" })).toHaveTextContent(initial!);
    fireEvent.scroll(track, { target: { scrollLeft: 320 } });
    expect(screen.getByRole("status", { name: "Carousel position" })).toHaveTextContent(/^2 \/ /);
    expect(track.children[0]).toHaveAttribute("inert");
    expect(track.children[1]).not.toHaveAttribute("inert");
    Object.defineProperty(track, "clientWidth", { value: 480 });
    fireEvent(window, new Event("resize"));
    expect(scrollTo).toHaveBeenLastCalledWith({
      left: 480,
      behavior: "instant",
    });
    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ left: 0 }));
  });
  it("gates predictions, keeps feedback in place, and remembers the selected branch on back", async () => {
    const user = userEvent.setup();
    render(<StoryPlayer story={storyboardForLesson(microLessons[0])!} />);
    expect(
      screen.queryByRole("button", {
        name: "Everything larger than the middle",
      }),
    ).not.toBeInTheDocument();
    for (
      let i = 0;
      i < 12 &&
      !screen.queryByRole("button", {
        name: "Everything larger than the middle",
      });
      i++
    )
      await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    const position = screen.getByRole("status", { name: "Carousel position" }).textContent!.split(" / ")[0];
    await user.click(screen.getByRole("button", { name: "Everything larger than the middle" }));
    expect(screen.getByRole("status", { name: "Carousel position" }).textContent).toMatch(
      new RegExp(`^${position} / `),
    );
    expect(screen.getByText("Here’s the connection.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { name: "Look at it this way" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByRole("button", { name: "Everything larger than the middle" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Everything larger than the middle" })).toBeDisabled();
    for (let i = 0; i < 12 && !screen.queryByRole("button", { name: "Start again" }); i++)
      await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Start again" }));
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.queryByText("Here’s the connection.")).not.toBeInTheDocument();
    expect(localStorage.getItem("brainbuilder.adaptive.v1")).toBeNull();
  });
  it("moves keyboard focus into the checkpoint without trapping the learner on a disabled Next button", async () => {
    const user = userEvent.setup();
    render(<StoryPlayer story={storyboardForLesson(microLessons[0])!} />);
    for (
      let i = 0;
      i < 12 &&
      !screen.queryByRole("button", {
        name: "Everything larger than the middle",
      });
      i++
    ) {
      screen.getByRole("button", { name: "Next" }).focus();
      await user.keyboard("{Enter}");
    }
    const checkpoint = screen
      .getByRole("button", { name: "Everything larger than the middle" })
      .closest('[role="group"]')!;
    expect(within(checkpoint as HTMLElement).getAllByRole("heading")[0]).toHaveFocus();
    await user.tab();
    expect(within(checkpoint as HTMLElement).getAllByRole("button")[0]).toHaveFocus();
  });
  it("keeps an omitted canonical answer on one final page and resets changed scripts", () => {
    const original = storyboardForLesson(microLessons[0])!;
    const opening = original.scenes.find((scene) => scene.kind === "explain")!;
    const story = {
      ...original,
      entry: opening.id,
      scenes: [{ ...opening, next: null }],
    };
    const answer = "An answer remains readable at the end of this path.";
    const { rerender } = render(<StoryPlayer story={story} answer={answer} />);
    for (let i = 0; i < opening.beats.length; i++) fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("group", { name: "The answer" })).toHaveTextContent(answer);
    expect(screen.getAllByText(answer)).toHaveLength(1);
    expect(screen.queryByText("Reveal answer")).not.toBeInTheDocument();
    rerender(<StoryPlayer story={{ ...story, revision: story.revision + 1 }} answer={answer} />);
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  });
});
describe("mixed stream", () => {
  it("shows a question used as the lesson title only once per card", async () => {
    const user = userEvent.setup();
    const course = longCourseStream(buildAlgorithmsDataStructuresCourse()).find((c) =>
      c.lessons.some((l) => l.id === "technique-graph-frontiers"),
    )!;
    const lesson = course.lessons.find((l) => l.id === "technique-graph-frontiers")!;
    render(
      <LearningStream
        courses={[{ ...course, lessons: [lesson] }]}
        selected={course.id}
        onCourse={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );
    for (const [choice, format] of [
      ["Read", "Read & reflect"],
      ["Slides", "Swipe through"],
      ["Story", "Guided carousel"],
    ]) {
      await user.click(screen.getByRole("button", { name: choice }));
      expect(screen.getAllByRole("article")).toHaveLength(1);
      const card = within(screen.getByRole("article", { name: `${lesson.title}, ${format}` }));
      expect(card.getAllByText(lesson.title)).toHaveLength(1);
      expect(card.getByText(lesson.explainer!.explanation)).toBeVisible();
    }
  });
  it("lets a learner work through linear search and reveal its answer in every explanatory format", async () => {
    const user = userEvent.setup();
    const course = longCourseStream(buildAlgorithmsDataStructuresCourse()).find((c) =>
      c.lessons.some((l) => l.id === "linear-search"),
    )!;
    const lesson = course.lessons.find((l) => l.id === "linear-search")!;
    render(
      <LearningStream
        courses={[{ ...course, lessons: [lesson] }]}
        selected={course.id}
        onCourse={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );
    const read = within(screen.getByRole("article", { name: "Linear search, Read & reflect" }));
    expect(
      read.getByRole("heading", {
        name: "When is linear search the right tool?",
      }),
    ).toBeVisible();
    expect(read.getByText("Check index 0 · value 9")).toBeVisible();
    await user.click(read.getByRole("button", { name: "Next step" }));
    expect(read.getByText("Check index 1 · value 3")).toBeVisible();
    await user.click(read.getByRole("button", { name: "Next step" }));
    expect(read.getByText(/Return index 2 after three comparisons/)).toBeVisible();
    expect(read.getByRole("button", { name: "Next step" })).toBeDisabled();
    const reveal = read.getByText("Reveal answer");
    await user.click(reveal);
    const answer = reveal.closest("details")!;
    expect(answer).toHaveAttribute("open");
    expect(within(answer).getByText(lesson.explainer!.answer)).toBeVisible();
    expect(read.queryByText("Explain when linear search is the right tool")).not.toBeInTheDocument();
    expect(screen.queryByText(/0[123] · (Question|Explore|Answer)/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Slides" }));
    const deck = within(screen.getByRole("article", { name: "Linear search, Swipe through" }));
    Object.defineProperty(deck.getByLabelText("Horizontal reading slides"), "scrollTo", {
      value: vi.fn(),
      configurable: true,
    });
    expect(deck.queryByText("Reveal answer")).not.toBeInTheDocument();
    expect(deck.getAllByText(lesson.explainer!.answer)).toHaveLength(1);
    for (let i = 1; i < lesson.slides.length; i++)
      await user.click(deck.getByRole("button", { name: "Next reading slide" }));
    expect(deck.getByRole("button", { name: "Next reading slide" })).toBeDisabled();
    expect(
      within(
        deck.getByRole("region", {
          name: `Slide ${lesson.slides.length} of ${lesson.slides.length}`,
        }),
      ).getByText(lesson.explainer!.answer),
    ).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Story" }));
    const story = within(screen.getByRole("article", { name: "Linear search, Guided carousel" }));
    expect(story.queryByText("Reveal answer")).not.toBeInTheDocument();
    for (let i = 0; i < 20 && !story.queryByRole("button", { name: "Start again" }); i++) {
      const next = story.getByRole("button", { name: "Next" });
      if (next.hasAttribute("disabled")) {
        const checkpoint = within(story.getByRole("region", { name: /guided carousel/i })).getAllByRole(
          "group",
        )[0];
        await user.click(within(checkpoint).getAllByRole("button")[0]);
      } else await user.click(next);
    }
    expect(story.getByRole("button", { name: "Start again" })).toBeEnabled();
    expect(story.getAllByText(lesson.explainer!.answer)).toHaveLength(1);
  });
  it("offers formats in place and stops on the last idea", async () => {
    const user = userEvent.setup();
    render(<LearningStream courses={courses} selected={courses[0].id} onCourse={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByText("Last idea in this course")).toBeVisible();
    expect(screen.getByRole("button", { name: "Next idea" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Challenge" }));
    expect(screen.getByRole("button", { name: "Play the challenge" })).toBeEnabled();
    expect(screen.getByRole("link", { name: "Open course lessons" })).toHaveAttribute("href", courses[0].path);
  });
  it("keeps the current reading slide visible when the viewport changes", () => {
    render(<SlideDeck lesson={courses[0].lessons[0]} />);
    const track = screen.getByLabelText("Horizontal reading slides");
    const scrollTo = vi.fn();
    Object.defineProperty(track, "scrollTo", { value: scrollTo });
    Object.defineProperty(track, "clientWidth", { value: 320, configurable: true });
    fireEvent.scroll(track, { target: { scrollLeft: 320 } });
    Object.defineProperty(track, "clientWidth", { value: 480 });
    fireEvent(window, new Event("resize"));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 480, behavior: "instant" });
    expect(screen.getByRole("region", { name: "Slide 2 of 3" })).toBeVisible();
    expect(screen.queryByRole("region", { name: "Slide 1 of 3" })).toBeNull();
  });
  it("offers a horizontal control alternative and opens the exact source lesson", async () => {
    const user = userEvent.setup();
    const scrollTo = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollTo", {
      configurable: true,
      value: scrollTo,
    });
    render(<SlideDeck lesson={courses[0].lessons[0]} />);
    await user.click(screen.getByRole("button", { name: "Next reading slide" }));
    expect(screen.getByText(/2 \/ 3/)).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalled();
  });
  it("navigates from a stream item to its full lesson without awarding mastery", async () => {
    history.replaceState({}, "", "/feed");
    const user = userEvent.setup();
    const navigate = vi.fn();
    render(
      <LearningStream courses={courses} selected={courses[0].id} onCourse={vi.fn()} onNavigate={navigate} />,
    );
    await user.click(screen.getAllByRole("link", { name: /Study this idea/ })[0]);
    expect(navigate).toHaveBeenCalledWith("/learn?lesson=binary-search-window&start=1&from=feed");
    expect(localStorage.getItem("brainbuilder.adaptive.v1")).toBeNull();
  });
  it("exposes a course catalogue and returns to its ordered stream", async () => {
    history.replaceState({}, "", "/feed?view=discover");
    const user = userEvent.setup();
    render(<DiscoveryFeed onNavigate={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Courses" }));
    expect(screen.getByRole("button", { name: "Open Finding things fast" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Explore Software engineering/ }));
    expect(screen.getByRole("button", { name: "All courses" })).toBeInTheDocument();
  });
});

describe("discovery navigation recovery", () => {
  it("clears a topic filter when opening a course from a different subject", async () => {
    history.replaceState({}, "", "/feed?view=discover");
    const user = userEvent.setup();
    render(<DiscoveryFeed onNavigate={vi.fn()} />);
    await user.selectOptions(screen.getByRole("combobox"), "Science");
    await user.click(screen.getByRole("button", { name: "Courses" }));
    await user.click(screen.getByRole("button", { name: "Explore Software engineering" }));
    expect(screen.getAllByRole("article").length).toBeGreaterThan(0);
    expect(screen.queryByText(/No material in this topic/)).not.toBeInTheDocument();
  });
  it("restores the chosen idea after a lesson and ignores an obsolete cursor", async () => {
    const user = userEvent.setup();
    const software = microStreamCourses(microLessons.slice(0, 2));
    const view = () =>
      render(
        <LearningStream courses={software} selected={software[0].id} onCourse={vi.fn()} onNavigate={vi.fn()} />,
      );
    const first = view();
    await user.click(screen.getByRole("button", { name: "Next idea" }));
    first.unmount();
    const second = view();
    expect(screen.getByText("2 / 2")).toBeVisible();
    expect(screen.getByRole("heading", { name: software[0].lessons[1].title })).toBeVisible();
    second.unmount();
    render(<LearningStream courses={courses} selected={courses[0].id} onCourse={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.getByText("1 / 1")).toBeVisible();
  });
});
