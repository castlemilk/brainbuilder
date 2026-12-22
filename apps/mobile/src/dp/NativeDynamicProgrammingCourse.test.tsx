import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Linking, StyleSheet } from "react-native";
import { advanceDPChallenge, createDPWorkshop, dynamicProgrammingLessons, dynamicProgrammingStages, submitDPChallenge, useDPHint, type DPChallenge, type DPLesson, type DPWorkshopState } from "@brainbuilder/courseware";
import { codingProblems, runCodingProblem } from "@brainbuilder/learning-model";
import { NativeDynamicProgrammingCourse } from "./NativeDynamicProgrammingCourse";
import { emptyNativeDPState, loadNativeDP, saveNativeDP } from "./storage";

jest.mock("./storage", () => ({ ...jest.requireActual("./storage"), loadNativeDP: jest.fn(), saveNativeDP: jest.fn() }));
jest.mock("@brainbuilder/learning-model", () => ({ ...jest.requireActual("@brainbuilder/learning-model"), runCodingProblem: jest.fn() }));
beforeEach(() => {
  jest.clearAllMocks();
  (loadNativeDP as jest.Mock).mockResolvedValue({ state: emptyNativeDPState() });
  (saveNativeDP as jest.Mock).mockResolvedValue(undefined);
});

type Rendered = Awaited<ReturnType<typeof render>>;
async function enterChallenges(app: Rendered) { await fireEvent.press(app.getByRole("button", { name: "Challenges" })); }
async function fillAnswer(app: Rendered, challenge: DPChallenge, correct: boolean) {
  if (challenge.kind === "choice") {
    const option = challenge.options.find(item => correct ? item.id === challenge.correctOptionId : item.id !== challenge.correctOptionId)!;
    await fireEvent.press(app.getByRole("radio", { name: option.label }));
  } else {
    for (const field of challenge.fields) await fireEvent.changeText(app.getByLabelText(field.label), String(field.expected + (correct ? 0 : 1)));
  }
}
function correctAnswer(challenge: DPChallenge) { return challenge.kind === "choice" ? { choice: challenge.correctOptionId } : Object.fromEntries(challenge.fields.map(field => [field.id, String(field.expected)])); }
function passedFirstTwo(lesson: DPLesson) {
  let workshop = useDPHint(lesson, createDPWorkshop(lesson));
  for (let i = 0; i < 2; i++) workshop = advanceDPChallenge(lesson, submitDPChallenge(lesson, workshop, correctAnswer(lesson.challenges[i])));
  return workshop;
}

it("lets a learner discover four stages and browse a later lesson without awarding progress", async () => {
  const app = await render(<NativeDynamicProgrammingCourse onClose={jest.fn()} onPractice={jest.fn()} />);
  await waitFor(() => expect(app.getByText("Build the answer from smaller answers")).toBeTruthy());
  expect(app.getByText("16 lessons · 48 challenges · 0 lessons completed")).toBeTruthy();
  for (const stage of dynamicProgrammingStages) expect(app.getByText(stage.title)).toBeTruthy();
  const later = dynamicProgrammingLessons.at(-1)!;
  await fireEvent.press(app.getByLabelText(`Open DP lesson ${later.title}`));
  expect(app.getByText(later.stateMeaning)).toBeTruthy();
  expect(app.getByText("0/3 challenges passed · 0 first tries without help · 0 completed with help")).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: "All DP lessons" }));
  expect(app.getByText("16 lessons · 48 challenges · 0 lessons completed")).toBeTruthy();
});

it("steps a worked table manually and shows both executable implementations", async () => {
  const lesson = dynamicProgrammingLessons[0];
  const app = await render(<NativeDynamicProgrammingCourse initialLessonId={lesson.id} onClose={jest.fn()} onPractice={jest.fn()} />);
  await waitFor(() => expect(app.getByText(lesson.trace[0].explanation)).toBeTruthy());
  expect(app.getByRole("button", { name: "Previous trace step" })).toBeDisabled();
  expect(app.queryByText(lesson.trace[1].explanation)).toBeNull();
  await fireEvent.press(app.getByRole("button", { name: "Next trace step" }));
  expect(app.getByText(lesson.trace[1].explanation)).toBeTruthy();
  expect(app.queryByText(lesson.trace[0].explanation)).toBeNull();
  expect(app.getByText(lesson.javascript)).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: "Python" }));
  expect(app.getByText(lesson.python)).toBeTruthy();
  const board = lesson.trace[1].board;
  expect(app.getByLabelText(new RegExp(`Row ${board.rowLabels[0]}, column ${board.columnLabels[0]}:`))).toBeTruthy();
  await app.unmount();
  expect((saveNativeDP as jest.Mock).mock.calls.at(-1)![0].tracePositions[lesson.id]).toBe(1);
});

