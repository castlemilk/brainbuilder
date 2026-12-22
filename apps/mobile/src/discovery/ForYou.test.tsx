import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import {
  resetForYouSession,
  emptyFeedProfile,
  microLessons, microStreamCourses,
} from "@brainbuilder/learning-model";
import { NativeDiscovery } from "./NativeDiscovery";
import { loadNativeFeed, saveNativeFeed } from "./feed-storage";
jest.mock("./feed-storage", () => ({
  loadNativeFeed: jest.fn(),
  saveNativeFeed: jest.fn(),
}));
jest.mock("../adaptive/storage", () => ({
  loadNativeLearning: jest.fn(async () => ({
    state: require("@brainbuilder/learning-model").emptyAdaptiveState(),
    custom: [],
  })),
}));
beforeEach(() => {
  resetForYouSession();
  jest.clearAllMocks();
  (loadNativeFeed as jest.Mock).mockResolvedValue(emptyFeedProfile());
  (saveNativeFeed as jest.Mock).mockResolvedValue(undefined);
});
it("chooses interests, enters the continuous feed and saves replaceable feedback", async () => {
  await render(<NativeDiscovery onLesson={jest.fn()} onCourses={jest.fn()} />);
  await fireEvent.press(await screen.findByRole("button", { name: "Science" }));
  await fireEvent.press(screen.getByRole("button", { name: "Build my feed" }));
  expect(screen.queryByRole("button", { name: "Science" })).toBeNull();
  expect(screen.getByText("Matches your interest in Science")).toBeTruthy();
  await fireEvent.press(
    screen.getAllByRole("button", { name: "More from this course" })[0],
  );
  await waitFor(() =>
    expect(saveNativeFeed).toHaveBeenLastCalledWith(
      expect.objectContaining({
        interests: ["subject:Science"],
        feedback: { "micro:Science": 1 },
      }),
    ),
  );
  await fireEvent.press(screen.getByRole("button", { name: "Your interests" }));
  expect(screen.getByRole("button", { name: "Science" })).toBeSelected();
});
it("loads saved preferences without onboarding and reports persistence failure", async () => {
  (loadNativeFeed as jest.Mock).mockResolvedValue({
    ...emptyFeedProfile(),
    configured: true,
    interests: ["subject:Science"],
  });
  (saveNativeFeed as jest.Mock).mockRejectedValue(new Error("Full"));
  await render(<NativeDiscovery onLesson={jest.fn()} onCourses={jest.fn()} />);
  expect(
    await screen.findByText("Matches your interest in Science"),
  ).toBeTruthy();
  await waitFor(() =>
    expect(screen.getByText(/device could not save/)).toBeTruthy(),
  );
  expect(screen.queryByRole("button", { name: "Build my feed" })).toBeNull();
});

it.each([false, true])("restores Explore and selected-course context after a lesson visit (course: %s)", async selectedCourse => {
  (loadNativeFeed as jest.Mock).mockResolvedValue({ ...emptyFeedProfile(), configured: true });
  const courses = microStreamCourses(microLessons);
  const location = { mode: "discover" as const, selected: selectedCourse ? courses[0].id : undefined };
  const changed = jest.fn(); const lesson = jest.fn();
  const first = await render(<NativeDiscovery initialLocation={location} onLocationChange={changed} onLesson={lesson} onCourses={jest.fn()} />);
  await waitFor(() => expect(first.getAllByRole("button", { name: "Study this idea" }).length).toBeGreaterThan(0));
  await fireEvent.press(first.getAllByRole("button", { name: "Study this idea" })[0]);
  expect(lesson).toHaveBeenCalled();
  expect(changed).toHaveBeenLastCalledWith(location);
  await first.unmount();
  const restored = await render(<NativeDiscovery initialLocation={changed.mock.calls.at(-1)[0]} onLocationChange={changed} onLesson={lesson} onCourses={jest.fn()} />);
  await waitFor(() => expect(restored.getByRole("header", { name: selectedCourse ? courses[0].title : "One more idea." })).toBeTruthy());
  expect(restored.queryByRole("button", { name: "Your interests" })).toBeNull();
});
