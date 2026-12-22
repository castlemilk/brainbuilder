import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { Platform, StyleSheet } from "react-native";
import { codingVideoForProblem, runCodingProblem, type CodingRunResult, type CodingSolutionVideo } from "@brainbuilder/learning-model";
import { NativeCodingPractice } from "./NativeCodingPractice";
import { emptyNativeCodingState, loadNativeCoding, saveNativeCoding } from "./storage";

jest.mock("./storage", () => ({ ...jest.requireActual("./storage"), loadNativeCoding: jest.fn(), saveNativeCoding: jest.fn() }));
jest.mock("@brainbuilder/learning-model", () => {
  const actual = jest.requireActual("@brainbuilder/learning-model");
  const common = { objectives: ["Track a running total"], constraints: ["The input may be empty."], examples: [{ input: [[1, 2]], output: 3, explanation: "One plus two is three." }], hints: ["Start the total at zero.", "Visit each value once."], explanation: "A running total makes one pass.", walkthrough: ["Create a total.", "Add each value.", "Return the total."], complexity: { time: "O(n)", space: "O(1)" }, lessonIds: ["big-o-as-shape"], functionName: "sumValues", starterCode: { javascript: "function sumValues(values) {\n  // Your code here\n}", python: "def sumValues(values):\n    pass" }, solutions: { javascript: "function sumValues(values) { return values.reduce((a, b) => a + b, 0); }", python: "def sumValues(values):\n    return sum(values)" }, tests: [{ id: "example", label: "Example", args: [[1, 2]], expected: 3, hidden: false }], testCount: 2, hiddenTestCount: 1 };
  const problems = [{ ...common, id: "sum-values", title: "Sum values", category: "Arrays", difficulty: "Easy", summary: "Add all values in an array.", prompt: "Return the sum of all values." }, { ...common, id: "balance-tree", title: "Balance a tree", category: "Trees", difficulty: "Hard", summary: "Keep tree heights balanced.", prompt: "Return the tree height." }];
  return { ...actual, codingProblems: problems, codingCategories: ["Arrays", "Trees"], findCodingProblem: (id: string) => problems.find(item => item.id === id), runCodingProblem: jest.fn(), codingVideoForProblem: jest.fn() };
});

const passed: CodingRunResult = { status: "passed", passed: 2, total: 2, results: [{ id: "example", label: "Example", passed: true, hidden: false }, { id: "secret", label: "Edge case", passed: true, hidden: true }], stdout: "", durationMs: 8 };
beforeEach(() => {
  jest.clearAllMocks();
  (loadNativeCoding as jest.Mock).mockResolvedValue({ state: emptyNativeCodingState() });
  (saveNativeCoding as jest.Mock).mockResolvedValue(undefined);
  (runCodingProblem as jest.Mock).mockResolvedValue(passed);
  (codingVideoForProblem as jest.Mock).mockReset();
});

it("searches and filters the native problem library and keeps bookmarked problems findable", async () => {
  const app = await render(<NativeCodingPractice apiUrl="https://runner.example" onClose={jest.fn()} />);
  await waitFor(() => expect(app.getByLabelText("Open Sum values")).toBeTruthy());
  expect(app.queryByRole("button", { name: "Hard" })).toBeNull();
  expect(app.getByRole("button", { name: "Filters" }).props.accessibilityState.expanded).toBe(false);
  await fireEvent.press(app.getByLabelText("Bookmark Sum values"));
  await fireEvent.press(app.getByRole("button", { name: "Filters" }));
  expect(app.getByRole("button", { name: "Filters" }).props.accessibilityState.expanded).toBe(true);
  await fireEvent.press(app.getByRole("button", { name: "Bookmarked" }));
  expect(app.getByLabelText("Open Sum values")).toBeTruthy();
  expect(app.queryByLabelText("Open Balance a tree")).toBeNull();
  await fireEvent.changeText(app.getByLabelText("Search coding problems"), "unknown");
  expect(app.getByText("No problems match")).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: "Clear filters" }));
  await fireEvent.press(app.getByRole("button", { name: "Hard" }));
  expect(app.getByLabelText("Open Balance a tree")).toBeTruthy();
  expect(app.queryByLabelText("Open Sum values")).toBeNull();
  await fireEvent.press(app.getByRole("button", { name: "Filters" }));
  expect(app.queryByRole("button", { name: "Hard" })).toBeNull();
  expect(app.getByText("1 problem · Hard")).toBeTruthy();
});