it("gates every challenge, explains mistakes, and keeps help and first-attempt evidence after success", async () => {
  const lesson = dynamicProgrammingLessons[0];
  const app = await render(<NativeDynamicProgrammingCourse initialLessonId={lesson.id} onClose={jest.fn()} onPractice={jest.fn()} />);
  await waitFor(() => expect(app.getByRole("button", { name: "Challenges" })).toBeTruthy());
  await enterChallenges(app);
  expect(app.getByRole("button", { name: "Next challenge" })).toBeDisabled();
  expect(app.getByLabelText(`Open challenge 2: ${lesson.challenges[1].title}`)).toBeDisabled();
  await fireEvent.press(app.getByRole("button", { name: "Check answer" }));
  expect(app.getByText("0 checked attempts · 0 hints used")).toBeTruthy();
  await fillAnswer(app, lesson.challenges[0], false);
  await fireEvent.press(app.getByRole("button", { name: "Check answer" }));
  expect(app.getByText("1 checked attempts · 0 hints used")).toBeTruthy();
  expect(app.getByRole("button", { name: "Next challenge" })).toBeDisabled();
  await fireEvent.press(app.getByRole("button", { name: "Reveal hint 1" }));
  expect(app.getByText(`Hint 1: ${lesson.challenges[0].hints[0]}`)).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: "Reveal worked solution" }));
  for (const [index, step] of lesson.challenges[0].solution.entries()) expect(app.getByText(`${index + 1}. ${step}`)).toBeTruthy();
  expect(app.getByRole("button", { name: "Next challenge" })).toBeDisabled();
  for (const [index, challenge] of lesson.challenges.entries()) {
    await fillAnswer(app, challenge, true);
    await fireEvent.press(app.getByRole("button", { name: "Check answer" }));
    expect(app.getByText(challenge.successFeedback)).toBeTruthy();
    if (index < lesson.challenges.length - 1) await fireEvent.press(app.getByRole("button", { name: "Next challenge" }));
  }
  expect(app.getByText("Lesson challenges complete")).toBeTruthy();
  expect(app.getByText("3/3 challenges passed · 2 first tries without help · 1 completed with help")).toBeTruthy();
  await app.unmount();
  const saved = (saveNativeDP as jest.Mock).mock.calls.at(-1)![0].workshops[lesson.id] as DPWorkshopState;
  expect(saved.evidence[lesson.challenges[0].id]).toMatchObject({ attempts: 2, firstAttemptCorrect: false, hintsUsed: 1, revealed: true, passed: true });
});

it("restores the current challenge, unchecked draft and assistance without replaying earlier success", async () => {
  const lesson = dynamicProgrammingLessons[0];
  const workshop = passedFirstTwo(lesson);
  const challenge = lesson.challenges[2];
  const draft = correctAnswer(challenge);
  (loadNativeDP as jest.Mock).mockResolvedValue({ state: { ...emptyNativeDPState(), selectedLessonId: lesson.id, workshops: { [lesson.id]: workshop }, drafts: { [`${lesson.id}:${challenge.id}`]: draft } } });
  const app = await render(<NativeDynamicProgrammingCourse onClose={jest.fn()} onPractice={jest.fn()} />);
  await waitFor(() => expect(app.getByRole("button", { name: "Resume your last lesson" })).toBeTruthy());
  await fireEvent.press(app.getByRole("button", { name: "Resume your last lesson" }));
  await enterChallenges(app);
  expect(app.getByText(challenge.title)).toBeTruthy();
  expect(app.getByText("2/3 challenges passed · 1 first tries without help · 1 completed with help")).toBeTruthy();
  expect(app.queryByText("Lesson challenges complete")).toBeNull();
  if (challenge.kind === "cells") for (const field of challenge.fields) expect(app.getByLabelText(field.label).props.value).toBe(draft[field.id]);
  else expect(app.getByRole("radio", { name: challenge.options.find(option => option.id === challenge.correctOptionId)!.label }).props.accessibilityState.checked).toBe(true);
  await app.unmount();
  expect((saveNativeDP as jest.Mock).mock.calls.at(-1)![0].workshops[lesson.id]).toEqual(workshop);
});

