import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { actOnIntuition, createIntuitionState, intuitionTopics, type IntuitionTopic } from "@brainbuilder/courseware";
import { NativeIntuitionWorkshop, NativeLessonIntuition } from "./NativeIntuitionWorkshop";
import { loadNativeIntuition, saveNativeIntuition } from "./storage";

jest.mock("./storage", () => ({ loadNativeIntuition: jest.fn(), saveNativeIntuition: jest.fn() }));
beforeEach(() => {
  jest.clearAllMocks();
  (loadNativeIntuition as jest.Mock).mockImplementation((topic: IntuitionTopic) => Promise.resolve({ state: createIntuitionState(topic) }));
  (saveNativeIntuition as jest.Mock).mockResolvedValue(undefined);
});
const tileName = (tile: IntuitionTopic["puzzles"][number]["board"]["tiles"][number]) => `${tile.label}${tile.detail ? `. ${tile.detail}` : ""}${tile.amount !== undefined ? `. Amount: ${tile.amount}` : ""}`;
type Rendered = Awaited<ReturnType<typeof render>>;
async function openGame(app: Rendered, topic: IntuitionTopic) {
  await fireEvent.press(app.getByRole("button", { name: `Play ${topic.title} intuition game` }));
  await waitFor(() => expect(app.getByRole("button", { name: "Check selection" })).toBeTruthy());
}

it("shows the analogy and its limits, and gates input until saved state has loaded", async () => {
  const topic = intuitionTopics[0];
  let resolve!: (value: { state: ReturnType<typeof createIntuitionState> }) => void;
  (loadNativeIntuition as jest.Mock).mockReturnValue(new Promise(value => { resolve = value; }));
  const app = await render(<NativeIntuitionWorkshop topic={topic} />);
  expect(app.getByText(topic.eli5)).toBeTruthy();
  expect(app.getByText(topic.bridge)).toBeTruthy();
  expect(app.getByText(`Where the analogy stops: ${topic.analogyLimit}`)).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: `Play ${topic.title} intuition game` }));
  expect(app.getByText("Loading your game progress…")).toBeTruthy();
  expect(app.queryByRole("button", { name: "Check selection" })).toBeNull();
  const restored = actOnIntuition(topic, createIntuitionState(topic), { type: "hint" });
  await act(async () => resolve({ state: restored }));
  expect(app.getAllByText(topic.puzzles[0].hint).length).toBeGreaterThan(0);
  expect(app.getByText("0 checked attempts · hint used")).toBeTruthy();
  await app.unmount();
  expect(saveNativeIntuition).toHaveBeenLastCalledWith(topic, restored);
});

it("keeps mistakes and help through reset, prevents reveal from unlocking, and resumes unfinished selection", async () => {
  const topic = intuitionTopics[0];
  const first = topic.puzzles[0];
  const wrong = first.board.tiles.find(tile => !first.answer.includes(tile.id))!;
  const app = await render(<NativeIntuitionWorkshop topic={topic} />);
  await openGame(app, topic);
  expect(app.getByRole("button", { name: "Next intuition stage" })).toBeDisabled();
  expect(app.getByLabelText(`Open intuition stage 2: ${topic.puzzles[1].title}`)).toBeDisabled();
  await fireEvent.press(app.getByRole("button", { name: "Check selection" }));
  expect(app.getByText("0 checked attempts · no hint used")).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: tileName(wrong) }));
  await fireEvent.press(app.getByRole("button", { name: "Check selection" }));
  expect(app.getByText(first.misconception)).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: "Show a hint" }));
  await fireEvent.press(app.getByRole("button", { name: "Show worked answer" }));
  expect(app.getByRole("button", { name: "Next intuition stage" })).toBeDisabled();
  expect(app.getByText(first.explanation)).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: "Reset stage" }));
  expect(app.getByText("1 checked attempts · hint used · solution revealed")).toBeTruthy();
  for (const id of first.answer) await fireEvent.press(app.getByRole("button", { name: tileName(first.board.tiles.find(tile => tile.id === id)!) }));
  await fireEvent.press(app.getByRole("button", { name: "Check selection" }));
  expect(app.getByRole("button", { name: "Check selection" })).toBeDisabled();
  await fireEvent.press(app.getByRole("button", { name: "Next intuition stage" }));
  const second = topic.puzzles[1];
  await fireEvent.press(app.getByRole("button", { name: tileName(second.board.tiles[0]) }));
  await app.unmount();
  const saved = (saveNativeIntuition as jest.Mock).mock.calls.at(-1)![1];
  expect(saved).toMatchObject({ currentPuzzle: 1, selected: [second.board.tiles[0].id], attempts: [2, 0, 0], firstAttemptCorrect: [false, null, null], hintsUsed: [true, false, false], revealed: [true, false, false], solved: [true, false, false] });
  (loadNativeIntuition as jest.Mock).mockResolvedValue({ state: saved });
  const resumed = await render(<NativeIntuitionWorkshop topic={topic} />);
  await openGame(resumed, topic);
  expect(resumed.getByRole("button", { name: tileName(second.board.tiles[0]) }).props.accessibilityState.selected).toBe(true);
  expect(resumed.getByText("1/3 stages solved · 0 first tries without help · help used")).toBeTruthy();
});