it("uses at least 48dp targets for Android practice buttons, back, bookmarks, and editor tools", async () => {
  const descriptor = Object.getOwnPropertyDescriptor(Platform, "OS")!;
  Object.defineProperty(Platform, "OS", { configurable: true, value: "android" });
  try {
    const app = await render(<NativeCodingPractice apiUrl="https://runner.example" onClose={jest.fn()} />);
    await waitFor(() => expect(app.getByLabelText("Open Sum values")).toBeTruthy());
    for (const label of ["Close coding practice", "Filters", "Bookmark Sum values"]) {
      expect(StyleSheet.flatten(app.getByLabelText(label).props.style).minHeight).toBeGreaterThanOrEqual(48);
    }
    await fireEvent.press(app.getByLabelText("Open Sum values"));
    await fireEvent.press(app.getByRole("button", { name: "Editor" }));
    for (const label of ["Editor", "JavaScript", "Python", "Done", "Indent", "Outdent", "Undo", "Redo", "Reset", "Run examples", "Submit all tests"]) {
      expect(StyleSheet.flatten(app.getByRole("button", { name: label }).props.style).minHeight).toBeGreaterThanOrEqual(48);
    }
    await app.unmount();
  } finally { Object.defineProperty(Platform, "OS", descriptor); }
});

it("preserves separate language drafts and supports meaningful editor undo and redo", async () => {
  const app = await render(<NativeCodingPractice apiUrl="https://runner.example" initialProblemId="sum-values" onClose={jest.fn()} />);
  await waitFor(() => expect(app.getByRole("button", { name: "Editor" })).toBeTruthy());
  await fireEvent.press(app.getByRole("button", { name: "Editor" }));
  const original = app.getByLabelText("JavaScript code editor").props.value;
  await fireEvent.changeText(app.getByLabelText("JavaScript code editor"), "function sumValues(values) { return 3; }");
  await fireEvent.press(app.getByRole("button", { name: "Undo" }));
  expect(app.getByLabelText("JavaScript code editor").props.value).toBe(original);
  await fireEvent.press(app.getByRole("button", { name: "Redo" }));
  expect(app.getByLabelText("JavaScript code editor").props.value).toContain("return 3");
  await fireEvent.press(app.getByRole("button", { name: "Python" }));
  await fireEvent.changeText(app.getByLabelText("Python code editor"), "def sumValues(values):\n    return sum(values)");
  await fireEvent.press(app.getByRole("button", { name: "JavaScript" }));
  expect(app.getByLabelText("JavaScript code editor").props.value).toContain("return 3");
  await fireEvent.press(app.getByLabelText("Back to coding problems"));
  await fireEvent.press(app.getByLabelText("Open Sum values"));
  await fireEvent.press(app.getByRole("button", { name: "Editor" }));
  expect(app.getByLabelText("JavaScript code editor").props.value).toContain("return 3");
  await app.unmount();
  expect(saveNativeCoding).toHaveBeenLastCalledWith(expect.objectContaining({ drafts: { "sum-values": { javascript: "function sumValues(values) { return 3; }", python: "def sumValues(values):\n    return sum(values)" } } }));
});

