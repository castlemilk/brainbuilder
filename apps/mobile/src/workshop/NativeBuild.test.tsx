import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { emptyWorkshop, finishMachine, machines, stateAt, type AnyBeat, type Control } from "@brainbuilder/learning-model";
import { solve } from "../../../web/src/workshop/solve.testing";
import MachineScene from "./MachineScene";
import { NativeBuild } from "./NativeBuild";
import { NativeRetune } from "./NativeShelf";
import { changeWorkshop, forgetWorkshop, getWorkshop, loadWorkshop } from "./storage";

jest.mock("../settings/Preferences", () => ({ useReducedMotion: () => true }));
jest.mock("../adaptive/storage", () => ({ loadNativeLearning: jest.fn(async () => ({ state: { version: 1, concepts: {}, xp: 0, completedSessions: 0, studyDates: [] }, custom: [] })), saveNativeLearning: jest.fn(async () => undefined) }));
beforeEach(async () => { forgetWorkshop(); await loadWorkshop(); changeWorkshop(emptyWorkshop); });

const named = (control: Control<unknown>, option?: string) => (control.kind === "pick" ? option! : /^\d+$/.test(control.label) ? `Look under column ${control.label}` : control.label);
it.each(machines.map((machine) => [machine.title, machine] as const))("%s can be built with plain controls, start to shelf", async (_, machine) => {
  const onShelf = jest.fn();
  const app = await render(<NativeBuild machineId={machine.id} onBench={jest.fn()} onShelf={onShelf} />);
  let state = machine.create();
  for (const beat of machine.beats as readonly AnyBeat[]) {
    if (beat.setup) state = beat.setup(state);
    expect(app.getByRole("header", { name: beat.title })).toBeTruthy();
    if (beat.kind === "watch") { await fireEvent.press(app.getByRole("button", { name: beat.label })); for (const action of beat.run) state = machine.act(state, action); await waitFor(() => expect(app.getByText(beat.after)).toBeTruthy()); }
    if (beat.kind === "play") {
      const { state: after, path } = solve(machine, state, beat);
      for (const { control, option, value } of path) {
        if (control.kind === "dial") for (let at = control.value; Math.abs(at - value!) > control.step / 2; at += Math.sign(value! - at) * control.step) await fireEvent.press(app.getByLabelText(`Turn ${control.label} ${value! > at ? "up" : "down"}`));
        else await fireEvent.press(app.getByRole("button", { name: named(control, option) }));
      }
      state = after;
      await waitFor(() => expect(app.getByText(beat.done, { exact: false })).toBeTruthy());
    }
    if (beat.kind === "predict" || beat.kind === "elsewhere") {
      await fireEvent.press(app.getByRole("button", { name: beat.question.options[beat.question.answer(state)] }));
      await waitFor(() => expect(app.getByText(beat.question.right, { exact: false })).toBeTruthy());
      if (beat.kind === "predict") for (const action of beat.run) state = machine.act(state, action);
    }
    if (beat.kind === "open") for (const [i, level] of beat.levels.entries()) { await fireEvent.press(app.getByRole("button", { name: i ? "Go deeper" : "Take the lid off" })); expect(app.getByText(level.title)).toBeTruthy(); }
    await waitFor(() => expect(app.getByRole("button", { name: /^(Next|Finish it)$/ })).toBeTruthy());
    await fireEvent.press(app.getByRole("button", { name: /^(Next|Finish it)$/ }));
  }
  await fireEvent.changeText(app.getByLabelText("Name for this machine"), "Mine");
  await fireEvent.press(app.getByLabelText("Mint"));
  await fireEvent.press(app.getByRole("button", { name: "Put it on the shelf" }));
  expect(getWorkshop().machines[machine.id]).toMatchObject({ name: "Mine", casing: "mint" });
  await fireEvent.press(app.getByRole("button", { name: "See it on the shelf" }));
  expect(onShelf).toHaveBeenCalledWith(machine.id);
}, 30_000);

it("waits for the 3D machine to finish a move before saying what happened", async () => {
  const machine = machines[0], beat = machine.beats[0] as Extract<AnyBeat, { kind: "watch" }>;
  const app = await render(<NativeBuild machineId={machine.id} onBench={jest.fn()} onShelf={jest.fn()} />);
  const scene = () => jest.mocked(MachineScene).mock.calls.at(-1)![0];
  await act(async () => scene().onStatus("ready"));
  await act(async () => scene().onShown(scene().turn));
  await fireEvent.press(app.getByRole("button", { name: beat.label }));
  expect(app.getByText("Running…")).toBeTruthy();
  expect(JSON.parse(scene().state)).toEqual(machine.act(stateAt(machine, 0), beat.run[0]));
  for (let i = 0; i < beat.run.length; i++) await act(async () => scene().onShown(scene().turn));
  expect(app.getByText(beat.after)).toBeTruthy();
});

it("puts a drifting machine back in tune", async () => {
  const machine = machines[0];
  changeWorkshop(() => finishMachine(emptyWorkshop(), machine.id, {}, Date.now() - 5 * 86_400_000));
  const app = await render(<NativeRetune machineId={machine.id} onBench={jest.fn()} onMachine={jest.fn()} />);
  for (const question of machine.retune) { await fireEvent.press(app.getByRole("button", { name: question.options[question.answer(null)] })); await fireEvent.press(app.getByRole("button", { name: /^(Next|Finish)$/ })); }
  expect(app.getByRole("header", { name: "Back in tune" })).toBeTruthy();
  expect(getWorkshop().machines[machine.id]!.dueAt).toBeGreaterThan(Date.now());
});