it("maps every authored challenge to usable native choice or labelled number controls", async () => {
  for (const lesson of dynamicProgrammingLessons) {
    const app = await render(<NativeDynamicProgrammingCourse initialLessonId={lesson.id} onClose={jest.fn()} onPractice={jest.fn()} />);
    await waitFor(() => expect(app.getByRole("button", { name: "Challenges" })).toBeTruthy());
    await enterChallenges(app);
    for (const [index, challenge] of lesson.challenges.entries()) {
      if (challenge.kind === "cells") {
        for (const field of challenge.fields) await fireEvent.changeText(app.getByLabelText(field.label), "1.5");
        await fireEvent.press(app.getByRole("button", { name: "Check answer" }));
        expect(app.getByText("Enter a whole number in every labelled field before checking.")).toBeTruthy();
        expect(app.getByText("0 checked attempts · 0 hints used")).toBeTruthy();
      }
      await fillAnswer(app, challenge, true);
      await fireEvent.press(app.getByRole("button", { name: "Check answer" }));
      expect(app.getByText(challenge.successFeedback)).toBeTruthy();
      expect(app.getByText("Why this answer works")).toBeTruthy();
      for (const [step, explanation] of challenge.solution.entries()) expect(app.getByText(`${step + 1}. ${explanation}`)).toBeTruthy();
      if (index < lesson.challenges.length - 1) await fireEvent.press(app.getByRole("button", { name: "Next challenge" }));
    }
    expect(app.getByText("3/3 challenges passed · 3 first tries without help · 0 completed with help")).toBeTruthy();
    expect(app.getByText("Lesson challenges complete")).toBeTruthy();
    await app.unmount();
  }
}, 60000);

it("opens matching coding practice without running code or marking the exercise solved", async () => {
  const lesson = dynamicProgrammingLessons.find(item => item.practiceProblemIds.length)!;
  const onPractice = jest.fn();
  const app = await render(<NativeDynamicProgrammingCourse initialLessonId={lesson.id} onClose={jest.fn()} onPractice={onPractice} />);
  const id = lesson.practiceProblemIds[0];
  const title = codingProblems.find(problem => problem.id === id)!.title;
  await waitFor(() => expect(app.getByRole("button", { name: `Practice ${title}` })).toBeTruthy());
  await fireEvent.press(app.getByRole("button", { name: `Practice ${title}` }));
  expect(onPractice).toHaveBeenCalledWith(id, lesson.id);
  expect(runCodingProblem).not.toHaveBeenCalled();
  expect(app.getByText("0/3 challenges passed · 0 first tries without help · 0 completed with help")).toBeTruthy();
});

it("keeps controls at least 48dp and retains lesson text when a source cannot open offline", async () => {
  const open = jest.spyOn(Linking, "openURL").mockRejectedValue(new Error("offline"));
  const lesson = dynamicProgrammingLessons[0];
  const app = await render(<NativeDynamicProgrammingCourse initialLessonId={lesson.id} onClose={jest.fn()} onPractice={jest.fn()} />);
  await waitFor(() => expect(app.getByRole("button", { name: "Challenges" })).toBeTruthy());
  for (const name of ["Close dynamic programming", "All DP lessons", "Explain", "Challenges", "Previous trace step", "Next trace step"]) {
    expect(StyleSheet.flatten(app.getByRole("button", { name }).props.style).minHeight).toBeGreaterThanOrEqual(48);
  }
  await fireEvent.press(app.getAllByLabelText(/^Open source /)[0]);
  await waitFor(() => expect(app.getByText(/The explanation and practice challenges are available here/)).toBeTruthy());
  expect(app.getByText(lesson.why)).toBeTruthy();
  open.mockRestore();
});