it("uses the runner and records completion only after a full successful submission", async () => {
  const app = await render(<NativeCodingPractice apiUrl="https://runner.example" initialProblemId="sum-values" onClose={jest.fn()} />);
  await waitFor(() => expect(app.getByRole("button", { name: "Editor" })).toBeTruthy());
  await fireEvent.press(app.getByRole("button", { name: "Editor" }));
  await fireEvent.changeText(app.getByLabelText("JavaScript code editor"), "function sumValues(values) { return values.reduce((a,b)=>a+b,0); }");
  await fireEvent.press(app.getByRole("button", { name: "Run examples" }));
  await waitFor(() => expect(app.getByText("Tests passed")).toBeTruthy());
  expect(runCodingProblem).toHaveBeenLastCalledWith("https://runner.example", expect.objectContaining({ problemId: "sum-values", mode: "sample", language: "javascript", code: expect.stringContaining("reduce") }), expect.objectContaining({ signal: expect.any(AbortSignal) }));
  await fireEvent.press(app.getByLabelText("Back to coding problems"));
  expect(app.getByText("0 solved · 0 saved for later")).toBeTruthy();
  await fireEvent.press(app.getByLabelText("Open Sum values"));
  await fireEvent.press(app.getByRole("button", { name: "Editor" }));
  (runCodingProblem as jest.Mock).mockResolvedValueOnce({ ...passed, status: "failed", passed: 1, results: [passed.results[0], { ...passed.results[1], passed: false }] });
  await fireEvent.press(app.getByRole("button", { name: "Submit all tests" }));
  await waitFor(() => expect(app.getByText("Some tests failed")).toBeTruthy());
  expect(app.queryByText(/Arrays · Easy · Solved/)).toBeNull();
  await fireEvent.press(app.getByRole("button", { name: "Submit all tests" }));
  await waitFor(() => expect(app.getByText("Arrays · Easy · Solved")).toBeTruthy());
  await fireEvent.changeText(app.getByLabelText("JavaScript code editor"), "function sumValues() { return 0; }");
  expect(app.getByText(/Code changed since this run/)).toBeTruthy();
  await app.unmount();
  expect(saveNativeCoding).toHaveBeenLastCalledWith(expect.objectContaining({ completed: { "sum-values": { language: "javascript", completedAt: expect.any(String) } } }));
});

it("cancels in-flight execution and ignores a late passing response", async () => {
  let finish!: (result: CodingRunResult) => void;
  (runCodingProblem as jest.Mock).mockImplementation(() => new Promise<CodingRunResult>(resolve => { finish = resolve; }));
  const app = await render(<NativeCodingPractice apiUrl="https://runner.example" initialProblemId="sum-values" onClose={jest.fn()} />);
  await waitFor(() => expect(app.getByRole("button", { name: "Editor" })).toBeTruthy());
  await fireEvent.press(app.getByRole("button", { name: "Editor" }));
  await fireEvent.press(app.getByRole("button", { name: "Submit all tests" }));
  expect(app.getByRole("button", { name: "Submit all tests" })).toBeDisabled();
  expect(app.getByLabelText("JavaScript code editor").props.editable).toBe(false);
  await fireEvent.press(app.getByRole("button", { name: "Cancel run" }));
  expect((runCodingProblem as jest.Mock).mock.calls[0][2].signal.aborted).toBe(true);
  await act(async () => { finish(passed); });
  expect(app.queryByText("Tests passed")).toBeNull();
  expect(app.queryByText(/Arrays · Easy · Solved/)).toBeNull();
  expect(app.getByText(/Run cancelled/)).toBeTruthy();
});

it("times out a stalled request and ignores any late passing result", async () => {
  jest.useFakeTimers();
  let finish!: (result: CodingRunResult) => void;
  (runCodingProblem as jest.Mock).mockImplementation(() => new Promise<CodingRunResult>(resolve => { finish = resolve; }));
  const app = await render(<NativeCodingPractice apiUrl="https://runner.example" initialProblemId="sum-values" onClose={jest.fn()} />);
  await waitFor(() => expect(app.getByRole("button", { name: "Editor" })).toBeTruthy());
  await fireEvent.press(app.getByRole("button", { name: "Editor" }));
  await fireEvent.press(app.getByRole("button", { name: "Submit all tests" }));
  await act(async () => { jest.advanceTimersByTime(65001); });
  expect(app.getByText(/runner took too long/)).toBeTruthy();
  expect(app.getByRole("button", { name: "Submit all tests" })).not.toBeDisabled();
  expect((runCodingProblem as jest.Mock).mock.calls[0][2].signal.aborted).toBe(true);
  await act(async () => { finish(passed); });
  expect(app.queryByText(/Arrays · Easy · Solved/)).toBeNull();
  await app.unmount();
  jest.useRealTimers();
});

