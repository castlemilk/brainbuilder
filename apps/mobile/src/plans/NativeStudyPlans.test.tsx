import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { emptyAdaptiveState, microLessons, recordMicroLesson } from "@brainbuilder/learning-model";
import { NativeStudyPlans } from "./NativeStudyPlans";
import { NativeLearningRecords } from "../records/NativeLearningRecords";
import { loadNativeLearning, saveNativeLearning } from "../adaptive/storage";
jest.mock("../adaptive/storage", () => ({ loadNativeLearning: jest.fn(), saveNativeLearning: jest.fn() }));
const props = { state: emptyAdaptiveState(), lessons: microLessons, ready: true, unavailable: false, onStart: jest.fn(), onBack: jest.fn(), onHelp: jest.fn() };
beforeEach(() => jest.clearAllMocks());
it("opens from Progress and hands off the exact ordered four-idea plan", async () => {
  jest.mocked(loadNativeLearning).mockResolvedValue({ state: emptyAdaptiveState(), custom: [] }); const onStart = jest.fn();
  const app = await render(<NativeLearningRecords course={{ title: "Course", total: 2, completed: 0 }} onLesson={jest.fn()} onCourse={jest.fn()} onMaterial={jest.fn()} onStartPlan={onStart} />);
  await waitFor(() => expect(app.getByText("Your first session starts the story.")).toBeTruthy());
  await fireEvent.press(app.getByLabelText("Study plans and recommendations")); await fireEvent.press(app.getByLabelText("10 min"));
  expect(app.getByText("4 ideas in this session")).toBeTruthy(); await fireEvent.press(app.getByLabelText("Start this plan"));
  expect(onStart).toHaveBeenCalledWith(microLessons.slice(0, 4).map(x => x.id), expect.objectContaining({ minutes: 10 })); expect(saveNativeLearning).not.toHaveBeenCalled();
});
it("preserves expanded recommendations and budget through detail and explicit first choice", async () => {
  const app = await render(<NativeStudyPlans {...props} />); await fireEvent.press(app.getByLabelText("10 min")); await fireEvent.press(app.getByLabelText("Recommendations")); await fireEvent.press(app.getByLabelText("Show more ideas"));
  expect(app.getAllByLabelText(/^Why this idea:/)).toHaveLength(12); await fireEvent.press(app.getAllByLabelText(/^Why this idea:/)[3]); await fireEvent.press(app.getByLabelText("Back to recommendations")); expect(app.getAllByLabelText(/^Why this idea:/)).toHaveLength(12);
  await fireEvent.press(app.getAllByLabelText(/^Why this idea:/)[3]); await fireEvent.press(app.getByLabelText("Use in a study plan"));
  await fireEvent.press(app.getByLabelText("Start this plan")); expect(props.onStart.mock.calls[0][0][0]).toBe(microLessons[3].id); expect(props.onStart.mock.calls[0][0]).toHaveLength(4);
});
it("filters native subjects, explains due records and starts only that idea", async () => {
  const lesson = microLessons[2], state = recordMicroLesson(emptyAdaptiveState(), lesson.id, 0, "again", Date.now() - 86400000);
  const app = await render(<NativeStudyPlans {...props} state={state} />);
  await fireEvent.press(app.getByLabelText("Choose subject: All subjects")); await fireEvent.changeText(app.getByLabelText("Find a subject"), lesson.subject); await fireEvent.press(app.getByLabelText(`Select ${lesson.subject}`));
  await fireEvent.press(app.getByLabelText(`Why this idea: ${lesson.title}`)); expect(app.getByText("The saved review date has arrived.")).toBeTruthy(); expect(app.getByText("1 practice recorded")).toBeTruthy();
  await fireEvent.press(app.getByLabelText("Practice this idea")); expect(props.onStart).toHaveBeenCalledWith([lesson.id], expect.objectContaining({ subject: lesson.subject }));
});
it("keeps pending, unreadable and missing ideas distinct with real recovery", async () => {
  const app = await render(<NativeStudyPlans {...props} ready={false} />); expect(app.getByRole("progressbar", { name: /Preparing recommendations/ })).toBeTruthy();
  await app.rerender(<NativeStudyPlans {...props} unavailable />); expect(app.queryByLabelText("Start this plan")).toBeNull(); await fireEvent.press(app.getByLabelText("Open Help")); expect(props.onHelp).toHaveBeenCalled();
  await app.unmount(); const missing = await render(<NativeStudyPlans {...props} initialLocation={{ view: "recommendations", idea: "missing", subject: "missing" }} />); await fireEvent.press(missing.getByLabelText("View recommendations")); expect(missing.getByText("No ideas in this subject")).toBeTruthy(); await fireEvent.press(missing.getByLabelText("Show all subjects")); expect(missing.getAllByLabelText(/^Why this idea:/)).toHaveLength(6);
});