it("renders every authored board as labeled native controls with the same selection and completion rules", async () => {
  for (const topic of intuitionTopics) {
    const app = await render(<NativeIntuitionWorkshop topic={topic} />);
    await openGame(app, topic);
    for (const [index, puzzle] of topic.puzzles.entries()) {
      expect(app.getByText(puzzle.prompt)).toBeTruthy();
      expect(app.getByText(puzzle.board.caption)).toBeTruthy();
      for (const tile of puzzle.board.tiles) {
        const control = app.getByRole("button", { name: tileName(tile) });
        expect(StyleSheet.flatten(control.props.style).minHeight).toBeGreaterThanOrEqual(48);
        expect(control.props.accessibilityState.selected).toBe(false);
      }
      for (const edge of puzzle.board.edges ?? []) {
        const from = puzzle.board.tiles.find(tile => tile.id === edge.from)!.label;
        const to = puzzle.board.tiles.find(tile => tile.id === edge.to)!.label;
        expect(app.getByText(`${from} → ${to}${edge.label ? ` (${edge.label})` : ""}.`)).toBeTruthy();
      }
      for (const id of puzzle.answer) await fireEvent.press(app.getByRole("button", { name: tileName(puzzle.board.tiles.find(tile => tile.id === id)!) }));
      if (puzzle.metrics) {
        const amount = puzzle.board.tiles.filter(tile => puzzle.answer.includes(tile.id)).reduce((sum, tile) => sum + (tile.amount ?? 0), 0);
        expect(app.getByText(`${puzzle.metrics.label}: ${amount} · ${puzzle.metrics.targetLabel ?? "Target"}: ${puzzle.metrics.target}`)).toBeTruthy();
      }
      await fireEvent.press(app.getByRole("button", { name: "Check selection" }));
      expect(app.getByText(`${puzzle.success} ${puzzle.explanation}`)).toBeTruthy();
      expect(app.getByRole("button", { name: "Check selection" })).toBeDisabled();
      if (index < topic.puzzles.length - 1) await fireEvent.press(app.getByRole("button", { name: "Next intuition stage" }));
    }
    expect(app.getByText("3/3 stages solved · 3 first tries without help")).toBeTruthy();
    expect(app.getByText("Intuition game complete")).toBeTruthy();
    expect(app.getByText(topic.takeaway)).toBeTruthy();
    await app.unmount();
  }
}, 60000);

it("uses one topic for matched formal and DP lessons, and leaves unmatched lessons alone", async () => {
  const topic = intuitionTopics.find(item => item.dpLessonIds?.length)!;
  for (const lessonId of [topic.lessonIds[0], topic.dpLessonIds![0]]) {
    const app = await render(<NativeLessonIntuition lessonId={lessonId} />);
    expect(app.getByText(topic.eli5)).toBeTruthy();
    await app.unmount();
  }
  const unknown = await render(<NativeLessonIntuition lessonId="unknown-lesson" />);
  expect(unknown.toJSON()).toBeNull();
});