it("does not mark an incomplete passing suite as solved", async () => {
  (runCodingProblem as jest.Mock).mockResolvedValue({ ...passed, passed: 1, total: 1, results: [passed.results[0]] });
  const app = await render(<NativeCodingPractice apiUrl="https://runner.example" initialProblemId="sum-values" onClose={jest.fn()} />);
  await waitFor(() => expect(app.getByRole("button", { name: "Editor" })).toBeTruthy());
  await fireEvent.press(app.getByRole("button", { name: "Editor" }));
  await fireEvent.press(app.getByRole("button", { name: "Submit all tests" }));
  await waitFor(() => expect(app.getByText(/Completion was not recorded/)).toBeTruthy());
  expect(app.queryByText(/Arrays · Easy · Solved/)).toBeNull();
});

it("explains missing native runner configuration and reveals hints progressively", async () => {
  const onLesson = jest.fn();
  const app = await render(<NativeCodingPractice initialProblemId="sum-values" onClose={jest.fn()} onLesson={onLesson} lessons={[{ id: "big-o-as-shape", title: "Big-O as Shape" }]} />);
  await waitFor(() => expect(app.getByRole("button", { name: "Editor" })).toBeTruthy());
  await fireEvent.press(app.getByRole("button", { name: "Editor" }));
  await fireEvent.press(app.getByRole("button", { name: "Run examples" }));
  expect(runCodingProblem).not.toHaveBeenCalled();
  expect(app.getByText(/code runner is not connected/)).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: "Learn" }));
  expect(app.queryByText(/Start the total at zero/)).toBeNull();
  await fireEvent.press(app.getByRole("button", { name: "Reveal hint 1" }));
  expect(app.getByText("Hint 1: Start the total at zero.")).toBeTruthy();
  expect(app.queryByText(/Visit each value once/)).toBeNull();
  await fireEvent.press(app.getByRole("button", { name: "Reveal worked solution" }));
  expect(app.getByText("A running total makes one pass.")).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: "Read Big-O as Shape" }));
  expect(onLesson).toHaveBeenCalledWith("big-o-as-shape");
});

it("shows available video material only after revealing the solution and does not award completion for reading", async () => {
  const video: CodingSolutionVideo = { problemId: "sum-values", title: "Sum values walkthrough", language: "javascript", src: "/videos/sum-values/walkthrough.mp4", poster: "/videos/sum-values/poster.jpg", captions: "/videos/sum-values/captions.vtt", transcript: "/videos/sum-values/transcript.md", durationSeconds: 180, sourceHash: "abc", chapters: [{ id: "trace", title: "Trace a running total", startSeconds: 0, endSeconds: 180, narration: "Start with zero and add each element." }] };
  (codingVideoForProblem as jest.Mock).mockReturnValue(video);
  const app = await render(<NativeCodingPractice initialProblemId="sum-values" onClose={jest.fn()} />);
  await waitFor(() => expect(app.getByRole("button", { name: "Learn" })).toBeTruthy());
  expect(app.queryByText("Video walkthrough")).toBeNull();
  await fireEvent.press(app.getByRole("button", { name: "Learn" }));
  expect(app.queryByText("Video walkthrough")).toBeNull();
  await fireEvent.press(app.getByRole("button", { name: "Reveal worked solution" }));
  expect(app.getByRole("button", { name: "Watch walkthrough" })).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: "Read narration script" }));
  expect(app.getByText("Start with zero and add each element.")).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: "Editor" }));
  expect(app.queryByText("Video walkthrough")).toBeNull();
  await fireEvent.press(app.getByLabelText("Back to coding problems"));
  expect(app.getByText("0 solved · 0 saved for later")).toBeTruthy();
});
